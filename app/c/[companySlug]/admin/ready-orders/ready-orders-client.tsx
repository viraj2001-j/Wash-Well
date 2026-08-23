"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Search,
  Package,
  ShoppingBag,
  Store,
  Phone,
  MapPin,
  X,
  User,
  Eye,
  Loader2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Route as RouteIcon,
  BadgeCheck,
  Truck,
  ArrowRight,
  FileCheck,
  Printer,
  Download,
  Plus,
  Trash2,
  DollarSign,
  ShieldCheck,
  Receipt,
  FileText,
} from "lucide-react";

interface ReadyOrdersClientProps {
  companySlug: string;
  companyName: string;
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    role: string;
  };
  initialOrders: any[];
}

interface FinalizationItemInput {
  id?: string;
  serviceId?: number | null;
  processId?: number | null;
  itemCategory?: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  subTotal: number;
}

const PAGE_SIZE = 50;

export default function ReadyOrdersClient({
  companySlug,
  companyName,
  user,
  initialOrders = [],
}: ReadyOrdersClientProps) {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>(initialOrders);

  // Filter States
  const [search, setSearch] = useState("");
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>("PROCESSING");
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>("ALL");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);

  // Drawer State
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // MARK AS READY MODAL STATE
  const [isFinalizeModalOpen, setIsFinalizeModalOpen] = useState(false);
  const [finalizingOrder, setFinalizingOrder] = useState<any | null>(null);
  const [finalizing, setFinalizing] = useState(false);

  // Finalization Form State
  const [itemsList, setItemsList] = useState<FinalizationItemInput[]>([]);
  const [totalWeightKg, setTotalWeightKg] = useState<number>(0);
  const [additionalCharges, setAdditionalCharges] = useState<number>(0);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [finalizationNotes, setFinalizationNotes] = useState<string>("");

  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Filter Handlers
  const handleSearchChange = (val: string) => {
    setSearch(val);
    setCurrentPage(1);
  };

  const handleTabChange = (val: string) => {
    setSelectedStatusTab(val);
    setCurrentPage(1);
  };

  const handleDateFilterChange = (val: string) => {
    setSelectedDateFilter(val);
    setCurrentPage(1);
  };

  // Open Mark as Ready Modal (does NOT update status immediately!)
  const handleOpenMarkAsReadyModal = (ord: any) => {
    setFinalizingOrder(ord);

    // Populate initial items from existing order items or finalization
    const existingFinalization = ord.readyOrderFinalization;
    const invoice = ord.invoices?.[0];

    if (existingFinalization && existingFinalization.items?.length > 0) {
      setItemsList(
        existingFinalization.items.map((i: any) => ({
          serviceId: i.serviceId || null,
          processId: i.processId || null,
          itemCategory: i.itemCategory || "",
          itemName: i.itemName || "Garment Item",
          quantity: i.quantity || 1,
          unitPrice: i.unitPrice || 0,
          subTotal: i.subTotal || (i.quantity || 1) * (i.unitPrice || 0),
        }))
      );
      setTotalWeightKg(existingFinalization.totalWeightKg || invoice?.totalWeightKg || 0);
      setAdditionalCharges(existingFinalization.additionalCharges || 0);
      setDiscountAmount(existingFinalization.discountAmount || 0);
      setFinalizationNotes(existingFinalization.notes || "");
    } else if (ord.items && ord.items.length > 0) {
      setItemsList(
        ord.items.map((i: any) => {
          const name = i.process?.processName || i.service?.serviceName || "Garment Item";
          const qty = i.quantity || 1;
          const uPrice = i.unitPrice || 0;
          return {
            serviceId: i.serviceId || null,
            processId: i.processId || null,
            itemCategory: i.service?.garmentType || i.process?.category || "",
            itemName: name,
            quantity: qty,
            unitPrice: uPrice,
            subTotal: i.subTotal || qty * uPrice,
          };
        })
      );
      setTotalWeightKg(invoice?.totalWeightKg || 0);
      setAdditionalCharges(0);
      setDiscountAmount(invoice?.discountAmount || 0);
      setFinalizationNotes("");
    } else {
      setItemsList([
        {
          itemName: "Cloth / Laundry Processing",
          quantity: 1,
          unitPrice: ord.totalAmount || 0,
          subTotal: ord.totalAmount || 0,
        },
      ]);
      setTotalWeightKg(invoice?.totalWeightKg || 0);
      setAdditionalCharges(0);
      setDiscountAmount(0);
      setFinalizationNotes("");
    }

    setIsFinalizeModalOpen(true);
  };

  // Math Calculations for Finalization Modal
  const calculatedSubTotal = useMemo(() => {
    return itemsList.reduce((acc, item) => acc + (Number(item.quantity || 0) * Number(item.unitPrice || 0)), 0);
  }, [itemsList]);

  const calculatedGrandTotal = useMemo(() => {
    return Math.max(0, calculatedSubTotal + Number(additionalCharges || 0) - Number(discountAmount || 0));
  }, [calculatedSubTotal, additionalCharges, discountAmount]);

  // Item List Modifiers
  const handleItemChange = (index: number, field: keyof FinalizationItemInput, value: any) => {
    setItemsList((prev) => {
      const updated = [...prev];
      const current = { ...updated[index], [field]: value };

      if (field === "quantity" || field === "unitPrice") {
        const qty = Math.max(1, Number(field === "quantity" ? value : current.quantity));
        const price = Math.max(0, Number(field === "unitPrice" ? value : current.unitPrice));
        current.quantity = qty;
        current.unitPrice = price;
        current.subTotal = qty * price;
      }

      updated[index] = current;
      return updated;
    });
  };

  const handleAddItem = () => {
    setItemsList((prev) => [
      ...prev,
      {
        itemName: "New Laundry Item",
        quantity: 1,
        unitPrice: 100,
        subTotal: 100,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (itemsList.length <= 1) {
      showToast("At least one clothing / service item is required.", "error");
      return;
    }
    setItemsList((prev) => prev.filter((_, i) => i !== index));
  };

  // SAVE & MARK AS READY TRANSACTION SUBMISSION
  const handleSaveAndMarkAsReady = async () => {
    if (!finalizingOrder) return;
    if (itemsList.length === 0) {
      showToast("Please add at least one item to finalize order.", "error");
      return;
    }

    setFinalizing(true);
    setUpdatingId(finalizingOrder.id);

    try {
      const finalizationPayload = {
        totalWeightKg: Number(totalWeightKg || 0),
        subTotal: calculatedSubTotal,
        additionalCharges: Number(additionalCharges || 0),
        discountAmount: Number(discountAmount || 0),
        grandTotal: calculatedGrandTotal,
        notes: finalizationNotes.trim() || null,
        items: itemsList.map((i) => ({
          serviceId: i.serviceId || null,
          processId: i.processId || null,
          itemCategory: i.itemCategory || null,
          itemName: i.itemName.trim() || "Garment Item",
          quantity: Math.max(1, Number(i.quantity || 1)),
          unitPrice: Number(i.unitPrice || 0),
          subTotal: Number(i.subTotal || i.quantity * i.unitPrice),
        })),
      };

      const res = await fetch(`/api/company/${companySlug}/orders/${finalizingOrder.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newStatus: "READY",
          finalizationData: finalizationPayload,
          notes: finalizationNotes.trim()
            ? `[FINALIZED & MARKED READY BY ADMIN (${user.name || user.email})]: ${finalizationNotes.trim()}`
            : `[FINALIZED & MARKED READY BY ADMIN (${user.name || user.email})]`,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to finalize order details and update status to READY.");
      }

      showToast(
        `Order #${finalizingOrder.code || finalizingOrder.id.slice(-6)} successfully finalized & marked READY!`,
        "success"
      );

      // Create local finalization structure
      const updatedFinalizationObj = {
        id: data.data?.readyOrderFinalization?.id || `final-${Date.now()}`,
        totalWeightKg: Number(totalWeightKg || 0),
        subTotal: calculatedSubTotal,
        additionalCharges: Number(additionalCharges || 0),
        discountAmount: Number(discountAmount || 0),
        grandTotal: calculatedGrandTotal,
        notes: finalizationNotes.trim() || null,
        finalizedByUser: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
        createdAt: new Date().toISOString(),
        items: itemsList,
      };

      // Update local orders list
      setOrders((prev) =>
        prev.map((o) =>
          o.id === finalizingOrder.id
            ? {
                ...o,
                status: "READY",
                totalAmount: calculatedGrandTotal,
                readyOrderFinalization: updatedFinalizationObj,
              }
            : o
        )
      );

      if (selectedOrder?.id === finalizingOrder.id) {
        setSelectedOrder((prev: any) =>
          prev
            ? {
                ...prev,
                status: "READY",
                totalAmount: calculatedGrandTotal,
                readyOrderFinalization: updatedFinalizationObj,
              }
            : null
        );
      }

      setIsFinalizeModalOpen(false);
      setFinalizingOrder(null);
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Error finalizing order.", "error");
    } finally {
      setFinalizing(false);
      setUpdatingId(null);
    }
  };

  // Filter Logic
  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      // 1. Search Query
      const q = search.trim().toLowerCase();
      if (q) {
        const code = (ord.code || ord.id || "").toLowerCase();
        const custName = (ord.customer?.name || "").toLowerCase();
        const custCode = (ord.customer?.code || "").toLowerCase();
        const custPhone = (ord.customer?.phone || "").toLowerCase();
        const city = (ord.customer?.city || ord.customer?.address || "").toLowerCase();
        const drvName = (ord.user?.name || ord.user?.email || "").toLowerCase();

        const matchesSearch =
          code.includes(q) ||
          custName.includes(q) ||
          custCode.includes(q) ||
          custPhone.includes(q) ||
          city.includes(q) ||
          drvName.includes(q);

        if (!matchesSearch) return false;
      }

      // 2. Status Tab Filter
      if (selectedStatusTab !== "ALL" && ord.status !== selectedStatusTab) {
        return false;
      }

      // 3. Date Filter
      if (selectedDateFilter !== "ALL") {
        const orderDate = new Date(ord.createdAt);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDateFilter === "TODAY") {
          const oDate = new Date(ord.createdAt);
          oDate.setHours(0, 0, 0, 0);
          if (oDate.getTime() !== today.getTime()) return false;
        } else if (selectedDateFilter === "YESTERDAY") {
          const yesterday = new Date(today);
          yesterday.setDate(yesterday.getDate() - 1);
          const oDate = new Date(ord.createdAt);
          oDate.setHours(0, 0, 0, 0);
          if (oDate.getTime() !== yesterday.getTime()) return false;
        } else if (selectedDateFilter === "THIS_WEEK") {
          const sevenDaysAgo = new Date(today);
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
          if (orderDate < sevenDaysAgo) return false;
        }
      }

      return true;
    });
  }, [orders, search, selectedStatusTab, selectedDateFilter]);

  // Pagination Math (50 per page)
  const totalRecords = filteredOrders.length;
  const totalPages = Math.ceil(totalRecords / PAGE_SIZE) || 1;
  const validCurrentPage = Math.min(currentPage, totalPages);

  const paginatedOrders = useMemo(() => {
    const startIdx = (validCurrentPage - 1) * PAGE_SIZE;
    return filteredOrders.slice(startIdx, startIdx + PAGE_SIZE);
  }, [filteredOrders, validCurrentPage]);

  // Metrics
  const processingCount = orders.filter((o) => o.status === "PROCESSING").length;
  const readyCount = orders.filter((o) => o.status === "READY").length;
  const totalGarmentsCount = orders.reduce((acc, o) => acc + (o.items?.length || 0), 0);
  const totalValueSum = orders.reduce((acc, o) => acc + Number(o.totalAmount || 0), 0);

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
              Admin & Operations Dashboard
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-black text-gray-900 flex items-center gap-2">
            <CheckCircle2 className="h-7 w-7 text-emerald-600" />
            Ready Orders Management
          </h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Inspect driver-collected <span className="font-bold text-blue-600">PROCESSING</span> orders, finalize prices/garment details in modal, and transition to <span className="font-bold text-emerald-600">READY</span>.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-bold text-emerald-700 flex items-center gap-2">
            <BadgeCheck className="h-4 w-4" />
            <span>Single-Transaction Ready Finalization</span>
          </div>
        </div>
      </div>

      {/* Summary Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
              Awaiting Ready (Processing)
            </span>
            <Clock className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-xl font-black text-blue-800">{processingCount}</p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Ready For Dispatch
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-black text-emerald-800">{readyCount}</p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#5420d8]">
              Total Garment Items
            </span>
            <Package className="h-4 w-4 text-[#5420d8]" />
          </div>
          <p className="mt-2 text-xl font-black text-[#5420d8]">{totalGarmentsCount}</p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
              Total Order Value
            </span>
            <ShoppingBag className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-black text-emerald-700">
            Rs. {totalValueSum.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by order ID, shop name, driver, city..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] pl-9 pr-3.5 py-2 text-xs text-gray-800 focus:border-emerald-600 focus:outline-none font-medium"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 rounded-xl border border-[#e2ddec] bg-[#faf9fc] p-1 text-xs font-bold w-full md:w-auto">
            <button
              type="button"
              onClick={() => handleTabChange("PROCESSING")}
              className={`rounded-lg px-3 py-1.5 transition ${
                selectedStatusTab === "PROCESSING"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-gray-600 hover:bg-gray-200/60"
              }`}
            >
              Processing ({processingCount})
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("READY")}
              className={`rounded-lg px-3 py-1.5 transition ${
                selectedStatusTab === "READY"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-gray-600 hover:bg-gray-200/60"
              }`}
            >
              Ready ({readyCount})
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("ALL")}
              className={`rounded-lg px-3 py-1.5 transition ${
                selectedStatusTab === "ALL"
                  ? "bg-[#5420d8] text-white shadow-xs"
                  : "text-gray-600 hover:bg-gray-200/60"
              }`}
            >
              All Queue ({orders.length})
            </button>
          </div>

          {/* Date Filter */}
          <select
            value={selectedDateFilter}
            onChange={(e) => handleDateFilterChange(e.target.value)}
            className="rounded-xl border border-[#e2ddec] bg-[#faf9fc] px-3 py-2 text-xs font-bold text-gray-800 focus:outline-none w-full md:w-auto"
          >
            <option value="ALL">All Time</option>
            <option value="TODAY">Today</option>
            <option value="YESTERDAY">Yesterday</option>
            <option value="THIS_WEEK">Past 7 Days</option>
          </select>
        </div>
      </div>

      {/* SYSTEM TABLE (50 RECORDS PER PAGE) */}
      <div className="overflow-hidden rounded-2xl border border-[#ebe7f2] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[980px]">
            <thead className="border-b border-[#ebe7f2] bg-[#faf9fc] text-[10px] font-bold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4">Order Code</th>
                <th className="px-5 py-4">Collection Date</th>
                <th className="px-5 py-4">Customer Outlet</th>
                <th className="px-5 py-4">Contact / City</th>
                <th className="px-5 py-4">Collected Driver</th>
                <th className="px-5 py-4 text-center">Garments & Weight</th>
                <th className="px-5 py-4 text-right">Total Amount</th>
                <th className="px-5 py-4 text-center">Status</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1edff]">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-400">
                    <CheckCircle2 className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                    <p className="font-bold text-gray-800">No Orders Found</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      No orders match your search query or status filter.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((ord) => {
                  const cust = ord.customer || {};
                  const routeCustomer = cust.routeCustomers?.[0];
                  const route = routeCustomer?.route;
                  const invoice = ord.invoices?.[0];
                  const itemCount = (ord.items || []).length;
                  const isProcessing = ord.status === "PROCESSING";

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
                          {new Date(ord.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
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
                        <span className="font-bold text-gray-800 flex items-center gap-1">
                          <User className="h-3 w-3 text-gray-400" />
                          {ord.user?.name || ord.user?.email || "Field Driver"}
                        </span>
                        {route && (
                          <span className="block text-[10px] text-[#5420d8] font-semibold">
                            Route: {route.code} ({route.name})
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-center">
                        <span className="font-bold text-gray-800">{itemCount} items</span>
                        <span className="block text-[10px] text-gray-400">
                          {invoice?.totalWeightKg
                            ? `${invoice.totalWeightKg} Kg`
                            : ord.readyOrderFinalization?.totalWeightKg
                            ? `${ord.readyOrderFinalization.totalWeightKg} Kg`
                            : "No weight"}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-right font-mono font-bold text-gray-900">
                        Rs. {(ord.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>

                      <td className="px-5 py-3.5 text-center">
                        {isProcessing ? (
                          <span className="inline-block rounded-full bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                            PROCESSING
                          </span>
                        ) : (
                          <span className="inline-block rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                            READY
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          {isProcessing ? (
                            <button
                              type="button"
                              disabled={updatingId === ord.id}
                              onClick={() => handleOpenMarkAsReadyModal(ord)}
                              className="inline-flex items-center gap-1 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 text-xs font-bold transition shadow-xs disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Mark as Ready
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(ord)}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1.5 text-xs font-bold transition"
                            >
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Finalized
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(ord)}
                            className="inline-flex items-center gap-1 rounded-xl bg-gray-100 hover:bg-[#5420d8] hover:text-white text-gray-700 px-2 py-1.5 text-xs font-bold transition"
                          >
                            <Eye className="h-3.5 w-3.5" />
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
              of <strong className="text-[#5420d8]">{totalRecords}</strong> queue records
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

      {/* MARK AS READY POPUP / MODAL */}
      {isFinalizeModalOpen && finalizingOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full border border-blue-200 overflow-hidden animate-in zoom-in-95 my-auto max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-5 border-b border-blue-100 bg-blue-50/70 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white font-bold shadow-xs">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-blue-950">
                    Mark Order #{finalizingOrder.code || finalizingOrder.id.slice(-6).toUpperCase()} as READY
                  </h2>
                  <p className="text-xs text-blue-700 font-medium">
                    Review customer details, enter final pricing & items before changing status to READY.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsFinalizeModalOpen(false)}
                className="rounded-xl p-1.5 text-gray-400 hover:bg-blue-100 hover:text-gray-700 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
              {/* 1. Customer & Order Info Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Customer Details Box */}
                <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 border-b border-gray-200 pb-2 flex items-center gap-1.5">
                    <Store className="h-4 w-4 text-[#5420d8]" />
                    Customer Outlet Details
                  </h3>
                  <div className="space-y-1">
                    <p className="font-bold text-gray-900 text-sm">
                      {finalizingOrder.customer?.name || "Customer Outlet"}
                    </p>
                    <p className="text-gray-600">
                      Code: <strong className="font-mono text-[#5420d8]">{finalizingOrder.customer?.code || "—"}</strong>
                    </p>
                    <p className="text-gray-600">
                      Phone: <strong className="text-emerald-700">{finalizingOrder.customer?.phone || "—"}</strong>
                    </p>
                    <p className="text-gray-500 text-[11px]">
                      Address: {finalizingOrder.customer?.address || finalizingOrder.customer?.city || "—"}
                    </p>
                  </div>
                </div>

                {/* Order Details Box */}
                <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 border-b border-gray-200 pb-2 flex items-center gap-1.5">
                    <Receipt className="h-4 w-4 text-blue-600" />
                    Collection Order Details
                  </h3>
                  <div className="space-y-1">
                    <p className="text-gray-700">
                      Order ID: <strong className="font-mono font-bold text-gray-900">#{finalizingOrder.code || finalizingOrder.id.slice(-6)}</strong>
                    </p>
                    <p className="text-gray-600">
                      Collected Date: <strong className="text-gray-800">{new Date(finalizingOrder.createdAt).toLocaleDateString()}</strong>
                    </p>
                    <p className="text-gray-600">
                      Current Status: <span className="rounded-full bg-blue-100 text-blue-800 font-bold px-2 py-0.5 text-[10px]">PROCESSING</span>
                    </p>
                    <p className="text-gray-600">
                      Collected Driver: <strong className="text-gray-900">{finalizingOrder.user?.name || finalizingOrder.user?.email || "Field Driver"}</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. Weight Entry */}
              <div className="bg-blue-50/50 border border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-blue-900 text-xs">Total Collected Weight (Kg)</h4>
                  <p className="text-[11px] text-blue-700">
                    Total weight of laundry garments measured upon shop collection.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={totalWeightKg}
                    onChange={(e) => setTotalWeightKg(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-28 rounded-xl border border-blue-300 bg-white px-3 py-2 text-right font-bold text-blue-900 focus:outline-none text-sm"
                  />
                  <span className="font-bold text-blue-900">Kg</span>
                </div>
              </div>

              {/* 3. Garments & Service Final Pricing Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                    <Package className="h-4 w-4 text-[#5420d8]" />
                    Final Garments & Service Pricing Entry
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="flex items-center gap-1 rounded-xl bg-[#5420d8] hover:bg-[#4318b5] text-white px-3 py-1.5 text-xs font-bold transition shadow-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Item / Service
                  </button>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="border-b border-gray-200 bg-gray-50 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                      <tr>
                        <th className="px-4 py-3">Item / Service Name</th>
                        <th className="px-4 py-3 text-center w-24">Qty</th>
                        <th className="px-4 py-3 text-right w-32">Unit Price (Rs.)</th>
                        <th className="px-4 py-3 text-right w-36">Amount (Rs.)</th>
                        <th className="px-3 py-3 text-center w-12">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {itemsList.map((item, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/50">
                          <td className="px-4 py-2.5">
                            <input
                              type="text"
                              value={item.itemName}
                              onChange={(e) => handleItemChange(idx, "itemName", e.target.value)}
                              placeholder="e.g. Shirt Washing, Trouser Dry Clean"
                              className="w-full rounded-xl border border-gray-200 bg-[#faf9fc] px-3 py-1.5 text-xs font-medium text-gray-900 focus:border-blue-600 focus:outline-none"
                            />
                          </td>

                          <td className="px-4 py-2.5 text-center">
                            <input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) => handleItemChange(idx, "quantity", e.target.value)}
                              className="w-full rounded-xl border border-gray-200 bg-[#faf9fc] px-2 py-1.5 text-center text-xs font-bold text-gray-900 focus:border-blue-600 focus:outline-none"
                            />
                          </td>

                          <td className="px-4 py-2.5 text-right">
                            <input
                              type="number"
                              min="0"
                              value={item.unitPrice}
                              onChange={(e) => handleItemChange(idx, "unitPrice", e.target.value)}
                              className="w-full rounded-xl border border-gray-200 bg-[#faf9fc] px-3 py-1.5 text-right text-xs font-bold text-gray-900 focus:border-blue-600 focus:outline-none"
                            />
                          </td>

                          <td className="px-4 py-2.5 text-right font-mono font-bold text-gray-900">
                            Rs. {(item.quantity * item.unitPrice).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>

                          <td className="px-3 py-2.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(idx)}
                              className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 transition"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 4. Pricing Adjustments (Charges & Discounts) */}
              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-3">
                <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider border-b border-gray-200 pb-2">
                  Pricing Adjustments & Final Calculations
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                      Subtotal Amount
                    </label>
                    <div className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 font-mono font-bold text-gray-800 text-sm">
                      Rs. {calculatedSubTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                      Additional Charges (Rs.)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={additionalCharges}
                      onChange={(e) => setAdditionalCharges(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 font-mono font-bold text-gray-900 focus:border-blue-600 focus:outline-none text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                      Discount Amount (Rs.)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={discountAmount}
                      onChange={(e) => setDiscountAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 font-mono font-bold text-red-600 focus:border-blue-600 focus:outline-none text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                  <span className="font-black text-gray-900 text-sm uppercase">Final Total Amount</span>
                  <span className="font-mono font-black text-emerald-600 text-lg">
                    Rs. {calculatedGrandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* 5. Admin Remarks / Notes */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Finalization Notes / Remarks (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Garments inspected, 3 shirts dry cleaned, ready for pickup dispatch."
                  value={finalizationNotes}
                  onChange={(e) => setFinalizationNotes(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 bg-[#faf9fc] p-3 text-xs text-gray-900 focus:border-blue-600 focus:outline-none resize-none font-medium"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsFinalizeModalOpen(false)}
                className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={finalizing}
                onClick={handleSaveAndMarkAsReady}
                className="flex items-center gap-1.5 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition disabled:opacity-50"
              >
                {finalizing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Save & Mark as READY
              </button>
            </div>
          </div>
        </div>
      )}

      {/* READ-ONLY FINALIZED READY DETAILS DRAWER */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end animate-in fade-in">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col overflow-y-auto animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div className="p-5 border-b border-gray-200 bg-[#faf9fc] flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#5420d8]">
                    #{selectedOrder.code || selectedOrder.id.slice(-6).toUpperCase()}
                  </span>
                  {selectedOrder.status === "READY" ? (
                    <span className="rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                      FINALIZED & READY
                    </span>
                  ) : (
                    <span className="rounded-full bg-blue-50 text-blue-800 border border-blue-200 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                      PROCESSING
                    </span>
                  )}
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
              {/* Finalized Status Banner */}
              {selectedOrder.status === "READY" && (
                <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 space-y-1">
                  <div className="flex items-center gap-2 text-emerald-900 font-bold">
                    <ShieldCheck className="h-4 w-4 text-emerald-700" />
                    <span>Finalized Ready Order</span>
                  </div>
                  <p className="text-[11px] text-emerald-800">
                    Finalized by: <strong>{selectedOrder.readyOrderFinalization?.finalizedByUser?.name || selectedOrder.readyOrderFinalization?.finalizedByUser?.email || user.name || "Admin"}</strong>
                  </p>
                </div>
              )}

              {/* Customer Info */}
              <div className="bg-white border border-[#ebe7f2] rounded-2xl p-4 space-y-3 shadow-2xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 border-b border-[#f1edff] pb-2 flex items-center justify-between">
                  <span>Customer Outlet Information</span>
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

              {/* Finalized Items Breakdown Table */}
              <div className="bg-white border border-[#ebe7f2] rounded-2xl p-4 space-y-3 shadow-2xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 border-b border-[#f1edff] pb-2 flex items-center justify-between">
                  <span>
                    Finalized Clothing & Services ({selectedOrder.readyOrderFinalization?.items?.length || selectedOrder.items?.length || 0})
                  </span>
                  <Package className="h-3.5 w-3.5 text-[#5420d8]" />
                </h3>

                <div className="space-y-2">
                  {(
                    selectedOrder.readyOrderFinalization?.items ||
                    selectedOrder.items ||
                    []
                  ).map((item: any, idx: number) => {
                    const itemName = item.itemName || item.process?.processName || item.service?.serviceName || "Garment Item";
                    const qty = item.quantity || 1;
                    const uPrice = item.unitPrice || 0;
                    const amt = item.subTotal || qty * uPrice;

                    return (
                      <div
                        key={item.id || idx}
                        className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0"
                      >
                        <div>
                          <p className="font-bold text-gray-900">{itemName}</p>
                          <p className="text-[10px] text-gray-400">
                            Qty: <strong className="text-gray-700">{qty}</strong> × Rs. {uPrice.toLocaleString()}
                          </p>
                        </div>
                        <p className="font-mono font-bold text-gray-900">
                          Rs. {amt.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Finalized Pricing Breakdown */}
              {selectedOrder.readyOrderFinalization && (
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-2 text-xs">
                  <h4 className="font-bold text-gray-900 uppercase tracking-wider text-[10px] border-b border-gray-200 pb-1.5">
                    Finalized Financial Summary:
                  </h4>
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal:</span>
                    <span className="font-mono font-bold">Rs. {(selectedOrder.readyOrderFinalization.subTotal || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  {selectedOrder.readyOrderFinalization.additionalCharges > 0 && (
                    <div className="flex justify-between text-gray-600">
                      <span>Additional Charges:</span>
                      <span className="font-mono font-bold text-gray-900">+ Rs. {selectedOrder.readyOrderFinalization.additionalCharges.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                  )}
                  {selectedOrder.readyOrderFinalization.discountAmount > 0 && (
                    <div className="flex justify-between text-red-600">
                      <span>Discount:</span>
                      <span className="font-mono font-bold">- Rs. {selectedOrder.readyOrderFinalization.discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-900 font-bold pt-2 border-t border-gray-200 text-sm">
                    <span>Grand Total:</span>
                    <span className="font-mono text-emerald-700 font-black">
                      Rs. {(selectedOrder.readyOrderFinalization.grandTotal || selectedOrder.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              )}

              {/* Action Button if Still Processing */}
              {selectedOrder.status === "PROCESSING" && (
                <button
                  type="button"
                  onClick={() => {
                    const ord = selectedOrder;
                    setSelectedOrder(null);
                    handleOpenMarkAsReadyModal(ord);
                  }}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Mark as Ready (Open Finalization Popup)
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
