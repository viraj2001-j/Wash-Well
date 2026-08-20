import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Route as RouteIcon,
  Store,
  CheckCircle2,
  Phone,
  Clock,
  ShoppingBag,
  ShieldAlert,
} from "lucide-react";
import { getWorkingDriverForRoute } from "@/lib/driver/get-working-driver";
import { DriverUnavailabilityButton } from "@/components/driver/driver-unavailability-button";

export const dynamic = "force-dynamic";

export default async function DriverDashboardPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  // Enforce role check for driver / rep access
  if (
    user.role !== Role.REP &&
    user.role !== Role.DRIVER &&
    user.role !== Role.ADMIN &&
    user.role !== Role.SUPERADMIN
  ) {
    redirect(`/c/${companySlug}`);
  }

  const p = prisma as any;
  const today = new Date();

  // Fetch routes where user is primary or backup
  const assignedRoutesRaw = await p.route.findMany({
    where: {
      companyId: company.id,
      OR: [{ primaryRepId: user.id }, { backupRepId: user.id }],
    },
    include: {
      primaryRep: true,
      backupRep: true,
      routeCustomers: {
        include: {
          customer: true,
        },
      },
    },
    orderBy: { code: "asc" },
  });

  // Evaluate daily working status for each route today
  const activeWorkingRouteIds: string[] = [];
  const backupActiveBanners: Array<{ routeName: string; routeCode: string; primaryName: string }> = [];

  const routeStatusMap: Record<
    string,
    { isWorking: boolean; isBackupActive: boolean; primaryName?: string }
  > = {};

  for (const r of assignedRoutesRaw) {
    const workingInfo = await getWorkingDriverForRoute(r.id, today);
    const isWorking = workingInfo.workingDriverId === user.id;

    if (isWorking) {
      activeWorkingRouteIds.push(r.id);
    }

    if (isWorking && workingInfo.isBackupActive) {
      backupActiveBanners.push({
        routeName: r.name,
        routeCode: r.code,
        primaryName: workingInfo.substitutedPrimary?.name || workingInfo.substitutedPrimary?.email || "Primary Driver",
      });
    }

    routeStatusMap[r.id] = {
      isWorking,
      isBackupActive: workingInfo.isBackupActive,
      primaryName: r.primaryRep?.name || r.primaryRep?.email,
    };
  }

  // Driver-scoped orders filter (strict isolation to assigned working routes today)
  const driverOrdersWhere: any = {
    companyId: company.id,
    OR: [
      { userId: user.id },
      {
        customer: {
          routeCustomers: {
            some: { routeId: { in: activeWorkingRouteIds } },
          },
        },
      },
    ],
  };

  const [
    driverPendingCount,
    driverAcceptedCount,
    driverProcessingCount,
    driverReadyCount,
    driverCompletedCount,
    recentDriverOrders,
  ] = await Promise.all([
    p.order.count({ where: { ...driverOrdersWhere, status: "PENDING" } }),
    p.order.count({ where: { ...driverOrdersWhere, status: "ACCEPT" } }),
    p.order.count({ where: { ...driverOrdersWhere, status: "PROCESSING" } }),
    p.order.count({ where: { ...driverOrdersWhere, status: "READY" } }),
    p.order.count({ where: { ...driverOrdersWhere, status: "COMPLETED" } }),
    p.order.findMany({
      where: driverOrdersWhere,
      include: {
        customer: {
          select: {
            id: true,
            code: true,
            name: true,
            phone: true,
            city: true,
          },
        },
        items: true,
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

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
            <span className="text-[11px] font-semibold text-gray-500">
              Driver Field Dashboard
            </span>
          </div>
          <h1 className="mt-1 text-xl sm:text-2xl font-black text-[#17141f] truncate">
            Hi, {user.name || user.email}
          </h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Manage your daily assigned beat routes, customer orders, and cloth collection work.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <DriverUnavailabilityButton
            companySlug={companySlug}
            routes={assignedRoutesRaw}
            currentUserId={user.id}
          />
          <div className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-700 flex items-center gap-1.5 shrink-0">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Mobile Active
          </div>
        </div>
      </div>

      {/* Backup Driver Activation Banners */}
      {backupActiveBanners.map((b, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900 shadow-xs flex items-start gap-3"
        >
          <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <h3 className="font-bold text-amber-950">
              BACKUP DRIVER ACTIVE — Route {b.routeCode} ({b.routeName})
            </h3>
            <p className="mt-0.5 text-amber-800">
              Primary driver <strong>{b.primaryName}</strong> is unavailable today. You have been activated as the working driver for today's collection schedule.
            </p>
          </div>
        </div>
      ))}

      {/* Driver Workload Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-3.5 sm:p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Active Routes Today
            </span>
            <RouteIcon className="h-4 w-4 text-[#5420d8]" />
          </div>
          <p className="mt-1 text-lg sm:text-xl font-black text-[#17141f]">
            {activeWorkingRouteIds.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-3.5 sm:p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Linked Outlets
            </span>
            <Store className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-1 text-lg sm:text-xl font-black text-emerald-600">
            {assignedRoutesRaw
              .filter((r: any) => activeWorkingRouteIds.includes(r.id))
              .reduce((acc: number, r: any) => acc + (r.routeCustomers?.length || 0), 0)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-3.5 sm:p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
              Pending / Accepted
            </span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-1 text-lg sm:text-xl font-black text-amber-600">
            {driverPendingCount + driverAcceptedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-3.5 sm:p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">
              Ready / Complete
            </span>
            <CheckCircle2 className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-1 text-lg sm:text-xl font-black text-indigo-600">
            {driverReadyCount + driverCompletedCount}
          </p>
        </div>
      </div>

      {/* Driver Recent Assigned Orders */}
      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#17141f] flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-[#5420d8]" />
              My Collection Workload
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Recent orders & collections assigned to your working beat routes today.
            </p>
          </div>

          <Link
            href={`/c/${companySlug}/invoices`}
            className="text-xs font-bold text-[#5420d8] hover:underline"
          >
            View Invoices & Work List →
          </Link>
        </div>

        {recentDriverOrders.length === 0 ? (
          <p className="text-xs text-gray-400 italic py-4 text-center">
            No recent assigned orders found for today.
          </p>
        ) : (
          <div className="space-y-2">
            {recentDriverOrders.map((ord: any) => (
              <div
                key={ord.id}
                className="flex items-center justify-between bg-[#faf9fc] p-3 rounded-xl border border-[#ebe7f2] text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#5420d8]">
                      #{ord.code || ord.id.slice(-6).toUpperCase()}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[9px] font-bold rounded-full uppercase border ${
                        ord.status === "PENDING"
                          ? "bg-amber-50 text-amber-800 border-amber-200"
                          : ord.status === "ACCEPT"
                          ? "bg-purple-50 text-purple-800 border-purple-200"
                          : ord.status === "PROCESSING"
                          ? "bg-blue-50 text-blue-800 border-blue-200"
                          : ord.status === "READY"
                          ? "bg-indigo-50 text-indigo-800 border-indigo-200"
                          : "bg-emerald-50 text-emerald-800 border-emerald-200"
                      }`}
                    >
                      {ord.status}
                    </span>
                  </div>
                  <p className="font-bold text-gray-900 mt-0.5">
                    {ord.customer?.name || "Customer"}
                  </p>
                  <p className="text-[10px] text-gray-500">
                    {ord.customer?.city || "No address"} • {(ord.items || []).length} items
                  </p>
                </div>

                <div className="text-right font-mono font-bold text-[#17141f]">
                  Rs. {(ord.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Assigned Routes Section */}
      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 sm:p-6 shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#17141f]">My Beat Routes</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Inspect your active routes, primary/backup role, and working status today.
          </p>
        </div>

        {assignedRoutesRaw.length === 0 ? (
          <div className="p-8 sm:p-12 text-center rounded-xl border border-dashed border-gray-200 bg-gray-50">
            <RouteIcon className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-gray-800">No Routes Assigned</h3>
            <p className="mt-1 text-xs text-gray-500">
              You have no active beat routes assigned at the moment.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {assignedRoutesRaw.map((route: any) => {
              const isExpired = route.endDate && new Date(route.endDate) < new Date();
              const effectiveStatus = isExpired ? "INACTIVE" : route.status;
              const isActive = effectiveStatus === "ACTIVE";
              const rStatus = routeStatusMap[route.id] || {};
              const isPrimary = route.primaryRepId === user.id;

              return (
                <div
                  key={route.id}
                  className="rounded-2xl border border-[#ebe7f2] bg-[#faf9fc] p-4 sm:p-5 space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8] font-bold">
                        <RouteIcon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-mono text-xs font-bold text-[#5420d8]">
                          {route.code}
                        </span>
                        <h3 className="text-sm font-bold text-gray-900 truncate">
                          {route.name}
                        </h3>
                        <p className="text-[11px] text-gray-500 truncate">
                          {[route.area, route.district].filter(Boolean).join(" • ") ||
                            "No area specified"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          rStatus.isWorking
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-gray-100 text-gray-600 border border-gray-200"
                        }`}
                      >
                        {rStatus.isWorking
                          ? rStatus.isBackupActive
                            ? "ACTIVE BACKUP TODAY"
                            : "WORKING TODAY"
                          : "STANDBY / UNAVAILABLE"}
                      </span>

                      <span className="text-[9px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                        {isPrimary ? "Primary Driver" : "Backup Driver"}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-[#f1edff]">
                    <div>
                      <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
                        Frequency
                      </span>
                      <span className="font-bold text-gray-800">{route.frequency}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
                        Target Visits
                      </span>
                      <span className="font-bold text-gray-800">
                        {route.targetCalls || 20} Visits
                      </span>
                    </div>
                  </div>

                  {/* Visit Days Pill Row */}
                  <div>
                    <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block mb-1">
                      Scheduled Visit Days
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {(route.visitDays || []).map((day: string) => (
                        <span
                          key={day}
                          className="rounded-md bg-white border border-[#e2ddec] px-2 py-0.5 text-[10px] font-bold text-[#5420d8]"
                        >
                          {day}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Linked Shops */}
                  <div className="pt-2 border-t border-[#f1edff] space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-gray-800">
                      <span>Linked Outlets ({route.routeCustomers?.length || 0}):</span>
                    </div>

                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {route.routeCustomers?.length > 0 ? (
                        route.routeCustomers.map((rc: any) => {
                          const cust = rc.customer;
                          return (
                            <div
                              key={cust.id}
                              className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-[#ebe7f2] text-xs"
                            >
                              <div className="min-w-0 pr-2">
                                <p className="font-bold text-gray-900 truncate">
                                  <span className="font-mono text-[#5420d8] mr-1">
                                    {cust.code}
                                  </span>
                                  {cust.name}
                                </p>
                                <p className="text-[10px] text-gray-500 truncate">
                                  {cust.city || cust.address || "No address"}
                                </p>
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
                        <p className="text-xs text-gray-400 italic">
                          No retail shops linked to this route.
                        </p>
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
