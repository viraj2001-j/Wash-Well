import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { authorizeCompanyAccess } from "@/lib/company-users/authorization";
import { createAdminClient } from "@/lib/supabase/admin";

async function processPhotosArray(
  photosInput: string[],
  companySlug: string,
  customerId: string
): Promise<string[]> {
  if (!Array.isArray(photosInput) || photosInput.length === 0) return [];

  const processedUrls: string[] = [];
  let supabaseAdmin: any = null;
  try {
    supabaseAdmin = createAdminClient();
  } catch (err) {
    console.warn("createAdminClient unavailable:", err);
  }

  for (let i = 0; i < photosInput.length; i++) {
    const photoStr = photosInput[i];
    if (typeof photoStr !== "string" || !photoStr.trim()) continue;

    if (photoStr.startsWith("data:image/") && supabaseAdmin) {
      try {
        const matches = photoStr.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
        if (matches) {
          const mimeType = matches[1];
          const base64Data = matches[2];
          const buffer = Buffer.from(base64Data, "base64");

          const extMap: Record<string, string> = {
            "image/jpeg": "jpg",
            "image/jpg": "jpg",
            "image/png": "png",
            "image/webp": "webp",
          };
          const ext = extMap[mimeType] || "jpg";
          const randomStr = Math.random().toString(36).substring(2, 9);
          const fileName = `${Date.now()}-${randomStr}.${ext}`;
          const filePath = `shops/${companySlug}/${customerId}/${fileName}`;

          const { error: uploadError } = await supabaseAdmin.storage
            .from("customer")
            .upload(filePath, buffer, { contentType: mimeType, upsert: true });

          if (!uploadError) {
            const { data: pubData } = supabaseAdmin.storage
              .from("customer")
              .getPublicUrl(filePath);

            if (pubData?.publicUrl) {
              processedUrls.push(pubData.publicUrl);
              continue;
            }
          }
        }
      } catch (err) {
        console.error("Base64 photo upload error:", err);
      }
    }

    processedUrls.push(photoStr);
  }

  return processedUrls;
}

