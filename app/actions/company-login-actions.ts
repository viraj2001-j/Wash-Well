"use server";

import { createClient } from "@/lib/supabase/server";

import prisma from "@/lib/db";
import { createAppSession } from "@/lib/auth/session";

type CompanyLoginResult = {
  success: boolean;
  companyId: string;
  companySlug: string;
  role: string;
  mustChangePassword: boolean;
};

export async function createCompanyLoginSession(
  companySlug: string
): Promise<CompanyLoginResult> {
  const supabase = await createClient();

  /*
   * ------------------------------------------------------------
   * Get authenticated Supabase user
   * ------------------------------------------------------------
   */

  const {
    data: { user: supabaseUser },
    error,
  } = await supabase.auth.getUser();

  if (error || !supabaseUser) {
    throw new Error("UNAUTHORIZED");
  }

  /*
   * ------------------------------------------------------------
   * Find application user
   * ------------------------------------------------------------
   */

  const user = await prisma.user.findUnique({
    where: {
      supabaseId: supabaseUser.id,
    },
  });

  if (!user) {
    await supabase.auth.signOut();

    throw new Error(
      "APPLICATION_USER_NOT_FOUND"
    );
  }

  /*
   * ------------------------------------------------------------
   * Check user account
   * ------------------------------------------------------------
   */

  /*
   * ------------------------------------------------------------
   * Find company
   * ------------------------------------------------------------
   *
   * The company is identified by its slug.
   */

  const company =
    await prisma.company.findUnique({
      where: {
        slug: companySlug,
      },
    });

  if (!company) {
    throw new Error(
      "COMPANY_NOT_FOUND"
    );
  }

  /*
   * ------------------------------------------------------------
   * Check company status
   * ------------------------------------------------------------
   */

  if (!company.isActive) {
    throw new Error(
      "COMPANY_DISABLED"
    );
  }

  /*
   * ------------------------------------------------------------
   * Check user's membership in this company
   * ------------------------------------------------------------
   */

  let companyUser =
    await prisma.companyUser.findUnique({
      where: {
        userId_companyId: {
          userId: user.id,
          companyId: company.id,
        },
      },
    });

  if (!companyUser) {
    await supabase.auth.signOut();
    throw new Error(
      "COMPANY_ACCESS_DENIED"
    );
  }

  /*
   * ------------------------------------------------------------
   * Auto-reconcile active states
   * ------------------------------------------------------------
   *
   * If either user or companyUser was activated, ensure both
   * are synced active so valid activated users are not locked out.
   */

  if (!user.isActive && companyUser.isActive) {
    await prisma.user.update({
      where: { id: user.id },
      data: { isActive: true },
    });
    user.isActive = true;
  } else if (user.isActive && !companyUser.isActive) {
    await prisma.companyUser.update({
      where: { id: companyUser.id },
      data: { isActive: true },
    });
    companyUser.isActive = true;
  }

  if (!user.isActive) {
    await supabase.auth.signOut();
    throw new Error("ACCOUNT_DISABLED");
  }

  if (!companyUser.isActive) {
    throw new Error("COMPANY_ACCESS_DISABLED");
  }

  /*
   * ------------------------------------------------------------
   * Create COMPANY application session
   * ------------------------------------------------------------
   *
   * companyId = company.id
   *
   * This is different from the global login:
   *
   * Global:
   * companyId = null
   *
   * Company:
   * companyId = company.id
   */

  await createAppSession(
    user.id,
    company.id
  );

  return {
    success: true,
    companyId: company.id,
    companySlug: company.slug,
    role: companyUser.role,
    mustChangePassword: user.mustChangePassword ?? false,
  };
}