"use client";

import { useState, useMemo } from "react";
import {
  Clock,
  Search,
  CheckCircle2,
  Package,
  ShoppingBag,
  Store,
  Phone,
  MapPin,
  X,
  FileCheck,
  Printer,
  Download,
  Filter,
  User,
  Eye,
  Loader2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Route as RouteIcon,
  Ban,
  BadgeCheck,
  FileText,
} from "lucide-react";

interface ReceiptData {
  orderCode: string;
  customerName: string;
  customerCode: string;
  customerPhone: string;
  customerAddress: string;
  collectedAt: string;
  driverName: string;
  status: string;
  totalWeightKg: string;
  totalItemsCount: number;
  totalAmount: number;
  items: Array<{
    category: string;
    item: string;
    service: string;
    process: string;
    quantity: number;
    unitPrice: number;
    subTotal: number;
  }>;
  notes: string;
}

interface DriverHistoryClientProps {
  companySlug: string;
  companyName: string;
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    role: string;
  };
  historicalOrders: any[];
  driversList?: any[];
}

const PAGE_SIZE = 50;

export default function DriverHistoryClient({
  companySlug,
  companyName,
  user,
  historicalOrders: initialOrders = [],
  driversList = [],
}: DriverHistoryClientProps) {
  const [orders] = useState<any[]>(initialOrders);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>("ALL");
  const [selectedDriverId, setSelectedDriverId] = useState<string>("ALL");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);

  // Read-only Drawer & Receipt Modal State
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const isFieldDriver = user.role === "DRIVER" || user.role === "REP";

  // Filter resets
  const handleSearchChange = (val: string) => {
    setSearch(val);
    setCurrentPage(1);
  };

  const handleStatusChange = (val: string) => {
    setSelectedStatus(val);
    setCurrentPage(1);
  };

  const handleDateFilterChange = (val: string) => {
    setSelectedDateFilter(val);
    setCurrentPage(1);
  };

  const handleDriverChange = (val: string) => {
    setSelectedDriverId(val);
    setCurrentPage(1);
  };

  // Filter orders by search, status, date, driver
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
        const notes = (ord.notes || "").toLowerCase();

        const matchesSearch =
          code.includes(q) ||
          custName.includes(q) ||
          custCode.includes(q) ||
          custPhone.includes(q) ||
          city.includes(q) ||
          drvName.includes(q) ||
          notes.includes(q);

        if (!matchesSearch) return false;
      }

      // 2. Status Filter
      if (selectedStatus !== "ALL" && ord.status !== selectedStatus) {
        return false;
      }

      // 3. Driver Filter (for Admins)
      if (selectedDriverId !== "ALL" && ord.userId !== selectedDriverId) {
        return false;
      }

      // 4. Date Filter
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
  }, [orders, search, selectedStatus, selectedDateFilter, selectedDriverId]);

  // Pagination Math (50 records per page)
  const totalRecords = filteredOrders.length;
  const totalPages = Math.ceil(totalRecords / PAGE_SIZE) || 1;
  const validCurrentPage = Math.min(currentPage, totalPages);

  const paginatedOrders = useMemo(() => {
    const startIdx = (validCurrentPage - 1) * PAGE_SIZE;
    return filteredOrders.slice(startIdx, startIdx + PAGE_SIZE);
  }, [filteredOrders, validCurrentPage]);

  // Admin Summary Metrics
  const confirmedCount = filteredOrders.filter((o) => o.status === "PROCESSING" || o.status === "READY" || o.status === "COMPLETED").length;
  const cancelledCount = filteredOrders.filter((o) => o.status === "CANCELLED").length;
  const totalItemsCount = filteredOrders.reduce(
    (acc, o) => acc + (o.items?.length || 0),
    0
  );
  const totalCollectedValue = filteredOrders.reduce(
    (acc, o) => acc + Number(o.totalAmount || 0),
    0
  );

  // Open Receipt Modal for read-only viewing
  const handleOpenReceipt = (ord: any) => {
    const items = (ord.items || []).map((i: any) => ({
      category: i.process?.category || "General",
      item: i.process?.processName || i.service?.serviceName || i.service?.name || "Laundry Item",
      service: i.service?.serviceName || "Standard Service",
      process: i.process?.processName || "Standard Process",
      quantity: Number(i.quantity || 1),
      unitPrice: Number(i.unitPrice || 0),
      subTotal: Number(i.subTotal || (i.quantity || 1) * (i.unitPrice || 0)),
    }));

    const invoice = ord.invoices?.[0];

    const receipt: ReceiptData = {
      orderCode: ord.code || ord.id.slice(-6).toUpperCase(),
      customerName: ord.customer?.name || "Customer Outlet",
      customerCode: ord.customer?.code || "—",
      customerPhone: ord.customer?.phone || "—",
      customerAddress: [ord.customer?.address, ord.customer?.city].filter(Boolean).join(", ") || "N/A",
      collectedAt: new Date(ord.updatedAt || ord.createdAt).toLocaleString(),
      driverName: ord.user?.name || ord.user?.email || user.name || "Driver",
      status: ord.status,
      totalWeightKg: invoice?.totalWeightKg ? `${invoice.totalWeightKg} Kg` : "N/A",
      totalItemsCount: items.reduce((acc: number, it: any) => acc + it.quantity, 0),
      totalAmount: Number(ord.totalAmount || 0),
      items,
      notes: ord.notes || invoice?.notes || "",
    };

    setActiveReceipt(receipt);
    setIsReceiptOpen(true);
  };

  // PDF Download Handler
  const handleDownloadPDF = async () => {
    const element = document.getElementById("driver-history-receipt-printable");
    if (!element || !activeReceipt) return;

    setDownloadingPdf(true);
    try {
      if (!(window as any).html2pdf) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Failed to load PDF library script."));
          document.body.appendChild(script);
        });
      }

      const safeCustName = activeReceipt.customerName.replace(/[^a-zA-Z0-9]/g, "_");
      const filename = `History-Receipt-${activeReceipt.orderCode}-${safeCustName}.pdf`;

      const opt = {
        margin: [10, 10, 10, 10],
        filename: filename,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };

      await (window as any).html2pdf().set(opt).from(element).save();
      showToast(`Receipt PDF downloaded as ${filename}`, "success");
    } catch (err) {
      console.error("PDF download failed:", err);
      window.print();
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-lg md:max-w-4xl lg:max-w-[1500px] p-4 sm:p-6 lg:p-8 space-y-6 pb-24">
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
      <div className="flex flex-col gap-3 border-b border-[#f1edff] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-[#f1edff] px-2.5 py-1 text-[11px] font-bold text-[#5420d8]">
              {companyName}
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-[11px] font-semibold text-gray-500">
              Admin & Driver Audit Log
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-black text-[#17141f]">
            Driver Activity & Collection Audit
          </h1>
          <p className="mt-0.5 text-xs text-gray-500">
            {isFieldDriver
              ? `Historical record of completed, in-progress & cancelled laundry collections for ${user.name || user.email}.`
              : "Admin dashboard to audit driver confirmations, cancellations, garment breakdowns, and notes."}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="rounded-full bg-purple-50 border border-purple-200 px-3.5 py-1.5 text-xs font-bold text-[#5420d8] flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span>Driver History Log</span>
          </div>
        </div>
      </div>

      {/* Summary Metrics Cards for Admin & Drivers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Total History Logs
            </span>
            <Clock className="h-4 w-4 text-[#5420d8]" />
          </div>
          <p className="mt-2 text-xl font-black text-[#17141f]">{totalRecords}</p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Confirmed Collections
            </span>
            <BadgeCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-black text-emerald-700">{confirmedCount}</p>
        </div>

        <div className="rounded-2xl border border-red-100 bg-red-50/40 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-red-700">
              Cancelled Pickups
            </span>
            <Ban className="h-4 w-4 text-red-600" />
          </div>
          <p className="mt-2 text-xl font-black text-red-700">{cancelledCount}</p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#5420d8]">
              Total Value
            </span>
            <ShoppingBag className="h-4 w-4 text-[#5420d8]" />
          </div>
          <p className="mt-2 text-xl font-black text-[#5420d8]">
            Rs. {totalCollectedValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      {/* Filter & Search Controls */}
      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search ID, driver, customer, code, phone or notes..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] pl-9 pr-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none font-medium"
            />
          </div>

          {/* Quick Status Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            <button
              type="button"
              onClick={() => handleStatusChange("ALL")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedStatus === "ALL"
                  ? "bg-[#5420d8] text-white shadow-xs"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              All Statuses ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => handleStatusChange("PROCESSING")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedStatus === "PROCESSING"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-blue-50 text-blue-700 hover:bg-blue-100"
              }`}
            >
              Confirmed (Processing)
            </button>
            <button
              type="button"
              onClick={() => handleStatusChange("CANCELLED")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedStatus === "CANCELLED"
                  ? "bg-red-600 text-white shadow-xs"
                  : "bg-red-50 text-red-700 hover:bg-red-100"
              }`}
            >
              Cancelled Orders
            </button>
            <button
              type="button"
              onClick={() => handleStatusChange("COMPLETED")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedStatus === "COMPLETED"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              }`}
            >
              Completed
            </button>
          </div>

          {/* Dropdown Filters */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Date Filter */}
            <select
              value={selectedDateFilter}
              onChange={(e) => handleDateFilterChange(e.target.value)}
              className="rounded-xl border border-[#e2ddec] bg-[#faf9fc] px-3 py-2 text-xs font-bold text-gray-800 focus:outline-none"
            >
              <option value="ALL">All Time</option>
              <option value="TODAY">Today</option>
              <option value="YESTERDAY">Yesterday</option>
              <option value="THIS_WEEK">Past 7 Days</option>
            </select>

            {/* Admin Driver Filter */}
            {!isFieldDriver && driversList.length > 0 && (
              <select
                value={selectedDriverId}
                onChange={(e) => handleDriverChange(e.target.value)}
                className="rounded-xl border border-[#e2ddec] bg-[#faf9fc] px-3 py-2 text-xs font-bold text-gray-800 focus:outline-none"
              >
                <option value="ALL">All Drivers</option>
                {driversList.map((d: any) => (
                  <option key={d.user?.id || d.userId} value={d.user?.id || d.userId}>
                    Driver: {d.user?.name || d.user?.email || "Driver"}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {/* ADMIN TABLE ROW MANNER (50 RECORDS PER PAGE) */}
      <div className="overflow-hidden rounded-2xl border border-[#ebe7f2] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[950px]">
            <thead className="border-b border-[#ebe7f2] bg-[#faf9fc] text-[10px] font-bold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4">Order Code</th>
                <th className="px-5 py-4">Date & Time</th>
                <th className="px-5 py-4">Driver Name</th>
                <th className="px-5 py-4">Customer Shop</th>
                <th className="px-5 py-4">Driver Action & Details</th>
                <th className="px-5 py-4 text-center">Status</th>
                <th className="px-5 py-4 text-right">Total Amount</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1edff]">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400">
                    <Clock className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                    <p className="font-bold text-gray-700">No Driver Activity Logs Found</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      {search || selectedStatus !== "ALL" || selectedDateFilter !== "ALL"
                        ? "No driver collection or cancellation records match your filters."
                        : "No driver activity recorded in history."}
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((ord) => {
                  const cust = ord.customer || {};
                  const routeCustomer = cust.routeCustomers?.[0];
                  const route = routeCustomer?.route;
                  const itemCount = (ord.items || []).length;
                  const driverName = ord.user?.name || ord.user?.email || "Driver";
                  const invoice = ord.invoices?.[0];
                  const isCancelled = ord.status === "CANCELLED";

                  return (
                    <tr
                      key={ord.id}
                      onClick={() => setSelectedOrder(ord)}
                      className={`hover:bg-[#faf9fc] transition cursor-pointer group ${
                        isCancelled ? "bg-red-50/20" : ""
                      }`}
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
                        <span className="flex items-center gap-1">
                          <User className="h-3.5 w-3.5 text-[#5420d8]" />
                          {driverName}
                        </span>
                        {route && (
                          <span className="block text-[10px] text-gray-400 font-semibold mt-0.5">
                            Route: {route.code}
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 font-semibold text-gray-800">
                        {cust.name || "Customer Outlet"}
                        <span className="block text-[10px] text-gray-400 font-mono">
                          Code: {cust.code || "—"} • {cust.city || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 max-w-xs">
                        {isCancelled ? (
                          <div className="text-red-700 text-[11px] space-y-0.5">
                            <span className="font-bold flex items-center gap-1 text-red-600">
                              <Ban className="h-3 w-3" /> Pickup Cancelled
                            </span>
                            <p className="text-[10px] text-red-900 line-clamp-1 italic">
                              {ord.notes || "No cancellation reason logged."}
                            </p>
                          </div>
                        ) : (
                          <div className="text-gray-700 text-[11px] space-y-0.5">
                            <span className="font-bold text-emerald-700 flex items-center gap-1">
                              <BadgeCheck className="h-3 w-3 text-emerald-600" /> Confirmed Collection
                            </span>
                            <p className="text-[10px] text-gray-500">
                              {itemCount} Garment Items {invoice?.totalWeightKg ? `(${invoice.totalWeightKg} Kg)` : ""}
                            </p>
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-center">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase border ${
                            ord.status === "PROCESSING"
                              ? "bg-blue-50 text-blue-800 border-blue-200"
                              : ord.status === "READY"
                              ? "bg-indigo-50 text-indigo-800 border-indigo-200"
                              : ord.status === "COMPLETED"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : "bg-red-50 text-red-800 border-red-200"
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-right font-mono font-bold text-gray-900">
                        Rs. {(ord.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedOrder(ord);
                          }}
                          className="inline-flex items-center gap-1 rounded-xl bg-gray-100 hover:bg-[#5420d8] hover:text-white text-gray-700 px-2.5 py-1 text-xs font-bold transition"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Log
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* SYSTEM PAGINATION FOOTER (50 RECORDS PER PAGE) */}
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
              of <strong className="text-[#5420d8]">{totalRecords}</strong> driver activity logs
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

      {/* READ-ONLY AUDIT DRAWER FOR ADMIN & DRIVER */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end animate-in fade-in">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col overflow-y-auto animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div className="p-5 border-b border-[#f1edff] bg-[#faf9fc] flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#5420d8]">
                    #{selectedOrder.code || selectedOrder.id.slice(-6).toUpperCase()}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase border ${
                      selectedOrder.status === "CANCELLED"
                        ? "bg-red-50 text-red-800 border-red-200"
                        : "bg-purple-50 text-purple-800 border-purple-200"
                    }`}
                  >
                    {selectedOrder.status}
                  </span>
                </div>
                <h2 className="text-base font-bold text-gray-900 mt-1">
                  {selectedOrder.customer?.name || "Customer Outlet"}
                </h2>
                <p className="text-xs text-gray-500">
                  Logged: {new Date(selectedOrder.createdAt).toLocaleString()}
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
              {/* Driver Action Banner */}
              {selectedOrder.status === "CANCELLED" ? (
                <div className="bg-red-50 p-4 rounded-2xl border border-red-200 text-red-950 space-y-2">
                  <h3 className="font-bold text-red-800 uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <Ban className="h-4 w-4 text-red-600" />
                    Driver Action: Order Pickup Cancelled
                  </h3>
                  <p className="text-[11px] text-red-900 font-medium">
                    This order was cancelled by driver{" "}
                    <strong>{selectedOrder.user?.name || selectedOrder.user?.email || "Driver"}</strong>.
                  </p>
                  {selectedOrder.notes && (
                    <div className="mt-2 bg-white/80 p-3 rounded-xl border border-red-200 text-xs">
                      <p className="font-bold text-red-800 text-[10px] uppercase">Logged Reason / Driver Notes:</p>
                      <p className="text-gray-900 font-medium whitespace-pre-wrap mt-0.5">{selectedOrder.notes}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-[#f1edff] p-4 rounded-2xl border border-[#e2ddec] space-y-2">
                  <h3 className="font-bold text-[#5420d8] uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <BadgeCheck className="h-4 w-4 text-[#5420d8]" />
                    Driver Action: Confirmed Collection
                  </h3>
                  <p className="text-[11px] text-gray-600">
                    Collected by <strong>{selectedOrder.user?.name || selectedOrder.user?.email || "Driver"}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleOpenReceipt(selectedOrder)}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#5420d8] py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#4216b5] transition mt-1"
                  >
                    <Eye className="h-4 w-4" />
                    View & Download Customer Receipt
                  </button>
                </div>
              )}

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
                  <span>Collected Items ({selectedOrder.items?.length || 0})</span>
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

              {/* Notes / Remarks */}
              {selectedOrder.notes && (
                <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200/80 text-xs text-amber-950 space-y-1">
                  <p className="font-bold uppercase tracking-wider text-[10px] text-amber-800">
                    Logged Remarks & Notes:
                  </p>
                  <p className="whitespace-pre-wrap font-medium">{selectedOrder.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* READ-ONLY CUSTOMER RECEIPT MODAL WITH PDF DOWNLOAD */}
      {isReceiptOpen && activeReceipt && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full border border-[#ebe7f2] max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 my-auto">
            {/* Toolbar */}
            <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center print:hidden">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
                <FileCheck className="h-4 w-4 text-emerald-600" />
                <span>Customer Collection Receipt (Audit Copy)</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={downloadingPdf}
                  onClick={handleDownloadPDF}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition disabled:opacity-50"
                >
                  {downloadingPdf ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  Download PDF
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#5420d8] hover:bg-[#4216b5] text-white text-xs font-bold rounded-xl shadow transition"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Receipt
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsReceiptOpen(false);
                    setActiveReceipt(null);
                  }}
                  className="px-3 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-semibold rounded-xl transition"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Printable Receipt Body */}
            <div
              id="driver-history-receipt-printable"
              className="p-8 space-y-6 overflow-y-auto print:p-0 print:m-4 text-gray-800 text-xs bg-white"
            >
              {/* Header */}
              <div className="flex justify-between items-start border-b border-gray-200 pb-5">
                <div>
                  <h1 className="text-2xl font-black text-[#5420d8]">{companyName}</h1>
                  <p className="text-xs text-gray-500 font-medium">Laundry Pickup & Garment Care</p>
                  <p className="text-[11px] text-gray-400 mt-1">Official Garment Collection Docket</p>
                </div>

                <div className="text-right">
                  <span className="inline-block px-3 py-1 bg-purple-100 text-[#5420d8] font-bold text-xs rounded-full uppercase tracking-wider mb-2">
                    Customer Receipt
                  </span>
                  <p className="text-base font-black text-gray-900 font-mono">#{activeReceipt.orderCode}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">
                    Collected: {activeReceipt.collectedAt}
                  </p>
                </div>
              </div>

              {/* Customer & Collection Details Grid */}
              <div className="grid grid-cols-2 gap-4 bg-gray-50/80 p-4 rounded-2xl border border-gray-100 text-xs">
                <div>
                  <p className="font-bold text-gray-400 uppercase text-[10px] tracking-wider mb-1">
                    Customer Details
                  </p>
                  <p className="font-bold text-gray-900 text-sm">{activeReceipt.customerName}</p>
                  <p className="text-gray-600 mt-0.5">Code: <span className="font-mono font-bold text-[#5420d8]">{activeReceipt.customerCode}</span></p>
                  <p className="text-gray-600">Phone: {activeReceipt.customerPhone}</p>
                  <p className="text-gray-600 truncate">Address: {activeReceipt.customerAddress}</p>
                </div>

                <div>
                  <p className="font-bold text-gray-400 uppercase text-[10px] tracking-wider mb-1">
                    Pickup Logistics
                  </p>
                  <p className="text-gray-700">
                    Collected By Driver: <strong className="text-gray-900">{activeReceipt.driverName}</strong>
                  </p>
                  <p className="text-gray-700 mt-0.5">
                    Status: <strong className="text-purple-700">{activeReceipt.status}</strong>
                  </p>
                  <p className="text-gray-700 mt-1">
                    Total Load Weight: <strong className="text-gray-900">{activeReceipt.totalWeightKg}</strong>
                  </p>
                </div>
              </div>

              {/* Itemized Cloth Information Table (STRICTLY WITHOUT PRICES) */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold uppercase tracking-wider text-[11px] text-gray-500">
                    Collected Garments & Items ({activeReceipt.totalItemsCount} Total Items)
                  </h3>
                </div>

                <div className="border border-gray-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase text-[10px] font-bold">
                        <th className="py-2.5 px-3">Category</th>
                        <th className="py-2.5 px-3">Item / Garment</th>
                        <th className="py-2.5 px-3">Service</th>
                        <th className="py-2.5 px-3">Process</th>
                        <th className="py-2.5 px-3 text-center">Quantity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {activeReceipt.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 px-3 font-bold text-[#5420d8]">
                            {item.category}
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-gray-900">
                            {item.item}
                          </td>
                          <td className="py-2.5 px-3 text-gray-600">
                            {item.service}
                          </td>
                          <td className="py-2.5 px-3 text-gray-600">
                            {item.process}
                          </td>
                          <td className="py-2.5 px-3 text-center font-black text-gray-900 text-sm">
                            {item.quantity}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Remarks & Inspection Notes */}
              {activeReceipt.notes && (
                <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200/80 text-xs text-amber-950 space-y-1">
                  <p className="font-bold uppercase tracking-wider text-[10px] text-amber-800">
                    Logged Inspection Remarks & Notes:
                  </p>
                  <p className="whitespace-pre-wrap font-medium">{activeReceipt.notes}</p>
                </div>
              )}

              {/* Customer & Driver Signature Blocks */}
              <div className="grid grid-cols-2 gap-8 pt-8 border-t border-gray-200">
                <div className="border-t border-dashed border-gray-300 pt-2 text-center">
                  <p className="text-[10px] font-bold uppercase text-gray-400">Customer Signature / Handed Over By</p>
                  <div className="h-10"></div>
                  <p className="text-[11px] font-semibold text-gray-700">{activeReceipt.customerName}</p>
                </div>

                <div className="border-t border-dashed border-gray-300 pt-2 text-center">
                  <p className="text-[10px] font-bold uppercase text-gray-400">Driver Signature / Collected By</p>
                  <div className="h-10"></div>
                  <p className="text-[11px] font-semibold text-gray-700">{activeReceipt.driverName}</p>
                </div>
              </div>

              {/* Receipt Footer */}
              <div className="text-center pt-4 text-[10px] text-gray-400 border-t border-gray-100">
                Thank you for choosing {companyName}! Official Driver Collection Archive Record.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
