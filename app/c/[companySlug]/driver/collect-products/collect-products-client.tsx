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
  Plus,
  Trash2,
  Printer,
  FileCheck,
  Download,
  Ban,
} from "lucide-react";

interface ServiceItem {
  id: number;
  serviceName: string;
  garmentType: string;
  includes: string;
  suggestedPrice: string;
}

interface ProcessItem {
  id: number;
  processName: string;
  category: string;
  description: string;
  suggestedPrice: number;
}

interface ClothItem {
  id?: string;
  category: string;
  item: string;
  serviceId?: number | null;
  processId?: number | null;
  quantity: number;
  unitPrice: number;
  subTotal: number;
}

interface ReceiptData {
  orderCode: string;
  customerName: string;
  customerCode: string;
  customerPhone: string;
  customerAddress: string;
  collectedAt: string;
  driverName: string;
  wantedDate: string;
  isEmergency: boolean;
  totalWeightKg: string;
  totalItemsCount: number;
  items: Array<{
    category: string;
    item: string;
    service: string;
    process: string;
    quantity: number;
  }>;
  remarks: string;
}

interface CollectProductsClientProps {
  companySlug: string;
  companyName: string;
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    role: string;
  };
  acceptedOrders: any[];
  stats: {
    totalAccepted: number;
    totalItems: number;
    totalAmount: number;
    outletsCount: number;
  };
  isFieldDriver?: boolean;
  activeWorkingRouteCount?: number;
  currentDayName?: string;
  services?: ServiceItem[];
  processes?: ProcessItem[];
}

const CATEGORY_OPTIONS = ["Top", "Bottom", "Underwear", "Other"];

function categorizeItemName(name: string): string {
  const lower = name.toLowerCase();
  if (
    lower.includes("shirt") ||
    lower.includes("t-shirt") ||
    lower.includes("top") ||
    lower.includes("jacket") ||
    lower.includes("blouse") ||
    lower.includes("coat")
  ) {
    return "Top";
  }
  if (
    lower.includes("trouser") ||
    lower.includes("pant") ||
    lower.includes("jeans") ||
    lower.includes("bottom") ||
    lower.includes("short") ||
    lower.includes("skirt")
  ) {
    return "Bottom";
  }
  if (
    lower.includes("underwear") ||
    lower.includes("panties") ||
    lower.includes("boxer") ||
    lower.includes("brief") ||
    lower.includes("sock") ||
    lower.includes("inner")
  ) {
    return "Underwear";
  }
  return "Other";
}

