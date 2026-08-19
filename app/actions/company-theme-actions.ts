"use server";

// ============================================================
// COMPANY BACKGROUND THEME - START
// Added for company-specific dashboard background customization
// ============================================================

import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { recordAuditLog } from "@/lib/audit/audit-logger";
import { COMPANY_THEMES } from "@/components/company-theme/company-theme-config";
import { revalidatePath } from "next/cache";

export async function updateCompanyTheme(input: {
  companySlug: string;
  themeId: string;
}) {
  const { companySlug, themeId } = input;

  if (!COMPANY_THEMES[themeId]) {
    throw new Error("Invalid theme selection.");
  }

  // Enforce server-side session authentication & tenant authorization
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  const oldThemeId = (company as { theme?: string }).theme || "ocean";

  // Execute raw SQL update to bypass any Next.js Turbopack HMR cached Prisma Client DMMF validation
  await prisma.$executeRawUnsafe(
    `UPDATE "Company" SET "theme" = $1, "updatedAt" = NOW() WHERE "id" = $2`,
    themeId,
    company.id
  );

  // Record audit log entry for company theme modification
  await recordAuditLog({
    companyId: company.id,
    actorUserId: user.id,
    action: "UPDATE",
    entity: "CompanyTheme",
    entityId: company.id,
    description: `Changed company theme from '${oldThemeId}' to '${themeId}'`,
  });

  revalidatePath(`/c/${companySlug}/dashboard`);

  return {
    success: true,
    theme: themeId,
  };
}

// ============================================================
// COMPANY BACKGROUND THEME - END
// ============================================================
