import React from "react";
// ============================================================
// COMPANY SIDEBAR & ROLE ACCESS - START
// Added for company-specific navigation and role-based access
// ============================================================

import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import { CompanySidebar } from "@/components/company/company-sidebar";
import { CompanyThemeProvider } from "@/components/company-theme/company-theme-provider";
import { CompanyThemeDrawer } from "@/components/company-theme/company-theme-drawer";

import { getCurrentSession } from "@/lib/auth/authorization";

import { headers } from "next/headers";

export default async function TenantWorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;

  // ============================================================
  // COMPANY FIRST LOGIN / PASSWORD CHANGE FIX - START
  // Fix temporary password → new password → company dashboard flow
  // ============================================================
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";
  const isLoginPage = pathname.endsWith("/login") || pathname.includes("/login/");

  // If on login route or unauthenticated, NEVER render workspace sidebar
  if (isLoginPage || !(await getCurrentSession())) {
    return <>{children}</>;
  }
  // ============================================================
  // COMPANY FIRST LOGIN / PASSWORD CHANGE FIX - END
  // ============================================================

  // Enforce server-side tenant authentication & access
  const { company, user, companyUser, isSuperAdminOverride } =
    await requireTenantAccessBySlug(companySlug);

  return (
    <CompanyThemeProvider initialTheme={company.theme}>
      <div className="flex min-h-screen">
        {/* Dedicated Company Sidebar */}
        <CompanySidebar
          company={company}
          user={user}
          companyUserRole={companyUser?.role}
          isSuperAdminOverride={isSuperAdminOverride}
        />

        {/* Main Tenant Content Area */}
        <main className="flex-1 min-w-0 overflow-y-auto">
          {children}
        </main>

        {/* Theme Drawer */}
        <CompanyThemeDrawer companySlug={company.slug} />
      </div>
    </CompanyThemeProvider>
  );
}

// ============================================================
// COMPANY SIDEBAR & ROLE ACCESS - END
// ============================================================
