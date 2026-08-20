
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  Plus,
  Search,
  UserCheck,
  Users,
  X,
  Trash2,
  Power,
  Pencil,
  ShoppingBag,
  Calendar,
  Clock,
  Route as RouteIcon,
  Store,
} from "lucide-react";

type Props = {
  companySlug: string;
  companyName: string;
  companyUsers: any[];
  companyRoutes: any[];
  companyCustomers: any[];
  currentPage: number;
  pageSize: number;
  initialSearch?: string;
  initialRole?: string;
  initialStatus?: string;
};

type RouteRecord = {
  id: string;
  code: string;
  name: string;
  area: string | null;
  district: string | null;
  province: string | null;
  status: string;
  frequency: string;
  targetCalls: number;
  startDate: string | null;
  endDate: string | null;
  visitDays: string[];
  description?: string | null;
  primaryRep?: { id: string; name: string | null; email: string; phone?: string | null; role: string } | null;
  backupRep?: { id: string; name: string | null; email: string; phone?: string | null; role: string } | null;
  customers: Array<{
    id: string;
    code: string;
    name: string;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    city?: string | null;
    isActive?: boolean;
  }>;
};

const VISIT_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function RouteAssignmentsClient({
  companySlug,
  companyName,
  companyUsers = [],
  companyRoutes = [],
  companyCustomers = [],
  currentPage,
  pageSize = 50,
  initialSearch = "",
  initialRole = "ALL",
  initialStatus = "ALL",
}: Props) {
  const router = useRouter();

  // Data & Pagination State
  const [loading, setLoading] = useState(true);
  const [routesList, setRoutesList] = useState<RouteRecord[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(currentPage);

  const [stats, setStats] = useState({
    totalAssignments: 0,
    activeAssignments: 0,
    repsAssigned: 0,
    driversAssigned: 0,
    unassignedRoutes: 0,
  });

  // Search & Filter State
  const [search, setSearch] = useState(initialSearch);
  const [roleFilter, setRoleFilter] = useState(initialRole);
  const [statusFilter, setStatusFilter] = useState(initialStatus);

  // Add / Edit Assignment Modal State
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [editingRouteId, setEditingRouteId] = useState<string | null>(null);
  const [assignLoading, setAssignLoading] = useState(false);

  // Form Fields
  const [selectedRouteId, setSelectedRouteId] = useState("");
  const [primaryRepId, setPrimaryRepId] = useState("");
  const [backupRepId, setBackupRepId] = useState("");

  // Schedule Fields
  const [frequency, setFrequency] = useState<"DAILY" | "WEEKLY" | "BI_WEEKLY" | "MONTHLY">("DAILY");
  const [targetCalls, setTargetCalls] = useState("20");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState("");
  const [visitDays, setVisitDays] = useState<string[]>(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]);

  // Customer / Shop Checklist State
  const [selectedCustomerIds, setSelectedCustomerIds] = useState<string[]>([]);
  const [customerSearch, setCustomerSearch] = useState("");

  // Customer Table View Filter State in Admin Tab
  const [customerStatusFilter, setCustomerStatusFilter] = useState("ALL");
  const [customerTableSearch, setCustomerTableSearch] = useState("");

  // Drawer & Deletion State
  const [drawerRoute, setDrawerRoute] = useState<RouteRecord | null>(null);
  const [deletingRoute, setDeletingRoute] = useState<RouteRecord | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Toasts
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // AVAILABLE DRIVERS & REPS FILTER: Users with role === "REP" or role === "DRIVER"
  const availableReps = companyUsers.filter((cu: any) => {
    const r = cu.user?.role || cu.role;
    return r === "REP" || r === "DRIVER";
  });

  // Helper to check if a rep is currently busy on another active route
  const isRepBusy = (userId: string, currentRouteId?: string) => {
    return routesList.some((rt) => {
      if (rt.id === currentRouteId) return false;
      const isRouteActive = rt.status === "ACTIVE" && (!rt.endDate || new Date(rt.endDate) >= new Date());
      if (!isRouteActive) return false;
      return rt.primaryRep?.id === userId || rt.backupRep?.id === userId;
    });
  };

  // Auto dismiss toasts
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

  // Fetch Unique Routes (Consolidating to 1 row per Route)
  async function fetchRoutesData(targetPage = page) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(targetPage));
      params.set("limit", String(pageSize));
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "ALL") params.set("status", statusFilter);

      const res = await fetch(`/api/company/${companySlug}/route-assignments?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to load routes.");
      }

      // Group/deduplicate by Route ID to ensure exact single row per route
      const rawAssignments = data.assignments || [];
      const routeMap = new Map<string, RouteRecord>();

      rawAssignments.forEach((item: any) => {
        const rt = item.route;
        if (rt && !routeMap.has(rt.id)) {
          // Check if expired end date
          const isExpired = rt.endDate && new Date(rt.endDate) < new Date();
          const effectiveStatus = isExpired ? "INACTIVE" : rt.status;

          routeMap.set(rt.id, {
            ...rt,
            status: effectiveStatus,
            primaryRep: rt.primaryRep || (item.assignmentType === "PRIMARY" ? item.user : null),
            backupRep: rt.backupRep || (item.assignmentType === "BACKUP" ? item.user : null),
          });
        }
      });

      setRoutesList(Array.from(routeMap.values()));
      setTotalRecords(data.total || routeMap.size);
      setTotalPages(data.totalPages || 1);
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error fetching route data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRoutesData(1);
    setPage(1);
  }, [search, roleFilter, statusFilter, companySlug]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      fetchRoutesData(newPage);
    }
  };

  const toggleVisitDay = (day: string) => {
    if (visitDays.includes(day)) {
      setVisitDays(visitDays.filter((d) => d !== day));
    } else {
      setVisitDays([...visitDays, day]);
    }
  };

  const toggleCustomer = (id: string) => {
    if (selectedCustomerIds.includes(id)) {
      setSelectedCustomerIds(selectedCustomerIds.filter((cId) => cId !== id));
    } else {
      setSelectedCustomerIds([...selectedCustomerIds, id]);
    }
  };

  // Open Modal for New Assignment
  const openNewAssignModal = () => {
    setDrawerRoute(null);
    setEditingRouteId(null);
    setSelectedRouteId("");
    setPrimaryRepId("");
    setBackupRepId("");
    setFrequency("DAILY");
    setTargetCalls("20");
    setStartDate(new Date().toISOString().split("T")[0]);
    setEndDate("");
    setVisitDays(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]);
    setSelectedCustomerIds([]);
    setCustomerSearch("");
    setAssignModalOpen(true);
  };

  // Handle Route Selection change in modal dropdown
  const handleRouteChange = (newRouteId: string) => {
    setSelectedRouteId(newRouteId);
    if (!newRouteId) {
      setSelectedCustomerIds([]);
      setPrimaryRepId("");
      setBackupRepId("");
      return;
    }

    const allRoutesSource = [...(routesList || []), ...(companyRoutes || [])];
    const targetRoute = allRoutesSource.find((r: any) => r.id === newRouteId);

    if (targetRoute) {
      const rCustomers = targetRoute.customers || targetRoute.routeCustomers || [];
      const cIds = rCustomers
        .map((item: any) => item.customerId || item.customer?.id || item.id)
        .filter(Boolean);
      setSelectedCustomerIds(cIds);

      if (targetRoute.primaryRep?.id) setPrimaryRepId(targetRoute.primaryRep.id);
      if (targetRoute.backupRep?.id) setBackupRepId(targetRoute.backupRep.id);
      if (targetRoute.frequency) setFrequency(targetRoute.frequency);
      if (targetRoute.targetCalls) setTargetCalls(String(targetRoute.targetCalls));
      if (targetRoute.visitDays) setVisitDays(targetRoute.visitDays);
    }
  };

  // Open Modal to Edit Existing Assignment
  const openEditAssignModal = (routeRecord: RouteRecord) => {
    setDrawerRoute(null);
    setEditingRouteId(routeRecord.id);
    setSelectedRouteId(routeRecord.id);

    setPrimaryRepId(routeRecord.primaryRep?.id || "");
    setBackupRepId(routeRecord.backupRep?.id || "");

    setFrequency((routeRecord.frequency as any) || "DAILY");
    setTargetCalls(String(routeRecord.targetCalls || 20));
    setStartDate(
      routeRecord.startDate
        ? new Date(routeRecord.startDate).toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0]
    );
    setEndDate(routeRecord.endDate ? new Date(routeRecord.endDate).toISOString().split("T")[0] : "");
    setVisitDays(routeRecord.visitDays || ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]);
    setSelectedCustomerIds(
      (routeRecord.customers || []).map((c: any) => c.customerId || c.customer?.id || c.id).filter(Boolean)
    );
    setCustomerSearch("");
    setAssignModalOpen(true);
  };

  // Handle Form Submit (Save / Update)
  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRouteId) {
      setError("Please select a route.");
      return;
    }

    setAssignLoading(true);
    setError("");

    try {
      const payload = {
        routeId: selectedRouteId,
        primaryRepId: primaryRepId || null,
        backupRepId: backupRepId || null,
        frequency,
        targetCalls: Number(targetCalls) || 20,
        startDate: startDate || new Date().toISOString().split("T")[0],
        endDate: endDate || null,
        visitDays,
        customerIds: selectedCustomerIds,
      };

      const url = `/api/company/${companySlug}/route-assignments`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to save route assignment.");
      }

      setSuccess("Route assignment updated successfully.");
      setAssignModalOpen(false);
      fetchRoutesData();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error saving assignment.");
    } finally {
      setAssignLoading(false);
    }
  };

  // Handle Assignment Removal
  const handleRemoveAssignment = async () => {
    if (!deletingRoute) return;
    setDeleteLoading(true);
    setError("");

    try {
      const res = await fetch(
        `/api/company/${companySlug}/route-assignments/${deletingRoute.id}`,
        { method: "DELETE" }
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to remove route assignment.");
      }

      setSuccess("Route assignment cleared successfully.");
      setDeletingRoute(null);
      setDrawerRoute(null);
      fetchRoutesData();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error removing assignment.");
    } finally {
      setDeleteLoading(false);
    }
  };

  // Gather set of all customer IDs assigned to beat routes & map customerId -> routes
  const assignedCustomerIds = new Set<string>();
  const customerRoutesMap = new Map<string, Array<{ id: string; code: string; name: string }>>();

  // Populate from companyCustomers (with routeCustomers)
  (companyCustomers || []).forEach((c: any) => {
    if (c.routeCustomers && Array.isArray(c.routeCustomers)) {
      c.routeCustomers.forEach((rc: any) => {
        const r = rc.route;
        if (r && r.id) {
          assignedCustomerIds.add(c.id);
          const existing = customerRoutesMap.get(c.id) || [];
          if (!existing.some((ex) => ex.id === r.id)) {
            existing.push({ id: r.id, code: r.code, name: r.name });
            customerRoutesMap.set(c.id, existing);
          }
        }
      });
    }
  });

  // Populate from companyRoutes / routesList
  const allRoutesSource = [...(routesList || []), ...(companyRoutes || [])];
  allRoutesSource.forEach((r: any) => {
    const rCustomers = r.customers || r.routeCustomers || [];
    rCustomers.forEach((item: any) => {
      const cId = item.customerId || item.customer?.id || item.id;
      if (cId) {
        assignedCustomerIds.add(cId);
        const existing = customerRoutesMap.get(cId) || [];
        if (!existing.some((ex) => ex.id === r.id || ex.code === r.code)) {
          existing.push({ id: r.id, code: r.code, name: r.name });
          customerRoutesMap.set(cId, existing);
        }
      }
    });
  });

  // Filter customers for modal selection: Shops assigned to selected route PLUS unassigned shops
  const filteredModalCustomers = companyCustomers.filter((c: any) => {
    // 1. If no route is selected, show no shops
    if (!selectedRouteId) return false;

    // 2. Check route relationship from customer table / routes map
    const assignedRoutes = customerRoutesMap.get(c.id) || [];
    const targetRoute = allRoutesSource.find((r: any) => r.id === selectedRouteId);

    // If customer is assigned to route(s), check if any match the selected route
    if (assignedRoutes.length > 0) {
      const belongsToSelectedRoute = assignedRoutes.some(
        (rt) => rt.id === selectedRouteId || (targetRoute && rt.code === targetRoute.code)
      );
      // If customer is assigned to a DIFFERENT route, hide them from this list
      if (!belongsToSelectedRoute) {
        return false;
      }
    }
    // If assignedRoutes.length === 0, the shop is UNASSIGNED, so keep it available to assign!

    // 3. Search query filter
    if (customerSearch.trim()) {
      const q = customerSearch.trim().toLowerCase();
      const match =
        (c.name || "").toLowerCase().includes(q) ||
        (c.code || "").toLowerCase().includes(q) ||
        (c.phone || "").toLowerCase().includes(q) ||
        (c.city || "").toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  // Filter customers for Admin table view: STRICTLY ONLY ASSIGNED SHOPS
  const adminTableCustomers = companyCustomers.filter((c: any) => {
    // Only include shops that are assigned to a route
    if (!assignedCustomerIds.has(c.id)) return false;

    if (customerStatusFilter !== "ALL") {
      const activeState = customerStatusFilter === "ACTIVE";
      if (c.isActive !== activeState) return false;
    }
    if (customerTableSearch.trim()) {
      const q = customerTableSearch.trim().toLowerCase();
      const match =
        (c.name || "").toLowerCase().includes(q) ||
        (c.code || "").toLowerCase().includes(q) ||
        (c.phone || "").toLowerCase().includes(q) ||
        (c.city || "").toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Toast Notifications */}
      {success && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white shadow-xl animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="h-4 w-4" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-3 text-xs font-bold text-white shadow-xl animate-in fade-in slide-in-from-bottom-5">
          <AlertTriangle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#f1edff] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-[#f1edff] px-2.5 py-1 text-xs font-bold text-[#5420d8]">
              {companyName}
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs font-semibold text-gray-500">Route Assignment</span>
          </div>
          <h1 className="mt-1 text-2xl font-black text-[#17141f]">Route Assignments</h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Assign sales representatives, schedules, and customer coverage to beat routes.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewAssignModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#5420d8] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#4216b5] transition shrink-0"
        >
          <Plus className="h-4 w-4" />
          Assign Route
        </button>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Routes</span>
            <Users className="h-4 w-4 text-[#5420d8]" />
          </div>
          <p className="mt-2 text-xl font-black text-[#17141f]">{stats.totalAssignments}</p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Active</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-black text-emerald-600">{stats.activeAssignments}</p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Reps Assigned</span>
            <UserCheck className="h-4 w-4 text-[#5420d8]" />
          </div>
          <p className="mt-2 text-xl font-black text-[#5420d8]">{stats.repsAssigned}</p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Unassigned</span>
            <RouteIcon className="h-4 w-4 text-gray-400" />
          </div>
          <p className="mt-2 text-xl font-black text-gray-700">{stats.unassignedRoutes}</p>
        </div>
      </div>

      {/* Filter & Search Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by route code, name or area..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] pl-9 pr-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
          />
        </div>

        <div className="flex w-full sm:w-auto items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 sm:flex-initial rounded-xl border border-[#e2ddec] bg-white px-3 py-2 text-xs font-semibold text-gray-700 focus:border-[#5420d8] focus:outline-none"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {/* Route Assignments Table (Unified 1 Row per Route) */}
      <div className="rounded-2xl border border-[#ebe7f2] bg-white shadow-xs overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 text-gray-400">
            <Loader2 className="h-8 w-8 animate-spin text-[#5420d8] mb-2" />
            <p className="text-xs font-semibold">Loading routes...</p>
          </div>
        ) : routesList.length === 0 ? (
          <div className="p-12 text-center">
            <RouteIcon className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-gray-800">No Routes Found</h3>
            <p className="mt-1 text-xs text-gray-500">
              No routes match your search or filter requirements.
            </p>
            <button
              type="button"
              onClick={openNewAssignModal}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#5420d8] px-4 py-2 text-xs font-bold text-white hover:bg-[#4216b5]"
            >
              <Plus className="h-3.5 w-3.5" />
              Assign Route
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#f1edff] bg-[#faf9fc] text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  <th className="px-5 py-3.5">Route</th>
                  <th className="px-5 py-3.5">Primary Sales Rep</th>
                  <th className="px-5 py-3.5">Backup Sales Rep</th>
                  <th className="px-5 py-3.5">Schedule</th>
                  <th className="px-5 py-3.5">Shops</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1edff]">
                {routesList.map((r) => {
                  const shopCount = r.customers?.length || 0;
                  const isActive = r.status === "ACTIVE";

                  // Highlight active rep busy state or normal
                  const primaryRepBusy = r.primaryRep && isRepBusy(r.primaryRep.id, r.id);
                  const backupRepBusy = r.backupRep && isRepBusy(r.backupRep.id, r.id);

                  return (
                    <tr
                      key={r.id}
                      onClick={() => setDrawerRoute(r)}
                      className="hover:bg-[#faf9fc] transition cursor-pointer"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8] font-bold">
                            <RouteIcon className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="font-mono font-bold text-[#5420d8]">{r.code}</span>
                            <p className="font-bold text-[#17141f]">{r.name}</p>
                            <span className="text-[11px] text-gray-400">{r.area || "No area"}</span>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        {r.primaryRep ? (
                          <div>
                            <p className={`font-bold ${primaryRepBusy ? "text-red-600" : "text-gray-800"}`}>
                              {r.primaryRep.name || r.primaryRep.email}
                              {primaryRepBusy && <span className="ml-1.5 text-[9px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded">Active</span>}
                            </p>
                            <span className="text-[10px] text-gray-400 block">{r.primaryRep.phone || "No phone"}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic text-[11px]">Unassigned</span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {r.backupRep ? (
                          <div>
                            <p className={`font-semibold ${backupRepBusy ? "text-red-600" : "text-gray-700"}`}>
                              {r.backupRep.name || r.backupRep.email}
                              {backupRepBusy && <span className="ml-1.5 text-[9px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded">Active</span>}
                            </p>
                            <span className="text-[10px] text-gray-400 block">Backup</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic text-[11px]">None</span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div>
                          <span className="rounded-md bg-[#f1edff] px-2 py-0.5 text-[10px] font-bold text-[#5420d8]">
                            {r.frequency}
                          </span>
                          <p className="text-[11px] text-gray-600 mt-1">{r.targetCalls || 20} visits target</p>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-bold text-gray-700">
                          {shopCount} {shopCount === 1 ? "Shop" : "Shops"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-red-50 text-red-700 border border-red-200"
                          }`}
                        >
                          {isActive ? "ACTIVE" : "INACTIVE"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditAssignModal(r)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-[#f1edff] hover:text-[#5420d8] transition"
                            title="Edit Assignment"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingRoute(r)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                            title="Clear Assignment"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#f1edff] px-5 py-3.5 bg-[#faf9fc]">
            <p className="text-xs text-gray-500 font-medium">
              Showing page <span className="font-bold text-gray-800">{page}</span> of{" "}
              <span className="font-bold text-gray-800">{totalPages}</span> ({totalRecords} records)
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => handlePageChange(page - 1)}
                className="rounded-xl border border-[#e2ddec] bg-white p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-3 py-1 text-xs font-bold text-[#5420d8]">{page}</span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => handlePageChange(page + 1)}
                className="rounded-xl border border-[#e2ddec] bg-white p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Admin Customer / Retail Outlets Management Section */}
      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#f1edff] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Store className="h-5 w-5 text-[#5420d8]" />
              <h2 className="text-base font-bold text-[#17141f]">Retail Outlets & Shop Coverage</h2>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Configure retail outlets, track delivery routes, audit customer credit limits and log ledger status.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              value={customerStatusFilter}
              onChange={(e) => setCustomerStatusFilter(e.target.value)}
              className="rounded-xl border border-[#e2ddec] bg-white px-3 py-1.5 text-xs font-semibold text-gray-700"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>

            <div className="relative w-48 sm:w-64">
              <Search className="absolute left-3 top-2 h-3.5 w-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search shop name, code..."
                value={customerTableSearch}
                onChange={(e) => setCustomerTableSearch(e.target.value)}
                className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] pl-8 pr-3 py-1.5 text-xs text-gray-800 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Customer Table */}
        <div className="overflow-x-auto rounded-xl border border-[#ebe7f2]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#f1edff] bg-[#faf9fc] text-[10px] font-bold uppercase tracking-wider text-gray-400">
                <th className="px-4 py-3">ID / Code</th>
                <th className="px-4 py-3">Shop Profile</th>
                <th className="px-4 py-3">Assigned Beat Route</th>
                <th className="px-4 py-3">Assigned City / Address</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Outstanding</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1edff]">
              {adminTableCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-xs text-gray-400 italic">
                    No assigned retail shops found matching filters.
                  </td>
                </tr>
              ) : (
                adminTableCustomers.map((c: any) => {
                  const routesForShop = customerRoutesMap.get(c.id) || [];
                  return (
                    <tr key={c.id} className="hover:bg-[#faf9fc]">
                      <td className="px-4 py-3 font-mono font-bold text-[#5420d8]">{c.code}</td>
                      <td className="px-4 py-3 font-bold text-[#17141f]">{c.name}</td>
                      <td className="px-4 py-3">
                        {routesForShop.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {routesForShop.map((rt) => (
                              <span
                                key={rt.code}
                                className="inline-block rounded-md bg-[#f1edff] border border-[#e2ddec] px-2 py-0.5 text-[10px] font-bold text-[#5420d8]"
                              >
                                {rt.code}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-gray-400 font-normal italic">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{c.city || c.address || "—"}</td>
                      <td className="px-4 py-3 text-gray-600">{c.phone || c.email || "—"}</td>
                      <td className="px-4 py-3 font-bold text-gray-800">RS 0.00</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            c.isActive
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-red-50 text-red-700 border border-red-200"
                          }`}
                        >
                          {c.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT ASSIGNMENT MODAL */}
      {assignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl border border-[#ebe7f2] my-auto overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#f1edff] px-6 py-4 bg-[#faf9fc]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#5420d8] text-white font-bold text-sm shadow-xs">
                  <RouteIcon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#17141f]">
                    {editingRouteId ? "Edit Route Assignment" : "Create Route Assignment"}
                  </h3>
                  <p className="text-xs text-gray-500">{companyName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="rounded-xl p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAssignSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              {/* SECTION 1 — ROUTE */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-[#f1edff] pb-2 text-xs font-bold text-[#17141f]">
                  <RouteIcon className="h-4 w-4 text-[#5420d8]" />
                  Section 1 — Route
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Select Route <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={selectedRouteId}
                    onChange={(e) => handleRouteChange(e.target.value)}
                    className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs font-bold text-[#5420d8] focus:border-[#5420d8] focus:outline-none"
                  >
                    <option value="">[ Select Route ]</option>
                    {companyRoutes.map((r: any) => (
                      <option key={r.id} value={r.id}>
                        {r.code} — {r.name} {r.area ? `(${r.area})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* SECTION 2 — PRIMARY & BACKUP DRIVERS / REPS */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-[#f1edff] pb-2 text-xs font-bold text-[#17141f]">
                  <Users className="h-4 w-4 text-[#5420d8]" />
                  Section 2 — Assigned Driver / Sales Representative
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Primary Driver / Representative
                    </label>
                    <select
                      value={primaryRepId}
                      onChange={(e) => setPrimaryRepId(e.target.value)}
                      className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
                    >
                      <option value="">[ Select Driver / Representative ]</option>
                      {availableReps.map((cu: any) => {
                        const u = cu.user || cu;
                        const busy = isRepBusy(u.id, selectedRouteId);
                        const roleLabel = u.role || cu.role;
                        return (
                          <option key={u.id} value={u.id} disabled={busy}>
                            {u.name || u.email} ({roleLabel}) {busy ? "(Currently Assigned / Busy)" : ""}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Backup Driver / Representative
                    </label>
                    <select
                      value={backupRepId}
                      onChange={(e) => setBackupRepId(e.target.value)}
                      className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
                    >
                      <option value="">[ Select Backup Driver / Representative ]</option>
                      {availableReps.map((cu: any) => {
                        const u = cu.user || cu;
                        const busy = isRepBusy(u.id, selectedRouteId);
                        const roleLabel = u.role || cu.role;
                        return (
                          <option key={u.id} value={u.id} disabled={busy}>
                            {u.name || u.email} ({roleLabel}) {busy ? "(Currently Assigned / Busy)" : ""}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 3 — SCHEDULE & TARGET */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-[#f1edff] pb-2 text-xs font-bold text-[#17141f]">
                  <Clock className="h-4 w-4 text-[#5420d8]" />
                  Section 3 — Schedule & Target Visits
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Frequency
                    </label>
                    <select
                      value={frequency}
                      onChange={(e: any) => setFrequency(e.target.value)}
                      className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs font-semibold text-gray-800 focus:border-[#5420d8] focus:outline-none"
                    >
                      <option value="DAILY">DAILY</option>
                      <option value="WEEKLY">WEEKLY</option>
                      <option value="BI_WEEKLY">BI_WEEKLY</option>
                      <option value="MONTHLY">MONTHLY</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Target Visits / Calls
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={targetCalls}
                      onChange={(e) => setTargetCalls(e.target.value)}
                      className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                      End Date (Automatic Inactivation when passed)
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      min={startDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                    Scheduled Visit Days
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {VISIT_DAYS.map((day) => {
                      const selected = visitDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleVisitDay(day)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                            selected
                              ? "bg-[#5420d8] text-white border-[#5420d8]"
                              : "bg-white text-gray-700 border-[#e2ddec] hover:bg-[#f1edff]"
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* SECTION 4 — CUSTOMERS / SHOPS */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#f1edff] pb-2 text-xs font-bold text-[#17141f]">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4 text-[#5420d8]" />
                    Section 4 — Assign Customers / Shops ({selectedCustomerIds.length} Selected)
                  </div>
                </div>

                {!selectedRouteId ? (
                  <div className="p-8 text-center border border-dashed border-[#e2ddec] rounded-xl bg-[#faf9fc]">
                    <RouteIcon className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-xs font-bold text-gray-700">No Route Selected</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Please select a route in Section 1 to view and assign its associated customers/shops.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search route shops by name, code or city..."
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] pl-9 pr-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
                      />
                    </div>

                    <div className="max-h-48 overflow-y-auto rounded-xl border border-[#ebe7f2] bg-white divide-y divide-[#f1edff]">
                      {filteredModalCustomers.length === 0 ? (
                        <p className="p-6 text-xs text-gray-400 text-center italic">
                          No matching shops found in company.
                        </p>
                      ) : (
                        filteredModalCustomers.map((cust: any) => {
                          const isChecked = selectedCustomerIds.includes(cust.id);
                          const assignedRoutes = customerRoutesMap.get(cust.id) || [];
                          const otherRoutes = assignedRoutes.filter((r) => r.id !== selectedRouteId);
                          return (
                            <label
                              key={cust.id}
                              className={`flex items-center justify-between p-3 text-xs cursor-pointer transition ${
                                isChecked ? "bg-[#f1edff]/40" : "hover:bg-[#faf9fc]"
                              }`}
                            >
                              <div className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-bold text-[#17141f]">
                                    <span className="font-mono text-[#5420d8] mr-1.5">{cust.code}</span>
                                    {cust.name}
                                  </span>
                                  {otherRoutes.length > 0 && (
                                    <span className="text-[10px] font-medium bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded border border-amber-200">
                                      Assigned: {otherRoutes.map((r) => r.code).join(", ")}
                                    </span>
                                  )}
                                </div>
                                {cust.city && <span className="text-[11px] text-gray-500">{cust.city}</span>}
                              </div>

                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleCustomer(cust.id)}
                                className="h-4 w-4 rounded-md border-gray-300 text-[#5420d8] focus:ring-[#5420d8]"
                              />
                            </label>
                          );
                        })
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#f1edff]">
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(false)}
                  className="rounded-xl border border-[#e2ddec] px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assignLoading}
                  className="flex items-center gap-1.5 rounded-xl bg-[#5420d8] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#4216b5] disabled:opacity-50"
                >
                  {assignLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {editingRouteId ? "Update Assignment" : "Save Assignment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          ASSIGNMENT DETAILS DRAWER
      ========================================================= */}
      {drawerRoute && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]">
          <div className="flex h-full w-full flex-col bg-white shadow-2xl border-l border-gray-200 sm:max-w-md lg:max-w-lg">
            {/* Drawer Header */}
            <div className="shrink-0 border-b border-gray-200 bg-white">
              <div className="flex items-center justify-between px-6 py-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5420d8]">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f1edff]">
                    <RouteIcon className="h-4 w-4" />
                  </div>
                  <span>Route Details & Assignments</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerRoute(null)}
                  className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto bg-white">
              <div className="space-y-8 p-6">
                {/* Top Header Card Info Section */}
                <div className="space-y-5">
                  <div className="flex items-start justify-between">
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#5420d8] text-white text-xl font-bold shadow-sm">
                        <RouteIcon className="h-8 w-8" />
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="truncate text-xl font-bold text-gray-900">
                            {drawerRoute.name}
                          </h2>

                          <span
                            className={`
                              flex items-center gap-1.5
                              rounded-full
                              px-3 py-1
                              text-[11px]
                              font-bold
                              ${
                                drawerRoute.status === "ACTIVE"
                                  ? "bg-emerald-50 text-emerald-600"
                                  : "bg-red-50 text-red-600"
                              }
                            `}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                drawerRoute.status === "ACTIVE" ? "bg-emerald-500" : "bg-red-500"
                              }`}
                            />
                            {drawerRoute.status}
                          </span>
                        </div>

                        <div className="mt-1 flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-[#5420d8]">
                            {drawerRoute.code}
                          </span>
                          <span className="text-gray-300">•</span>
                          <span className="text-xs text-gray-500 truncate">
                            {[drawerRoute.area, drawerRoute.district]
                              .filter(Boolean)
                              .join(" • ") || "No area specified"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Pill-Shaped Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditAssignModal(drawerRoute)}
                      className="
                        flex flex-1 items-center justify-center gap-2
                        rounded-full
                        bg-[#5420d8]
                        px-4 py-3
                        text-xs font-bold text-white
                        shadow-sm
                        transition
                        hover:bg-[#4216b5]
                      "
                    >
                      <Pencil className="h-4 w-4" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingRoute(drawerRoute)}
                      className="
                        flex flex-1 items-center justify-center gap-2
                        rounded-full
                        bg-gray-900
                        px-4 py-3
                        text-xs font-bold text-white
                        shadow-sm
                        transition
                        hover:bg-black
                      "
                    >
                      <Trash2 className="h-4 w-4" />
                      Clear
                    </button>
                  </div>

                  {/* Summary Stat Cards */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Frequency</div>
                      <div className="mt-1 truncate text-xs font-bold text-gray-900">
                        {drawerRoute.frequency}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Target Visits</div>
                      <div className="mt-1 truncate text-xs font-bold text-gray-900">
                        {drawerRoute.targetCalls || 20}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Shops</div>
                      <div className="mt-1 truncate text-xs font-bold text-gray-900">
                        {drawerRoute.customers?.length || 0}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Assigned Personnel Section */}
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Assigned Representatives</h3>
                    <p className="text-[11px] text-gray-400">Primary and backup sales representatives</p>
                  </div>

                  <div className="grid grid-cols-1 gap-x-6 gap-y-5 rounded-2xl border border-gray-100 bg-gray-50/40 p-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Primary Sales Representative
                      </div>
                      <div className="text-xs font-bold text-gray-900">
                        {drawerRoute.primaryRep?.name || drawerRoute.primaryRep?.email || "Unassigned"}
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Backup Sales Representative
                      </div>
                      <div className="text-xs font-bold text-gray-900">
                        {drawerRoute.backupRep?.name || drawerRoute.backupRep?.email || "None"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Schedule & Targets Section */}
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Schedule & Targets</h3>
                    <p className="text-[11px] text-gray-400">Visit frequency and scheduled days</p>
                  </div>

                  <div className="grid grid-cols-1 gap-x-6 gap-y-5 rounded-2xl border border-gray-100 bg-gray-50/40 p-5 sm:grid-cols-2">
                    <div>
                      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">Frequency</div>
                      <div className="text-xs font-bold text-[#5420d8]">{drawerRoute.frequency}</div>
                    </div>

                    <div>
                      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">Target Visits</div>
                      <div className="text-xs font-bold text-gray-900">{drawerRoute.targetCalls || 20}</div>
                    </div>

                    <div>
                      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">Start Date</div>
                      <div className="text-xs font-medium text-gray-700">
                        {drawerRoute.startDate
                          ? new Date(drawerRoute.startDate).toLocaleDateString()
                          : "—"}
                      </div>
                    </div>

                    <div>
                      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">End Date</div>
                      <div className="text-xs font-medium text-gray-700">
                        {drawerRoute.endDate
                          ? new Date(drawerRoute.endDate).toLocaleDateString()
                          : "Ongoing"}
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Scheduled Visit Days
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(drawerRoute.visitDays || []).length > 0 ? (
                          (drawerRoute.visitDays || []).map((day: string) => (
                            <span key={day} className="rounded-lg bg-[#f1edff] px-2.5 py-1 text-[11px] font-bold text-[#5420d8]">
                              {day}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-gray-400 italic">No visit days specified</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Assigned Shops Section */}
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">
                      Assigned Shops ({drawerRoute.customers?.length || 0})
                    </h3>
                    <p className="text-[11px] text-gray-400">Retail outlets linked to this route</p>
                  </div>

                  {drawerRoute.customers?.length > 0 ? (
                    <div className="space-y-2">
                      {drawerRoute.customers.map((c: any) => (
                        <div
                          key={c.id}
                          className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50/60 p-4 transition hover:bg-gray-50"
                        >
                          <div className="min-w-0 pr-3">
                            <div className="truncate text-xs font-bold text-gray-900">
                              <span className="font-mono text-[#5420d8] mr-1.5">{c.code}</span>
                              {c.name}
                            </div>
                            <div className="mt-0.5 text-[11px] text-gray-500">{c.city || c.address || "No address"}</div>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                              c.isActive
                                ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                                : "bg-red-50 text-red-600 border border-red-200"
                            }`}
                          >
                            {c.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-4 py-5 text-center">
                      <p className="text-xs font-medium text-gray-400">No shops assigned to this route.</p>
                    </div>
                  )}
                </div>

                {/* Bottom spacing */}
                <div className="h-4" />
              </div>
            </div>
          </div>
        </div>
      )}
      {/* =========================================================
          END ASSIGNMENT DETAILS DRAWER
      ========================================================= */}

      {/* Delete Confirmation Modal */}
      {deletingRoute && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-[#ebe7f2]">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-600 mx-auto mb-4">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <h3 className="text-base font-bold text-gray-900 text-center">Clear Route Assignments</h3>
            <p className="mt-2 text-xs text-gray-500 text-center">
              Are you sure you want to clear sales reps and assignments for route{" "}
              <span className="font-bold text-gray-800">
                {deletingRoute.code} — {deletingRoute.name}
              </span>
              ?
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDeletingRoute(null)}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleRemoveAssignment}
                disabled={deleteLoading}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
              >
                {deleteLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Confirm Clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}