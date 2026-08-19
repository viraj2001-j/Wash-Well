import prisma from "@/lib/db";
import { Role, Prisma } from "@/app/generated/prisma/client";
import { createClient } from "@supabase/supabase-js";
import { recordAuditLog } from "@/lib/audit/audit-logger";
import {
  authorizeCompanyAccess,
  assertMemberBelongsToCompany,
} from "./authorization";
import {
  validateCompanyUserRole,
  validateEmail,
  validatePassword,
} from "./validation";
import type {
  CreateCompanyUserInput,
  UpdateCompanyUserInput,
  CompanyUserFilter,
} from "./types";

// ============================================================
// COMPANY MEMBERS - START
// Responsibility: Encapsulates database and Supabase Auth operations
// ============================================================

export async function listCompanyUsers(
  companySlug: string,
  filter?: CompanyUserFilter
) {
  const { company } = await authorizeCompanyAccess(companySlug, [
    Role.SUPERADMIN,
    Role.ADMIN,
    Role.MANAGER,
  ]);

  const page = Math.max(1, filter?.page || 1);
  const limit = Math.min(100, Math.max(1, filter?.limit || 50));
  const skip = (page - 1) * limit;

  const whereClause: Prisma.CompanyUserWhereInput = {
    companyId: company.id,
  };

  if (filter?.role && filter.role !== "ALL") {
    const uppercaseRole = filter.role.trim().toUpperCase();
    if (uppercaseRole !== "ALL") {
      whereClause.role = uppercaseRole as Role;
    }
  }

  if (filter?.status && filter.status !== "ALL") {
    const statusUpper = filter.status.trim().toUpperCase();
    if (statusUpper === "ACTIVE") {
      whereClause.isActive = true;
    } else if (statusUpper === "INACTIVE") {
      whereClause.isActive = false;
    }
  }

  if (filter?.search && filter.search.trim()) {
    const query = filter.search.trim();
    whereClause.user = {
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { email: { contains: query, mode: "insensitive" } },
        { username: { contains: query, mode: "insensitive" } },
        { phone: { contains: query, mode: "insensitive" } },
        { nationalId: { contains: query, mode: "insensitive" } },
      ],
    };
  }

  const total = await prisma.companyUser.count({
    where: whereClause,
  });

  const members = await prisma.companyUser.findMany({
    where: whereClause,
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          username: true,
          nationalId: true,
          employeeId: true,
          phone: true,
          workPhone: true,
          salary: true,
          commissionRate: true,
          commissionType: true,
          address1: true,
          address2: true,
          city: true,
          postalCode: true,
          country: true,
          province: true,
          latitude: true,
          longitude: true,
          bankAccountName: true,
          bankAccountNumber: true,
          bankAccountType: true,
          bankName: true,
          bankBranch: true,
          ifscCode: true,
          swiftCode: true,
          notes: true,
          termsAccepted: true,
          termsAcceptedAt: true,
          role: true,
          isActive: true,
          mustChangePassword: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    skip,
    take: limit,
  });

  return {
    members,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getCompanyUserById(
  companySlug: string,
  memberId: string
) {
  const { company } = await authorizeCompanyAccess(companySlug, [
    Role.SUPERADMIN,
    Role.ADMIN,
    Role.MANAGER,
    Role.STAFF,
    Role.CASHIER,
    Role.INVENTORY,
    Role.REP,
  ]);

  const member = await prisma.companyUser.findFirst({
    where: {
      companyId: company.id,
      OR: [{ id: memberId }, { userId: memberId }],
    },
    include: {
      user: {
        include: {
          customerTags: {
            include: { tag: true },
          },
          routes: {
            include: { route: true },
          },
        },
      },
    },
  });

  if (!member) {
    throw new Error("COMPANY_USER_NOT_FOUND: Member not found in this company.");
  }

  return member;
}

export async function createCompanyUser(
  companySlug: string,
  input: CreateCompanyUserInput
) {
  const { company, user: currentUser } = await authorizeCompanyAccess(
    companySlug,
    [Role.SUPERADMIN, Role.ADMIN]
  );

  const name = typeof input.name === "string" ? input.name.trim() : "";
  const username = typeof input.username === "string" && input.username.trim() ? input.username.trim() : null;
  const email = validateEmail(input.email);
  const phone = typeof input.phone === "string" && input.phone.trim() ? input.phone.trim() : null;
  const temporaryPassword = validatePassword(input.temporaryPassword);
  const role = validateCompanyUserRole(input.role);

  const employeeId = typeof input.employeeId === "string" && input.employeeId.trim() ? input.employeeId.trim() : null;
  const mustChangePassword = input.mustChangePassword !== false;

  // Check duplicate email or username
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: username ? [{ email }, { username }] : [{ email }],
    },
  });

  if (existingUser) {
    if (existingUser.email === email) {
      const existingCompanyUser = await prisma.companyUser.findUnique({
        where: {
          userId_companyId: {
            userId: existingUser.id,
            companyId: company.id,
          },
        },
      });

      if (existingCompanyUser) {
        throw new Error("This user already belongs to this company.");
      }

      const companyUser = await prisma.companyUser.create({
        data: {
          userId: existingUser.id,
          companyId: company.id,
          role,
          isActive: true,
        },
        include: { user: true },
      });

      return {
        user: existingUser,
        member: companyUser,
        temporaryPassword: null,
      };
    }

    if (username && (existingUser as Record<string, unknown>).username === username) {
      throw new Error("Username is already taken.");
    }
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!serviceRoleKey || !supabaseUrl) {
    throw new Error("Supabase configuration is missing.");
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  let targetAuthUser: { id: string } | null = null;

  const { data: authData, error: authError } =
    await supabaseAdmin.auth.admin.createUser({
      email,
      password: temporaryPassword,
      email_confirm: true,
      user_metadata: {
        name,
        username,
        role,
        companyId: company.id,
      },
    });

  if (authData?.user) {
    targetAuthUser = authData.user;
  } else if (authError) {
    // If Supabase Auth account exists (e.g. unlinked from previous deletion), update password and confirm email
    try {
      const { data: listData } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      const found = listData.users.find((u) => u.email?.toLowerCase() === email);
      if (found) {
        const { data: updatedData } = await supabaseAdmin.auth.admin.updateUserById(found.id, {
          password: temporaryPassword,
          email_confirm: true,
          user_metadata: { name, username, role, companyId: company.id },
        });
        if (updatedData?.user) {
          targetAuthUser = updatedData.user;
        }
      }
    } catch {
      // Fallback failed
    }
  }

  if (!targetAuthUser) {
    throw new Error(authError?.message || "Unable to create authentication account.");
  }

  const authUserId = targetAuthUser.id;

  let createdUser;
  let companyUser;

  try {
    const res = await prisma.$transaction(async (tx) => {
      const db = tx as typeof prisma;
      const newUser = await db.user.create({
        data: {
          supabaseId: authUserId,
          email,
          name,
          role,
          isActive: true,
          mustChangePassword,
          ...(username ? { username } : {}),
          ...(employeeId ? { employeeId } : {}),
          ...(phone ? { phone } : {}),
          ...(input.nationalId?.trim() ? { nationalId: input.nationalId.trim() } : {}),
          ...(input.workPhone?.trim() ? { workPhone: input.workPhone.trim() } : {}),
          ...(input.salary !== undefined && input.salary !== null && !isNaN(Number(input.salary)) ? { salary: Number(input.salary) } : {}),
          ...(input.commissionRate !== undefined && input.commissionRate !== null && !isNaN(Number(input.commissionRate)) ? { commissionRate: Number(input.commissionRate) } : {}),
          ...(input.commissionType?.trim() ? { commissionType: input.commissionType.trim() } : {}),
          ...(input.address1?.trim() ? { address1: input.address1.trim() } : {}),
          ...(input.address2?.trim() ? { address2: input.address2.trim() } : {}),
          ...(input.city?.trim() ? { city: input.city.trim() } : {}),
          ...(input.postalCode?.trim() ? { postalCode: input.postalCode.trim() } : {}),
          ...(input.country?.trim() ? { country: input.country.trim() } : {}),
          ...(input.province?.trim() ? { province: input.province.trim() } : {}),
          ...(input.latitude !== undefined && input.latitude !== null && !isNaN(Number(input.latitude)) ? { latitude: Number(input.latitude) } : {}),
          ...(input.longitude !== undefined && input.longitude !== null && !isNaN(Number(input.longitude)) ? { longitude: Number(input.longitude) } : {}),
          ...(input.bankAccountName?.trim() ? { bankAccountName: input.bankAccountName.trim() } : {}),
          ...(input.bankAccountNumber?.trim() ? { bankAccountNumber: input.bankAccountNumber.trim() } : {}),
          ...(input.bankAccountType?.trim() ? { bankAccountType: input.bankAccountType.trim() } : {}),
          ...(input.bankName?.trim() ? { bankName: input.bankName.trim() } : {}),
          ...(input.bankBranch?.trim() ? { bankBranch: input.bankBranch.trim() } : {}),
          ...(input.ifscCode?.trim() ? { ifscCode: input.ifscCode.trim() } : {}),
          ...(input.swiftCode?.trim() ? { swiftCode: input.swiftCode.trim() } : {}),
          ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
          termsAccepted: input.termsAccepted === true,
          ...(input.termsAccepted === true ? { termsAcceptedAt: new Date() } : {}),
        },
      });

      if (input.customerTagIds && input.customerTagIds.length > 0) {
        await db.userCustomerTag.createMany({
          data: input.customerTagIds.map((tagId) => ({
            userId: newUser.id,
            tagId,
          })),
          skipDuplicates: true,
        });
      }

      if (input.routeIds && input.routeIds.length > 0) {
        await db.userRoute.createMany({
          data: input.routeIds.map((routeId) => ({
            userId: newUser.id,
            routeId,
          })),
          skipDuplicates: true,
        });
      }

      const newCompanyUser = await db.companyUser.create({
        data: {
          userId: newUser.id,
          companyId: company.id,
          role,
          isActive: true,
        },
        include: { user: true },
      });

      return { newUser, newCompanyUser };
    });

    createdUser = res.newUser;
    companyUser = res.newCompanyUser;
  } catch (dbError) {
    await supabaseAdmin.auth.admin.deleteUser(authUserId);
    throw dbError;
  }

  try {
    await recordAuditLog({
      actorUserId: currentUser.id,
      companyId: company.id,
      action: "CREATE",
      entity: "CompanyUser",
      entityId: companyUser.id,
      description: `Created company user ${name} (${email}) with role ${role}`,
      newData: { name, username, email, phone, employeeId, role },
    });
  } catch (auditError) {
    console.error("Audit log error:", auditError);
  }

  return {
    user: createdUser,
    member: companyUser,
    temporaryPassword,
  };
}

