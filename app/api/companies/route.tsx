import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import prisma from "@/lib/db";
import { createSlug } from "@/lib/utils/slug";

const MAX_LOGO_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

// ============================================================
// POST /api/companies
// Create Company
// ============================================================

export async function POST(request: NextRequest) {
  try {
    // --------------------------------------------------------
    // 1. Authenticate
    // --------------------------------------------------------

    const supabase = await createClient();

    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !authUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    // --------------------------------------------------------
    // 2. Find application user
    // --------------------------------------------------------

    const currentUser = await prisma.user.findUnique({
      where: {
        supabaseId: authUser.id,
      },
      select: {
        id: true,
        role: true,
        isActive: true,
      },
    });

    if (!currentUser || !currentUser.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "User account not found or inactive",
        },
        { status: 403 }
      );
    }

    // --------------------------------------------------------
    // 3. Permission
    // --------------------------------------------------------

    if (currentUser.role !== "SUPERADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "Only a Super Admin can create companies",
        },
        { status: 403 }
      );
    }

    // --------------------------------------------------------
    // 4. Read body (supports multipart/form-data or application/json)
    // --------------------------------------------------------

    const contentType = request.headers.get("content-type") || "";

    let name = "";
    let code = "";
    let typeId = "";
    let email: string | null = null;
    let phone: string | null = null;
    let address: string | null = null;
    let city: string | null = null;
    let country = "Sri Lanka";
    let logoFile: File | null = null;

    if (contentType.includes("multipart/form-data") || contentType.includes("application/x-www-form-urlencoded")) {
      const formData = await request.formData();

      name = String(formData.get("name") ?? "").trim();
      code = String(formData.get("code") ?? "").trim().toUpperCase();
      typeId = String(formData.get("typeId") ?? "").trim();
      email = String(formData.get("email") ?? "").trim() || null;
      phone = String(formData.get("phone") ?? "").trim() || null;
      address = String(formData.get("address") ?? "").trim() || null;
      city = String(formData.get("city") ?? "").trim() || null;
      country = String(formData.get("country") ?? "").trim() || "Sri Lanka";

      const logo = formData.get("logo");
      if (logo instanceof File && logo.size > 0) {
        logoFile = logo;
      }
    } else {
      let body: Record<string, unknown> = {};
      try {
        body = (await request.json()) as Record<string, unknown>;
      } catch {
        body = {};
      }

      name = String(body.name ?? "").trim();
      code = String(body.code ?? "").trim().toUpperCase();
      typeId = String(body.typeId ?? "").trim();
      email = String(body.email ?? "").trim() || null;
      phone = String(body.phone ?? "").trim() || null;
      address = String(body.address ?? "").trim() || null;
      city = String(body.city ?? "").trim() || null;
      country = String(body.country ?? "").trim() || "Sri Lanka";
    }

    // --------------------------------------------------------
    // 5. Validate required fields
    // --------------------------------------------------------

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message: "Company name is required",
        },
        { status: 400 }
      );
    }

    if (!code) {
      return NextResponse.json(
        {
          success: false,
          message: "Company code is required",
        },
        { status: 400 }
      );
    }

    if (!typeId) {
      return NextResponse.json(
        {
          success: false,
          message: "Company type is required",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // 6. Create base slug
    // --------------------------------------------------------

    const baseSlug = createSlug(name);

    if (!baseSlug) {
      return NextResponse.json(
        {
          success: false,
          message: "Company name cannot generate a valid slug",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // 7. Validate company code
    // --------------------------------------------------------

    if (!/^[A-Z0-9_-]+$/.test(code)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Company code can only contain letters, numbers, hyphens and underscores",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // 8. Check company type
    // --------------------------------------------------------

    const companyType = await prisma.companyType.findFirst({
      where: {
        id: typeId,
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    if (!companyType) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or inactive company type",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // 9. Check duplicate company code
    // --------------------------------------------------------

    const existingCompany = await prisma.company.findUnique({
      where: {
        code,
      },
      select: {
        id: true,
      },
    });

    if (existingCompany) {
      return NextResponse.json(
        {
          success: false,
          message: "Company code already exists",
        },
        { status: 409 }
      );
    }

    // --------------------------------------------------------
    // 10. Generate unique slug
    // --------------------------------------------------------

    let slug = baseSlug;
    let counter = 2;

    while (
      await prisma.company.findUnique({
        where: {
          slug,
        },
        select: {
          id: true,
        },
      })
    ) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    // --------------------------------------------------------
    // 11. Validate logo
    // --------------------------------------------------------

    if (logoFile) {
      if (!ALLOWED_IMAGE_TYPES.includes(logoFile.type)) {
        return NextResponse.json(
          {
            success: false,
            message: "Logo must be JPG, PNG or WebP",
          },
          { status: 400 }
        );
      }

      if (logoFile.size > MAX_LOGO_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: "Logo cannot be larger than 5MB",
          },
          { status: 400 }
        );
      }
    }

    // --------------------------------------------------------
    // 12. Create company
    // --------------------------------------------------------

    const company = await prisma.company.create({
      data: {
        name,
        code,
        slug,
        typeId,
        email,
        phone,
        address,
        city,
        country,
      },
    });

    // --------------------------------------------------------
    // 13. Upload logo
    // --------------------------------------------------------

    let logoUrl: string | null = null;

    if (logoFile) {
      const supabaseAdmin = createAdminClient();

      const extension =
        logoFile.name.split(".").pop()?.toLowerCase() || "webp";

      const filePath = `${company.id}/logo.${extension}`;

      const fileBuffer = await logoFile.arrayBuffer();

      const { error: uploadError } =
        await supabaseAdmin.storage
          .from("company-logos")
          .upload(filePath, fileBuffer, {
            contentType: logoFile.type,
            upsert: true,
          });

      if (uploadError) {
        await prisma.company.delete({
          where: {
            id: company.id,
          },
        });

        return NextResponse.json(
          {
            success: false,
            message: `Logo upload failed: ${uploadError.message}`,
          },
          { status: 500 }
        );
      }

      const {
        data: { publicUrl },
      } = supabaseAdmin.storage
        .from("company-logos")
        .getPublicUrl(filePath);

      logoUrl = publicUrl;

      await prisma.company.update({
        where: {
          id: company.id,
        },
        data: {
          logo: logoUrl,
        },
      });
    }

    // --------------------------------------------------------
    // 14. Add creator to company
    // --------------------------------------------------------

    try {
      await prisma.companyUser.create({
        data: {
          userId: currentUser.id,
          companyId: company.id,
          role: "SUPERADMIN",
        },
      });
    } catch (companyUserError) {
      console.error(
        "CREATE COMPANY USER ERROR:",
        companyUserError
      );

      // Remove uploaded logo
      if (logoFile) {
        try {
          const supabaseAdmin = createAdminClient();

          const { data: files } =
            await supabaseAdmin.storage
              .from("company-logos")
              .list(company.id);

          if (files && files.length > 0) {
            await supabaseAdmin.storage
              .from("company-logos")
              .remove(
                files.map(
                  (file) => `${company.id}/${file.name}`
                )
              );
          }
        } catch (storageError) {
          console.error(
            "ROLLBACK LOGO ERROR:",
            storageError
          );
        }
      }

      // Remove company
      await prisma.company.delete({
        where: {
          id: company.id,
        },
      });

      return NextResponse.json(
        {
          success: false,
          message:
            "Company was created but could not be assigned to the creator",
        },
        { status: 500 }
      );
    }

    // --------------------------------------------------------
    // 15. Get final company
    // --------------------------------------------------------

    const createdCompany = await prisma.company.findUnique({
      where: {
        id: company.id,
      },
      include: {
        type: {
          select: {
            id: true,
            name: true,
            code: true,
            description: true,
          },
        },

        _count: {
          select: {
            users: true,
          },
        },
      },
    });

    // --------------------------------------------------------
    // 16. Return
    // --------------------------------------------------------

    return NextResponse.json(
      {
        success: true,
        message: "Company created successfully",
        company: createdCompany,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("CREATE COMPANY ERROR:", error);

    const err = error as { code?: string; meta?: { target?: string[] } };

    // --------------------------------------------------------
    // Prisma unique constraint
    // --------------------------------------------------------

    if (err?.code === "P2002") {
      const target = err?.meta?.target;

      if (
        Array.isArray(target) &&
        target.includes("slug")
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "A company with this name already exists",
          },
          { status: 409 }
        );
      }

      if (
        Array.isArray(target) &&
        target.includes("code")
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Company code already exists",
          },
          { status: 409 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          message:
            "A company with these details already exists",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          "Something went wrong while creating the company",
      },
      { status: 500 }
    );
  }
}

// ============================================================
// GET /api/companies
// List Companies + Statistics
// ============================================================

export async function GET(request: NextRequest) {
  try {
    // --------------------------------------------------------
    // 1. Authenticate
    // --------------------------------------------------------

    const supabase = await createClient();

    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !authUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    // --------------------------------------------------------
    // 2. Find application user
    // --------------------------------------------------------

    const currentUser = await prisma.user.findUnique({
      where: {
        supabaseId: authUser.id,
      },
      select: {
        id: true,
        role: true,
        isActive: true,
      },
    });

    if (!currentUser || !currentUser.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "User account not found or inactive",
        },
        { status: 403 }
      );
    }

    // --------------------------------------------------------
    // 3. Permission
    // --------------------------------------------------------

    if (currentUser.role !== "SUPERADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "Only a Super Admin can view companies",
        },
        { status: 403 }
      );
    }

    // --------------------------------------------------------
    // 4. Query parameters
    // --------------------------------------------------------

    const searchParams = request.nextUrl.searchParams;

    const search =
      searchParams.get("search")?.trim() || "";

    const typeId =
      searchParams.get("typeId")?.trim() || "";

    const status =
      searchParams.get("status")?.trim() || "all";

    // --------------------------------------------------------
    // 5. Build filters
    // --------------------------------------------------------

    const where: {
      OR?: Array<{
        name?: {
          contains: string;
          mode: "insensitive";
        };
        code?: {
          contains: string;
          mode: "insensitive";
        };
      }>;
      typeId?: string;
      isActive?: boolean;
    } = {};

    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          code: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    if (typeId) {
      where.typeId = typeId;
    }

    if (status === "active") {
      where.isActive = true;
    }

    if (status === "inactive") {
      where.isActive = false;
    }

    // --------------------------------------------------------
    // 6. Get companies
    // --------------------------------------------------------

    const companies = await prisma.company.findMany({
      where,

      orderBy: {
        createdAt: "desc",
      },

      select: {
        id: true,
        name: true,
        code: true,
        slug: true,
        logo: true,
        email: true,
        phone: true,
        city: true,
        country: true,
        isActive: true,
        createdAt: true,

        type: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },

        _count: {
          select: {
            users: true,
          },
        },
      },
    });

    // --------------------------------------------------------
    // 7. Statistics
    // --------------------------------------------------------

    const [total, active, inactive] =
      await Promise.all([
        prisma.company.count(),

        prisma.company.count({
          where: {
            isActive: true,
          },
        }),

        prisma.company.count({
          where: {
            isActive: false,
          },
        }),
      ]);

    // --------------------------------------------------------
    // 8. Return
    // --------------------------------------------------------

    return NextResponse.json({
      success: true,
      companies,
      stats: {
        total,
        active,
        inactive,
      },
    });
  } catch (error) {
    console.error("GET COMPANIES ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load companies",
      },
      { status: 500 }
    );
  }
}