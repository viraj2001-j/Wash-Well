"use client";

import { useState, useMemo } from "react";
import {
  X,
  PackageCheck,
  Store,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  Printer,
  FileText,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  History,
  Share2,
  Package,
  DollarSign,
  User,
  ShoppingBag,
} from "lucide-react";
import CustomerInvoiceModal from "./customer-invoice-modal";

interface DriverDeliveryModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
  companySlug: string;
  companyName: string;
  driverUser: {
    id: string;
    name?: string | null;
    email?: string | null;
    role: string;
  };
  onSuccess: (updatedOrder: any) => void;
}

export default function DriverDeliveryModal({
  isOpen,
  onClose,
  order,
  companySlug,
  companyName,
  driverUser,
  onSuccess,
}: DriverDeliveryModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isInvoicePreviewOpen, setIsInvoicePreviewOpen] = useState(false);

  // Form State
  const [collectAmount, setCollectAmount] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("CASH");
  const [transactionRef, setTransactionRef] = useState<string>("");
  const [receivedByPerson, setReceivedByPerson] = useState<string>("");
  const [deliveryNotes, setDeliveryNotes] = useState<string>("");
  const [targetOrderStatus, setTargetOrderStatus] = useState<string>("COMPLETED");

  if (!isOpen || !order) return null;

  const customer = order.customer || {};
  const routeCustomer = customer.routeCustomers?.[0];
  const route = routeCustomer?.route;
  const invoice = order.invoices?.[0] || {};
  const finalization = order.readyOrderFinalization;

  // Garment items breakdown
  const items =
    finalization?.items && finalization.items.length > 0
      ? finalization.items
      : order.items || [];

  const invoiceNumber =
    invoice.invoiceNumber || `INV-${order.code || order.id?.slice(-6)?.toUpperCase()}`;

  // Financial calculations
  const subTotal = Number(
    invoice.subTotal || finalization?.subTotal || order.totalAmount || 0
  );
  const additionalCharges = Number(
    invoice.drivingFee || finalization?.additionalCharges || 0
  );
  const discountAmount = Number(
    invoice.discountAmount || finalization?.discountAmount || 0
  );
  const grandTotal = Number(
    invoice.grandTotal || finalization?.grandTotal || subTotal + additionalCharges - discountAmount
  );
  const totalWeightKg =
    invoice.totalWeightKg || finalization?.totalWeightKg || 0;

  // Previous payments
  const previousPayments = order.receivedPayments || [];
  const prevPaidAmount = previousPayments.reduce(
    (sum: number, p: any) =>
      p.paymentStatus !== "REFUNDED" ? sum + Number(p.amount || 0) : sum,
    0
  );

  const pendingAmount = Math.max(0, grandTotal - prevPaidAmount);

  // Current collecting amount math
  const currentCollectNum =
    collectAmount !== ""
      ? parseFloat(collectAmount) || 0
      : pendingAmount;

  const remainingBalance = Math.max(0, pendingAmount - currentCollectNum);
  const totalPaidAfterCollection = prevPaidAmount + currentCollectNum;

  // Computed Payment Status
  let computedPaymentStatus = "PENDING";
  let statusBadgeStyle = "bg-amber-100 text-amber-800 border-amber-200";

  if (totalPaidAfterCollection >= grandTotal - 0.01) {
    computedPaymentStatus = "PAID";
    statusBadgeStyle = "bg-emerald-100 text-emerald-800 border-emerald-200";
  } else if (totalPaidAfterCollection > 0) {
    computedPaymentStatus = "PARTIAL";
    statusBadgeStyle = "bg-blue-100 text-blue-800 border-blue-200";
  }

  // Handle Form Submission
  const handleSubmitDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const amountToRecord = currentCollectNum;

    // Client-side validations
    if (amountToRecord < 0) {
      setErrorMsg("Payment amount cannot be negative.");
      return;
    }

    if (amountToRecord > pendingAmount + 0.01) {
      setErrorMsg(
        `Payment amount (Rs. ${amountToRecord.toFixed(
          2
        )}) cannot exceed pending balance (Rs. ${pendingAmount.toFixed(2)}).`
      );
      return;
    }

    if (amountToRecord > 0 && paymentMethod !== "CASH" && !transactionRef.trim()) {
      // Optional warning or soft check for ref number on online/card/bank
    }

    setSubmitting(true);

    try {
      const res = await fetch(
        `/api/company/${companySlug}/orders/${order.id}/delivery-collection`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amountPaid: amountToRecord,
            paymentMethod,
            transactionReference: transactionRef.trim(),
            deliveryNotes: deliveryNotes.trim(),
            receivedByPerson: receivedByPerson.trim() || customer.name,
            newStatus: targetOrderStatus,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to complete delivery handover.");
      }

      onSuccess(data.data?.order || order);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit delivery collection. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
        <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full border border-emerald-200 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200 my-auto">
          {/* MODAL HEADER */}
          <div className="p-5 bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-950 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-emerald-300 font-bold shadow-inner">
                <PackageCheck className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-md text-white">
                    Order Delivery & Payment Handover
                  </span>
                  <span className="text-emerald-300 text-xs">•</span>
                  <span className="text-xs font-mono text-emerald-200">
                    #{order.code || order.id?.slice(-6).toUpperCase()}
                  </span>
                </div>
                <h2 className="text-lg font-black text-white mt-0.5">
                  {customer.name || "Customer Outlet"}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsInvoicePreviewOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white/15 hover:bg-white/25 text-white text-xs font-bold rounded-xl transition border border-white/20"
              >
                <FileText className="h-4 w-4" />
                <span>View / Print Invoice</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* MODAL BODY (SCROLLABLE) */}
          <form
            onSubmit={handleSubmitDelivery}
            className="p-5 sm:p-6 space-y-6 overflow-y-auto flex-1 text-xs"
          >
            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 font-bold flex items-center gap-2 animate-in fade-in">
                <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* 1. CUSTOMER & ROUTE DETAILS CARD */}
            <div className="bg-gray-50 border border-gray-200/90 rounded-2xl p-4 space-y-3 shadow-2xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 border-b border-gray-200 pb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Store className="h-4 w-4 text-emerald-700" />
                  Customer Outlet & Route Information
                </span>
                {route && (
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-0.5 rounded-md border border-emerald-200">
                    Route: {route.code} — {route.name}
                  </span>
                )}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase block">Customer Name</span>
                  <span className="font-bold text-gray-900">{customer.name || "—"}</span>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase block">Customer Code / ID</span>
                  <span className="font-mono font-bold text-purple-700">{customer.code || "—"}</span>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase block">Phone Number</span>
                  {customer.phone ? (
                    <a href={`tel:${customer.phone}`} className="font-bold text-emerald-700 flex items-center gap-1 hover:underline">
                      <Phone className="h-3 w-3 text-emerald-600" />
                      {customer.phone}
                    </a>
                  ) : (
                    <span className="text-gray-400 font-medium">No Phone</span>
                  )}
                </div>

                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase block">Delivery Address</span>
                  <span className="font-medium text-gray-800 truncate block">
                    {[customer.address, customer.city].filter(Boolean).join(", ") || "No address"}
                  </span>
                </div>
              </div>
            </div>

            {/* 2. ORDER DETAILS & GARMENT BREAKDOWN */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-4 space-y-3 shadow-2xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-100 pb-2 gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                  <Package className="h-4 w-4 text-[#5420d8]" />
                  Finalized Order & Garment Breakdown ({items.length} Items)
                </h3>

                <div className="flex items-center gap-2 text-[11px]">
                  <span className="text-gray-500">
                    Ready Date: <strong className="text-gray-800">{new Date(order.updatedAt).toLocaleDateString()}</strong>
                  </span>
                  <span className="text-gray-300">•</span>
                  <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                    Total Weight: {totalWeightKg ? `${totalWeightKg} Kg` : "Standard"}
                  </span>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-gray-100 rounded-2xl overflow-hidden bg-gray-50/40">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-gray-100/70 border-b border-gray-200 text-[10px] font-bold uppercase text-gray-500">
                      <th className="px-3.5 py-2">Service / Process</th>
                      <th className="px-3.5 py-2 text-center">Category</th>
                      <th className="px-3.5 py-2 text-center">Qty</th>
                      <th className="px-3.5 py-2 text-right">Unit Price</th>
                      <th className="px-3.5 py-2 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-3.5 py-3 text-center text-gray-400 italic">
                          Standard Laundry Package
                        </td>
                      </tr>
                    ) : (
                      items.map((item: any, idx: number) => {
                        const name =
                          item.itemName ||
                          item.process?.processName ||
                          item.service?.serviceName ||
                          "Laundry Item";
                        const cat =
                          item.itemCategory ||
                          item.service?.garmentType ||
                          item.process?.category ||
                          "—";
                        const qty = item.quantity || 1;
                        const uPrice = Number(item.unitPrice || 0);
                        const sub = Number(item.subTotal || qty * uPrice);

                        return (
                          <tr key={item.id || idx}>
                            <td className="px-3.5 py-2 font-bold text-gray-900">{name}</td>
                            <td className="px-3.5 py-2 text-center text-gray-500 text-[11px]">{cat}</td>
                            <td className="px-3.5 py-2 text-center font-bold text-gray-800">{qty}</td>
                            <td className="px-3.5 py-2 text-right font-mono text-gray-600">
                              Rs. {uPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </td>
                            <td className="px-3.5 py-2 text-right font-mono font-bold text-gray-900">
                              Rs. {sub.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {order.notes && (
                <div className="bg-amber-50/60 p-3 rounded-xl border border-amber-200/80 text-[11px] text-amber-950 font-medium">
                  <span className="font-bold uppercase text-[10px] text-amber-800 block">Existing Order Remarks:</span>
                  <span className="whitespace-pre-wrap">{order.notes}</span>
                </div>
              )}
            </div>

            {/* 3. DYNAMIC CUSTOMER PAYMENT & BALANCE METRICS BANNER */}
            <div className="bg-gradient-to-br from-[#faf9fc] to-emerald-50/40 p-4 rounded-2xl border border-emerald-200/80 space-y-3 shadow-xs">
              <div className="flex items-center justify-between border-b border-gray-200/80 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                  <ShoppingBag className="h-4 w-4 text-emerald-700" />
                  Invoice Financial Summary & Balance Calculations
                </span>
                <span className="font-mono text-xs text-purple-700 font-bold">
                  {invoiceNumber}
                </span>
              </div>

              {/* 5 Box Metrics Display */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
                <div className="bg-white p-2.5 rounded-xl border border-gray-200 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase text-gray-400 block">Total Amount</span>
                  <span className="font-mono font-black text-xs text-gray-900">
                    Rs. {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="bg-white p-2.5 rounded-xl border border-gray-200 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase text-gray-400 block">Already Paid</span>
                  <span className="font-mono font-bold text-xs text-emerald-600">
                    Rs. {prevPaidAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="bg-white p-2.5 rounded-xl border border-purple-200 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase text-purple-600 block">Pending Amount</span>
                  <span className="font-mono font-black text-xs text-purple-700">
                    Rs. {pendingAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="bg-white p-2.5 rounded-xl border border-emerald-300 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 block">Collect Now</span>
                  <span className="font-mono font-black text-xs text-emerald-700">
                    Rs. {currentCollectNum.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="bg-white p-2.5 rounded-xl border border-gray-200 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase text-gray-400 block">Remaining Balance</span>
                  <span className={`font-mono font-black text-xs ${remainingBalance > 0 ? "text-amber-700" : "text-emerald-700"}`}>
                    Rs. {remainingBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Dynamic Alert Banner Requirement #4 */}
              <div
                className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-between ${
                  remainingBalance === 0
                    ? "bg-emerald-100/90 text-emerald-950 border-emerald-300"
                    : "bg-amber-100/90 text-amber-950 border-amber-300"
                }`}
              >
                <div className="flex items-center gap-2">
                  {remainingBalance === 0 ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                  ) : (
                    <Clock className="h-4 w-4 text-amber-700 shrink-0" />
                  )}
                  <span>
                    {remainingBalance === 0
                      ? "Payment completed — No outstanding balance."
                      : `Customer has Rs. ${remainingBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })} remaining to pay.`}
                  </span>
                </div>

                <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold border ${statusBadgeStyle}`}>
                  {computedPaymentStatus}
                </span>
              </div>
            </div>

            {/* 4. PAYMENT COLLECTION SECTION Requirement #2 */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-4 space-y-4 shadow-2xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 border-b border-gray-100 pb-2 flex items-center gap-1.5">
                <CreditCard className="h-4 w-4 text-emerald-700" />
                Record Payment Collection
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {/* Collect Amount Field */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Payment Amount to Collect (Rs.)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max={pendingAmount}
                    value={collectAmount !== "" ? collectAmount : String(pendingAmount)}
                    onChange={(e) => setCollectAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-emerald-300 bg-emerald-50/30 p-2.5 text-xs text-emerald-900 focus:border-emerald-600 focus:outline-none font-mono font-bold"
                  />
                  <span className="text-[10px] text-gray-400 mt-0.5 block">
                    Defaulted to pending balance of Rs. {pendingAmount.toLocaleString()}
                  </span>
                </div>

                {/* Payment Method Selector */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-[#faf9fc] p-2.5 text-xs text-gray-900 focus:border-emerald-600 focus:outline-none font-bold"
                  >
                    <option value="CASH">Cash</option>
                    <option value="CARD">Card / POS</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                    <option value="ONLINE">Online Payment</option>
                  </select>
                </div>

                {/* Transaction Reference Number */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Txn / Reference Number (If applicable)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. TXN987654"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-[#faf9fc] p-2.5 text-xs text-gray-900 focus:border-emerald-600 focus:outline-none font-mono font-medium"
                  />
                </div>
              </div>

              {/* Handover & Notes Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Customer Representative / Received By Person
                  </label>
                  <input
                    type="text"
                    placeholder={`e.g. ${customer.name || "Shop Manager"}`}
                    value={receivedByPerson}
                    onChange={(e) => setReceivedByPerson(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-[#faf9fc] p-2.5 text-xs text-gray-900 focus:border-emerald-600 focus:outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Delivery Handover Status
                  </label>
                  <select
                    value={targetOrderStatus}
                    onChange={(e) => setTargetOrderStatus(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-[#faf9fc] p-2.5 text-xs text-gray-900 focus:border-emerald-600 focus:outline-none font-bold text-emerald-800"
                  >
                    <option value="COMPLETED">COMPLETED (Handover Done)</option>
                    <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY (En Route)</option>
                    <option value="READY">READY (Stay on Ready List)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                    Driver Notes / Delivery Remarks
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Customer paid partial amount, requested delivery after 5 PM..."
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-[#faf9fc] p-2.5 text-xs text-gray-900 focus:border-emerald-600 focus:outline-none resize-none font-medium"
                  />
                </div>
              </div>
            </div>

            {/* 5. PAYMENT HISTORY SECTION Requirement #8 */}
            <div className="bg-gray-50 border border-gray-200/80 rounded-2xl p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 border-b border-gray-200 pb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <History className="h-4 w-4 text-[#5420d8]" />
                  Previous Payment History ({previousPayments.length})
                </span>
                <span className="text-[11px] text-gray-400 font-normal">
                  Prevents duplicate collection recording
                </span>
              </h3>

              {previousPayments.length === 0 ? (
                <p className="text-xs text-gray-400 italic text-center py-2">
                  No previous payments recorded for this order.
                </p>
              ) : (
                <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                  {previousPayments.map((pmt: any, idx: number) => (
                    <div
                      key={pmt.id || idx}
                      className="bg-white p-3 rounded-xl border border-gray-200/80 text-xs flex items-center justify-between shadow-2xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900">
                            {pmt.paymentMethod || "CASH"}
                          </span>
                          {pmt.transactionReference && (
                            <span className="font-mono text-[10px] text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
                              Ref: {pmt.transactionReference}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-gray-400">
                          {new Date(pmt.paymentDate || pmt.createdAt).toLocaleString()} • Received by:{" "}
                          <strong className="text-gray-700">{pmt.receivedBy?.name || pmt.receivedBy?.email || "Driver"}</strong>
                        </p>
                      </div>

                      <span className="font-mono font-bold text-emerald-700 text-sm">
                        Rs. {Number(pmt.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ACTION FOOTER BUTTONS */}
            <div className="pt-2 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setIsInvoicePreviewOpen(true)}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-bold transition"
                >
                  <FileText className="h-4 w-4 text-purple-600" />
                  View Customer Invoice
                </button>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center justify-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving Handover & Payment...
                    </>
                  ) : (
                    <>
                      <PackageCheck className="h-4 w-4" />
                      Confirm Delivery & Save Payment
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* CUSTOMER INVOICE PREVIEW MODAL */}
      {isInvoicePreviewOpen && (
        <CustomerInvoiceModal
          isOpen={isInvoicePreviewOpen}
          onClose={() => setIsInvoicePreviewOpen(false)}
          order={order}
          companyName={companyName}
          driverUser={driverUser}
          currentCollectionAmount={currentCollectNum}
          currentPaymentMethod={paymentMethod}
        />
      )}
    </>
  );
}
