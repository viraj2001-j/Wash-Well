"use client";

import { useState } from "react";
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
} from "lucide-react";
import DriverDeliveryModal from "./driver-delivery-modal";

interface DeliverProductsClientProps {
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
}

export default function DeliverProductsClient({
  companySlug,
  companyName,
  user,
  readyOrders: initialOrders = [],
  stats,
  isFieldDriver = false,
  activeWorkingRouteCount = 0,
  currentDayName = "Today",
}: DeliverProductsClientProps) {
  const router = useRouter();

  const [orders, setOrders] = useState<any[]>(initialOrders);
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  // Delivery Handover Modal & State
  const [isHandoverOpen, setIsHandoverOpen] = useState(false);
  const [delivering, setDelivering] = useState(false);
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [receivedByPerson, setReceivedByPerson] = useState("");

  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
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

      // Remove from ready delivery queue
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
  const filteredOrders = orders.filter((ord) => {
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
              Driver Dispatch Portal
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-black text-gray-900 flex items-center gap-2">
            <PackageCheck className="h-7 w-7 text-emerald-600" />
            Deliver Products (Ready Orders)
          </h1>
          <p className="mt-0.5 text-xs text-gray-500">
            {isFieldDriver
              ? `Showing READY orders for your active beat route(s) today (${currentDayName}).`
              : "Ready laundry orders awaiting driver delivery handover to customer outlets."}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-bold text-emerald-700 flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>{currentDayName} Route Schedule</span>
          </div>
        </div>
      </div>

      {/* Driver Assigned Route Status Banner */}
      {isFieldDriver && (
        <div className="rounded-2xl border border-emerald-100 bg-[#faf9fc] p-4 text-xs flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 font-bold">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-gray-900">
                Driver Scoped Delivery Route — {user.name || user.email}
              </p>
              <p className="text-gray-500 text-[11px]">
                {activeWorkingRouteCount > 0
                  ? `Showing READY delivery orders only for your ${activeWorkingRouteCount} active route(s) on ${currentDayName}.`
                  : `No active working delivery routes scheduled for you today (${currentDayName}).`}
              </p>
            </div>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-[10px] font-bold border shrink-0 ${
              activeWorkingRouteCount > 0
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
          >
            {activeWorkingRouteCount > 0 ? "Route Active Today" : "Standby Today"}
          </span>
        </div>
      )}

      {/* Workload Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Ready Deliveries
            </span>
            <PackageCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-black text-emerald-800">{orders.length}</p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#5420d8]">
              Total Products / Items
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
              Delivery Value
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
              Customer Outlets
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
            placeholder="Search ready orders by ID, customer name, code or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] pl-9 pr-3.5 py-2 text-xs text-gray-800 focus:border-emerald-600 focus:outline-none font-medium"
          />
        </div>

        <span className="text-xs font-semibold text-gray-500">
          Showing <span className="font-bold text-emerald-700">{filteredOrders.length}</span> ready delivery orders
        </span>
      </div>

      {/* READY ORDERS CARDS GRID */}
      <div className="space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-dashed border-gray-200 bg-white shadow-xs">
            <BadgeCheck className="h-10 w-10 text-emerald-500 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-gray-800">
              {isFieldDriver && activeWorkingRouteCount === 0
                ? `No Active Delivery Beat Routes Scheduled Today (${currentDayName})`
                : "All Deliveries Up To Date"}
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              {search
                ? "No ready delivery orders match your search query."
                : isFieldDriver && activeWorkingRouteCount === 0
                ? `You have no working delivery routes active on ${currentDayName}. Relevant ready orders for your active route will display automatically.`
                : "No ready orders currently waiting for delivery along your route."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOrders.map((ord) => {
              const cust = ord.customer || {};
              const routeCustomer = cust.routeCustomers?.[0];
              const route = routeCustomer?.route;
              const itemCount = (ord.items || []).length;
              const invoice = ord.invoices?.[0];

              return (
                <div
                  key={ord.id}
                  onClick={() => setSelectedOrder(ord)}
                  className="rounded-2xl border border-emerald-200/70 bg-white p-5 shadow-xs hover:border-emerald-500 hover:shadow-md transition cursor-pointer flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    {/* Card Top */}
                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-[#5420d8]">
                          #{ord.code || ord.id.slice(-6).toUpperCase()}
                        </span>
                        <span className="rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                          READY
                        </span>
                      </div>
                      <span suppressHydrationWarning className="text-[10px] text-gray-400 font-semibold">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    {/* Customer Info */}
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 group-hover:text-emerald-700 transition">
                        {cust.name || "Customer Outlet"}
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                        <Store className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                        <span>Code: {cust.code || "—"}</span>
                      </p>
                      {cust.phone && (
                        <p className="text-xs text-gray-600 mt-1 flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span className="font-medium">{cust.phone}</span>
                        </p>
                      )}
                      {(cust.address || cust.city) && (
                        <p className="text-xs text-gray-500 mt-1 flex items-start gap-1">
                          <MapPin className="h-3.5 w-3.5 text-purple-600 shrink-0 mt-0.5" />
                          <span className="truncate">{[cust.address, cust.city].filter(Boolean).join(", ")}</span>
                        </p>
                      )}
                    </div>

                    {/* Route tag */}
                    {route && (
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-800 border border-emerald-200/60">
                        <span>Route: {route.code} — {route.name}</span>
                      </div>
                    )}
                  </div>

                  {/* Card Bottom */}
                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold block uppercase">
                        {itemCount} Garment Items {invoice?.totalWeightKg ? `(${invoice.totalWeightKg} Kg)` : ""}
                      </span>
                      <span className="font-mono font-black text-sm text-[#17141f]">
                        Rs. {(ord.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenHandover(ord);
                      }}
                      className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-xs"
                    >
                      <PackageCheck className="h-3.5 w-3.5" />
                      Deliver Now
                    </button>
                  </div>
                </div>
              );
            })}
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
                    READY FOR DELIVERY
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
                  Ready Order Delivery Handover
                </h3>
                <p className="text-[11px] text-emerald-800">
                  Hand over processed garments to customer outlet and complete delivery record.
                </p>
                <button
                  type="button"
                  onClick={() => handleOpenHandover(selectedOrder)}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white shadow-md hover:bg-emerald-700 transition"
                >
                  <PackageCheck className="h-4 w-4" />
                  Complete Delivery & Hand Over Order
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
                  <div className="col-span-2">
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">Address</span>
                    <span className="font-medium text-gray-800">{selectedOrder.customer?.address || "No address"}</span>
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

              {/* Logged Notes */}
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

      {/* ENHANCED DRIVER DELIVERY + INVOICE + PAYMENT COLLECTION MODAL */}
      {isHandoverOpen && selectedOrder && (
        <DriverDeliveryModal
          isOpen={isHandoverOpen}
          onClose={() => {
            setIsHandoverOpen(false);
            setSelectedOrder(null);
          }}
          order={selectedOrder}
          companySlug={companySlug}
          companyName={companyName}
          driverUser={user}
          onSuccess={(updatedOrder) => {
            showToast(
              `Order #${updatedOrder.code || updatedOrder.id.slice(-6).toUpperCase()} handover & payment saved!`,
              "success"
            );
            if (updatedOrder.status === "COMPLETED") {
              setOrders((prev) => prev.filter((o) => o.id !== updatedOrder.id));
            } else {
              setOrders((prev) =>
                prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
              );
            }
            setIsHandoverOpen(false);
            setSelectedOrder(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
