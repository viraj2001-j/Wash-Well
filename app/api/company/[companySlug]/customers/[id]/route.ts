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

async function verifyCustomerOwnership(
  p: any,
  customerId: string,
  companyId: string,
  userId: string,
  isRep: boolean
) {
  const customer = await p.customer.findFirst({
    where: {
      id: customerId,
      companyId,
    },
    include: {
      routeCustomers: {
        include: {
          route: true,
        },
      },
    },
  });

  if (!customer) {
    return { error: "Customer not found.", status: 404 };
  }

  return { customer };
}

export async function GET(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
      id: string;
    }>;
  }
) {
  try {
    const { companySlug, id } = await params;
    const access = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
      Role.REP,
    ]);

    const { company, user, isSuperAdminOverride } = access;
    const userRole = access.companyUser?.role || user.role;
    const isRep = userRole === Role.REP && !isSuperAdminOverride;

    const p = prisma as any;

    const authCheck = await verifyCustomerOwnership(p, id, company.id, user.id, isRep);
    if (authCheck.error) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    return NextResponse.json({ success: true, customer: authCheck.customer });
  } catch (error) {
    console.error("Get customer error:", error);
    const message = error instanceof Error ? error.message : "Unable to fetch retail shop details.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
      id: string;
    }>;
  }
) {
  try {
    const { companySlug, id } = await params;
    const access = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
      Role.REP,
    ]);

    const { company, user, isSuperAdminOverride } = access;
    const userRole = access.companyUser?.role || user.role;
    const isRep = userRole === Role.REP && !isSuperAdminOverride;

    const p = prisma as any;

    const authCheck = await verifyCustomerOwnership(p, id, company.id, user.id, isRep);
    if (authCheck.error) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const body = await request.json();
    const {
      name,
      code,
      ownerName,
      businessType,
      customerTypes,
      phone,
      email,
      address,
      city,
      creditLimit,
      creditPeriodDays,
      latitude,
      longitude,
      notes,
      photos,
      routeId,
      status,
      isActive,
    } = body;

    const updateData: any = {};
    if (name && name.trim()) updateData.name = name.trim();
    if (code && code.trim()) updateData.code = code.trim();
    if (ownerName !== undefined) updateData.ownerName = ownerName ? ownerName.trim() : null;
    if (businessType !== undefined) {
      const trimmedBiz = businessType ? businessType.trim() : null;
      updateData.businessType = trimmedBiz;
      if (trimmedBiz) {
        await p.businessType.upsert({
          where: { companyId_name: { companyId: company.id, name: trimmedBiz } },
          update: {},
          create: { companyId: company.id, name: trimmedBiz },
        }).catch((err: any) => console.error("BusinessType upsert error:", err));
      }
    }
    if (customerTypes !== undefined && Array.isArray(customerTypes)) updateData.customerTypes = customerTypes;
    if (phone !== undefined) updateData.phone = phone ? phone.trim() : null;
    if (email !== undefined) updateData.email = email ? email.trim() : null;
    if (address !== undefined) updateData.address = address ? address.trim() : null;
    if (city !== undefined) updateData.city = city ? city.trim() : null;
    if (creditLimit !== undefined) updateData.creditLimit = Number(creditLimit) || 0;
    if (creditPeriodDays !== undefined) updateData.creditPeriodDays = Number(creditPeriodDays) || 0;
    if (latitude !== undefined) updateData.latitude = latitude ? Number(latitude) : null;
    if (longitude !== undefined) updateData.longitude = longitude ? Number(longitude) : null;
    if (notes !== undefined) updateData.notes = notes ? notes.trim() : null;
    if (photos !== undefined && Array.isArray(photos)) {
      updateData.photos = await processPhotosArray(photos, companySlug, id);
    }

    if (isActive !== undefined) updateData.isActive = Boolean(isActive);
    else if (status !== undefined) updateData.isActive = status !== "INACTIVE";

    if (Object.keys(updateData).length > 0) {
      await p.customer.update({
        where: { id },
        data: updateData,
      });
    }

    // Update Route relationship if routeId specified
    if (routeId !== undefined) {
      if (routeId) {
        const route = await p.route.findFirst({
          where: { id: routeId, companyId: company.id },
        });
        if (!route) {
          return NextResponse.json(
            { error: "Invalid route selected for this company." },
            { status: 400 }
          );
        }
      }

      await p.routeCustomer.deleteMany({
        where: { customerId: id },
      });

      if (routeId) {
        const route = await p.route.findFirst({
          where: { id: routeId, companyId: company.id },
        });
        if (route) {
          await p.routeCustomer.create({
            data: {
              routeId: route.id,
              customerId: id,
            },
          });
        }
      }
    }

    const updatedCustomer = await p.customer.findUnique({
      where: { id },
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

    return NextResponse.json({
      success: true,
      customer: updatedCustomer,
      message: "Customer details updated successfully.",
    });
  } catch (error) {
    console.error("Update customer error:", error);
    const message = error instanceof Error ? error.message : "Failed to update retail shop.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
      id: string;
    }>;
  }
) {
  try {
    const { companySlug, id } = await params;
    const access = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
      Role.REP,
    ]);

    const { company, user, isSuperAdminOverride } = access;
    const userRole = access.companyUser?.role || user.role;
    const isRep = userRole === Role.REP && !isSuperAdminOverride;

    const p = prisma as any;

    const authCheck = await verifyCustomerOwnership(p, id, company.id, user.id, isRep);
    if (authCheck.error) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    // Toggle active state / soft delete customer
    const updatedCustomer = await p.customer.update({
      where: { id },
      data: { isActive: !authCheck.customer.isActive },
    });

    return NextResponse.json({
      success: true,
      customer: updatedCustomer,
      message: `Customer ${updatedCustomer.isActive ? "activated" : "inactivated"} successfully.`,
    });
  } catch (error) {
    console.error("Delete customer error:", error);
    const message = error instanceof Error ? error.message : "Failed to update customer status.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