export async function GET(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
    }>;
  }
) {
  try {
    const { companySlug } = await params;
    const { searchParams } = new URL(request.url);

    const access = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
      Role.REP,
    ]);

    const { company, user, isSuperAdminOverride } = access;
    const userRole = access.companyUser?.role || user.role;

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 50));
    const search = searchParams.get("search")?.trim() || "";
    const routeIdFilter = searchParams.get("routeId") || "ALL";
    const statusFilter = searchParams.get("status") || "ALL";

    const p = prisma as any;

    // Determine assigned routes for REP scoping
    let repAssignedRouteIds: string[] = [];
    const isRep = userRole === Role.REP && !isSuperAdminOverride;

    if (isRep) {
      const assignedRoutes = await p.route.findMany({
        where: {
          companyId: company.id,
          OR: [{ primaryRepId: user.id }, { backupRepId: user.id }],
        },
        select: { id: true },
      });
      repAssignedRouteIds = assignedRoutes.map((r: any) => r.id);
    }

    const whereClause: any = {
      companyId: company.id,
    };

    if (routeIdFilter !== "ALL") {
      if (isRep && !repAssignedRouteIds.includes(routeIdFilter)) {
        whereClause.id = "unauthorized-access";
      } else {
        whereClause.routeCustomers = {
          some: { routeId: routeIdFilter },
        };
      }
    }

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { code: { contains: search, mode: "insensitive" } },
        { ownerName: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
        { city: { contains: search, mode: "insensitive" } },
        { address: { contains: search, mode: "insensitive" } },
      ];
    }

    if (statusFilter !== "ALL") {
      whereClause.isActive = statusFilter === "ACTIVE";
    }

    // Stats calculations
    const statsWhereBase: any = { companyId: company.id };
    if (isRep) {
      statsWhereBase.routeCustomers = {
        some: { routeId: { in: repAssignedRouteIds } },
      };
    }

    const [totalShops, activeShops, inactiveShops, filteredCount] =
      await Promise.all([
        p.customer.count({ where: statsWhereBase }),
        p.customer.count({ where: { ...statsWhereBase, isActive: true } }),
        p.customer.count({ where: { ...statsWhereBase, isActive: false } }),
        p.customer.count({ where: whereClause }),
      ]);

    const totalPages = Math.max(1, Math.ceil(filteredCount / limit));
    const currentPage = Math.min(page, totalPages);
    const skip = (currentPage - 1) * limit;

    const customers = await p.customer.findMany({
      where: whereClause,
      include: {
        routeCustomers: {
          include: {
            route: {
              select: {
                id: true,
                code: true,
                name: true,
                area: true,
                primaryRep: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    });

    return NextResponse.json({
      success: true,
      customers,
      total: filteredCount,
      page: currentPage,
      totalPages,
      stats: {
        totalShops,
        activeShops,
        inactiveShops,
        totalRoutesCount: isRep ? repAssignedRouteIds.length : undefined,
      },
    });
  } catch (error) {
    console.error("Fetch customers error:", error);
    const message = error instanceof Error ? error.message : "Unable to load retail shops.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
    }>;
  }
) {
  try {
    const { companySlug } = await params;
    const access = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
      Role.REP,
    ]);

    const { company, user, isSuperAdminOverride } = access;
    const userRole = access.companyUser?.role || user.role;
    const isRep = userRole === Role.REP && !isSuperAdminOverride;

    const body = await request.json();
    const {
      name,
      code,
      ownerName,
      businessType,
      customerTypes = [],
      phone,
      email,
      address,
      city,
      creditLimit,
      creditPeriodDays,
      latitude,
      longitude,
      notes,
      photos = [],
      routeId,
      status = "ACTIVE",
      isActive,
    } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Shop Name is required." }, { status: 400 });
    }

    const p = prisma as any;

    // Auto generate code if not provided
    let shopCode = code?.trim();
    if (!shopCode) {
      const count = await p.customer.count({ where: { companyId: company.id } });
      shopCode = `RS-${String(count + 1).padStart(4, "0")}`;
    }

    // Check code uniqueness within company
    const existing = await p.customer.findFirst({
      where: { companyId: company.id, code: shopCode },
    });
    if (existing) {
      shopCode = `${shopCode}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    const activeState = isActive !== undefined ? Boolean(isActive) : status !== "INACTIVE";

    // Verify route belongs to company
    if (routeId) {
      const assignedRoute = await p.route.findFirst({
        where: { id: routeId, companyId: company.id },
      });
      if (!assignedRoute) {
        return NextResponse.json(
          { error: "Invalid route selected for this company." },
          { status: 400 }
        );
      }
    }

    let processedPhotos: string[] = [];
    if (Array.isArray(photos) && photos.length > 0) {
      processedPhotos = await processPhotosArray(photos, companySlug, "new");
    }

    const newCustomer = await p.customer.create({
      data: {
        companyId: company.id,
        code: shopCode,
        name: name.trim(),
        ownerName: ownerName?.trim() || null,
        businessType: businessType?.trim() || null,
        customerTypes: Array.isArray(customerTypes) ? customerTypes : [],
        phone: phone?.trim() || null,
        email: email?.trim() || null,
        address: address?.trim() || null,
        city: city?.trim() || null,
        creditLimit: creditLimit ? Number(creditLimit) : 0,
        creditPeriodDays: creditPeriodDays ? Number(creditPeriodDays) : 0,
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
        notes: notes?.trim() || null,
        photos: processedPhotos,
        isActive: activeState,
      },
    });

    if (businessType && businessType.trim()) {
      await p.businessType.upsert({
        where: { companyId_name: { companyId: company.id, name: businessType.trim() } },
        update: {},
        create: { companyId: company.id, name: businessType.trim() },
      }).catch((err: any) => console.error("BusinessType upsert error:", err));
    }

    if (routeId) {
      const route = await p.route.findFirst({
        where: { id: routeId, companyId: company.id },
      });
      if (route) {
        await p.routeCustomer.create({
          data: {
            routeId: route.id,
            customerId: newCustomer.id,
          },
        });
      }
    }

    const createdCustomerWithRoute = await p.customer.findUnique({
      where: { id: newCustomer.id },
      include: {
        routeCustomers: {
          include: {
            route: {
              select: {
                id: true,
                code: true,
                name: true,
                area: true,
                primaryRep: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        customer: createdCustomerWithRoute || newCustomer,
        message: "Customer shop created successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create customer error:", error);
    const message = error instanceof Error ? error.message : "Failed to create retail shop.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