export async function updateCompanyUser(
  companySlug: string,
  memberId: string,
  input: UpdateCompanyUserInput
) {
  const { company, user: currentUser } = await authorizeCompanyAccess(
    companySlug,
    [Role.SUPERADMIN, Role.ADMIN]
  );

  const member = await assertMemberBelongsToCompany(memberId, company.id);

  if (member.user.role === Role.SUPERADMIN && currentUser.role !== Role.SUPERADMIN) {
    throw new Error("You cannot modify a SUPERADMIN account.");
  }

  if (input.isActive === false || input.userIsActive === false) {
    const isTargetAdmin = member.role === Role.ADMIN || member.role === Role.SUPERADMIN;
    if (isTargetAdmin && member.isActive) {
      const activeAdminsCount = await prisma.companyUser.count({
        where: {
          companyId: company.id,
          role: { in: [Role.ADMIN, Role.SUPERADMIN] },
          isActive: true,
        },
      });
      if (activeAdminsCount <= 1) {
        throw new Error("This company must have at least one active administrator.");
      }
    }
  }

  const userData: Record<string, unknown> = {};
  const companyData: Record<string, unknown> = {};

  if (input.name !== undefined && input.name.trim()) {
    userData.name = input.name.trim();
  }

  if (input.username !== undefined && input.username.trim()) {
    const username = input.username.trim();
    const duplicate = await prisma.user.findFirst({
      where: { username, NOT: { id: member.userId } },
    });
    if (duplicate) {
      throw new Error("Another user already uses this username.");
    }
    userData.username = username;
  }

  if (input.email !== undefined && input.email.trim()) {
    const email = validateEmail(input.email);
    const duplicate = await prisma.user.findFirst({
      where: { email, NOT: { id: member.userId } },
    });
    if (duplicate) {
      throw new Error("Another user already uses this email.");
    }
    userData.email = email;
  }

  if (input.phone !== undefined) {
    userData.phone = typeof input.phone === "string" && input.phone.trim() ? input.phone.trim() : null;
  }

  if (input.employeeId !== undefined) {
    userData.employeeId = input.employeeId?.trim() || null;
  }

  if (input.nationalId !== undefined) {
    userData.nationalId = input.nationalId?.trim() || null;
  }

  if (input.workPhone !== undefined) {
    userData.workPhone = input.workPhone?.trim() || null;
  }

  if (input.salary !== undefined) {
    userData.salary = input.salary !== null && !isNaN(Number(input.salary)) ? Number(input.salary) : null;
  }

  if (input.commissionRate !== undefined) {
    userData.commissionRate = input.commissionRate !== null && !isNaN(Number(input.commissionRate)) ? Number(input.commissionRate) : null;
  }

  if (input.commissionType !== undefined) {
    userData.commissionType = input.commissionType?.trim() || "PERCENTAGE";
  }

  if (input.address1 !== undefined) userData.address1 = input.address1?.trim() || null;
  if (input.address2 !== undefined) userData.address2 = input.address2?.trim() || null;
  if (input.city !== undefined) userData.city = input.city?.trim() || null;
  if (input.postalCode !== undefined) userData.postalCode = input.postalCode?.trim() || null;
  if (input.country !== undefined) userData.country = input.country?.trim() || "Sri Lanka";
  if (input.province !== undefined) userData.province = input.province?.trim() || null;
  if (input.latitude !== undefined) userData.latitude = input.latitude !== null && !isNaN(Number(input.latitude)) ? Number(input.latitude) : null;
  if (input.longitude !== undefined) userData.longitude = input.longitude !== null && !isNaN(Number(input.longitude)) ? Number(input.longitude) : null;

  if (input.bankAccountName !== undefined) userData.bankAccountName = input.bankAccountName?.trim() || null;
  if (input.bankAccountNumber !== undefined) userData.bankAccountNumber = input.bankAccountNumber?.trim() || null;
  if (input.bankAccountType !== undefined) userData.bankAccountType = input.bankAccountType?.trim() || null;
  if (input.bankName !== undefined) userData.bankName = input.bankName?.trim() || null;
  if (input.bankBranch !== undefined) userData.bankBranch = input.bankBranch?.trim() || null;
  if (input.ifscCode !== undefined) userData.ifscCode = input.ifscCode?.trim() || null;
  if (input.swiftCode !== undefined) userData.swiftCode = input.swiftCode?.trim() || null;

  if (input.notes !== undefined) userData.notes = input.notes?.trim() || null;
  if (typeof input.termsAccepted === "boolean") {
    userData.termsAccepted = input.termsAccepted;
    if (input.termsAccepted) userData.termsAcceptedAt = new Date();
  }

  if (input.profilePhoto !== undefined) {
    userData.profilePhoto = input.profilePhoto?.trim() || null;
  }

  if (input.startDate) {
    userData.startDate = new Date(input.startDate);
  }

  if (input.dob !== undefined) {
    userData.dob = input.dob ? new Date(input.dob) : null;
  }

  if (input.role !== undefined) {
    const validatedRole = validateCompanyUserRole(input.role);
    companyData.role = validatedRole;
  }

  if (typeof input.isActive === "boolean") {
    companyData.isActive = input.isActive;
    userData.isActive = input.isActive;
  }

  if (typeof input.mustChangePassword === "boolean") {
    userData.mustChangePassword = input.mustChangePassword;
  }

  if (input.password && input.password.trim()) {
    const validPass = validatePassword(input.password);
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (serviceRoleKey && supabaseUrl) {
      const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const { error: passErr } = await supabaseAdmin.auth.admin.updateUserById(
        member.user.supabaseId,
        { password: validPass }
      );
      if (passErr) {
        throw new Error(passErr.message || "Unable to update password.");
      }
      userData.mustChangePassword = true;
    }
  }

  if (input.isActive === false || input.userIsActive === false) {
    await prisma.userSession.updateMany({
      where: { userId: member.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  const updatedResult = await prisma.$transaction(async (tx) => {
    let updatedUser = member.user;
    let updatedCompanyUser = member;

    if (Object.keys(userData).length > 0) {
      updatedUser = await (tx as any).user.update({
        where: { id: member.userId },
        data: userData,
      });
    }

    if (Object.keys(companyData).length > 0) {
      updatedCompanyUser = await (tx as any).companyUser.update({
        where: { id: member.id },
        data: companyData,
        include: { user: true },
      });
    }

    if (input.customerTagIds !== undefined) {
      await (tx as any).userCustomerTag.deleteMany({
        where: { userId: member.userId },
      });
      if (input.customerTagIds.length > 0) {
        await (tx as any).userCustomerTag.createMany({
          data: input.customerTagIds.map((tagId) => ({
            userId: member.userId,
            tagId,
          })),
          skipDuplicates: true,
        });
      }
    }

    if (input.routeIds !== undefined) {
      await (tx as any).userRoute.deleteMany({
        where: { userId: member.userId },
      });
      if (input.routeIds.length > 0) {
        await (tx as any).userRoute.createMany({
          data: input.routeIds.map((routeId) => ({
            userId: member.userId,
            routeId,
          })),
          skipDuplicates: true,
        });
      }
    }

    return { updatedUser, updatedCompanyUser };
  });

  try {
    const isStatusToggle = typeof input.isActive === "boolean" && Object.keys(input).length === 1;
    const actionType = isStatusToggle
      ? input.isActive
        ? "USER_ACTIVATED"
        : "USER_DEACTIVATED"
      : "UPDATE";

    await recordAuditLog({
      actorUserId: currentUser.id,
      companyId: company.id,
      action: actionType,
      entity: "CompanyUser",
      entityId: member.id,
      description: `${actionType} company user ${member.user.email}`,
      newData: { ...userData, ...companyData },
    });
  } catch (auditErr) {
    console.error("Audit log error:", auditErr);
  }

  const fullMember = await getCompanyUserById(companySlug, memberId);

  return {
    user: fullMember.user,
    member: fullMember,
  };
}

export async function deleteCompanyUser(
  companySlug: string,
  memberId: string
) {
  const { company, user: currentUser } = await authorizeCompanyAccess(
    companySlug,
    [Role.SUPERADMIN, Role.ADMIN]
  );

  const member = await assertMemberBelongsToCompany(memberId, company.id);

  const isTargetAdmin = member.role === Role.ADMIN || member.role === Role.SUPERADMIN;
  if (isTargetAdmin && member.isActive) {
    const activeAdminsCount = await prisma.companyUser.count({
      where: {
        companyId: company.id,
        role: { in: [Role.ADMIN, Role.SUPERADMIN] },
        isActive: true,
      },
    });
    if (activeAdminsCount <= 1) {
      throw new Error("This company must have at least one active administrator.");
    }
  }

  const targetUserId = member.userId;
  const targetSupabaseId = member.user.supabaseId;
  const targetEmail = member.user.email;

  // Revoke active sessions for target user
  await prisma.userSession.updateMany({
    where: { userId: targetUserId, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  // Delete CompanyUser membership
  await prisma.companyUser.delete({
    where: { id: member.id },
  });

  // If user has no other company memberships, delete user from app DB and Supabase Auth
  const remainingMemberships = await prisma.companyUser.count({
    where: { userId: targetUserId },
  });

  if (remainingMemberships === 0) {
    await prisma.user.delete({
      where: { id: targetUserId },
    });

    if (targetSupabaseId) {
      try {
        const { createAdminClient } = await import("@/lib/supabase/admin");
        const supabaseAdmin = createAdminClient();
        await supabaseAdmin.auth.admin.deleteUser(targetSupabaseId);
      } catch (supabaseErr) {
        console.error("Failed to delete user from Supabase Auth:", supabaseErr);
      }
    }
  }

  try {
    await recordAuditLog({
      actorUserId: currentUser.id,
      companyId: company.id,
      action: "DELETE",
      entity: "CompanyUser",
      entityId: member.id,
      description: `Deleted company user ${targetEmail}`,
    });
  } catch (auditErr) {
    console.error("Audit log error:", auditErr);
  }

  return { success: true };
}

// ============================================================
// COMPANY MEMBERS - END
// ============================================================
