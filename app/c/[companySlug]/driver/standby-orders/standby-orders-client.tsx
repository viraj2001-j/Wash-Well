"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Truck,
  Store,
  CheckCircle2,
  Phone,
  MapPin,
  Search,
  Clock,
  ChevronRight,
  X,
  Package,
  ShoppingBag,
  Loader2,
  AlertTriangle,
  Calendar,
  PackageCheck,
  FileCheck,
  Printer,
  Download,
  BadgeCheck,
  ChevronLeft,
  Route as RouteIcon,
  User,
  ShieldCheck,
  Eye,
} from "lucide-react";

interface StandbyOrdersClientProps {
  companySlug: string;
  companyName: string;
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    role: string;
  };
  readyOrders: any[];
  stats: {
    totalReadyCount: number;
    totalItemsCount: number;
    totalAmountSum: number;
    outletsCount: number;
  };
  isFieldDriver?: boolean;
  activeWorkingRouteCount?: number;
  currentDayName?: string;
  assignedRouteCodes?: string[];
}

const PAGE_SIZE = 50;

export default function StandbyOrdersClient({
  companySlug,
  companyName,
  user,
  readyOrders: initialOrders = [],
  stats,
  isFieldDriver = false,
  activeWorkingRouteCount = 0,
  currentDayName = "Today",
  assignedRouteCodes = [],
}: StandbyOrdersClientProps) {
  const router = useRouter();

  const [orders, setOrders] = useState<any[]>(initialOrders);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Drawer & Handover Modal State
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [isHandoverOpen, setIsHandoverOpen] = useState(false);
  const [delivering, setDelivering] = useState(false);
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [receivedByPerson, setReceivedByPerson] = useState("");

  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setCurrentPage(1);
  };

  // Open Handover Confirmation Modal
  const handleOpenHandover = (ord: any) => {
    setSelectedOrder(ord);
    setReceivedByPerson(ord.customer?.name || "");
    setDeliveryNotes("");
    setIsHandoverOpen(true);
  };

  // Confirm Delivery & Update Order Status to COMPLETED
  const handleConfirmDelivery = async () => {
    if (!selectedOrder) return;
    setDelivering(true);

    try {
      const existingNotes = selectedOrder.notes ? `${selectedOrder.notes}\n` : "";
      const handoffInfo = receivedByPerson.trim() ? `[HANDED OVER TO: ${receivedByPerson.trim()}]` : "";
      const driverNotesStr = deliveryNotes.trim() ? `[DELIVERY NOTES: ${deliveryNotes.trim()}]` : "";
      const formattedNotes = `${existingNotes}[DELIVERED & COMPLETED BY DRIVER (${user.name || user.email}) ${handoffInfo} ${driverNotesStr}]`.trim();

      const res = await fetch(`/api/company/${companySlug}/orders/${selectedOrder.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newStatus: "COMPLETED",
          notes: formattedNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to confirm order delivery.");
      }

      showToast(
        `Order #${selectedOrder.code || selectedOrder.id.slice(-6)} successfully delivered & marked COMPLETED!`,
        "success"
      );

      // Remove order from standby ready list
      setOrders((prev) => prev.filter((o) => o.id !== selectedOrder.id));
      setIsHandoverOpen(false);
      setSelectedOrder(null);
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Error completing delivery.", "error");
    } finally {
      setDelivering(false);
    }
  };

  // Filter READY orders by search
  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      const code = (ord.code || ord.id || "").toLowerCase();
      const custName = (ord.customer?.name || "").toLowerCase();
      const custCode = (ord.customer?.code || "").toLowerCase();
      const custPhone = (ord.customer?.phone || "").toLowerCase();
      const city = (ord.customer?.city || ord.customer?.address || "").toLowerCase();
      return (
        code.includes(q) ||
        custName.includes(q) ||
        custCode.includes(q) ||
        custPhone.includes(q) ||
        city.includes(q)
      );
    });
  }, [orders, search]);

  // Pagination Math (50 per page)
  const totalRecords = filteredOrders.length;
  const totalPages = Math.ceil(totalRecords / PAGE_SIZE) || 1;
  const validCurrentPage = Math.min(currentPage, totalPages);

  const paginatedOrders = useMemo(() => {
    const startIdx = (validCurrentPage - 1) * PAGE_SIZE;
    return filteredOrders.slice(startIdx, startIdx + PAGE_SIZE);
  }, [filteredOrders, validCurrentPage]);

  return (
    <div className="mx-auto w-full max-w-lg md:max-w-4xl lg:max-w-[1500px] p-4 sm:p-6 lg:p-8 space-y-6 pb-24 min-h-screen bg-gray-50/50">
      {/* Toast Notifications */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold text-white shadow-xl transition-all animate-in fade-in slide-in-from-top-2 ${
            toast.type === "success" ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {toast.type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-gray-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
              {companyName}
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-[11px] font-semibold text-gray-500">
              Driver Route Portal
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-black text-gray-900 flex items-center gap-2">
            <PackageCheck className="h-7 w-7 text-emerald-600" />
            Standby Orders
          </h1>
          <p className="mt-0.5 text-xs text-gray-500">
            {isFieldDriver
              ? `Showing READY orders strictly belonging to customer outlets on your assigned route(s) (${assignedRouteCodes.join(", ") || "Assigned Beat"}).`
              : "Company-wide READY orders standby queue filtered for assigned drivers and routes."}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-bold text-emerald-700 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" />
            <span>Assigned Drivers Only</span>
          </div>
        </div>
      </div>

      {/* Driver Assigned Route Banner */}
      {isFieldDriver && (
        <div className="rounded-2xl border border-emerald-100 bg-[#faf9fc] p-4 text-xs flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 font-bold">
              <RouteIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-gray-900">
                Driver Route Assignment — {user.name || user.email}
              </p>
              <p className="text-gray-500 text-[11px]">
                {assignedRouteCodes.length > 0
                  ? `Server-side database filtered: Showing READY orders for your assigned route(s): ${assignedRouteCodes.join(", ")}.`
                  : "No assigned routes currently configured for your driver profile."}
              </p>
            </div>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-[10px] font-bold border shrink-0 ${
              assignedRouteCodes.length > 0
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
          >
            {assignedRouteCodes.length > 0 ? `${assignedRouteCodes.length} Assigned Routes` : "No Routes"}
          </span>
        </div>
      )}

      {/* Metrics Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Ready Standby Orders
            </span>
            <PackageCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-black text-emerald-800">{totalRecords}</p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#5420d8]">
              Total Garments
            </span>
            <Package className="h-4 w-4 text-[#5420d8]" />
          </div>
          <p className="mt-2 text-xl font-black text-[#5420d8]">
            {orders.reduce((acc, o) => acc + (o.items?.length || 0), 0)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
              Total Order Value
            </span>
            <ShoppingBag className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-black text-emerald-600">
            Rs. {orders.reduce((acc, o) => acc + Number(o.totalAmount || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Customer Shops
            </span>
            <Store className="h-4 w-4 text-gray-400" />
          </div>
          <p className="mt-2 text-xl font-black text-gray-800">
            {new Set(orders.map((o) => o.customerId).filter(Boolean)).size}
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search standby orders by ID, shop name, code or city..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] pl-9 pr-3.5 py-2 text-xs text-gray-800 focus:border-emerald-600 focus:outline-none font-medium"
          />
        </div>

        <span className="text-xs font-semibold text-gray-500">
          Showing <span className="font-bold text-emerald-700">{filteredOrders.length}</span> standby READY orders
        </span>
      </div>

      {/* SYSTEM TABLE MANNER (50 RECORDS PER PAGE) */}
      <div className="overflow-hidden rounded-2xl border border-[#ebe7f2] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[950px]">
            <thead className="border-b border-[#ebe7f2] bg-[#faf9fc] text-[10px] font-bold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4">Order Code</th>
                <th className="px-5 py-4">Collection Date</th>
                <th className="px-5 py-4">Customer Outlet</th>
                <th className="px-5 py-4">Contact / City</th>
                <th className="px-5 py-4">Assigned Route</th>
                <th className="px-5 py-4 text-center">Items & Weight</th>
                <th className="px-5 py-4 text-right">Total Amount</th>
                <th className="px-5 py-4 text-center">Status</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1edff]">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-400">
                    <BadgeCheck className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
                    <p className="font-bold text-gray-800">No Standby READY Orders Found</p>
                    <p className="text-[11px] text-gray-500 mt-0.5 max-w-md mx-auto">
                      {search
                        ? "No ready orders match your search filter."
                        : isFieldDriver
                        ? "Only READY orders belonging to customer outlets on your assigned route(s) are returned. Orders from other routes or other statuses are strictly excluded."
                        : "No READY orders available in standby."}
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((ord) => {
                  const cust = ord.customer || {};
                  const routeCustomer = cust.routeCustomers?.[0];
                  const route = routeCustomer?.route;
                  const itemCount = (ord.items || []).length;
                  const invoice = ord.invoices?.[0];

                  return (
                    <tr
                      key={ord.id}
                      onClick={() => setSelectedOrder(ord)}
                      className="hover:bg-[#faf9fc] transition cursor-pointer group"
                    >
                      <td className="px-5 py-3.5 font-mono font-bold text-[#5420d8] group-hover:underline">
                        #{ord.code || ord.id.slice(-6).toUpperCase()}
                      </td>

                      <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap">
                        <span suppressHydrationWarning className="font-medium">
                          {new Date(ord.createdAt).toLocaleDateString()}
                        </span>
                        <span className="block text-[10px] text-gray-400">
                          {new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 font-bold text-gray-900">
                        {cust.name || "Customer Outlet"}
                        <span className="block font-mono text-[10px] text-gray-400 font-normal">
                          Code: {cust.code || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-gray-600">
                        {cust.phone ? (
                          <span className="font-medium flex items-center gap-1 text-emerald-700">
                            <Phone className="h-3 w-3 text-emerald-600" />
                            {cust.phone}
                          </span>
                        ) : (
                          <span className="text-gray-400 italic">No phone</span>
                        )}
                        <span className="block text-[10px] text-gray-500 truncate max-w-[140px]">
                          {cust.city || cust.address || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        {route ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                            <RouteIcon className="h-3 w-3" />
                            {route.code} — {route.name}
                          </span>
                        ) : (
                          <span className="text-gray-400 italic text-[10px]">Unassigned Route</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-center">
                        <span className="font-bold text-gray-800">{itemCount} items</span>
                        <span className="block text-[10px] text-gray-400">
                          {invoice?.totalWeightKg ? `${invoice.totalWeightKg} Kg` : "No weight"}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-right font-mono font-bold text-gray-900">
                        Rs. {(ord.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>

                      <td className="px-5 py-3.5 text-center">
                        <span className="inline-block rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                          READY
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => handleOpenHandover(ord)}
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-bold transition shadow-xs"
                          >
                            <PackageCheck className="h-3.5 w-3.5" />
                            Deliver
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(ord)}
                            className="inline-flex items-center gap-1 rounded-xl bg-gray-100 hover:bg-[#5420d8] hover:text-white text-gray-700 px-2.5 py-1.5 text-xs font-bold transition"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Inspect
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* SYSTEM PAGINATION FOOTER */}
        {totalRecords > 0 && (
          <div className="flex items-center justify-between border-t border-[#ebe7f2] bg-[#faf9fc] px-6 py-3.5 text-xs text-gray-500">
            <div>
              Showing{" "}
              <strong className="text-gray-900">
                {totalRecords === 0 ? 0 : (validCurrentPage - 1) * PAGE_SIZE + 1}
              </strong>{" "}
              to{" "}
              <strong className="text-gray-900">
                {Math.min(validCurrentPage * PAGE_SIZE, totalRecords)}
              </strong>{" "}
              of <strong className="text-emerald-700">{totalRecords}</strong> standby READY orders
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={validCurrentPage <= 1}
                onClick={() => setCurrentPage(validCurrentPage - 1)}
                className="flex h-8 items-center gap-1 rounded-lg border border-[#e2ddec] bg-white px-3 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 transition"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>

              <span className="text-xs font-bold text-[#17141f] px-2">
                Page {validCurrentPage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={validCurrentPage >= totalPages}
                onClick={() => setCurrentPage(validCurrentPage + 1)}
                className="flex h-8 items-center gap-1 rounded-lg border border-[#e2ddec] bg-white px-3 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 transition"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* READ-ONLY DRAWER FOR INSPECTING READY ORDER */}
      {selectedOrder && !isHandoverOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end animate-in fade-in">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col overflow-y-auto animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div className="p-5 border-b border-gray-200 bg-[#faf9fc] flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#5420d8]">
                    #{selectedOrder.code || selectedOrder.id.slice(-6).toUpperCase()}
                  </span>
                  <span className="rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                    STANDBY READY
                  </span>
                </div>
                <h2 className="text-base font-bold text-gray-900 mt-1">
                  {selectedOrder.customer?.name || "Customer Outlet"}
                </h2>
                <p className="text-xs text-gray-500">
                  Booked: {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-xl p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="p-6 space-y-6 flex-1 text-xs">
              {/* Primary Deliver Action Button */}
              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 space-y-2">
                <h3 className="font-bold text-emerald-900 uppercase tracking-wider text-xs flex items-center gap-1.5">
                  <PackageCheck className="h-4 w-4 text-emerald-700" />
                  Standby Ready Delivery Handover
                </h3>
                <p className="text-[11px] text-emerald-800">
                  Deliver processed garments to customer outlet and complete order lifecycle.
                </p>
                <button
                  type="button"
                  onClick={() => handleOpenHandover(selectedOrder)}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white shadow-md hover:bg-emerald-700 transition"
                >
                  <PackageCheck className="h-4 w-4" />
                  Complete Delivery & Mark COMPLETED
                </button>
              </div>

              {/* Customer Info */}
              <div className="bg-white border border-[#ebe7f2] rounded-2xl p-4 space-y-3 shadow-2xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 border-b border-[#f1edff] pb-2 flex items-center justify-between">
                  <span>Customer Shop Details</span>
                  <Store className="h-3.5 w-3.5 text-[#5420d8]" />
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">Shop Name</span>
                    <span className="font-bold text-gray-900">{selectedOrder.customer?.name || "—"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">Customer Code</span>
                    <span className="font-mono font-bold text-[#5420d8]">{selectedOrder.customer?.code || "—"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">Phone</span>
                    <span className="font-bold text-gray-800">{selectedOrder.customer?.phone || "—"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">City</span>
                    <span className="font-bold text-gray-800">{selectedOrder.customer?.city || "—"}</span>
                  </div>
                </div>
              </div>

              {/* Garment Breakdown */}
              <div className="bg-white border border-[#ebe7f2] rounded-2xl p-4 space-y-3 shadow-2xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 border-b border-[#f1edff] pb-2 flex items-center justify-between">
                  <span>Processed Garments ({selectedOrder.items?.length || 0})</span>
                  <Package className="h-3.5 w-3.5 text-[#5420d8]" />
                </h3>

                <div className="space-y-2">
                  {(selectedOrder.items || []).map((item: any, idx: number) => (
                    <div
                      key={item.id || idx}
                      className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0"
                    >
                      <div>
                        <p className="font-bold text-gray-900">
                          {item.process?.processName || item.service?.serviceName || "Laundry Item"}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          Quantity: <span className="font-bold text-gray-700">{item.quantity || 1}</span> × Rs. {(item.unitPrice || 0).toLocaleString()}
                        </p>
                      </div>
                      <p className="font-mono font-bold text-gray-900">
                        Rs. {(item.subTotal || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              {selectedOrder.notes && (
                <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200/80 text-xs text-amber-950 space-y-1">
                  <p className="font-bold uppercase tracking-wider text-[10px] text-amber-800">
                    Logged Inspection Remarks & Notes:
                  </p>
                  <p className="whitespace-pre-wrap font-medium">{selectedOrder.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DELIVERY HANDOVER CONFIRMATION MODAL */}
      {isHandoverOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full border border-emerald-200 overflow-hidden animate-in zoom-in-95 my-auto">
            {/* Header */}
            <div className="p-5 border-b border-emerald-100 bg-emerald-50/60 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 font-bold">
                  <PackageCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-emerald-950">
                    Confirm Delivery #{selectedOrder.code || selectedOrder.id.slice(-6).toUpperCase()}
                  </h2>
                  <p className="text-[11px] text-emerald-700 font-medium">
                    {selectedOrder.customer?.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsHandoverOpen(false)}
                className="rounded-xl p-1.5 text-emerald-500 hover:bg-emerald-100 hover:text-emerald-800 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4 text-xs">
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 text-gray-700 text-[11px] space-y-1">
                <p className="font-bold text-gray-900">Order Delivery Summary:</p>
                <p>Total Items: <strong className="text-[#5420d8]">{selectedOrder.items?.length || 0} items</strong></p>
                <p>Total Order Amount: <strong className="text-emerald-700 font-mono">Rs. {Number(selectedOrder.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong></p>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Received By / Customer Representative Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Shop Manager, John Doe"
                  value={receivedByPerson}
                  onChange={(e) => setReceivedByPerson(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-[#faf9fc] p-2.5 text-xs text-gray-900 focus:border-emerald-600 focus:outline-none font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Delivery Notes / Remarks (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Handed over 12 garments in bag #04..."
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 bg-[#faf9fc] p-3 text-xs text-gray-900 focus:border-emerald-600 focus:outline-none resize-none font-medium"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsHandoverOpen(false)}
                className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={delivering}
                onClick={handleConfirmDelivery}
                className="flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition disabled:opacity-50"
              >
                {delivering ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <PackageCheck className="h-3.5 w-3.5" />
                )}
                Confirm & Mark COMPLETED
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
