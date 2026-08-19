import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import prisma from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/authorization";

// ============================================================
// SUPABASE ADMIN CLIENT
// SERVER ONLY
// ============================================================

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

// ============================================================
// ROUTE CONTEXT
// ============================================================

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

// ============================================================
// POST
// CREATE COMPANY ADMIN
//
// POST /api/companies/[id]/admin
//
// Only SUPERADMIN can call this endpoint.
//
// The frontend must first generate a temporary password.
// The password is returned ONLY once after successful creation.
// ============================================================

export async function POST(
  request: Request,
  context: RouteContext
) {
  let createdSupabaseUserId: string | null = null;

  try {
    // ========================================================
    // 1. COMPANY ID
    // ========================================================

    const { id: companyId } = await context.params;

    if (!companyId) {
      return NextResponse.json(
        {
          success: false,
          message: "Company ID is required.",
        },
        { status: 400 }
      );
    }

    // ========================================================
    // 2. AUTHENTICATION
    // ========================================================

    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    // ========================================================
    // 3. SUPERADMIN ONLY
    // ========================================================

    if (currentUser.role !== "SUPERADMIN") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Only SUPERADMIN can create company administrators.",
        },
        { status: 403 }
      );
    }

// ============================================================
// COMPANY USER MANAGEMENT - START
// Add / Update / Delete / Activate / Deactivate
// ============================================================

    let body: {
      name?: unknown;
      email?: unknown;
      username?: unknown;
      phone?: unknown;
      dob?: unknown;
      role?: unknown;
      temporaryPassword?: unknown;
    };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body.",
        },
        { status: 400 }
      );
    }

    // ========================================================
    // 5. NORMALIZE VALUES
    // ========================================================

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const temporaryPassword =
      typeof body.temporaryPassword === "string"
        ? body.temporaryPassword.trim()
        : "";

    const username =
      typeof body.username === "string" && body.username.trim()
        ? body.username.trim()
        : null;

    const phone =
      typeof body.phone === "string" && body.phone.trim()
        ? body.phone.trim()
        : null;

    const dob =
      (typeof body.dob === "string" || typeof body.dob === "number" || body.dob instanceof Date)
        ? new Date(body.dob)
        : null;

    const rawRole = typeof body.role === "string" ? body.role.trim().toUpperCase() : "ADMIN";
    const allowedRoles = ["ADMIN", "MANAGER", "CASHIER", "STAFF", "INVENTORY", "REP"];
    const targetRole = (allowedRoles.includes(rawRole) ? rawRole : "ADMIN") as any;

    // ========================================================
    // 6. VALIDATION
    // ========================================================

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message: "Admin name is required.",
        },
        { status: 400 }
      );
    }

    if (name.length < 2) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Admin name must contain at least 2 characters.",
        },
        { status: 400 }
      );
    }

    if (!email) {
      return NextResponse.json(
        {
          success: false,
          message: "Admin email is required.",
        },
        { status: 400 }
      );
    }

    // Basic email validation
    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    // ========================================================
    // IMPORTANT
    //
    // Password MUST be generated from the UI first.
    // ========================================================

    if (!temporaryPassword) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please generate a temporary password before creating the admin.",
        },
        { status: 400 }
      );
    }

    if (temporaryPassword.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Temporary password must contain at least 8 characters.",
        },
        { status: 400 }
      );
    }

    // ========================================================
    // 7. FIND COMPANY
    // ========================================================

    const company =
      await prisma.company.findUnique({
        where: {
          id: companyId,
        },

        select: {
          id: true,
          name: true,
          code: true,
          slug: true,
          isActive: true,
        },
      });

    if (!company) {
      return NextResponse.json(
        {
          success: false,
          message: "Company not found.",
        },
        { status: 404 }
      );
    }

    // ========================================================
    // 8. COMPANY MUST BE ACTIVE
    // ========================================================

    if (!company.isActive) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This company is inactive. Activate the company before adding an administrator.",
        },
        { status: 400 }
      );
    }

    // ========================================================
    // 9. CHECK EMAIL IN PRISMA
    // ========================================================

    const existingUser =
      await prisma.user.findUnique({
        where: {
          email,
        },

        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
        },
      });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A user with this email already exists.",
        },
        { status: 409 }
      );
    }

    // ========================================================
    // 10. CHECK SUPABASE AUTH
    //
    // Supabase doesn't provide a simple "get by email"
    // endpoint in all SDK versions, so we search users.
    //
    // This protects against an Auth user existing without
    // a corresponding Prisma User.
    // ========================================================

    let existingAuthUser: {
      id: string;
      email?: string;
    } | null = null;

    try {
      let page = 1;
      const perPage = 1000;

      while (true) {
        const {
          data,
          error,
        } =
          await supabaseAdmin.auth.admin.listUsers({
            page,
            perPage,
          });

        if (error) {
          console.error(
            "SUPABASE LIST USERS ERROR:",
            error
          );

          return NextResponse.json(
            {
              success: false,
              message:
                "Unable to verify the authentication account.",
            },
            { status: 500 }
          );
        }

        const found = data.users.find(
          (authUser) =>
            authUser.email?.toLowerCase() === email
        );

        if (found) {
          existingAuthUser = {
            id: found.id,
            email: found.email,
          };

          break;
        }

        if (
          data.users.length < perPage
        ) {
          break;
        }

        page++;
      }
    } catch (authLookupError) {
      console.error(
        "SUPABASE AUTH LOOKUP ERROR:",
        authLookupError
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to verify the authentication account.",
        },
        { status: 500 }
      );
    }

    let authUserId: string = "";

    if (existingAuthUser) {
      const { data: updatedAuthData, error: updateAuthError } =
        await supabaseAdmin.auth.admin.updateUserById(existingAuthUser.id, {
          password: temporaryPassword,
          email_confirm: true,
          user_metadata: {
            name,
            role: targetRole,
            companyId: company.id,
            companyCode: company.code,
          },
        });

      if (updateAuthError || !updatedAuthData.user) {
        console.error("SUPABASE UPDATE ADMIN AUTH ERROR:", updateAuthError);
        return NextResponse.json(
          {
            success: false,
            message: updateAuthError?.message || "Failed to update authentication account.",
          },
          { status: 500 }
        );
      }

      authUserId = updatedAuthData.user.id;
    } else {
      const { data: authData, error: authError } =
        await supabaseAdmin.auth.admin.createUser({
          email,
          password: temporaryPassword,
          email_confirm: true,
          user_metadata: {
            name,
            role: targetRole,
            companyId: company.id,
            companyCode: company.code,
          },
        });

      if (authError || !authData.user) {
        console.error("SUPABASE CREATE ADMIN ERROR:", authError);
        return NextResponse.json(
          {
            success: false,
            message: authError?.message || "Failed to create authentication account.",
          },
          { status: 500 }
        );
      }

      authUserId = authData.user.id;
    }

    createdSupabaseUserId = authUserId;

    // ========================================================
    // 12. CREATE PRISMA USER + COMPANY USER
    // ========================================================

    try {
      const result =
        await prisma.$transaction(
          async (tx) => {
            // ------------------------------------------------
            // Create application user
            // ------------------------------------------------

            const user =
              await (tx as any).user.create({
                data: {
                  supabaseId: authUserId,

                  email,

                  name,

                  username: username || undefined,

                  phone: phone || undefined,

                  dob: dob || undefined,

                  role: targetRole,

                  isActive: true,

                  // The admin must change the temporary
                  // password after first login.
                  mustChangePassword: true,
                },
              });

            // ------------------------------------------------
            // Connect user to company
            // ------------------------------------------------

            const companyUser =
              await (tx as any).companyUser.create({
                data: {
                  userId: user.id,

                  companyId: company.id,

                  role: targetRole,

                  isActive: true,
                },
              });

            return {
              user,
              companyUser,
            };
          }
        );

      // Audit Log
      try {
        const { recordAuditLog } = await import("@/lib/audit/audit-logger");
        await recordAuditLog({
          actorUserId: currentUser.id,
          companyId: company.id,
          action: "CREATE",
          entity: "CompanyUser",
          entityId: result.companyUser.id,
          description: `Created company user ${email} with role ${targetRole}`,
          newData: { name, email, role: targetRole },
        });
      } catch (auditErr) {
        console.error("Audit log creation error:", auditErr);
      }

// ============================================================
// COMPANY USER MANAGEMENT - END
// ============================================================

      // ======================================================
      // 13. SUCCESS
      // ======================================================

      return NextResponse.json(
        {
          success: true,

          message:
            "Company administrator created successfully.",

          admin: {
            id: result.user.id,
            name: result.user.name,
            email: result.user.email,
            role: result.user.role,
            isActive: result.user.isActive,
            mustChangePassword:
              result.user.mustChangePassword,
          },

          company: {
            id: company.id,
            name: company.name,
            code: company.code,
            slug: company.slug,
          },

          // ==================================================
          // SECURITY
          //
          // This password is returned ONLY at creation time.
          // Do NOT store it in Prisma.
          // ==================================================

          temporaryPassword,
        },

        {
          status: 201,
        }
      );
    } catch (databaseError) {
      console.error(
        "DATABASE CREATE ADMIN ERROR:",
        databaseError
      );

      // ======================================================
      // DATABASE FAILED
      //
      // Remove Supabase Auth user so we don't create an
      // orphaned authentication account.
      // ======================================================

      if (createdSupabaseUserId) {
        try {
          const {
            error: cleanupError,
          } =
            await supabaseAdmin.auth.admin.deleteUser(
              createdSupabaseUserId
            );

          if (cleanupError) {
            console.error(
              "SUPABASE USER CLEANUP ERROR:",
              cleanupError
            );
          }
        } catch (cleanupError) {
          console.error(
            "FAILED TO CLEAN UP SUPABASE USER:",
            cleanupError
          );
        }
      }

      return NextResponse.json(
        {
          success: false,
          message:
            "Failed to create company administrator.",
        },
        { status: 500 }
      );
    }
  } catch (error: unknown) {
    console.error(
      "CREATE COMPANY ADMIN ERROR:",
      error
    );

    // ========================================================
    // FINAL SAFETY CLEANUP
    // ========================================================

    if (createdSupabaseUserId) {
      try {
        await supabaseAdmin.auth.admin.deleteUser(
          createdSupabaseUserId
        );
      } catch (cleanupError) {
        console.error(
          "FINAL SUPABASE CLEANUP ERROR:",
          cleanupError
        );
      }
    }

    // ========================================================
    // PRISMA UNIQUE ERROR
    // ========================================================

    const err = error as { code?: string };
    if (err?.code === "P2002") {
      return NextResponse.json(
        {
          success: false,
          message:
            "A user with this email already exists.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          "Internal server error while creating company administrator.",
      },
      { status: 500 }
    );
  }
}