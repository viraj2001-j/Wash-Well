import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/authorization";
import  prisma  from "@/lib/db";

const ALL_ROLES = [
  "SUPERADMIN",
  "ADMIN",
  "MANAGER",
  "CASHIER",
  "STAFF",
  "INVENTORY",
] as const;

type Role = (typeof ALL_ROLES)[number];

function canCreateRole(
  creatorRole: Role,
  requestedRole: Role
): boolean {
  // SUPERADMIN can create any role
  if (creatorRole === "SUPERADMIN") {
    return true;
  }

  // ADMIN can create these roles only
  if (creatorRole === "ADMIN") {
    return [
      "MANAGER",
      "CASHIER",
      "STAFF",
      "INVENTORY",
    ].includes(requestedRole);
  }

  return false;
}

export async function POST(request: Request) {
  try {
    // --------------------------------------------------
    // 1. Check authenticated user
    // --------------------------------------------------

    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    // --------------------------------------------------
    // 2. Check account is active
    // --------------------------------------------------

    if (!currentUser.isActive) {
      return NextResponse.json(
        {
          error: "Your account is disabled.",
        },
        {
          status: 403,
        }
      );
    }

    // --------------------------------------------------
    // 3. Check creator role
    // --------------------------------------------------

    if (
      currentUser.role !== "ADMIN" &&
      currentUser.role !== "SUPERADMIN"
    ) {
      return NextResponse.json(
        {
          error: "You do not have permission to create users.",
        },
        {
          status: 403,
        }
      );
    }

    // --------------------------------------------------
    // 4. Read request body
    // --------------------------------------------------

    const body = await request.json();

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password =
      typeof body.password === "string"
        ? body.password
        : "";

    const requestedRole = body.role as Role;

    // --------------------------------------------------
    // 5. Validate basic fields
    // --------------------------------------------------

    if (!name) {
      return NextResponse.json(
        {
          error: "Name is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!email) {
      return NextResponse.json(
        {
          error: "Email is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!password || password.length < 8) {
      return NextResponse.json(
        {
          error: "Password must contain at least 8 characters.",
        },
        {
          status: 400,
        }
      );
    }

    if (!ALL_ROLES.includes(requestedRole)) {
      return NextResponse.json(
        {
          error: "Invalid role.",
        },
        {
          status: 400,
        }
      );
    }

    // --------------------------------------------------
    // 6. Check whether creator can create this role
    // --------------------------------------------------

    if (!canCreateRole(currentUser.role, requestedRole)) {
      return NextResponse.json(
        {
          error: "You cannot create a user with this role.",
        },
        {
          status: 403,
        }
      );
    }

    // --------------------------------------------------
    // 7. Check Prisma database for duplicate email
    // --------------------------------------------------

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          error: "A user with this email already exists.",
        },
        {
          status: 409,
        }
      );
    }

    // --------------------------------------------------
    // 8. Create Supabase Auth user
    // --------------------------------------------------

    const supabaseAdmin = createAdminClient();

    const {
      data: authData,
      error: authError,
    } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,

      email_confirm: true,

      user_metadata: {
        name,
      },
    });

    if (authError || !authData.user) {
      console.error("Supabase user creation failed:", authError);

      return NextResponse.json(
        {
          error: "Unable to create authentication account.",
        },
        {
          status: 500,
        }
      );
    }

    // --------------------------------------------------
    // 9. Create Prisma user
    // --------------------------------------------------

    try {
      const dbUser = await prisma.user.create({
        data: {
          supabaseId: authData.user.id,
          email,
          name,
          role: requestedRole,
          isActive: true,
        },
      });

      return NextResponse.json(
        {
          success: true,
          user: {
            id: dbUser.id,
            email: dbUser.email,
            name: dbUser.name,
            role: dbUser.role,
            isActive: dbUser.isActive,
          },
        },
        {
          status: 201,
        }
      );
    } catch (databaseError) {
      console.error(
        "Prisma user creation failed:",
        databaseError
      );

      // ------------------------------------------------
      // 10. Roll back Supabase Auth user
      // ------------------------------------------------

      await supabaseAdmin.auth.admin.deleteUser(
        authData.user.id
      );

      return NextResponse.json(
        {
          error: "Unable to create application user.",
        },
        {
          status: 500,
        }
      );
    }
  } catch (error) {
    console.error("Create user API error:", error);

    return NextResponse.json(
      {
        error: "Internal server error.",
      },
      {
        status: 500,
      }
    );
  }
}