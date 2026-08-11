
"use server";

import { createClient } from "@supabase/supabase-js";

import prisma from "@/lib/db";
import {
  requireUserManager,
  type Role,
} from "@/lib/auth/authorization";

const ADMIN_CREATABLE_ROLES: Role[] = [
  "MANAGER",
  "CASHIER",
  "STAFF",
  "INVENTORY",
];

const SUPERADMIN_CREATABLE_ROLES: Role[] = [
  "ADMIN",
  "MANAGER",
  "CASHIER",
  "STAFF",
  "INVENTORY",
];

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
  role: Role;
}) {
  const currentUser =
    await requireUserManager();

  const name = input.name.trim();
  const email = input.email
    .trim()
    .toLowerCase();

  if (!name) {
    throw new Error("NAME_REQUIRED");
  }

  if (!email) {
    throw new Error("EMAIL_REQUIRED");
  }

  if (input.password.length < 8) {
    throw new Error(
      "PASSWORD_TOO_SHORT"
    );
  }

  /*
   * SUPERADMIN and ADMIN have different
   * creation permissions.
   */
  const allowedRoles =
    currentUser.role === "SUPERADMIN"
      ? SUPERADMIN_CREATABLE_ROLES
      : ADMIN_CREATABLE_ROLES;

  if (
    !allowedRoles.includes(input.role)
  ) {
    throw new Error(
      "ROLE_NOT_ALLOWED"
    );
  }

  /*
   * Prevent duplicate application users.
   */
  const existingUser =
    await prisma.user.findUnique({
      where: {
        email,
      },
    });

  if (existingUser) {
    throw new Error(
      "USER_ALREADY_EXISTS"
    );
  }

  const serviceRoleKey =
    process.env
      .SUPABASE_SERVICE_ROLE_KEY;

  const supabaseUrl =
    process.env
      .NEXT_PUBLIC_SUPABASE_URL;

  if (!serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY_MISSING"
    );
  }

  if (!supabaseUrl) {
    throw new Error(
      "SUPABASE_URL_MISSING"
    );
  }

  const supabaseAdmin =
    createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

  /*
   * Create Supabase Auth account.
   *
   * Email verification is disabled because
   * email_confirm is explicitly true.
   */
  const {
    data: authData,
    error: authError,
  } =
    await supabaseAdmin.auth.admin.createUser(
      {
        email,
        password: input.password,
        email_confirm: true,
        user_metadata: {
          name,
        },
      }
    );

  if (
    authError ||
    !authData.user
  ) {
    throw new Error(
      authError?.message ??
        "AUTH_USER_CREATION_FAILED"
    );
  }

  const supabaseId =
    authData.user.id;

  try {
    const user =
      await prisma.user.create({
        data: {
          supabaseId,
          email,
          name,
          role: input.role,
          isActive: true,
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      });

    return {
      success: true,
      user,
    };
  } catch (error) {
    /*
     * Roll back Auth if Prisma fails.
     */
    await supabaseAdmin.auth.admin.deleteUser(
      supabaseId
    );

    console.error(
      "Prisma user creation failed:",
      error
    );

    throw new Error(
      "APPLICATION_USER_CREATION_FAILED"
    );
  }
}



import { revalidatePath } from "next/cache";
/*
|--------------------------------------------------------------------------
| Deactivate User
|--------------------------------------------------------------------------
|
| Security rules:
|
| SUPERADMIN:
|   - Can deactivate ADMIN and lower roles
|   - Cannot deactivate itself
|   - Cannot deactivate another SUPERADMIN
|
| ADMIN:
|   - Can deactivate MANAGER/CASHIER/STAFF/INVENTORY
|   - Cannot deactivate SUPERADMIN
|   - Cannot deactivate another ADMIN
|   - Cannot deactivate itself
|
|--------------------------------------------------------------------------
*/