export default function CollectProductsClient({
  companySlug,
  companyName,
  user,
  acceptedOrders: initialOrders = [],
  stats: initialStats,
  isFieldDriver = false,
  activeWorkingRouteCount = 0,
  currentDayName = "Today",
  services = [],
  processes = [],
}: CollectProductsClientProps) {
  const router = useRouter();

  const [orders, setOrders] = useState<any[]>(initialOrders);
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  // Popup Modal State
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Cancel Order Modal State
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  // Receipt Modal State
  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // Popup Form Fields
  const [wantedDate, setWantedDate] = useState("");
  const [isEmergency, setIsEmergency] = useState(false);
  const [totalWeight, setTotalWeight] = useState("");
  const [clothItems, setClothItems] = useState<ClothItem[]>([]);
  const [remarks, setRemarks] = useState("");

  // New item inputs in popup
  const [newCategory, setNewCategory] = useState("Top");
  const [newItemName, setNewItemName] = useState("");
  const [newServiceId, setNewServiceId] = useState<string>("");
  const [newProcessId, setNewProcessId] = useState<string>("");
  const [newItemQty, setNewItemQty] = useState(1);
  const [newItemUnitPrice, setNewItemUnitPrice] = useState<number>(0);

  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // PDF Download Handler
  const handleDownloadPDF = async () => {
    const element = document.getElementById("customer-receipt-printable-area");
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
      const filename = `Customer-Receipt-${activeReceipt.orderCode}-${safeCustName}.pdf`;

      const opt = {
        margin: [10, 10, 10, 10],
        filename: filename,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };

      await (window as any).html2pdf().set(opt).from(element).save();
      showToast(`Receipt PDF saved to device!`, "success");
    } catch (err) {
      console.error("PDF generation error:", err);
      window.print();
    } finally {
      setDownloadingPdf(false);
    }
  };

  // Open Popup Modal and initialize fields from selected order
  const handleOpenPopup = (ord: any) => {
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 2);
    const dateStr = defaultDate.toISOString().split("T")[0];

    setWantedDate(dateStr);
    setIsEmergency(false);
    setTotalWeight("");
    setRemarks("");

    // Initialize cloth items from order.items
    const initialItems: ClothItem[] = (ord.items || []).map((item: any) => {
      const name = item.process?.processName || item.service?.serviceName || item.service?.name || "Laundry Item";
      const uPrice = Number(item.unitPrice || item.service?.suggestedPrice || item.process?.suggestedPrice || 0);
      const qty = Number(item.quantity || 1);
      return {
        id: item.id || Math.random().toString(),
        category: categorizeItemName(name),
        item: name,
        serviceId: item.serviceId || null,
        processId: item.processId || null,
        quantity: qty,
        unitPrice: uPrice,
        subTotal: Number(item.subTotal || qty * uPrice),
      };
    });

    if (initialItems.length === 0) {
      const defaultSvc = services[0];
      const defaultPrc = processes[0];
      const p1 = defaultSvc ? Number(defaultSvc.suggestedPrice) || 250 : 250;
      const p2 = defaultPrc ? Number(defaultPrc.suggestedPrice) || 150 : 150;

      setClothItems([
        { id: "1", category: "Top", item: "T-Shirt", serviceId: defaultSvc?.id, processId: defaultPrc?.id, quantity: 5, unitPrice: p1, subTotal: 5 * p1 },
        { id: "2", category: "Top", item: "Shirt", serviceId: defaultSvc?.id, processId: defaultPrc?.id, quantity: 3, unitPrice: p1, subTotal: 3 * p1 },
        { id: "3", category: "Bottom", item: "Trouser", serviceId: defaultSvc?.id, processId: defaultPrc?.id, quantity: 2, unitPrice: p1, subTotal: 2 * p1 },
        { id: "4", category: "Bottom", item: "Jeans", serviceId: defaultSvc?.id, processId: defaultPrc?.id, quantity: 2, unitPrice: p1, subTotal: 2 * p1 },
        { id: "5", category: "Underwear", item: "Underwear", serviceId: defaultSvc?.id, processId: defaultPrc?.id, quantity: 4, unitPrice: p2, subTotal: 4 * p2 },
        { id: "6", category: "Other", item: "Bedsheet", serviceId: defaultSvc?.id, processId: defaultPrc?.id, quantity: 1, unitPrice: p1, subTotal: 1 * p1 },
      ]);
    } else {
      setClothItems(initialItems);
    }

    setIsPopupOpen(true);
  };

  // Cancel Order Handler
  const handleCancelOrder = async () => {
    if (!selectedOrder) return;
    setCancelling(true);

    try {
      const notes = cancelReason.trim()
        ? `[CANCELLED BY DRIVER]: ${cancelReason.trim()}`
        : "[CANCELLED BY DRIVER]";

      const res = await fetch(`/api/company/${companySlug}/orders/${selectedOrder.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newStatus: "CANCELLED",
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to cancel order.");
      }

      showToast(
        `Order #${selectedOrder.code || selectedOrder.id.slice(-6)} has been cancelled. Viewable in Driver History.`,
        "success"
      );

      // Remove from pickup queue & close drawer/modal
      setOrders((prev) => prev.filter((o) => o.id !== selectedOrder.id));
      setIsCancelModalOpen(false);
      setSelectedOrder(null);
      setCancelReason("");
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Error cancelling order.", "error");
    } finally {
      setCancelling(false);
    }
  };

  // When new service selected, update default price & item name
  const handleSelectNewService = (svcIdStr: string) => {
    setNewServiceId(svcIdStr);
    if (svcIdStr) {
      const svc = services.find((s) => String(s.id) === svcIdStr);
      if (svc) {
        if (!newItemName) setNewItemName(`${svc.garmentType || ""} ${svc.serviceName}`.trim());
        const price = Number(svc.suggestedPrice) || 0;
        setNewItemUnitPrice(price);
      }
    }
  };

  // When new process selected, update default price
  const handleSelectNewProcess = (prcIdStr: string) => {
    setNewProcessId(prcIdStr);
    if (prcIdStr) {
      const prc = processes.find((p) => String(p.id) === prcIdStr);
      if (prc && !newItemUnitPrice) {
        setNewItemUnitPrice(Number(prc.suggestedPrice) || 0);
      }
    }
  };

  // Add new item row to table
  const handleAddClothItem = () => {
    const name = newItemName.trim() || "Custom Laundry Item";
    const qty = Math.max(1, Number(newItemQty) || 1);
    const uPrice = Number(newItemUnitPrice) || 0;
    const subTot = qty * uPrice;

    setClothItems((prev) => [
      ...prev,
      {
        id: Math.random().toString(),
        category: newCategory,
        item: name,
        serviceId: newServiceId ? Number(newServiceId) : null,
        processId: newProcessId ? Number(newProcessId) : null,
        quantity: qty,
        unitPrice: uPrice,
        subTotal: subTot,
      },
    ]);
    setNewItemName("");
    setNewServiceId("");
    setNewProcessId("");
    setNewItemQty(1);
    setNewItemUnitPrice(0);
  };

  // Remove item row
  const handleRemoveClothItem = (id?: string) => {
    setClothItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Change quantity
  const handleUpdateQty = (id: string | undefined, delta: number) => {
    setClothItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty, subTotal: newQty * item.unitPrice };
        }
        return item;
      })
    );
  };

  // Update item service/process
  const handleItemServiceChange = (id: string | undefined, svcIdStr: string) => {
    const svcId = svcIdStr ? Number(svcIdStr) : null;
    const svc = services.find((s) => s.id === svcId);
    const suggested = svc ? Number(svc.suggestedPrice) || 0 : 0;

    setClothItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newPrice = suggested > 0 ? suggested : item.unitPrice;
          return {
            ...item,
            serviceId: svcId,
            unitPrice: newPrice,
            subTotal: item.quantity * newPrice,
          };
        }
        return item;
      })
    );
  };

  const handleItemProcessChange = (id: string | undefined, prcIdStr: string) => {
    const prcId = prcIdStr ? Number(prcIdStr) : null;
    const prc = processes.find((p) => p.id === prcId);
    const suggested = prc ? Number(prc.suggestedPrice) || 0 : 0;

    setClothItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newPrice = suggested > 0 ? suggested : item.unitPrice;
          return {
            ...item,
            processId: prcId,
            unitPrice: newPrice,
            subTotal: item.quantity * newPrice,
          };
        }
        return item;
      })
    );
  };

  const calculatedTotalItems = clothItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const calculatedGrandTotal = clothItems.reduce((sum, item) => sum + (item.subTotal || 0), 0);

  // Submit Popup Modal, Save to Database with PROCESSING status, & Open Customer Receipt Modal (No Prices!)
  const handleConfirmCollection = async () => {
    if (!selectedOrder) return;
    setUpdating(true);

    try {
      // Formatted items summary for database notes log
      const itemsSummary = clothItems
        .map((ci) => {
          const svc = services.find((s) => s.id === ci.serviceId)?.serviceName || "";
          const prc = processes.find((p) => p.id === ci.processId)?.processName || "";
          const details = [svc, prc].filter(Boolean).join(" / ");
          return `[${ci.category}] ${ci.item}${details ? ` (${details})` : ""}: x${ci.quantity}`;
        })
        .join(", ");

      const formattedNotes = [
        `[WANTED DATE: ${wantedDate || "Unspecified"}]`,
        isEmergency ? `[PRIORITY: 🚨 EMERGENCY ORDER]` : `[PRIORITY: Normal]`,
        totalWeight ? `[WEIGHT: ${totalWeight} Kg]` : null,
        `[TOTAL ITEMS: ${calculatedTotalItems}]`,
        `[TOTAL VALUE: Rs. ${calculatedGrandTotal}]`,
        `[CLOTHES BREAKDOWN: ${itemsSummary}]`,
        remarks.trim() ? `\nREMARKS:\n${remarks.trim()}` : null,
      ]
        .filter(Boolean)
        .join(" ");

      // Items payload for database OrderItem insertion
      const itemsPayload = clothItems.map((ci) => ({
        serviceId: ci.serviceId ? Number(ci.serviceId) : null,
        processId: ci.processId ? Number(ci.processId) : null,
        quantity: ci.quantity,
        unitPrice: ci.unitPrice,
        subTotal: ci.quantity * ci.unitPrice,
      }));

      const res = await fetch(`/api/company/${companySlug}/orders/${selectedOrder.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newStatus: "PROCESSING",
          totalWeightKg: totalWeight ? parseFloat(totalWeight) : 0,
          notes: formattedNotes,
          items: itemsPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to confirm collection.");
      }

      showToast(
        `Order #${selectedOrder.code || selectedOrder.id.slice(-6)} saved & status updated to PROCESSING!`,
        "success"
      );

      // Construct Customer Receipt Data (Strictly WITHOUT PRICES as requested)
      const receiptData: ReceiptData = {
        orderCode: selectedOrder.code || selectedOrder.id.slice(-6).toUpperCase(),
        customerName: selectedOrder.customer?.name || "Customer Outlet",
        customerCode: selectedOrder.customer?.code || "—",
        customerPhone: selectedOrder.customer?.phone || "—",
        customerAddress: [selectedOrder.customer?.address, selectedOrder.customer?.city].filter(Boolean).join(", ") || "N/A",
        collectedAt: new Date().toLocaleString(),
        driverName: user.name || user.email || "Driver",
        wantedDate: wantedDate || "Standard Delivery",
        isEmergency,
        totalWeightKg: totalWeight ? `${totalWeight} Kg` : "Not weighed",
        totalItemsCount: calculatedTotalItems,
        items: clothItems.map((ci) => {
          const svc = services.find((s) => s.id === ci.serviceId)?.serviceName || "Standard";
          const prc = processes.find((p) => p.id === ci.processId)?.processName || "Standard";
          return {
            category: ci.category,
            item: ci.item,
            service: svc,
            process: prc,
            quantity: ci.quantity,
          };
        }),
        remarks: remarks.trim(),
      };

      setActiveReceipt(receiptData);
      setIsReceiptOpen(true);

      // Remove from accepted pickup list & close popup/drawer
      setOrders((prev) => prev.filter((o) => o.id !== selectedOrder.id));
      setIsPopupOpen(false);
      setSelectedOrder(null);
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Error confirming collection.", "error");
    } finally {
      setUpdating(false);
    }
  };

  // Filter orders by search query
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
              Driver Dispatch Portal
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-black text-[#17141f]">
            Collect Products & Orders
          </h1>
          <p className="mt-0.5 text-xs text-gray-500">
            {isFieldDriver
              ? `Showing accepted orders for your active beat routes today (${currentDayName}).`
              : "Accepted orders awaiting driver pickup from customer shops and outlets."}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="rounded-full bg-purple-50 border border-purple-200 px-3.5 py-1.5 text-xs font-bold text-[#5420d8] flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>{currentDayName} Schedule</span>
          </div>
        </div>
      </div>

      {/* Driver Assigned Route Status Banner */}
      {isFieldDriver && (
        <div className="rounded-2xl border border-purple-100 bg-[#faf9fc] p-4 text-xs flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8] font-bold">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-gray-900">
                Driver Scoped View — {user.name || user.email}
              </p>
              <p className="text-gray-500 text-[11px]">
                {activeWorkingRouteCount > 0
                  ? `Active working driver for ${activeWorkingRouteCount} assigned route(s) on ${currentDayName}.`
                  : `No active working routes scheduled for you today (${currentDayName}).`}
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
            {activeWorkingRouteCount > 0 ? "Routes Active Today" : "Standby Today"}
          </span>
        </div>
      )}

      {/* Workload Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
              Orders To Collect
            </span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-xl font-black text-[#17141f]">{orders.length}</p>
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
              Pick Up Value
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
            placeholder="Search by order ID, customer name, code or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] pl-9 pr-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none font-medium"
          />
        </div>

        <span className="text-xs font-semibold text-gray-500">
          Showing <span className="font-bold text-[#5420d8]">{filteredOrders.length}</span> accepted orders
        </span>
      </div>

      {/* Orders List / Cards */}
      <div className="space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-dashed border-gray-200 bg-white shadow-xs">
            <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-gray-800">
              {isFieldDriver && activeWorkingRouteCount === 0
                ? `No Working Beat Routes Scheduled Today (${currentDayName})`
                : "All Collections Up To Date"}
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              {search
                ? "No accepted orders match your search filter."
                : isFieldDriver && activeWorkingRouteCount === 0
                ? `You have no working beat routes active on ${currentDayName}. Assigned visit days for your beat routes will display accepted pickup orders automatically.`
                : "No pending accepted orders waiting for pickup at this time."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOrders.map((ord) => {
              const cust = ord.customer || {};
              const routeCustomer = cust.routeCustomers?.[0];
              const route = routeCustomer?.route;
              const itemCount = (ord.items || []).length;

              return (
                <div
                  key={ord.id}
                  onClick={() => setSelectedOrder(ord)}
                  className="rounded-2xl border border-[#ebe7f2] bg-white p-5 shadow-xs hover:border-[#5420d8] hover:shadow-md transition cursor-pointer flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    {/* Card Top */}
                    <div className="flex items-center justify-between border-b border-[#f1edff] pb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-[#5420d8]">
                          #{ord.code || ord.id.slice(-6).toUpperCase()}
                        </span>
                        <span className="rounded-full bg-purple-50 text-purple-800 border border-purple-200 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                          ACCEPT
                        </span>
                      </div>
                      <span suppressHydrationWarning className="text-[10px] text-gray-400 font-semibold">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    {/* Customer Info */}
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 group-hover:text-[#5420d8] transition">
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

                    {/* Route tag if assigned */}
                    {route && (
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#f1edff] px-2.5 py-1 text-[10px] font-bold text-[#5420d8]">
                        <span>Route: {route.code} — {route.name}</span>
                      </div>
                    )}
                  </div>

                  {/* Card Bottom */}
                  <div className="pt-3 border-t border-[#f1edff] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold block uppercase">
                        {itemCount} Products / Items
                      </span>
                      <span className="font-mono font-black text-sm text-[#17141f]">
                        Rs. {(ord.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="flex items-center gap-1 rounded-xl bg-[#5420d8] px-3.5 py-1.5 text-xs font-bold text-white group-hover:bg-[#4216b5] transition"
                    >
                      Inspect & Collect
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* COLLECTION DETAILS DRAWER */}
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
                  <span className="rounded-full bg-purple-50 text-purple-800 border border-purple-200 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                    {selectedOrder.status}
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
              {/* Primary Collect & Cancel Action Buttons */}
              <div className="bg-[#f1edff] p-4 rounded-2xl border border-[#e2ddec] space-y-3">
                <h3 className="font-bold text-[#5420d8] uppercase tracking-wider text-xs flex items-center gap-1.5">
                  <Truck className="h-4 w-4" />
                  Driver Laundry Actions
                </h3>
                <p className="text-[11px] text-gray-600">
                  Collect clothes & generate receipt, or cancel the order pickup with driver notes.
                </p>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenPopup(selectedOrder)}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#5420d8] py-3 text-xs font-bold text-white shadow-md hover:bg-[#4216b5] transition"
                  >
                    <Package className="h-4 w-4" />
                    📦 Collect Laundry & Fill Details
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCancelReason("");
                      setIsCancelModalOpen(true);
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-red-50 text-red-600 border border-red-200 px-4 py-3 text-xs font-bold hover:bg-red-100 transition shrink-0"
                  >
                    <Ban className="h-4 w-4" />
                    Cancel Order
                  </button>
                </div>
              </div>

              {/* Customer & Address Details */}
              <div className="bg-white border border-[#ebe7f2] rounded-2xl p-4 space-y-3 shadow-2xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 border-b border-[#f1edff] pb-2 flex items-center justify-between">
                  <span>Customer Shop Information</span>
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
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">Phone Number</span>
                    {selectedOrder.customer?.phone ? (
                      <a
                        href={`tel:${selectedOrder.customer.phone}`}
                        className="font-bold text-emerald-700 hover:underline flex items-center gap-1"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        {selectedOrder.customer.phone}
                      </a>
                    ) : (
                      <span className="text-gray-400 italic">No phone</span>
                    )}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">City</span>
                    <span className="font-bold text-gray-800">{selectedOrder.customer?.city || "—"}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">Full Street Address</span>
                    <span className="font-medium text-gray-800">{selectedOrder.customer?.address || "No address provided"}</span>
                  </div>
                </div>
              </div>

              {/* Order Items Breakdown */}
              <div className="bg-white border border-[#ebe7f2] rounded-2xl p-4 space-y-3 shadow-2xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 border-b border-[#f1edff] pb-2 flex items-center justify-between">
                  <span>Products / Items To Collect ({selectedOrder.items?.length || 0})</span>
                  <Package className="h-3.5 w-3.5 text-[#5420d8]" />
                </h3>

                <div className="space-y-2.5">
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

              {/* Total Summary */}
              <div className="bg-[#faf9fc] border border-[#ebe7f2] rounded-2xl p-4 flex items-center justify-between">
                <span className="font-bold text-gray-700">Total Order Amount</span>
                <span className="font-mono font-black text-base text-[#5420d8]">
                  Rs. {Number(selectedOrder.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CANCEL ORDER CONFIRMATION MODAL */}
      {isCancelModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full border border-red-100 overflow-hidden animate-in zoom-in-95 my-auto">
            {/* Modal Header */}
            <div className="p-5 border-b border-red-100 bg-red-50/60 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-100 text-red-600 font-bold">
                  <Ban className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-red-950">
                    Cancel Order #{selectedOrder.code || selectedOrder.id.slice(-6).toUpperCase()}
                  </h2>
                  <p className="text-[11px] text-red-700 font-medium">
                    {selectedOrder.customer?.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCancelModalOpen(false)}
                className="rounded-xl p-1.5 text-red-400 hover:bg-red-100 hover:text-red-700 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 text-xs">
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-amber-900 text-[11px]">
                <p className="font-bold flex items-center gap-1">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                  Are you sure you want to cancel this order?
                </p>
                <p className="mt-0.5 text-amber-800">
                  This order will be removed from your active pickup list and recorded in <strong>Driver History</strong> under <strong>CANCELLED</strong> status.
                </p>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Cancellation Reason / Driver Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Outlet closed today, customer requested cancellation, unable to contact..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 bg-[#faf9fc] p-3 text-xs text-gray-900 focus:border-red-500 focus:outline-none resize-none"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCancelModalOpen(false)}
                className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 transition"
              >
                Keep Order
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelOrder}
                className="flex items-center gap-1.5 px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow transition disabled:opacity-50"
              >
                {cancelling ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Ban className="h-3.5 w-3.5" />
                )}
                Confirm & Cancel Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL: DETAILED LAUNDRY COLLECTION LOG */}
      {isPopupOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full border border-[#ebe7f2] max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 my-auto">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#f1edff] bg-[#faf9fc] flex justify-between items-center shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#5420d8]">
                    #{selectedOrder.code || selectedOrder.id.slice(-6).toUpperCase()}
                  </span>
                  <span className="rounded-lg bg-[#f1edff] px-2 py-0.5 text-[10px] font-bold text-[#5420d8]">
                    Collection & Service/Process Log
                  </span>
                </div>
                <h2 className="text-base font-bold text-gray-900 mt-0.5">
                  {selectedOrder.customer?.name || "Customer Outlet"}
                </h2>
              </div>
              <button
                onClick={() => setIsPopupOpen(false)}
                className="rounded-xl p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 overflow-y-auto text-xs flex-1">
              {/* Section 1: Customer Wanted Date & Emergency Checkbox */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#faf9fc] p-4 rounded-2xl border border-[#ebe7f2]">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Customer Wanted Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={wantedDate}
                    onChange={(e) => setWantedDate(e.target.value)}
                    className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs font-bold text-gray-900 focus:border-[#5420d8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Total Weight (Kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 5.5"
                    value={totalWeight}
                    onChange={(e) => setTotalWeight(e.target.value)}
                    className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs font-bold text-gray-900 focus:border-[#5420d8] focus:outline-none"
                  />
                </div>

                <div className="col-span-1 sm:col-span-2 pt-1 border-t border-[#ebe7f2] flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isEmergency}
                      onChange={(e) => setIsEmergency(e.target.checked)}
                      className="h-4 w-4 rounded text-[#5420d8] focus:ring-[#5420d8] cursor-pointer"
                    />
                    <span className="font-bold text-red-600 text-xs">
                      🚨 Emergency / Urgent Order (Priority Express)
                    </span>
                  </label>
                </div>
              </div>

              {/* Section 2: Cloth Information Table (With Service & Process Dropdowns) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-gray-800 uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <Package className="h-4 w-4 text-[#5420d8]" />
                    Cloth Information & Service/Process Table
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] font-semibold text-gray-500">
                    <span>Total Items: <strong className="text-[#5420d8]">{calculatedTotalItems}</strong></span>
                    <span>•</span>
                    <span>Total Amount: <strong className="text-emerald-700">Rs. {calculatedGrandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong></span>
                  </div>
                </div>

                <div className="border border-[#ebe7f2] rounded-2xl overflow-x-auto shadow-2xs">
                  <table className="w-full text-left text-xs border-collapse min-w-[700px]">
                    <thead>
                      <tr className="bg-[#faf9fc] border-b border-[#f1edff] text-[10px] font-bold uppercase text-gray-400">
                        <th className="px-3 py-2.5">Category</th>
                        <th className="px-3 py-2.5">Item Name</th>
                        <th className="px-3 py-2.5">Service (Service Table)</th>
                        <th className="px-3 py-2.5">Process (Process Table)</th>
                        <th className="px-3 py-2.5 text-center">Qty</th>
                        <th className="px-3 py-2.5 text-right">Subtotal</th>
                        <th className="px-3 py-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f1edff]">
                      {clothItems.map((item) => (
                        <tr key={item.id}>
                          <td className="px-3 py-2 font-bold text-[#5420d8]">
                            {item.category}
                          </td>
                          <td className="px-3 py-2 font-semibold text-gray-800">
                            {item.item}
                          </td>
                          <td className="px-3 py-2">
                            <select
                              value={item.serviceId ? String(item.serviceId) : ""}
                              onChange={(e) => handleItemServiceChange(item.id, e.target.value)}
                              className="w-full rounded-lg border border-[#e2ddec] bg-white px-2 py-1 text-[11px] font-medium text-gray-800 focus:outline-none"
                            >
                              <option value="">-- No Service --</option>
                              {services.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.serviceName} ({s.garmentType}) — Rs. {s.suggestedPrice}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2">
                            <select
                              value={item.processId ? String(item.processId) : ""}
                              onChange={(e) => handleItemProcessChange(item.id, e.target.value)}
                              className="w-full rounded-lg border border-[#e2ddec] bg-white px-2 py-1 text-[11px] font-medium text-gray-800 focus:outline-none"
                            >
                              <option value="">-- No Process --</option>
                              {processes.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.processName} ({p.category}) — Rs. {p.suggestedPrice}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2 text-center">
                            <div className="inline-flex items-center border border-[#e2ddec] rounded-lg bg-white overflow-hidden">
                              <button
                                type="button"
                                onClick={() => handleUpdateQty(item.id, -1)}
                                className="px-2 py-0.5 text-xs font-bold text-gray-600 hover:bg-gray-100"
                              >
                                -
                              </button>
                              <span className="px-2.5 font-bold text-gray-900 text-xs">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleUpdateQty(item.id, 1)}
                                className="px-2 py-0.5 text-xs font-bold text-gray-600 hover:bg-gray-100"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="px-3 py-2 text-right font-mono font-bold text-gray-900">
                            Rs. {item.subTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => handleRemoveClothItem(item.id)}
                              className="text-red-400 hover:text-red-600 p-1 rounded-md transition"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Add New Cloth Item Row (With Service & Process Selectors) */}
                  <div className="bg-[#faf9fc] p-3 border-t border-[#f1edff] flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold uppercase text-gray-400 shrink-0">Add Item:</span>

                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="rounded-xl border border-[#e2ddec] bg-white px-2.5 py-1.5 text-xs font-bold text-gray-800 focus:outline-none"
                    >
                      {CATEGORY_OPTIONS.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      placeholder="Item Name (e.g. Jacket)"
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      className="w-36 rounded-xl border border-[#e2ddec] bg-white px-3 py-1.5 text-xs text-gray-800 focus:outline-none"
                    />

                    <select
                      value={newServiceId}
                      onChange={(e) => handleSelectNewService(e.target.value)}
                      className="w-44 rounded-xl border border-[#e2ddec] bg-white px-2.5 py-1.5 text-xs text-gray-800 focus:outline-none"
                    >
                      <option value="">Select Service...</option>
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.serviceName} ({s.garmentType}) — Rs. {s.suggestedPrice}
                        </option>
                      ))}
                    </select>

                    <select
                      value={newProcessId}
                      onChange={(e) => handleSelectNewProcess(e.target.value)}
                      className="w-44 rounded-xl border border-[#e2ddec] bg-white px-2.5 py-1.5 text-xs text-gray-800 focus:outline-none"
                    >
                      <option value="">Select Process...</option>
                      {processes.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.processName} — Rs. {p.suggestedPrice}
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      min="1"
                      placeholder="Qty"
                      value={newItemQty}
                      onChange={(e) => setNewItemQty(Number(e.target.value))}
                      className="w-14 rounded-xl border border-[#e2ddec] bg-white px-2 py-1.5 text-xs text-center font-bold text-gray-800 focus:outline-none"
                    />

                    <button
                      type="button"
                      onClick={handleAddClothItem}
                      className="flex items-center gap-1 rounded-xl bg-[#5420d8] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#4216b5] shrink-0"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Row
                    </button>
                  </div>
                </div>
              </div>

              {/* Section 3: Remarks & Inspection Guidelines */}
              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  Remarks & Inspection Notes
                </label>
                <div className="flex flex-wrap gap-1 mb-1">
                  {[
                    "Customer remarks",
                    "Driver remarks",
                    "Existing stains",
                    "Damaged/torn items",
                    "Missing buttons",
                    "Color bleeding risk",
                    "Special instructions",
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() =>
                        setRemarks((prev) => (prev ? `${prev}\n• ${chip}: ` : `• ${chip}: `))
                      }
                      className="rounded-md bg-[#f1edff] px-2 py-0.5 text-[9px] font-bold text-[#5420d8] hover:bg-[#e2ddec]"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={4}
                  placeholder={`Include details such as:\n- Customer remarks\n- Driver remarks\n- Existing stains (e.g. Customer reported existing stain on white shirt)\n- Damaged/torn items\n- Missing buttons\n- Color bleeding risk\n- Special instructions`}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full rounded-2xl border border-[#e2ddec] bg-[#faf9fc] p-3 text-xs text-gray-900 focus:border-[#5420d8] focus:outline-none resize-none font-medium"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-[#f1edff] bg-[#faf9fc] flex items-center justify-between shrink-0">
              <div className="text-xs">
                <span className="text-gray-500 block">Total Order Price:</span>
                <span className="font-mono font-black text-base text-[#5420d8]">
                  Rs. {calculatedGrandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPopupOpen(false)}
                  className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={updating}
                  onClick={handleConfirmCollection}
                  className="flex items-center gap-2 rounded-xl bg-[#5420d8] px-6 py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#4216b5] disabled:opacity-50 transition"
                >
                  {updating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  Save & Generate Customer Receipt
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOMER PICKUP RECEIPT MODAL (WITH DIRECT PDF DOWNLOAD) */}
      {isReceiptOpen && activeReceipt && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full border border-[#ebe7f2] max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 my-auto">
            {/* Toolbar (Hidden when printing) */}
            <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center print:hidden">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
                <FileCheck className="h-4 w-4 text-emerald-600" />
                <span>Customer Collection Receipt (Non-Priced Copy)</span>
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

            {/* Printable Receipt Body (STRICTLY NO PRICES / RS. MONETARY FIGURES) */}
            <div
              id="customer-receipt-printable-area"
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
                    Customer Wanted Date: <strong className="text-[#5420d8]">{activeReceipt.wantedDate}</strong>
                  </p>
                  <p className="text-gray-700 mt-0.5">
                    Priority Status:{" "}
                    {activeReceipt.isEmergency ? (
                      <span className="font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-md border border-red-200">
                        🚨 EMERGENCY EXPRESS
                      </span>
                    ) : (
                      <span className="font-bold text-gray-700">Standard Delivery</span>
                    )}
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
              {activeReceipt.remarks && (
                <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200/80 text-xs text-amber-950 space-y-1">
                  <p className="font-bold uppercase tracking-wider text-[10px] text-amber-800">
                    Inspection Remarks & Notes:
                  </p>
                  <p className="whitespace-pre-wrap font-medium">{activeReceipt.remarks}</p>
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
                Thank you for choosing {companyName}! Please keep this receipt for order verification upon delivery.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
