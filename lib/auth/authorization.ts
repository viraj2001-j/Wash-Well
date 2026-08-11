
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import prisma from "@/lib/db";
import { getAppSession } from "@/lib/auth/session";

/*
|--------------------------------------------------------------------------
| Roles
|--------------------------------------------------------------------------
*/

export const ROLES = [
  "SUPERADMIN",
  "ADMIN",
  "MANAGER",
  "CASHIER",
  "STAFF",
  "INVENTORY",
] as const;

export type Role =
  (typeof ROLES)[number];

/*
|--------------------------------------------------------------------------
| Manager roles
|--------------------------------------------------------------------------
|
| Only these two roles can access user management.
|
*/

export type ManagerRole =
  | "SUPERADMIN"
  | "ADMIN";

/*
|--------------------------------------------------------------------------
| Manager user
|--------------------------------------------------------------------------
|
| This is intentionally narrower than Prisma's
| full User role type.
|
*/

export type ManagerUser = {
  id: string;
  supabaseId: string;
  email: string;
  name: string | null;

  role: ManagerRole;

  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
};

/*
|--------------------------------------------------------------------------
| Get Supabase authenticated user
|--------------------------------------------------------------------------
*/

async function getSupabaseUser() {
  const cookieStore =
    await cookies();

  const supabase =
    createServerClient(
      process.env
        .NEXT_PUBLIC_SUPABASE_URL!,
      process.env
        .NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },

          setAll(cookiesToSet) {
            /*
             * Supabase session refresh is
             * handled by middleware.
             */
          },
        },
      }
    );

  const {
    data: {
      user,
    },
    error,
  } =
    await supabase.auth.getUser();

  if (
    error ||
    !user
  ) {
    return null;
  }

  return user;
}

/*
|--------------------------------------------------------------------------
| Get current application user
|--------------------------------------------------------------------------
*/

export async function getCurrentUser() {
  /*
   * 1. Check Supabase authentication.
   */
  const supabaseUser =
    await getSupabaseUser();

  if (!supabaseUser) {
    return null;
  }

  /*
   * 2. Check our application session.
   */
  const session =
    await getAppSession();

  if (!session) {
    return null;
  }

  /*
   * 3. Make sure the application session
   * belongs to the authenticated Supabase user.
   */
  if (
    session.user.supabaseId !==
    supabaseUser.id
  ) {
    return null;
  }

  /*
   * 4. Account must be active.
   */
  if (
    !session.user.isActive
  ) {
    return null;
  }

  return session.user;
}

/*
|--------------------------------------------------------------------------
| Require authenticated user
|--------------------------------------------------------------------------
*/

export async function requireUser() {
  const user =
    await getCurrentUser();

  if (!user) {
    redirect(
      "/login?reason=session_expired"
    );
  }

  return user;
}

/*
|--------------------------------------------------------------------------
| Require specific roles
|--------------------------------------------------------------------------
*/

export async function requireRole(
  allowedRoles: Role[]
) {
  const user =
    await requireUser();

  if (
    !allowedRoles.includes(
      user.role as Role
    )
  ) {
    redirect(
      "/unauthorized"
    );
  }

  return user;
}

/*
|--------------------------------------------------------------------------
| SUPERADMIN only
|--------------------------------------------------------------------------
*/

export async function requireSuperAdmin() {
  const user =
    await requireUser();

  if (
    user.role !==
    "SUPERADMIN"
  ) {
    redirect(
      "/unauthorized"
    );
  }

  return user;
}

/*
|--------------------------------------------------------------------------
| ADMIN + SUPERADMIN
|--------------------------------------------------------------------------
*/

export async function requireAdmin() {
  const user =
    await requireUser();

  if (
    user.role !== "SUPERADMIN" &&
    user.role !== "ADMIN"
  ) {
    redirect(
      "/unauthorized"
    );
  }

  return user;
}

/*
|--------------------------------------------------------------------------
| USER MANAGEMENT
|--------------------------------------------------------------------------
|
| This function has an explicit return type.
|
| Therefore TypeScript knows:
|
| currentUser.role
|
| is ONLY:
|
| SUPERADMIN | ADMIN
|
*/

export async function requireUserManager(): Promise<{
  id: string;
  supabaseId: string;
  email: string;
  name: string | null;
  role: "SUPERADMIN" | "ADMIN";
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}> {
  const user = await requireUser();

  if (
    user.role !== "SUPERADMIN" &&
    user.role !== "ADMIN"
  ) {
    redirect("/unauthorized");
  }

  return user as {
    id: string;
    supabaseId: string;
    email: string;
    name: string | null;
    role: "SUPERADMIN" | "ADMIN";
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  };
}

/*
|--------------------------------------------------------------------------
| INVENTORY ACCESS
|--------------------------------------------------------------------------
*/

export async function requireInventoryAccess() {
  return requireRole([
    "SUPERADMIN",
    "ADMIN",
    "MANAGER",
    "INVENTORY",
  ]);
}

/*
|--------------------------------------------------------------------------
| MANAGEMENT ACCESS
|--------------------------------------------------------------------------
*/

export async function requireManagerAccess() {
  return requireRole([
    "SUPERADMIN",
    "ADMIN",
    "MANAGER",
  ]);
}