export async function deactivateUser(
  targetUserId: string
) {
  /*
   * IMPORTANT:
   *
   * This checks authentication + active account +
   * SUPERADMIN/ADMIN permission on the SERVER.
   */
  const currentUser =
    await requireUserManager();

  /*
   * Do not allow empty IDs.
   */
  if (!targetUserId) {
    throw new Error(
      "INVALID_USER_ID"
    );
  }

  /*
   * Never allow a user to deactivate
   * their own account.
   */
  if (
    targetUserId ===
    currentUser.id
  ) {
    throw new Error(
      "CANNOT_DEACTIVATE_SELF"
    );
  }

  /*
   * Find target user.
   */
  const targetUser =
    await prisma.user.findUnique({
      where: {
        id: targetUserId,
      },

      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
      },
    });

  if (!targetUser) {
    throw new Error(
      "USER_NOT_FOUND"
    );
  }

  /*
   * SUPERADMIN cannot be deactivated
   * by this action.
   *
   * Even another SUPERADMIN cannot
   * deactivate a SUPERADMIN.
   */
  if (
    targetUser.role ===
    "SUPERADMIN"
  ) {
    throw new Error(
      "CANNOT_DEACTIVATE_SUPERADMIN"
    );
  }

  /*
   * ADMIN can only manage lower-level
   * employees.
   */
  if (
    currentUser.role ===
      "ADMIN" &&
    targetUser.role ===
      "ADMIN"
  ) {
    throw new Error(
      "CANNOT_DEACTIVATE_ADMIN"
    );
  }

  /*
   * Already inactive.
   */
  if (!targetUser.isActive) {
    return {
      success: true,
      message:
        "User is already inactive.",
    };
  }

  /*
   * IMPORTANT:
   *
   * Do both operations in one transaction:
   *
   * 1. Disable account
   * 2. Revoke ALL application sessions
   *
   * This guarantees the target cannot continue
   * using an existing application session.
   */
  await prisma.$transaction([
    prisma.user.update({
      where: {
        id: targetUser.id,
      },

      data: {
        isActive: false,
      },
    }),

    prisma.userSession.updateMany({
      where: {
        userId: targetUser.id,
        revokedAt: null,
      },

      data: {
        revokedAt: new Date(),
      },
    }),
  ]);

  /*
   * Refresh the user management page.
   */
  revalidatePath(
    "/admin/users"
  );

  return {
    success: true,
    message:
      "User deactivated successfully.",
  };
}

/*
|--------------------------------------------------------------------------
| Activate User
|--------------------------------------------------------------------------
|
| Security rules:
|
| Only SUPERADMIN and ADMIN can activate users.
|
| SUPERADMIN:
|   - Can activate ADMIN and lower roles
|
| ADMIN:
|   - Can activate lower roles
|   - Cannot activate another ADMIN
|   - Cannot change SUPERADMIN
|
|--------------------------------------------------------------------------
*/

export async function activateUser(
  targetUserId: string
) {
  const currentUser =
    await requireUserManager();

  if (!targetUserId) {
    throw new Error(
      "INVALID_USER_ID"
    );
  }

  const targetUser =
    await prisma.user.findUnique({
      where: {
        id: targetUserId,
      },

      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
      },
    });

  if (!targetUser) {
    throw new Error(
      "USER_NOT_FOUND"
    );
  }

  /*
   * SUPERADMIN accounts cannot be
   * modified through this user-management
   * action.
   */
  if (
    targetUser.role ===
    "SUPERADMIN"
  ) {
    throw new Error(
      "CANNOT_MODIFY_SUPERADMIN"
    );
  }

  /*
   * ADMIN cannot modify another ADMIN.
   */
  if (
    currentUser.role ===
      "ADMIN" &&
    targetUser.role ===
      "ADMIN"
  ) {
    throw new Error(
      "CANNOT_MODIFY_ADMIN"
    );
  }

  /*
   * Already active.
   */
  if (targetUser.isActive) {
    return {
      success: true,
      message:
        "User is already active.",
    };
  }

  /*
   * Activate account.
   *
   * We intentionally DO NOT create a session
   * here.
   *
   * The user must log in normally.
   */
  await prisma.user.update({
    where: {
      id: targetUser.id,
    },

    data: {
      isActive: true,
    },
  });

  revalidatePath(
    "/admin/users"
  );

  return {
    success: true,
    message:
      "User activated successfully.",
  };
}
