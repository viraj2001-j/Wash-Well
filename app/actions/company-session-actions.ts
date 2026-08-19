"use server";

import { redirect } from "next/navigation";

import prisma from "@/lib/db";
import { createAppSession } from "@/lib/auth/session";
import { requireSuperAdmin } from "@/lib/auth/authorization";

/**
 * Switch SUPERADMIN from global session
 * into a specific company session.
 */
export async function enterCompany(
  companyId: string
) {
  const user = await requireSuperAdmin();

  const company =
    await prisma.company.findFirst({
      where: {
        id: companyId,
        isActive: true,
      },
    });

  if (!company) {
    throw new Error("COMPANY_NOT_FOUND");
  }

  /*
   * Create company-scoped application session.
   */
  await createAppSession(
    user.id,
    company.id
  );

  redirect(
    `/dashboard/company/${company.id}`
  );
}


export async function returnToGlobalSession() {
  const user = await requireSuperAdmin();

  /*
   * Re-create a global application session.
   *
   * companyId = null
   */
  await createAppSession(
    user.id,
    null
  );

  redirect("/dashboard");
}