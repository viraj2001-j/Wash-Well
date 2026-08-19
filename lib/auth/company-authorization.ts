import { redirect } from "next/navigation";

import prisma from "@/lib/db";
import {
  getCurrentSession,
  requireSession,
} from "@/lib/auth/authorization";
/**
 * Get the current authenticated company session.
 *
 * Returns:
 *
 * companyId = null
 *   → global session
 *
 * companyId = value
 *   → company session
 */
export async function getCurrentCompanySession() {
  const session = await getCurrentSession();

  if (!session) {
    return null;
  }

  return session;
}

/**
 * Require a company session.
 *
 * Global sessions are NOT allowed here.
 *
 * This means:
 *
 * companyId = null
 *   → unauthorized
 *
 * companyId = ABC
 *   → allowed
 */
export async function requireCompanySession() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login?reason=session_expired");
  }

  if (!session.companyId) {
    redirect("/unauthorized");
  }

  return session;
}

/**
 * Require access to a specific company.
 *
 * IMPORTANT:
 * The company ID is checked against the user's
 * CompanyUser relationship.
 */
export async function requireCompanyAccess(
  companyId: string
) {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login?reason=session_expired");
  }

  /*
   * Global SUPERADMIN sessions can access
   * any active company.
   */
  if (
    session.companyId === null &&
    session.user.role === "SUPERADMIN"
  ) {
    const company = await prisma.company.findFirst({
      where: {
        id: companyId,
        isActive: true,
      },
    });

    if (!company) {
      redirect("/unauthorized");
    }

    return {
      session,
      company,
    };
  }

  /*
   * If this is already a company session,
   * it must match the requested company.
   */
  if (session.companyId !== companyId) {
    redirect("/unauthorized");
  }

  /*
   * Verify the user is actually a member
   * of this company.
   */
  const companyUser =
    await prisma.companyUser.findFirst({
      where: {
        userId: session.userId,
        companyId,
        isActive: true,
      },
      include: {
        company: true,
      },
    });

  if (
    !companyUser ||
    !companyUser.company.isActive
  ) {
    redirect("/unauthorized");
  }

  return {
    session,
    company: companyUser.company,
    companyUser,
  };
}

/**
 * Require the current session to belong
 * to a particular company.
 *
 * Useful when the company ID comes from
 * the current session rather than the URL.
 */
export async function requireCurrentCompany() {
  const session =
    await requireCompanySession();

  const company =
    await prisma.company.findFirst({
      where: {
        id: session.companyId!,
        isActive: true,
      },
    });

  if (!company) {
    redirect("/unauthorized");
  }

  const companyUser =
    await prisma.companyUser.findFirst({
      where: {
        userId: session.userId,
        companyId: company.id,
        isActive: true,
      },
    });

  if (!companyUser) {
    redirect("/unauthorized");
  }

  return {
    session,
    company,
    companyUser,
  };
}

/**
 * Require access to a company by its URL slug.
 *
 * Enforces strict tenant boundaries:
 * 1. Checks if the company exists and is active.
 * 2. Authenticates the user session.
 * 3. SUPERADMIN is allowed access to any company.
 * 4. Non-superadmins MUST have session.companyId === company.id
 *    AND an active CompanyUser record.
 */
export async function requireTenantAccessBySlug(companySlug: string) {
  const session = await getCurrentSession();

  if (!session) {
    redirect(`/c/${companySlug}/login?reason=session_expired`);
  }

  const company = await prisma.company.findUnique({
    where: {
      slug: companySlug,
    },
  });

  if (!company || !company.isActive) {
    redirect(`/c/${companySlug}/login?reason=company_disabled`);
  }

  /*
   * Super Admin can access any active company tenant.
   */
  if (session.user.role === "SUPERADMIN") {
    return {
      session,
      company,
      user: session.user,
      isSuperAdminOverride: true,
    };
  }

  /*
   * Verify user has an active membership record for this requested company.
   * Never trust URL parameters or companyId in session alone.
   */
  const companyUser = await prisma.companyUser.findUnique({
    where: {
      userId_companyId: {
        userId: session.userId,
        companyId: company.id,
      },
    },
  });

  if (!companyUser || !companyUser.isActive) {
    // If the user attempts to access Company B via URL manipulation,
    // find their legitimate company membership and return them to their own tenant dashboard.
    const ownMembership = await prisma.companyUser.findFirst({
      where: {
        userId: session.userId,
        isActive: true,
      },
      include: {
        company: true,
      },
    });

    if (ownMembership && ownMembership.company.isActive) {
      redirect(`/c/${ownMembership.company.slug}/dashboard?reason=unauthorized`);
    }

    redirect("/unauthorized");
  }

  return {
    session,
    company,
    companyUser,
    user: session.user,
    isSuperAdminOverride: false,
  };
}

// ============================================================
// COMPANY SIDEBAR & ROLE ACCESS - START
// Added for company-specific navigation and role-based access
// ============================================================
import { Role } from "@/app/generated/prisma/client";

/**
 * Require access to a specific tenant page with role validation.
 *
 * Enforces server-side authorization:
 * 1. Validates tenant session & company identity.
 * 2. SuperAdmin support access bypasses role restrictions.
 * 3. Company users MUST have their assigned role in allowedRoles.
 */
export async function requireTenantPageAccess(
  companySlug: string,
  allowedRoles: Role[]
) {
  const access = await requireTenantAccessBySlug(companySlug);

  if (access.isSuperAdminOverride) {
    return access;
  }

  const userRole = access.companyUser?.role || access.user.role;

  if (!allowedRoles.includes(userRole as Role)) {
    redirect(`/c/${companySlug}/dashboard?reason=unauthorized_role`);
  }

  return access;
}
// ============================================================
// COMPANY SIDEBAR & ROLE ACCESS - END
// ============================================================