
"use server";

import { createClient } from "@supabase/supabase-js";

import prisma from "@/lib/db";
import {
  requireUserManager,
  requireSuperAdmin,
  type Role,
} from "@/lib/auth/authorization";

const ADMIN_CREATABLE_ROLES: Role[] = [
  "MANAGER",
  "CASHIER",
  "STAFF",
  "INVENTORY",
  "REP",
];

const SUPERADMIN_CREATABLE_ROLES: Role[] = [
  "ADMIN",
  "MANAGER",
  "CASHIER",
  "STAFF",
  "INVENTORY",
  "REP",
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

    prisma.companyUser.updateMany({
      where: {
        userId: targetUser.id,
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
  await prisma.$transaction([
    prisma.user.update({
      where: {
        id: targetUser.id,
      },

      data: {
        isActive: true,
      },
    }),

    prisma.companyUser.updateMany({
      where: {
        userId: targetUser.id,
      },

      data: {
        isActive: true,
      },
    }),
  ]);

  revalidatePath(
    "/admin/users"
  );

  return {
    success: true,
    message:
      "User activated successfully.",
  };
}

/**
 * Generate a secure random password.
 */
function generateRandomPassword(length = 12): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
  let pass = "";
  for (let i = 0; i < length; i++) {
    pass += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pass;
}

/**
 * Reset a Company Admin's password (SuperAdmin only).
 * Generates a temporary password and sets mustChangePassword = true.
 */
export async function resetCompanyAdminPassword(input: {
  userId: string;
  companyId?: string;
}) {
  const currentUser = await requireSuperAdmin();

  const user = await prisma.user.findUnique({
    where: { id: input.userId },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!serviceRoleKey || !supabaseUrl) {
    throw new Error("SUPABASE_CONFIG_MISSING");
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const temporaryPassword = generateRandomPassword();

  const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(
    user.supabaseId,
    {
      password: temporaryPassword,
      email_confirm: true,
    }
  );

  if (authError) {
    throw new Error(`PASSWORD_RESET_FAILED: ${authError.message}`);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { mustChangePassword: true },
  });

  const { recordAuditLog } = await import("@/lib/audit/audit-logger");
  await recordAuditLog({
    actorUserId: currentUser.id,
    companyId: input.companyId || null,
    action: "PASSWORD_RESET",
    entity: "User",
    entityId: user.id,
    description: `Reset password for admin user ${user.email}`,
  });

  return {
    success: true,
    email: user.email,
    userEmail: user.email,
    name: user.name,
    temporaryPassword,
  };
}

/**
 * Update authenticated user's password and clear mustChangePassword flag.
 */
export async function changeOwnPassword(input: {
  newPassword: string;
}) {
  const newPassword = input.newPassword.trim();
  if (newPassword.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }

  const { requireUser } = await import("@/lib/auth/authorization");
  const user = await requireUser();

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!serviceRoleKey || !supabaseUrl) {
    throw new Error("SUPABASE_CONFIG_MISSING");
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(
    user.supabaseId,
    { password: newPassword }
  );

  if (authError) {
    throw new Error(`PASSWORD_CHANGE_FAILED: ${authError.message}`);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { mustChangePassword: false },
  });

  const { recordAuditLog } = await import("@/lib/audit/audit-logger");
  await recordAuditLog({
    actorUserId: user.id,
    action: "PASSWORD_CHANGED",
    entity: "User",
    entityId: user.id,
    description: `User ${user.email} successfully updated their temporary password`,
  });

  return { success: true };
}

// ============================================================
// COMPANY USER ADMIN MANAGEMENT - START
// Added for company admin update, delete and activate/deactivate
// ============================================================

/**
 * Update a Company Admin / User profile and role (SuperAdmin only).
 */
export async function updateCompanyAdmin(input: {
  companyId: string;
  userId: string;
  name: string;
  email: string;
  role: Role;
}) {
  const currentUser = await requireSuperAdmin();

  if (!input.companyId || !input.userId) {
    throw new Error("INVALID_PARAMETERS");
  }

  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  if (!name) {
    throw new Error("Name is required.");
  }
  if (!email) {
    throw new Error("Email is required.");
  }

  // Verify companyUser membership exists for this company
  const companyUser = await prisma.companyUser.findFirst({
    where: {
      userId: input.userId,
      companyId: input.companyId,
    },
    include: {
      user: true,
    },
  });

  if (!companyUser) {
    throw new Error("Company user not found for this company.");
  }

  const oldUser = companyUser.user;
  const oldRole = companyUser.role;

  // If email is changing, ensure no other user has this email
  if (email !== oldUser.email) {
    const existing = await prisma.user.findUnique({
      where: { email },
    });
    if (existing && existing.id !== input.userId) {
      throw new Error("An account with this email already exists.");
    }
  }

  // Update Supabase Auth email if changed
  if (email !== oldUser.email) {
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (serviceRoleKey && supabaseUrl) {
      const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      await supabaseAdmin.auth.admin.updateUserById(oldUser.supabaseId, {
        email,
        user_metadata: { name },
      });
    }
  }

  // Update database
  await prisma.$transaction([
    prisma.user.update({
      where: { id: input.userId },
      data: { name, email, role: input.role },
    }),
    prisma.companyUser.update({
      where: { id: companyUser.id },
      data: { role: input.role },
    }),
  ]);

  // Audit Log
  const { recordAuditLog } = await import("@/lib/audit/audit-logger");
  await recordAuditLog({
    actorUserId: currentUser.id,
    companyId: input.companyId,
    action: "UPDATE",
    entity: "CompanyUser",
    entityId: companyUser.id,
    description: `Updated company user profile for ${email}`,
    oldData: { name: oldUser.name, email: oldUser.email, role: oldRole },
    newData: { name, email, role: input.role },
  });

  revalidatePath("/admin/companies");

  return { success: true };
}

/**
 * Delete a Company Admin / User membership (SuperAdmin only).
 * Includes Last Admin Protection.
 */
export async function deleteCompanyAdmin(input: {
  companyId: string;
  userId: string;
}) {
  const currentUser = await requireSuperAdmin();

  if (!input.companyId || !input.userId) {
    throw new Error("INVALID_PARAMETERS");
  }

  const companyUser = await prisma.companyUser.findFirst({
    where: {
      userId: input.userId,
      companyId: input.companyId,
    },
    include: {
      user: true,
    },
  });

  if (!companyUser) {
    throw new Error("Company user not found for this company.");
  }

  // Last Admin Protection
  const activeAdminsCount = await prisma.companyUser.count({
    where: {
      companyId: input.companyId,
      role: { in: ["ADMIN", "SUPERADMIN"] },
      isActive: true,
    },
  });

  const isTargetAdmin =
    companyUser.role === "ADMIN" || companyUser.role === "SUPERADMIN";

  if (isTargetAdmin && companyUser.isActive && activeAdminsCount <= 1) {
    throw new Error("This company must have at least one active administrator.");
  }

  const targetUserId = companyUser.userId;
  const targetSupabaseId = companyUser.user.supabaseId;
  const targetEmail = companyUser.user.email;

  // Revoke any active user sessions
  await prisma.userSession.updateMany({
    where: { userId: targetUserId, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  // Delete CompanyUser record
  await prisma.companyUser.delete({
    where: { id: companyUser.id },
  });

  // Check if user has any other company memberships remaining
  const remainingMemberships = await prisma.companyUser.count({
    where: { userId: targetUserId },
  });

  if (remainingMemberships === 0) {
    // Delete application User record from database
    await prisma.user.delete({
      where: { id: targetUserId },
    });

    // Delete user from Supabase Auth so they can no longer sign in
    if (targetSupabaseId) {
      try {
        const { createAdminClient } = await import("@/lib/supabase/admin");
        const supabaseAdmin = createAdminClient();
        await supabaseAdmin.auth.admin.deleteUser(targetSupabaseId);
      } catch (supabaseError) {
        console.error("Failed to delete user from Supabase Auth:", supabaseError);
      }
    }
  }

  // Audit Log
  const { recordAuditLog } = await import("@/lib/audit/audit-logger");
  await recordAuditLog({
    actorUserId: currentUser.id,
    companyId: input.companyId,
    action: "DELETE",
    entity: "CompanyUser",
    entityId: companyUser.id,
    description: `Deleted company user membership for ${targetEmail}`,
    oldData: {
      userId: targetUserId,
      role: companyUser.role,
      email: targetEmail,
    },
  });

  revalidatePath("/admin/companies");

  return { success: true };
}

/**
 * Activate or Deactivate a Company Admin / User (SuperAdmin only).
 * Includes Last Active Admin Protection and Session Revocation.
 */
export async function toggleCompanyAdminStatus(input: {
  companyId: string;
  userId: string;
  isActive: boolean;
}) {
  const currentUser = await requireSuperAdmin();

  if (!input.companyId || !input.userId) {
    throw new Error("INVALID_PARAMETERS");
  }

  const companyUser = await prisma.companyUser.findFirst({
    where: {
      userId: input.userId,
      companyId: input.companyId,
    },
    include: {
      user: true,
    },
  });

  if (!companyUser) {
    throw new Error("Company user not found for this company.");
  }

  // Last Active Admin Protection when deactivating
  if (!input.isActive) {
    const isTargetAdmin =
      companyUser.role === "ADMIN" || companyUser.role === "SUPERADMIN";

    if (isTargetAdmin && companyUser.isActive) {
      const activeAdminsCount = await prisma.companyUser.count({
        where: {
          companyId: input.companyId,
          role: { in: ["ADMIN", "SUPERADMIN"] },
          isActive: true,
        },
      });

      if (activeAdminsCount <= 1) {
        throw new Error("This company must have at least one active administrator.");
      }
    }
  }

  // Toggle active status in transaction
  await prisma.$transaction([
    prisma.companyUser.update({
      where: { id: companyUser.id },
      data: { isActive: input.isActive },
    }),
    prisma.user.update({
      where: { id: input.userId },
      data: { isActive: input.isActive },
    }),
    // If deactivating, revoke active sessions
    ...(input.isActive
      ? []
      : [
          prisma.userSession.updateMany({
            where: {
              userId: input.userId,
              revokedAt: null,
            },
            data: {
              revokedAt: new Date(),
            },
          }),
        ]),
  ]);

  // Audit Log
  const { recordAuditLog } = await import("@/lib/audit/audit-logger");
  await recordAuditLog({
    actorUserId: currentUser.id,
    companyId: input.companyId,
    action: input.isActive ? "USER_ACTIVATED" : "USER_DEACTIVATED",
    entity: "CompanyUser",
    entityId: companyUser.id,
    description: `${
      input.isActive ? "Activated" : "Deactivated"
    } company user ${companyUser.user.email}`,
    oldData: { isActive: companyUser.isActive },
    newData: { isActive: input.isActive },
  });

  revalidatePath("/admin/companies");

  return { success: true };
}

// ============================================================
// COMPANY USER ADMIN MANAGEMENT - END
// ============================================================

