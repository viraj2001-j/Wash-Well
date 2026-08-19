"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Route as RouteIcon,
  Search,
  UserCheck,
  X,
} from "lucide-react";
import { RouteStats } from "./components/route-stats";
import { RouteViewDrawer } from "./components/route-view-drawer";
import { RouteDialog } from "./components/route-dialog";

type Props = {
  companySlug: string;
  companyName: string;
  routes: any[];
  companyUsers: any[];
  companyCustomers: any[];
  currentPage: number;
  totalPages: number;
  totalRoutes: number;
  pageSize: number;
  initialStats: {
    totalRoutes: number;
    activeRoutes: number;
    inactiveRoutes: number;
    assignedRoutes: number;
  };
  initialSearch?: string;
  initialStatus?: string;
  initialFrequency?: string;
  initialRepId?: string;
  initialDriverId?: string;
};

export default function RoutesClient({
  companySlug,
  companyName,
  routes,
  companyUsers,
  companyCustomers,
  currentPage,
  totalPages,
  totalRoutes,
  pageSize,
  initialStats,
  initialSearch = "",
  initialStatus = "ALL",
  initialFrequency = "ALL",
  initialRepId = "ALL",
  initialDriverId = "ALL",
}: Props) {
  const router = useRouter();

  // Modals & Drawer State
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewRouteId, setViewRouteId] = useState<string | null>(null);
  const [editingRoute, setEditingRoute] = useState<any | null>(null);
  const [deletingRoute, setDeletingRoute] = useState<any | null>(null);
  const [statusRoute, setStatusRoute] = useState<any | null>(null);
  const [savingLoading, setSavingLoading] = useState(false);

  // Search & Filter State
  const [search, setSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [frequencyFilter, setFrequencyFilter] = useState(initialFrequency);
  const [repFilter, setRepFilter] = useState(initialRepId);
  const [driverFilter, setDriverFilter] = useState(initialDriverId);

  // Local State for Instant UI Refresh without F5
  const [routeList, setRouteList] = useState<any[]>(routes);
  const [statsData, setStatsData] = useState(initialStats);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setRouteList(routes);
  }, [routes]);

  useEffect(() => {
    setStatsData(initialStats);
  }, [initialStats]);

  // Auto-dismiss Toast Notifications
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(""), 4000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // Handle Search & Filter URL Updates (Always Resets to Page 1)
  const handleFilter = (
    newSearch: string,
    newStatus: string,
    newFrequency: string,
    newRep: string,
    newDriver: string
  ) => {
    const params = new URLSearchParams();
    if (newSearch.trim()) params.set("search", newSearch.trim());
    if (newStatus !== "ALL") params.set("status", newStatus);
    if (newFrequency !== "ALL") params.set("frequency", newFrequency);
    if (newRep !== "ALL") params.set("repId", newRep);
    if (newDriver !== "ALL") params.set("driverId", newDriver);
    params.set("page", "1");
    router.push(`/c/${companySlug}/routes?${params.toString()}`);
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setFrequencyFilter("ALL");
    setRepFilter("ALL");
    setDriverFilter("ALL");
    router.push(`/c/${companySlug}/routes?page=1`);
  };

  const handleCreateSubmit = async (input: any) => {
    setSavingLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`/api/company/${encodeURIComponent(companySlug)}/routes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to create route.");
      }

      const newRoute = data.route;
      if (newRoute) {
        setRouteList((prev) => [newRoute, ...prev]);
      }

      const isAssigned = newRoute.primaryRepId || newRoute.backupRepId || newRoute.userRoutes?.length > 0;

      setStatsData((prev) => ({
        ...prev,
        totalRoutes: prev.totalRoutes + 1,
        activeRoutes: prev.activeRoutes + 1,
        assignedRoutes: isAssigned ? prev.assignedRoutes + 1 : prev.assignedRoutes,
      }));

      setSuccess("Route created successfully.");
      setDialogOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create route.");
    } finally {
      setSavingLoading(false);
    }
  };

  const handleEditSubmit = async (input: any) => {
    if (!editingRoute) return;
    setSavingLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(
        `/api/company/${encodeURIComponent(companySlug)}/routes/${editingRoute.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        }
      );

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update route.");
      }

      const updatedRoute = data.route;
      setRouteList((prev) =>
        prev.map((r) => (r.id === editingRoute.id ? updatedRoute : r))
      );

      setSuccess("Route updated successfully.");
      setEditingRoute(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update route.");
    } finally {
      setSavingLoading(false);
    }
  };

  const handleToggleStatus = async (targetRoute: any) => {
    if (!targetRoute) return;
    setError("");
    setSuccess("");
    const newStatus = targetRoute.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    try {
      const res = await fetch(
        `/api/company/${encodeURIComponent(companySlug)}/routes/${targetRoute.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(
          data.error ||
            (newStatus === "ACTIVE" ? "Failed to activate route." : "Failed to inactivate route.")
        );
      }

      const updatedRoute = data.route;
      setRouteList((prev) =>
        prev.map((r) => (r.id === targetRoute.id ? updatedRoute : r))
      );

      setStatsData((prev) => ({
        ...prev,
        activeRoutes: newStatus === "ACTIVE" ? prev.activeRoutes + 1 : Math.max(0, prev.activeRoutes - 1),
        inactiveRoutes: newStatus === "ACTIVE" ? Math.max(0, prev.inactiveRoutes - 1) : prev.inactiveRoutes + 1,
      }));

      setSuccess(newStatus === "ACTIVE" ? "Route activated successfully." : "Route inactivated successfully.");
      setStatusRoute(null);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : newStatus === "ACTIVE"
          ? "Failed to activate route."
          : "Failed to inactivate route."
      );
    }
  };

  const handleDelete = async (targetRoute: any) => {
    if (!targetRoute) return;
    setError("");
    setSuccess("");

    try {
      const res = await fetch(
        `/api/company/${encodeURIComponent(companySlug)}/routes/${targetRoute.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete route.");
      }

      setRouteList((prev) => prev.filter((r) => r.id !== targetRoute.id));

      const isAssigned = targetRoute.primaryRepId || targetRoute.backupRepId || targetRoute.userRoutes?.length > 0;

      setStatsData((prev) => ({
        ...prev,
        totalRoutes: Math.max(0, prev.totalRoutes - 1),
        activeRoutes: targetRoute.status === "ACTIVE" ? Math.max(0, prev.activeRoutes - 1) : prev.activeRoutes,
        inactiveRoutes: targetRoute.status === "INACTIVE" ? Math.max(0, prev.inactiveRoutes - 1) : prev.inactiveRoutes,
        assignedRoutes: isAssigned ? Math.max(0, prev.assignedRoutes - 1) : prev.assignedRoutes,
      }));

      setSuccess("Route deleted successfully.");
      if (viewRouteId === targetRoute.id) {
        setViewRouteId(null);
      }
      setDeletingRoute(null);

      // Auto-step back pagination if deleting last item on current page
      if (routeList.length <= 1 && currentPage > 1) {
        goToPage(currentPage - 1);
      } else {
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete route.");
    }
  };

  function goToPage(page: number) {
    if (page < 1 || page > totalPages || page === currentPage) return;
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (frequencyFilter !== "ALL") params.set("frequency", frequencyFilter);
    if (repFilter !== "ALL") params.set("repId", repFilter);
    if (driverFilter !== "ALL") params.set("driverId", driverFilter);
    params.set("page", page.toString());
    router.push(`/c/${companySlug}/routes?${params.toString()}`);
  }

  const startCount = totalRoutes > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const endCount = Math.min(currentPage * pageSize, totalRoutes);

  const getPageNumbers = () => {
    const pages: number[] = [];
    const maxButtons = 5;
    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + maxButtons - 1);
    if (end - start + 1 < maxButtons) {
      start = Math.max(1, end - maxButtons + 1);
    }
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  const pageNumbers = getPageNumbers();

  const salesReps = companyUsers.filter(
    (u) => u.role === "REP" || u.user?.role === "REP" || u.role === "ADMIN"
  );
  const drivers = companyUsers.filter(
    (u) => u.role === "DRIVER" || u.user?.role === "DRIVER" || u.role === "STAFF"
  );

  return (
    <div className="space-y-6 relative">
      {/* Floating Toast Notifications Overlay */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        {success && (
          <div className="pointer-events-auto rounded-2xl border border-emerald-200 bg-white p-4 shadow-xl text-xs font-bold text-emerald-800 flex items-center justify-between transition-all">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 shrink-0">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <span>{success}</span>
            </div>
            <button onClick={() => setSuccess("")} className="text-gray-400 hover:text-gray-600 p-1 shrink-0">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {error && (
          <div className="pointer-events-auto rounded-2xl border border-red-200 bg-white p-4 shadow-xl text-xs font-bold text-red-800 flex items-center justify-between transition-all">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-red-100 text-red-600 shrink-0">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <span>{error}</span>
            </div>
            <button onClick={() => setError("")} className="text-gray-400 hover:text-gray-600 p-1 shrink-0">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* 1. Header & Add Route Action Button */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center bg-white p-6 rounded-2xl border border-[#ebe7f2] shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-[#f1edff] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5420d8]">
              Route Management
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-500 font-medium">{companyName}</span>
          </div>
          <h1 className="mt-2 text-xl font-bold tracking-tight text-[#191621]">
            Delivery & Sales Beats
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            Configure territory routes, assign sales representatives, drivers, and scheduled customer visit beats.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError("");
            setSuccess("");
            setDialogOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5420d8] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#4216b5]"
        >
          <Plus className="h-4 w-4" />
          Add Route
        </button>
      </div>

      {/* 2. Statistics Cards — DIRECTLY BELOW HEADER */}
      <RouteStats
        totalRoutes={statsData.totalRoutes}
        activeRoutes={statsData.activeRoutes}
        inactiveRoutes={statsData.inactiveRoutes}
        assignedRoutes={statsData.assignedRoutes}
      />

      {/* 3. Search & Filters Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-2xl border border-[#ebe7f2] shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search routes by code, name, area or district..."
            value={search}
            onChange={(e) => {
              const val = e.target.value;
              setSearch(val);
              handleFilter(val, statusFilter, frequencyFilter, repFilter, driverFilter);
            }}
            className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] pl-10 pr-4 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              const val = e.target.value;
              setStatusFilter(val);
              handleFilter(search, val, frequencyFilter, repFilter, driverFilter);
            }}
            className="rounded-xl border border-[#e2ddec] bg-white px-3 py-2 text-xs font-semibold text-gray-700 focus:border-[#5420d8] focus:outline-none"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>

          {/* Frequency Filter */}
          <select
            value={frequencyFilter}
            onChange={(e) => {
              const val = e.target.value;
              setFrequencyFilter(val);
              handleFilter(search, statusFilter, val, repFilter, driverFilter);
            }}
            className="rounded-xl border border-[#e2ddec] bg-white px-3 py-2 text-xs font-semibold text-gray-700 focus:border-[#5420d8] focus:outline-none"
          >
            <option value="ALL">All Frequencies</option>
            <option value="DAILY">DAILY</option>
            <option value="WEEKLY">WEEKLY</option>
            <option value="BI_WEEKLY">BI_WEEKLY</option>
            <option value="MONTHLY">MONTHLY</option>
          </select>

          {/* Sales Rep Filter */}
          <select
            value={repFilter}
            onChange={(e) => {
              const val = e.target.value;
              setRepFilter(val);
              handleFilter(search, statusFilter, frequencyFilter, val, driverFilter);
            }}
            className="rounded-xl border border-[#e2ddec] bg-white px-3 py-2 text-xs font-semibold text-gray-700 focus:border-[#5420d8] focus:outline-none"
          >
            <option value="ALL">All Sales Reps</option>
            {salesReps.map((cu: any) => {
              const u = cu.user || cu;
              return (
                <option key={u.id} value={u.id}>
                  {u.name || u.email}
                </option>
              );
            })}
          </select>

          {/* Driver Filter */}
          <select
            value={driverFilter}
            onChange={(e) => {
              const val = e.target.value;
              setDriverFilter(val);
              handleFilter(search, statusFilter, frequencyFilter, repFilter, val);
            }}
            className="rounded-xl border border-[#e2ddec] bg-white px-3 py-2 text-xs font-semibold text-gray-700 focus:border-[#5420d8] focus:outline-none"
          >
            <option value="ALL">All Drivers</option>
            {drivers.map((cu: any) => {
              const u = cu.user || cu;
              return (
                <option key={u.id} value={u.id}>
                  {u.name || u.email}
                </option>
              );
            })}
          </select>

          {(search || statusFilter !== "ALL" || frequencyFilter !== "ALL" || repFilter !== "ALL" || driverFilter !== "ALL") && (
            <button
              onClick={handleClearFilters}
              className="rounded-xl border border-[#e2ddec] bg-gray-50 px-3 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 transition"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* 4. Routes Table (Clean Rows without action icons) */}
      <div className="overflow-hidden rounded-2xl border border-[#ebe7f2] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#ebe7f2] bg-[#faf9fc] text-[10px] font-bold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4">Route Code</th>
                <th className="px-6 py-4">Route Name</th>
                <th className="px-6 py-4">Area / District</th>
                <th className="px-6 py-4">Sales Rep</th>
                <th className="px-6 py-4">Driver</th>
                <th className="px-6 py-4">Frequency</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1edff]">
              {routeList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">
                    No routes found matching criteria. Click "Add Route" to create one.
                  </td>
                </tr>
              ) : (
                routeList.map((route) => {
                  const primaryRep = route.primaryRep;
                  const driver = route.userRoutes?.[0]?.user;
                  const isActive = route.status === "ACTIVE";

                  return (
                    <tr
                      key={route.id}
                      onClick={() => setViewRouteId(route.id)}
                      className="hover:bg-[#faf9fc] cursor-pointer transition"
                    >
                      <td className="px-6 py-4 font-mono font-bold text-[#5420d8]">
                        {route.code}
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-bold text-[#191621]">{route.name}</p>
                        <p className="text-[11px] text-gray-500">
                          {route.routeCustomers?.length || 0} Shops assigned
                        </p>
                      </td>

                      <td className="px-6 py-4 text-gray-700">
                        {[route.area, route.district].filter(Boolean).join(" • ") || "—"}
                      </td>

                      <td className="px-6 py-4 text-gray-800 font-medium">
                        {primaryRep?.name || "Unassigned"}
                      </td>

                      <td className="px-6 py-4 text-gray-800">
                        {driver?.name || "—"}
                      </td>

                      <td className="px-6 py-4 font-semibold text-[#5420d8]">
                        {route.frequency}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${
                            isActive ? "text-emerald-700" : "text-gray-400"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isActive ? "bg-emerald-500" : "bg-gray-400"
                            }`}
                          />
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 5. 50-Record Pagination Footer */}
        {totalRoutes > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-[#ebe7f2] bg-[#faf9fc] px-6 py-3.5 gap-3 text-xs text-gray-500">
            <div>
              Showing <span className="font-semibold text-gray-800">{startCount}</span>–<span className="font-semibold text-gray-800">{endCount}</span> of <span className="font-semibold text-gray-800">{totalRoutes}</span> routes
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {/* Previous Arrow Button */}
                <button
                  type="button"
                  title="Previous Page"
                  disabled={currentPage <= 1}
                  onClick={() => goToPage(currentPage - 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e2ddec] bg-white text-gray-700 hover:bg-[#f1edff] hover:text-[#5420d8] hover:border-[#5420d8] disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-gray-700 disabled:hover:border-[#e2ddec] transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                {/* Numbered Page Buttons */}
                {pageNumbers.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => goToPage(p)}
                    className={`flex h-8 min-w-[32px] px-2.5 items-center justify-center rounded-lg border text-xs font-bold transition ${
                      p === currentPage
                        ? "bg-[#5420d8] text-white border-[#5420d8] shadow-xs"
                        : "bg-white text-gray-700 border-[#e2ddec] hover:bg-[#f1edff] hover:text-[#5420d8] hover:border-[#5420d8]"
                    }`}
                  >
                    {p}
                  </button>
                ))}

                {/* Next Arrow Button */}
                <button
                  type="button"
                  title="Next Page"
                  disabled={currentPage >= totalPages}
                  onClick={() => goToPage(currentPage + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e2ddec] bg-white text-gray-700 hover:bg-[#f1edff] hover:text-[#5420d8] hover:border-[#5420d8] disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-gray-700 disabled:hover:border-[#e2ddec] transition"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ROUTE VIEW DRAWER */}
      {viewRouteId && (
        <RouteViewDrawer
          companySlug={companySlug}
          routeId={viewRouteId}
          routeData={routeList.find((r) => r.id === viewRouteId)}
          onClose={() => setViewRouteId(null)}
          onUpdate={(r) => setEditingRoute(r)}
          onToggleStatus={(r) => handleToggleStatus(r)}
          onDelete={(r) => setDeletingRoute(r)}
        />
      )}

      {/* CREATE ROUTE DIALOG */}
      {dialogOpen && (
        <RouteDialog
          companySlug={companySlug}
          companyName={companyName}
          companyUsers={companyUsers}
          companyCustomers={companyCustomers}
          mode="create"
          onClose={() => setDialogOpen(false)}
          onSubmit={handleCreateSubmit}
          loading={savingLoading}
        />
      )}

      {/* EDIT ROUTE DIALOG */}
      {editingRoute && (
        <RouteDialog
          companySlug={companySlug}
          companyName={companyName}
          companyUsers={companyUsers}
          companyCustomers={companyCustomers}
          initialData={editingRoute}
          mode="edit"
          onClose={() => setEditingRoute(null)}
          onSubmit={handleEditSubmit}
          loading={savingLoading}
        />
      )}

      {/* DELETE ROUTE CONFIRMATION DIALOG */}
      {deletingRoute && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl border border-[#ebe7f2]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#17141f]">Delete Route</h3>
                <p className="text-xs text-gray-500">Are you sure you want to delete this route?</p>
              </div>
            </div>

            <p className="mt-3 text-xs text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-200">
              Route <span className="font-mono font-bold text-[#5420d8]">{deletingRoute.code}</span> ({deletingRoute.name}) will be permanently deleted.
            </p>

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingRoute(null)}
                className="rounded-xl border border-[#e2ddec] bg-white px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deletingRoute)}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 shadow-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
