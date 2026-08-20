import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  History,
  ShieldAlert,
  Users,
} from "lucide-react";

import Link from "next/link";
import { redirect } from "next/navigation";

import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";

// ============================================================
// COMPANY BACKGROUND THEME - START
// ============================================================
import { CompanyThemeProvider } from "@/components/company-theme/company-theme-provider";
import { CompanyThemeButton } from "@/components/company-theme/company-theme-button";
import { CompanyThemeDrawer } from "@/components/company-theme/company-theme-drawer";
// ============================================================
// COMPANY BACKGROUND THEME - END
// ============================================================

export default async function TenantDashboardPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;

  const {
    company,
    user,
    companyUser,
    isSuperAdminOverride,
  } = await requireTenantAccessBySlug(companySlug);

  // Direct URL protection: Redirect Sales Representatives & Drivers (REP / DRIVER) to designated Driver dashboard
  const activeRole = companyUser?.role || user.role;
  if (
    (activeRole === Role.REP || activeRole === Role.DRIVER) &&
    !isSuperAdminOverride
  ) {
    redirect(`/c/${companySlug}/driver/dashboard`);
  }

  // ============================================================
  // COMPANY METRICS - SCOPED STRICTLY TO THIS TENANT (company.id)
  // ============================================================

  let usersCount = 0;
  let companyUsersCount = 0;

  try {
    const [uCount, aCount] = await Promise.all([
      prisma.companyUser.count({
        where: {
          companyId: company.id,
        },
      }),

      prisma.auditLog.count({
        where: {
          companyId: company.id,
        },
      }),
    ]);

    usersCount = uCount;
    companyUsersCount = aCount;
  } catch (err) {
    console.warn(
      "Tenant dashboard metrics fetch fallback:",
      err
    );

    try {
      usersCount = await prisma.companyUser.count({
        where: {
          companyId: company.id,
        },
      });
    } catch {
      usersCount = 0;
    }
  }

  return (
    <CompanyThemeProvider initialTheme={company.theme}>
      <div className="mx-auto w-full max-w-[1500px] p-6 lg:p-8">

        {/* =====================================================
            SUPER ADMIN SUPPORT ACCESS BANNER
        ====================================================== */}

        {isSuperAdminOverride && (
          <div className="mb-7 flex flex-col justify-between gap-3 rounded-[20px] border border-[#e2d8ff] bg-[#f1edff] p-4 sm:flex-row sm:items-center">

            <div className="flex items-center gap-3">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-white text-[#5420d8]">
                <ShieldAlert
                  className="h-[17px] w-[17px]"
                  strokeWidth={1.7}
                />
              </div>

              <div>
                <p className="text-[10px] font-bold text-[#30264a]">
                  Super Admin Support Access
                </p>

                <p className="mt-1 text-[9px] text-[#89809b]">
                  You are viewing{" "}
                  <span className="font-semibold text-[#514a5d]">
                    {company.name}
                  </span>{" "}
                  as a platform administrator.
                </p>
              </div>

            </div>

            <Link
              href="/admin/companies"
              className="flex items-center gap-1.5 self-start rounded-full bg-white px-3.5 py-2 text-[9px] font-semibold text-[#514a5d] shadow-[0_3px_12px_rgba(30,20,60,0.035)] transition hover:bg-[#faf9fc] sm:self-auto"
            >
              <ArrowLeft
                className="h-3.5 w-3.5 text-[#5420d8]"
                strokeWidth={1.8}
              />
              Return to Admin
            </Link>

          </div>
        )}

        {/* =====================================================
            PAGE INTRO
        ====================================================== */}

        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

          <div>

            <div className="mb-2 flex items-center gap-2">

              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
                Tenant Workspace
              </p>

              <span className="text-[9px] text-[#c1bbc8]">
                •
              </span>

              <span className="font-mono text-[9px] font-medium text-[#aaa5b1]">
                {company.code}
              </span>

            </div>

            <h1 className="text-[28px] font-bold tracking-[-0.045em] text-[#17141f]">
              {company.name}
            </h1>

            <p className="mt-1.5 text-[11px] text-[#918b99]">
              Logged in as{" "}
              <span className="font-semibold text-[#514a5d]">
                {user.email}
               
              </span>
                            User Role{" "}
              <span className="font-semibold text-[#514a5d]">
                {user.role}
               
              </span>

                                          Distributor{" "}
              <span className="font-semibold text-[#514a5d]">
                {company.name}
               
              </span>
            </p>

          </div>

          <div className="flex items-center gap-2">

            <Link
              href={`/c/${company.slug}/audit-logs`}
              className="flex items-center gap-2 rounded-full border border-[#e9e4f1] bg-white px-3.5 py-2 text-[9px] font-semibold text-[#777080] shadow-[0_3px_12px_rgba(30,20,60,0.035)] transition hover:bg-[#faf9fc]"
            >
              <History
                className="h-3.5 w-3.5 text-[#5420d8]"
                strokeWidth={1.8}
              />

              Tenant Audit Logs
            </Link>

            <CompanyThemeButton />

          </div>

        </div>

        {/* =====================================================
            STAT CARDS
        ====================================================== */}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

          <DashboardCard
            label="Company Members"
            value={String(usersCount)}
            description="Active assigned staff & admins"
            icon={Users}
          />

          <DashboardCard
            label="Audit Events"
            value={String(companyUsersCount)}
            description="Recorded tenant activity logs"
            icon={History}
          />

          <DashboardCard
            label="Tenant Status"
            value={company.isActive ? "ACTIVE" : "INACTIVE"}
            description={`Company ID: ${company.id}`}
            icon={Building2}
            status={company.isActive}
          />

        </div>

        {/* =====================================================
            MAIN CONTENT
        ====================================================== */}

        <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">

          {/* TENANT INFORMATION */}

          <div className="rounded-[20px] border border-[#ebe7f2] bg-white p-5 shadow-[0_5px_24px_rgba(35,20,70,0.04)]">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-[12px] font-bold text-[#27222f]">
                  Tenant information
                </p>

                <p className="mt-1 text-[9px] text-[#aaa5b1]">
                  Company profile and workspace details
                </p>

              </div>

              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f1edff] text-[#5420d8]">
                <ArrowUpRight
                  className="h-4 w-4"
                  strokeWidth={1.8}
                />
              </div>

            </div>

            <div className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2">

              <TenantDetail
                label="Company Slug"
                value={company.slug}
                mono
              />

              <TenantDetail
                label="Email"
                value={company.email || "N/A"}
              />

              <TenantDetail
                label="Phone"
                value={company.phone || "N/A"}
              />

              <TenantDetail
                label="Created Date"
                value={new Date(
                  company.createdAt
                ).toLocaleDateString()}
              />

            </div>

          </div>

          {/* SYSTEM STATUS */}

          <div className="rounded-[20px] border border-[#ebe7f2] bg-[#f1edff] p-5">

            <p className="text-[12px] font-bold text-[#30264a]">
              Tenant status
            </p>

            <p className="mt-1 text-[9px] text-[#89809b]">
              Current company workspace status
            </p>

            <div className="mt-6 rounded-[15px] bg-white p-4">

              <div className="flex items-center gap-3">

                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-[11px] ${
                    company.isActive
                      ? "bg-[#eafaf2]"
                      : "bg-[#fff0f0]"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      company.isActive
                        ? "bg-[#43c889] shadow-[0_0_8px_rgba(67,200,137,0.45)]"
                        : "bg-[#e45b5b] shadow-[0_0_8px_rgba(228,91,91,0.35)]"
                    }`}
                  />
                </span>

                <div>

                  <p className="text-[10px] font-bold text-[#302a39]">
                    {company.isActive
                      ? "Tenant is active"
                      : "Tenant is inactive"}
                  </p>

                  <p className="mt-1 text-[8px] text-[#aaa3b0]">
                    {company.isActive
                      ? "This workspace is operating normally."
                      : "This workspace is currently disabled."}
                  </p>

                </div>

              </div>

            </div>

            <div className="mt-3 rounded-[15px] bg-white p-4">

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#aaa5b1]">
                    Workspace Code
                  </p>

                  <p className="mt-1 font-mono text-[10px] font-semibold text-[#514a5d]">
                    {company.code}
                  </p>

                </div>

                <Building2
                  className="h-4 w-4 text-[#5420d8]"
                  strokeWidth={1.7}
                />

              </div>

            </div>

          </div>

        </div>

        {/* THEME DRAWER */}

        <CompanyThemeDrawer companySlug={company.slug} />

      </div>
    </CompanyThemeProvider>
  );
}

function DashboardCard({
  label,
  value,
  description,
  icon: Icon,
  status,
}: {
  label: string;
  value: string;
  description: string;
  icon: React.ElementType;
  status?: boolean;
}) {
  return (
    <div className="group rounded-[20px] border border-[#ebe7f2] bg-white p-5 shadow-[0_5px_24px_rgba(35,20,70,0.035)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(35,20,70,0.07)]">

      <div className="flex items-start justify-between">

        <div>

          <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#aaa5b1]">
            {label}
          </p>

          <p
            className={`mt-3 tracking-[-0.04em] ${
              status !== undefined
                ? "text-[20px]"
                : "text-[25px]"
            } font-bold ${
              status === false
                ? "text-[#e45b5b]"
                : status === true
                  ? "text-[#43b97d]"
                  : "text-[#201b27]"
            }`}
          >
            {value}
          </p>

          <p className="mt-1 text-[9px] text-[#aaa5b1]">
            {description}
          </p>

        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#f1edff] text-[#5420d8] transition group-hover:bg-[#5420d8] group-hover:text-white">

          <Icon
            className="h-[17px] w-[17px]"
            strokeWidth={1.7}
          />

        </div>

      </div>

    </div>
  );
}

function TenantDetail({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>

      <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#aaa5b1]">
        {label}
      </p>

      <p
        className={`mt-1.5 text-[10px] text-[#514a5d] ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </p>

    </div>
  );
}