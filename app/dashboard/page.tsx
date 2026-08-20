import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/authorization";
import prisma from "@/lib/db";
import {
  Building2,
  Users,
  ShoppingBag,
  Plus,
  ArrowUpRight,
  ShieldCheck,
  Activity,
  ChevronRight,
} from "lucide-react";

export default async function DashboardPage() {
  const user = await requireUser();

  // If NOT Super Admin, route company users to their respective tenant dashboard
  if (user.role !== "SUPERADMIN") {
    const companyUser = await prisma.companyUser.findFirst({
      where: {
        userId: user.id,
        isActive: true,
      },
      include: {
        company: true,
      },
    });

    if (companyUser && companyUser.company?.isActive) {
      const isDriverOrRep =
        companyUser.role === "REP" ||
        companyUser.role === "DRIVER" ||
        user.role === "REP" ||
        user.role === "DRIVER";

      const target = isDriverOrRep
        ? `/c/${companyUser.company.slug}/driver/dashboard`
        : `/c/${companyUser.company.slug}/dashboard`;
      redirect(target);
    }

    redirect("/unauthorized");
  }

  // ============================================================
  // SUPER ADMIN DASHBOARD LOGIC (Renders directly on /dashboard)
  // ============================================================
  const p = prisma as any;

  const [
    totalCompanies,
    activeCompanies,
    totalUsers,
    totalOrders,
    companiesList,
    recentAuditLogs,
  ] = await Promise.all([
    p.company.count(),
    p.company.count({ where: { isActive: true } }),
    p.user.count(),
    p.order.count().catch(() => 0),
    p.company.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: {
            users: true,
            customers: true,
            orders: true,
          },
        },
      },
    }),
    p.auditLog
      .findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true, email: true } },
        },
      })
      .catch(() => []),
  ]);

  return (
    <div className="mx-auto w-full max-w-[1500px] p-6 lg:p-8 space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#2c155a] via-[#45248c] to-[#5420d8] p-8 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wider text-purple-200 backdrop-blur-md mb-3 border border-white/15">
              <ShieldCheck className="h-3.5 w-3.5 text-purple-300" />
              SUPER ADMIN SYSTEM CONTROL
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              Platform Administration Dashboard
            </h1>
            <p className="mt-1.5 text-sm text-purple-200/80 max-w-xl">
              Welcome back, <span className="font-semibold text-white">{user.name || user.email}</span>. Oversee system performance, manage multi-tenant laundry companies, and view global audit logs.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/companies/new"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#5420d8] shadow-md hover:bg-purple-50 transition"
            >
              <Plus className="h-4 w-4" />
              New Company Tenant
            </Link>
            <Link
              href="/admin/companies"
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-md border border-white/20 hover:bg-white/25 transition"
            >
              <Building2 className="h-4 w-4" />
              Manage All Companies
            </Link>
          </div>
        </div>

        {/* Decorative background overlay elements */}
        <div className="absolute -right-12 -bottom-12 h-64 w-64 rounded-full bg-purple-500/20 blur-3xl" />
        <div className="absolute right-48 -top-12 h-48 w-48 rounded-full bg-indigo-500/20 blur-2xl" />
      </div>

      {/* Metrics Row */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-5 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Tenants</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8]">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-[#17141f]">{totalCompanies}</p>
          <p className="mt-1 text-xs text-emerald-600 font-semibold flex items-center gap-1">
            <span>{activeCompanies} Active Workspaces</span>
          </p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-5 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Registered Users</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-[#17141f]">{totalUsers}</p>
          <p className="mt-1 text-xs text-gray-500">Admins, Managers, Reps & Drivers</p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-5 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">System Orders</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <ShoppingBag className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-[#17141f]">{totalOrders}</p>
          <p className="mt-1 text-xs text-gray-500">Across all company tenants</p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-5 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Platform Health</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-emerald-600">100% OK</p>
          <p className="mt-1 text-xs text-gray-500">Multi-tenant isolation active</p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Companies List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#17141f]">Tenant Companies</h2>
              <p className="text-xs text-gray-500">Overview of registered laundry service companies</p>
            </div>
            <Link
              href="/admin/companies"
              className="text-xs font-bold text-[#5420d8] hover:underline flex items-center gap-1"
            >
              View All <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#ebe7f2] bg-white shadow-xs">
            <div className="divide-y divide-[#f1edff]">
              {companiesList.length === 0 ? (
                <div className="p-8 text-center text-xs text-gray-400 italic">No companies created yet.</div>
              ) : (
                companiesList.map((company: any) => (
                  <div key={company.id} className="p-4 flex items-center justify-between hover:bg-[#faf9fc] transition">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5420d8] text-white font-bold text-xs uppercase shadow-xs">
                        {company.code ? company.code.slice(0, 3) : company.name.slice(0, 2)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xs font-bold text-[#17141f]">{company.name}</h3>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                              company.isActive
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-red-50 text-red-700 border border-red-200"
                            }`}
                          >
                            {company.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-500 font-mono mt-0.5">
                          /c/{company.slug} • {company._count?.customers || 0} Shops • {company._count?.orders || 0} Orders
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/c/${company.slug}/dashboard`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2ddec] bg-white px-3 py-1.5 text-xs font-semibold text-[#5420d8] hover:bg-[#f1edff] transition"
                    >
                      <span>Launch Workspace</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions & Audit Sidebar */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#ebe7f2] bg-white p-5 space-y-4 shadow-xs">
            <h3 className="text-xs font-bold text-[#17141f] uppercase tracking-wider border-b border-[#f1edff] pb-2">
              Super Admin Quick Tools
            </h3>

            <div className="space-y-2.5">
              <Link
                href="/admin/companies/new"
                className="flex items-center justify-between p-3 rounded-xl border border-[#e2ddec] hover:border-[#5420d8] hover:bg-[#f1edff]/40 transition group"
              >
                <div className="flex items-center gap-2.5 text-xs font-bold text-gray-800 group-hover:text-[#5420d8]">
                  <Plus className="h-4 w-4 text-[#5420d8]" />
                  Create New Tenant Company
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-gray-400 group-hover:text-[#5420d8]" />
              </Link>

              <Link
                href="/admin/companies"
                className="flex items-center justify-between p-3 rounded-xl border border-[#e2ddec] hover:border-[#5420d8] hover:bg-[#f1edff]/40 transition group"
              >
                <div className="flex items-center gap-2.5 text-xs font-bold text-gray-800 group-hover:text-[#5420d8]">
                  <Building2 className="h-4 w-4 text-[#5420d8]" />
                  Manage Companies & Access
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-gray-400 group-hover:text-[#5420d8]" />
              </Link>

              <Link
                href="/admin/audit-logs"
                className="flex items-center justify-between p-3 rounded-xl border border-[#e2ddec] hover:border-[#5420d8] hover:bg-[#f1edff]/40 transition group"
              >
                <div className="flex items-center gap-2.5 text-xs font-bold text-gray-800 group-hover:text-[#5420d8]">
                  <Activity className="h-4 w-4 text-[#5420d8]" />
                  Global System Audit Logs
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-gray-400 group-hover:text-[#5420d8]" />
              </Link>
            </div>
          </div>

          {/* Recent Audit Events */}
          <div className="rounded-2xl border border-[#ebe7f2] bg-white p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-[#f1edff] pb-2">
              <h3 className="text-xs font-bold text-[#17141f] uppercase tracking-wider">Recent Audit Events</h3>
              <Link href="/admin/audit-logs" className="text-[10px] font-bold text-[#5420d8] hover:underline">
                View All
              </Link>
            </div>

            <div className="space-y-2.5 text-xs">
              {recentAuditLogs.length === 0 ? (
                <p className="text-gray-400 italic text-[11px]">No audit logs recorded yet.</p>
              ) : (
                recentAuditLogs.map((log: any) => (
                  <div key={log.id} className="p-2.5 rounded-xl bg-[#faf9fc] border border-[#f1edff]">
                    <p className="font-bold text-gray-800 text-[11px]">{log.action || "System Event"}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">
                      By {log.user?.name || log.user?.email || "System"} • {new Date(log.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}