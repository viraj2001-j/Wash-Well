import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { redirect } from "next/navigation";
import { Route as RouteIcon, Store, CheckCircle2, Phone, MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function RepDashboardPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  // Enforce role check: Redirect non-reps to tenant root
  if (user.role !== Role.REP && user.role !== Role.ADMIN && user.role !== Role.SUPERADMIN) {
    redirect(`/c/${companySlug}`);
  }

  const p = prisma as any;

  // Fetch routes assigned to this specific representative
  const assignedRoutes = await p.route.findMany({
    where: {
      companyId: company.id,
      OR: [
        { primaryRepId: user.id },
        { backupRepId: user.id },
      ],
    },
    include: {
      routeCustomers: {
        include: {
          customer: true,
        },
      },
    },
    orderBy: { code: "asc" },
  });

  return (
    <div className="mx-auto w-full max-w-lg md:max-w-4xl lg:max-w-[1500px] p-3 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 pb-20">
      {/* Mobile-Friendly Page Header */}
      <div className="flex flex-col gap-3 border-b border-[#f1edff] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-[#f1edff] px-2.5 py-1 text-[11px] font-bold text-[#5420d8]">
              {company.name}
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-[11px] font-semibold text-gray-500">Field Mobile View</span>
          </div>
          <h1 className="mt-1 text-xl sm:text-2xl font-black text-[#17141f] truncate">
            Hi, {user.name || user.email}
          </h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Manage your daily beat routes and view retail outlet check-ins.
          </p>
        </div>

        <div className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-700 flex items-center gap-1.5 self-start">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          Mobile Active
        </div>
      </div>

      {/* Stats Summary Cards (Stacked on Mobile) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Assigned Routes</span>
            <RouteIcon className="h-4 w-4 text-[#5420d8]" />
          </div>
          <p className="mt-1.5 text-xl font-black text-[#17141f]">{assignedRoutes.length}</p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Shops Linked</span>
            <Store className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-1.5 text-xl font-black text-emerald-600">
            {assignedRoutes.reduce((acc: number, r: any) => acc + (r.routeCustomers?.length || 0), 0)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Field Role</span>
            <CheckCircle2 className="h-4 w-4 text-[#5420d8]" />
          </div>
          <p className="mt-1.5 text-sm font-black text-[#5420d8]">{user.role}</p>
        </div>
      </div>

      {/* Assigned Routes Section (Optimized for Smartphone Screens) */}
      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 sm:p-6 shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#17141f]">My Beat Routes</h2>
          <p className="text-xs text-gray-500 mt-0.5">Tap or inspect your active routes and associated stores.</p>
        </div>

        {assignedRoutes.length === 0 ? (
          <div className="p-8 sm:p-12 text-center rounded-xl border border-dashed border-gray-200 bg-gray-50">
            <RouteIcon className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-gray-800">No Routes Assigned</h3>
            <p className="mt-1 text-xs text-gray-500">You have no active beat routes assigned at the moment.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {assignedRoutes.map((route: any) => {
              const isExpired = route.endDate && new Date(route.endDate) < new Date();
              const effectiveStatus = isExpired ? "INACTIVE" : route.status;
              const isActive = effectiveStatus === "ACTIVE";

              return (
                <div key={route.id} className="rounded-2xl border border-[#ebe7f2] bg-[#faf9fc] p-4 sm:p-5 space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8] font-bold">
                        <RouteIcon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-mono text-xs font-bold text-[#5420d8]">{route.code}</span>
                        <h3 className="text-sm font-bold text-gray-900 truncate">{route.name}</h3>
                        <p className="text-[11px] text-gray-500 truncate">
                          {[route.area, route.district].filter(Boolean).join(" • ") || "No area specified"}
                        </p>
                      </div>
                    </div>

                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      isActive ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200"
                    }`}>
                      {effectiveStatus}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-[#f1edff]">
                    <div>
                      <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Frequency</span>
                      <span className="font-bold text-gray-800">{route.frequency}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Target Visits</span>
                      <span className="font-bold text-gray-800">{route.targetCalls || 20} Visits</span>
                    </div>
                  </div>

                  {/* Visit Days Pill Row */}
                  <div>
                    <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block mb-1">Visit Days</span>
                    <div className="flex flex-wrap gap-1">
                      {(route.visitDays || []).map((day: string) => (
                        <span key={day} className="rounded-md bg-white border border-[#e2ddec] px-2 py-0.5 text-[10px] font-bold text-[#5420d8]">
                          {day}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Mobile Accordion / Customer List for Quick Field Reference */}
                  <div className="pt-2 border-t border-[#f1edff] space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-gray-800">
                      <span>Linked Shops ({route.routeCustomers?.length || 0}):</span>
                    </div>

                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {route.routeCustomers?.length > 0 ? (
                        route.routeCustomers.map((rc: any) => {
                          const cust = rc.customer;
                          return (
                            <div key={cust.id} className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-[#ebe7f2] text-xs">
                              <div className="min-w-0 pr-2">
                                <p className="font-bold text-gray-900 truncate">
                                  <span className="font-mono text-[#5420d8] mr-1">{cust.code}</span>
                                  {cust.name}
                                </p>
                                <p className="text-[10px] text-gray-500 truncate">{cust.city || cust.address || "No address"}</p>
                              </div>
                              {cust.phone && (
                                <a
                                  href={`tel:${cust.phone}`}
                                  className="shrink-0 flex h-8 w-8 items-center justify-center rounded-lg bg-[#f1edff] text-[#5420d8] hover:bg-[#5420d8] hover:text-white transition"
                                  title="Call Shop"
                                >
                                  <Phone className="h-3.5 w-3.5" />
                                </a>
                              )}
                            </div>
                          );
                        })
                      ) : (
                        <p className="text-xs text-gray-400 italic">No retail shops linked to this route.</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}