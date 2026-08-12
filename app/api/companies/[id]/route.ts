import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/db";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

// ============================================================
// GET COMPANY
// ============================================================

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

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

    if (currentUser.role !== "SUPERADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "You do not have permission to view companies",
        },
        { status: 403 }
      );
    }

    const company = await prisma.company.findUnique({
      where: {
        id,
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

        users: {
          select: {
            id: true,
            role: true,
            isActive: true,
            createdAt: true,

            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },

          orderBy: {
            createdAt: "asc",
          },
        },

        _count: {
          select: {
            users: true,
          },
        },
      },
    });

    if (!company) {
      return NextResponse.json(
        {
          success: false,
          message: "Company not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      company,
    });
  } catch (error) {
    console.error("GET COMPANY ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load company",
      },
      { status: 500 }
    );
  }
}

// ============================================================
// PATCH COMPANY
// Used for:
// - Edit company details
// - Activate company
// - Deactivate company
// ============================================================

export async function PATCH(
  request: Request,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    // --------------------------------------------------------
    // Authentication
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
    // Current user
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
    // Permission
    // --------------------------------------------------------

    if (currentUser.role !== "SUPERADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "You do not have permission to update companies",
        },
        { status: 403 }
      );
    }

    // --------------------------------------------------------
    // Check company
    // --------------------------------------------------------

    const existingCompany = await prisma.company.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        name: true,
        code: true,
        logo: true,
        email: true,
        phone: true,
        address: true,
        city: true,
        country: true,
        isActive: true,
        typeId: true,
      },
    });

    if (!existingCompany) {
      return NextResponse.json(
        {
          success: false,
          message: "Company not found",
        },
        { status: 404 }
      );
    }

    // --------------------------------------------------------
    // Read request
    // --------------------------------------------------------

    const contentType =
      request.headers.get("content-type") || "";

    let body: Record<string, any> = {};

    if (contentType.includes("application/json")) {
      body = await request.json();
    } else if (
      contentType.includes("multipart/form-data")
    ) {
      const formData = await request.formData();

      formData.forEach((value, key) => {
        body[key] = value;
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          message: "Unsupported request format",
        },
        { status: 415 }
      );
    }

    // ========================================================
    // STATUS ONLY
    // ========================================================

    if (
      typeof body.isActive !== "undefined" &&
      Object.keys(body).every(
        (key) => key === "isActive"
      )
    ) {
      const isActive =
        body.isActive === true ||
        body.isActive === "true";

      const updatedCompany =
        await prisma.company.update({
          where: {
            id,
          },

          data: {
            isActive,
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

            users: {
              select: {
                id: true,
                role: true,
                isActive: true,
                createdAt: true,

                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
              },

              orderBy: {
                createdAt: "asc",
              },
            },

            _count: {
              select: {
                users: true,
              },
            },
          },
        });

      return NextResponse.json({
        success: true,
        message: isActive
          ? "Company activated successfully"
          : "Company deactivated successfully",
        company: updatedCompany,
      });
    }

    // ========================================================
    // FULL COMPANY UPDATE
    // ========================================================

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : existingCompany.name;

    const code =
      typeof body.code === "string"
        ? body.code.trim().toUpperCase()
        : existingCompany.code;

    const typeId =
      typeof body.typeId === "string" &&
      body.typeId.trim()
        ? body.typeId.trim()
        : existingCompany.typeId;

    const email =
      typeof body.email === "string"
        ? body.email.trim() || null
        : existingCompany.email;

    const phone =
      typeof body.phone === "string"
        ? body.phone.trim() || null
        : existingCompany.phone;

    const address =
      typeof body.address === "string"
        ? body.address.trim() || null
        : existingCompany.address;

    const city =
      typeof body.city === "string"
        ? body.city.trim() || null
        : existingCompany.city;

    const country =
      typeof body.country === "string"
        ? body.country.trim()
        : existingCompany.country;

    let isActive = existingCompany.isActive;

    if (typeof body.isActive !== "undefined") {
      isActive =
        body.isActive === true ||
        body.isActive === "true";
    }

    // --------------------------------------------------------
    // Validation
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
    // Check company type
    // --------------------------------------------------------

    const companyType =
      await prisma.companyType.findUnique({
        where: {
          id: typeId,
        },
        select: {
          id: true,
        },
      });

    if (!companyType) {
      return NextResponse.json(
        {
          success: false,
          message: "Selected company type was not found",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // Check duplicate code
    // --------------------------------------------------------

    const duplicateCode =
      await prisma.company.findFirst({
        where: {
          code,
          NOT: {
            id,
          },
        },
        select: {
          id: true,
        },
      });

    if (duplicateCode) {
      return NextResponse.json(
        {
          success: false,
          message: "Another company already uses this code",
        },
        { status: 409 }
      );
    }

    // --------------------------------------------------------
    // Update
    // --------------------------------------------------------

    const updatedCompany =
      await prisma.company.update({
        where: {
          id,
        },

        data: {
          name,
          code,
          typeId,
          email,
          phone,
          address,
          city,
          country,
          isActive,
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

          users: {
            select: {
              id: true,
              role: true,
              isActive: true,
              createdAt: true,

              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },

            orderBy: {
              createdAt: "asc",
            },
          },

          _count: {
            select: {
              users: true,
            },
          },
        },
      });

    return NextResponse.json({
      success: true,
      message: "Company updated successfully",
      company: updatedCompany,
    });
  } catch (error: any) {
    console.error("PATCH COMPANY ERROR:", error);

    // Prisma unique constraint
    if (error?.code === "P2002") {
      return NextResponse.json(
        {
          success: false,
          message:
            "A company with this code already exists",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update company",
      },
      { status: 500 }
    );
  }
}

// ============================================================
// DELETE COMPANY
// ============================================================

export async function DELETE(
  _request: Request,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    // --------------------------------------------------------
    // Authentication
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
    // Current user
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
    // Permission
    // --------------------------------------------------------

    if (currentUser.role !== "SUPERADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "You do not have permission to delete companies",
        },
        { status: 403 }
      );
    }

    // --------------------------------------------------------
    // Check company
    // --------------------------------------------------------

    const company =
      await prisma.company.findUnique({
        where: {
          id,
        },

        select: {
          id: true,
          name: true,
          isActive: true,

          _count: {
            select: {
              users: true,
            },
          },
        },
      });

    if (!company) {
      return NextResponse.json(
        {
          success: false,
          message: "Company not found",
        },
        { status: 404 }
      );
    }

    // --------------------------------------------------------
    // Do NOT delete company with users
    // --------------------------------------------------------

    if (company._count.users > 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This company cannot be deleted because users are assigned to it. Deactivate the company instead.",
        },
        { status: 409 }
      );
    }

    // --------------------------------------------------------
    // Delete
    // --------------------------------------------------------

    await prisma.company.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Company deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE COMPANY ERROR:", error);

    if (error?.code === "P2003") {
      return NextResponse.json(
        {
          success: false,
          message:
            "This company cannot be deleted because other records depend on it. Deactivate the company instead.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete company",
      },
      { status: 500 }
    );
  }
}