import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { requireTenantPageAccess } from "@/lib/auth/company-authorization";

// ============================================================
// COMPANY MEMBERS - START
// Responsibility: Authorization & tenant boundary checks
// ============================================================

export async function authorizeCompanyAccess(
  companySlug: string,
  allowedRoles: Role[] = [Role.SUPERADMIN, Role.ADMIN, Role.MANAGER]
) {
  const access = await requireTenantPageAccess(companySlug, allowedRoles);

  if (!access.company || !access.company.isActive) {
    throw new Error("COMPANY_DISABLED");
  }

  return access;
}

export async function assertMemberBelongsToCompany(
  memberId: string,
  companyId: string
) {
  const member = await prisma.companyUser.findFirst({
    where: {
      companyId,
      OR: [{ id: memberId }, { userId: memberId }],
    },
    include: {
      user: true,
    },
  });

  if (!member) {
    throw new Error("COMPANY_USER_NOT_FOUND");
  }

  return member;
}

// ============================================================
// COMPANY MEMBERS - END
// ============================================================
