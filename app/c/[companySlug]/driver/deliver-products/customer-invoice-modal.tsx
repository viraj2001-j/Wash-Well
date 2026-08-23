"use client";

import { useState } from "react";
import {
  X,
  Printer,
  Download,
  Share2,
  CheckCircle2,
  Store,
  Phone,
  MapPin,
  Calendar,
  Package,
  Receipt,
  Clock,
  ShieldCheck,
} from "lucide-react";

interface CustomerInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
  companyName: string;
  driverUser?: {
    id: string;
    name?: string | null;
    email?: string | null;
  };
  currentCollectionAmount?: number;
  currentPaymentMethod?: string;
}

export default function CustomerInvoiceModal({
  isOpen,
  onClose,
  order,
  companyName,
  driverUser,
  currentCollectionAmount = 0,
  currentPaymentMethod = "CASH",
}: CustomerInvoiceModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !order) return null;

  const customer = order.customer || {};
  const invoice = order.invoices?.[0] || {};
  const finalization = order.readyOrderFinalization;

  // Garments breakdown (prioritize finalization items, fallback to order items)
  const items =
    finalization?.items && finalization.items.length > 0
      ? finalization.items
      : order.items || [];

  const invoiceNumber =
    invoice.invoiceNumber || `INV-${order.code || order.id?.slice(-6)?.toUpperCase()}`;
  const issuedAt = invoice.issuedAt || finalization?.createdAt || order.createdAt;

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
  const payments = order.receivedPayments || [];
  const prevPaidAmount = payments.reduce(
    (sum: number, p: any) =>
      p.paymentStatus !== "REFUNDED" ? sum + Number(p.amount || 0) : sum,
    0
  );

  const paidToday = Number(currentCollectionAmount || 0);
  const totalPaid = prevPaidAmount + paidToday;
  const balanceDue = Math.max(0, grandTotal - totalPaid);

  // Computed Payment Status
  let paymentStatusLabel = "PENDING";
  let paymentStatusBadge = "bg-amber-100 text-amber-800 border-amber-200";

  if (totalPaid >= grandTotal - 0.01) {
    paymentStatusLabel = "PAID";
    paymentStatusBadge = "bg-emerald-100 text-emerald-800 border-emerald-200";
  } else if (totalPaid > 0) {
    paymentStatusLabel = "PARTIAL";
    paymentStatusBadge = "bg-blue-100 text-blue-800 border-blue-200";
  }

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    const summaryText = `*${companyName} - TAX INVOICE*\n` +
      `Invoice #: ${invoiceNumber}\n` +
      `Customer: ${customer.name || "Customer"}\n` +
      `Order #: #${order.code || order.id?.slice(-6)?.toUpperCase()}\n` +
      `Total Weight: ${totalWeightKg ? `${totalWeightKg} Kg` : "N/A"}\n` +
      `Total Items: ${items.length}\n` +
      `Grand Total: Rs. ${grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}\n` +
      `Total Paid: Rs. ${totalPaid.toLocaleString(undefined, { minimumFractionDigits: 2 })}\n` +
      `Balance Due: Rs. ${balanceDue.toLocaleString(undefined, { minimumFractionDigits: 2 })}\n` +
      `Payment Status: ${paymentStatusLabel}\n` +
      `Thank you for doing business with us!`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleDownload = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(
        JSON.stringify(
          {
            company: companyName,
            invoiceNumber,
            date: new Date(issuedAt).toLocaleDateString(),
            customer: customer.name,
            customerPhone: customer.phone,
            customerAddress: customer.address,
            orderCode: order.code || order.id,
            items: items.map((i: any) => ({
              item: i.itemName || i.process?.processName || i.service?.serviceName || "Laundry Item",
              quantity: i.quantity || 1,
              unitPrice: i.unitPrice || 0,
              subTotal: i.subTotal || 0,
            })),
            financials: {
              subTotal,
              additionalCharges,
              discountAmount,
              grandTotal,
              totalPaid,
              balanceDue,
              paymentStatus: paymentStatusLabel,
            },
          },
          null,
          2
        )
      );

    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${invoiceNumber}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200 border border-gray-200">
        {/* Modal Header Bar (Hidden during printing) */}
        <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-emerald-600" />
            <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">
              Customer Tax Invoice Preview
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl transition"
              title="Share invoice summary"
            >
              {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Share2 className="h-3.5 w-3.5" />}
              <span>{copied ? "Copied!" : "Share"}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl transition"
              title="Download invoice data"
            >
              <Download className="h-3.5 w-3.5 text-purple-600" />
              <span>Download</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Invoice</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-gray-400 hover:bg-gray-200 hover:text-gray-700 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* PRINTABLE INVOICE BODY */}
        <div className="p-8 space-y-6 overflow-y-auto print:p-0 print:m-4 text-gray-900 text-xs flex-1">
          {/* Header Section */}
          <div className="flex justify-between items-start border-b border-gray-200 pb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                  {companyName}
                </span>
              </div>
              <h1 className="text-2xl font-black text-gray-900 mt-1">{companyName}</h1>
              <p className="text-xs text-gray-500 mt-0.5">
                Professional Commercial Laundry & Dry Cleaning
              </p>
            </div>

            <div className="text-right">
              <span
                className={`inline-block px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider border mb-1.5 ${paymentStatusBadge}`}
              >
                Tax Invoice • {paymentStatusLabel}
              </span>
              <p className="text-base font-black font-mono text-[#5420d8]">
                {invoiceNumber}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Date: {new Date(issuedAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Customer & Order Summary Grid */}
          <div className="grid grid-cols-2 gap-6 bg-gray-50/80 p-4 rounded-2xl border border-gray-100 text-xs">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-200 pb-1">
                Billed To Customer:
              </p>
              <p className="font-bold text-gray-900 text-sm">{customer.name || "Customer Outlet"}</p>
              {customer.code && <p className="text-gray-600">Customer Code: <strong className="font-mono text-purple-700">{customer.code}</strong></p>}
              {customer.phone && <p className="text-gray-600">Phone: <strong>{customer.phone}</strong></p>}
              {(customer.address || customer.city) && (
                <p className="text-gray-600">
                  Address: {[customer.address, customer.city].filter(Boolean).join(", ")}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-200 pb-1">
                Order & Dispatch Details:
              </p>
              <p className="text-gray-700">
                Order ID: <span className="font-mono font-bold text-gray-900">#{order.code || order.id?.slice(-6)?.toUpperCase()}</span>
              </p>
              <p className="text-gray-700">
                Booked Date: <span>{new Date(order.createdAt).toLocaleDateString()}</span>
              </p>
              <p className="text-gray-700">
                Total Weight: <span className="font-bold text-emerald-700">{totalWeightKg ? `${totalWeightKg} Kg` : "Standard Weight"}</span>
              </p>
              {driverUser && (
                <p className="text-gray-600">
                  Delivered By: <strong>{driverUser.name || driverUser.email}</strong>
                </p>
              )}
            </div>
          </div>

          {/* Clothing & Service Breakdown Table */}
          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Clothing / Service Breakdown ({items.length} Items)
            </p>
            <div className="border border-gray-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-100/70 border-b border-gray-200 text-[10px] font-bold uppercase text-gray-600">
                    <th className="px-4 py-2.5">Item / Service / Process</th>
                    <th className="px-4 py-2.5 text-center">Category</th>
                    <th className="px-4 py-2.5 text-center">Qty</th>
                    <th className="px-4 py-2.5 text-right">Unit Price</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-3 text-center text-gray-400 italic">
                        Standard Laundry Processing Service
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
                          <td className="px-4 py-2.5 font-bold text-gray-900">{name}</td>
                          <td className="px-4 py-2.5 text-center text-gray-500 text-[11px]">{cat}</td>
                          <td className="px-4 py-2.5 text-center font-bold text-gray-800">{qty}</td>
                          <td className="px-4 py-2.5 text-right font-mono text-gray-600">
                            Rs. {uPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono font-bold text-gray-900">
                            Rs. {sub.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals & Calculations Section */}
          <div className="flex justify-end pt-2">
            <div className="w-72 space-y-2 text-xs bg-gray-50 p-4 rounded-2xl border border-gray-200">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal:</span>
                <span className="font-mono font-medium">
                  Rs. {subTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>

              {additionalCharges > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>Additional / Delivery Fee:</span>
                  <span className="font-mono font-medium">
                    + Rs. {additionalCharges.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )}

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Discount:</span>
                  <span className="font-mono">
                    - Rs. {discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center pt-2 border-t border-gray-300 font-black text-sm text-gray-900">
                <span>Grand Total:</span>
                <span className="text-[#5420d8] font-mono text-base">
                  Rs. {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="border-t border-gray-200 pt-2 space-y-1">
                <div className="flex justify-between text-gray-600 text-[11px]">
                  <span>Previously Paid:</span>
                  <span className="font-mono text-emerald-600 font-semibold">
                    Rs. {prevPaidAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>

                {paidToday > 0 && (
                  <div className="flex justify-between text-gray-600 text-[11px]">
                    <span>Paid Today:</span>
                    <span className="font-mono text-emerald-600 font-bold">
                      Rs. {paidToday.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}

                <div className="flex justify-between items-center pt-1 border-t border-gray-200 font-bold">
                  <span>Balance Due:</span>
                  <span className={`font-mono text-sm ${balanceDue > 0 ? "text-purple-700" : "text-emerald-600"}`}>
                    Rs. {balanceDue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Status Summary */}
          <div className="bg-emerald-50/60 p-3.5 rounded-2xl border border-emerald-200 flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] font-bold text-emerald-800 uppercase block">
                Payment Status Summary
              </span>
              <p className="font-bold text-emerald-950 mt-0.5">
                {balanceDue === 0
                  ? "Payment completed — No outstanding balance."
                  : `Customer has Rs. ${balanceDue.toLocaleString(undefined, { minimumFractionDigits: 2 })} remaining to pay.`}
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${paymentStatusBadge}`}>
              {paymentStatusLabel}
            </span>
          </div>

          {/* Footer Note */}
          <div className="text-center pt-6 border-t border-gray-200 text-[10px] text-gray-400 space-y-1">
            <p className="font-semibold text-gray-600">Thank you for doing business with us!</p>
            <p>Computer generated invoice for {companyName}. All laundry services subject to terms.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
