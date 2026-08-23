"use client";

import { useState } from "react";
import {
  X,
  Printer,
  FileText,
  User,
  Phone,
  MapPin,
  Calendar,
  Route as RouteIcon,
  CheckCircle2,
  Clock,
  CreditCard,
  ShoppingBag,
} from "lucide-react";
import MakeInvoiceModal from "./make-invoice-modal";
import CollectOrderModal from "./collect-order-modal";
import InvoiceModal from "../../rep/orders/admin-accept/invoice";

interface DriverInvoiceDrawerProps {
  invoice: any;
  companySlug: string;
  companyName: string;
  isOpen: boolean;
  onClose: () => void;
  onRefresh: () => void;
}

export default function DriverInvoiceDrawer({
  invoice,
  companySlug,
  companyName,
  isOpen,
  onClose,
  onRefresh,
}: DriverInvoiceDrawerProps) {
  const [isCollectModalOpen, setIsCollectModalOpen] = useState(false);
  const [isMakeInvoiceModalOpen, setIsMakeInvoiceModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);

  if (!isOpen || !invoice) return null;

  const order = invoice.order || {};
  const customer = invoice.customer || order.customer || {};
  const routeCustomer = customer.routeCustomers?.[0];
  const route = routeCustomer?.route;
  const items = order.items || [];

  const subTotal = Number(invoice.subTotal || order.totalAmount || 0);
  const discountAmount = Number(invoice.discountAmount || 0);
  const drivingFee = Number(invoice.drivingFee || 0);
  const grandTotal = Number(invoice.grandTotal || subTotal - discountAmount + drivingFee);

  const payments = order.receivedPayments || invoice.receivedPayments || [];
  const paidAmount = payments.reduce(
    (sum: number, p: any) => sum + Number(p.amount || 0),
    0
  );
  const balance = Math.max(0, grandTotal - paidAmount);

  const isCollected = invoice.driverAcceptanceStatus === "ACCEPTED";

  const handleToggleCollection = async () => {
    setTogglingStatus(true);
    try {
      const res = await fetch(`/api/company/${companySlug}/driver/invoices`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: invoice.id,
          action: "TOGGLE_COLLECTION",
        }),
      });

      if (res.ok) {
        onRefresh();
      }
    } catch (err) {
      console.error("Toggle collection status error:", err);
    } finally {
      setTogglingStatus(false);
    }
  };
  const driverAcceptedBy = invoice.driverAcceptedBy;

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end">
        <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-y-auto animate-in slide-in-from-right duration-200">
          {/* Drawer Header */}
          <div className="p-4 sm:p-6 bg-gradient-to-r from-[#5420d8] via-purple-800 to-indigo-900 text-white flex justify-between items-center shrink-0">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-md">
                  Tax Invoice & Collection
                </span>
                <span className="text-xs text-purple-200">•</span>
                <span className="text-xs font-mono text-purple-200">
                  #{invoice.invoiceNumber}
                </span>
              </div>
              <h2 className="text-lg font-black mt-1">Invoice & Order Details</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-4 sm:p-6 space-y-6 flex-1">
            {/* 4 Action Buttons Grid */}
            <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block mb-1">
                Driver Invoice Actions (4 Options)
              </span>
              <div className="grid grid-cols-2 gap-2">
                {/* 1. Collected / Uncollected Toggle Button */}
                <button
                  onClick={handleToggleCollection}
                  disabled={togglingStatus}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition shadow-2xs border ${
                    isCollected
                      ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200"
                      : "bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200"
                  }`}
                >
                  <CheckCircle2 className={`h-4 w-4 ${isCollected ? "text-emerald-600" : "text-amber-600"}`} />
                  {isCollected ? "Status: Collected" : "Status: Uncollected"}
                </button>

                {/* 2. Make Invoice Popup Button */}
                <button
                  onClick={() => setIsMakeInvoiceModalOpen(true)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition shadow-2xs"
                >
                  <FileText className="h-4 w-4" />
                  Make / Edit Invoice
                </button>

                {/* 3. View & Print Tax Invoice Button */}
                <button
                  onClick={() => setIsPrintModalOpen(true)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 bg-white border border-gray-200 hover:bg-gray-100 text-gray-800 rounded-xl text-xs font-bold transition shadow-2xs"
                >
                  <Printer className="h-4 w-4 text-purple-600" />
                  View & Print Tax Invoice
                </button>

                {/* 4. Collect Order / Payment Button */}
                <button
                  onClick={() => setIsCollectModalOpen(true)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 bg-[#5420d8] hover:bg-[#4318b5] text-white rounded-xl text-xs font-bold transition shadow-2xs"
                >
                  <CreditCard className="h-4 w-4" />
                  Collect Payment & Order
                </button>
              </div>
            </div>

            {/* Summary Card */}
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-3 text-xs">
              <h3 className="font-bold uppercase text-[10px] tracking-wider text-purple-700">
                Invoice & Collection Summary
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    Invoice Number
                  </span>
                  <span className="font-mono font-bold text-purple-700">
                    {invoice.invoiceNumber}
                  </span>
                </div>

                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    Issued Date
                  </span>
                  <span className="font-bold text-gray-800">
                    {invoice.issuedAt
                      ? new Date(invoice.issuedAt).toLocaleDateString()
                      : "—"}
                  </span>
                </div>

                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    Order ID
                  </span>
                  <span className="font-mono font-bold text-gray-800">
                    #{order.code || order.id?.slice(-6).toUpperCase()}
                  </span>
                </div>

                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    Order Status
                  </span>
                  <span className="inline-block mt-0.5 px-2 py-0.5 text-[9px] font-bold rounded-full uppercase bg-purple-100 text-purple-800 border border-purple-200">
                    {order.status || "ACCEPT"}
                  </span>
                </div>

                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    Collection Status
                  </span>
                  {isCollected ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 mt-0.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      Collected
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 mt-0.5">
                      <Clock className="h-3.5 w-3.5 text-amber-600" />
                      Pending Collection
                    </span>
                  )}
                </div>

                {isCollected && invoice.driverAcceptedAt && (
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase font-bold">
                      Collected At
                    </span>
                    <span className="font-bold text-gray-800">
                      {new Date(invoice.driverAcceptedAt).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Customer Information Card */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-3 text-xs">
              <h3 className="font-bold uppercase text-[10px] tracking-wider text-purple-700">
                Customer Information
              </h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-purple-600 shrink-0" />
                  <div>
                    <p className="font-bold text-gray-900">
                      {customer.name || "Customer"}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      Code: {customer.code || "—"}
                    </p>
                  </div>
                </div>

                {customer.phone && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="h-4 w-4 text-purple-600 shrink-0" />
                    <a
                      href={`tel:${customer.phone}`}
                      className="font-medium hover:underline"
                    >
                      {customer.phone}
                    </a>
                  </div>
                )}

                {(customer.address || customer.city) && (
                  <div className="flex items-start gap-2 text-gray-600">
                    <MapPin className="h-4 w-4 text-purple-600 shrink-0 mt-0.5" />
                    <p>
                      {customer.address}
                      {customer.city ? `, ${customer.city}` : ""}
                    </p>
                  </div>
                )}

                {route && (
                  <div className="flex items-center gap-2 text-gray-600 pt-1">
                    <RouteIcon className="h-4 w-4 text-purple-600 shrink-0" />
                    <span className="font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100 text-[10px]">
                      {route.code} — {route.name}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Services & Items Table */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-3 text-xs">
              <h3 className="font-bold uppercase text-[10px] tracking-wider text-purple-700">
                Order Services & Processing Items
              </h3>

              <div className="border border-gray-100 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-[10px] font-bold uppercase text-gray-500">
                      <th className="px-3 py-2">Service / Process</th>
                      <th className="px-3 py-2 text-center">Qty / Weight</th>
                      <th className="px-3 py-2 text-right">Unit Price</th>
                      <th className="px-3 py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-3 py-3 text-center text-gray-400 italic">
                          Standard Laundry Package
                        </td>
                      </tr>
                    ) : (
                      items.map((item: any, idx: number) => {
                        const qty = item.quantity || 1;
                        const price = Number(item.unitPrice || 0);
                        const itemSub = Number(item.subTotal || price * qty);

                        return (
                          <tr key={item.id || idx}>
                            <td className="px-3 py-2.5 font-medium text-gray-800">
                              {item.service?.name || item.process?.name || "Laundry Processing"}
                            </td>
                            <td className="px-3 py-2.5 text-center font-bold text-gray-700">
                              {qty}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono text-gray-600">
                              RS {price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono font-bold text-gray-900">
                              RS {itemSub.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Financial & Payment Card */}
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-3 text-xs">
              <h3 className="font-bold uppercase text-[10px] tracking-wider text-purple-700">
                Payment & Billing Details
              </h3>

              <div className="space-y-1.5 border-b border-gray-200/80 pb-3">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-mono font-medium">
                    RS {subTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span>
                    <span className="font-mono font-medium">
                      - RS {discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}

                {drivingFee > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery / Driving Fee</span>
                    <span className="font-mono font-medium">
                      + RS {drivingFee.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-sm font-black text-gray-900 pt-1">
                  <span>Grand Total</span>
                  <span className="font-mono text-purple-700">
                    RS {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    Paid Amount
                  </span>
                  <span className="font-mono font-bold text-emerald-600">
                    RS {paidAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    Remaining Balance
                  </span>
                  <span className="font-mono font-bold text-purple-700">
                    RS {balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Collect Modal */}
      {isCollectModalOpen && (
        <CollectOrderModal
          isOpen={isCollectModalOpen}
          onClose={() => setIsCollectModalOpen(false)}
          invoice={invoice}
          companySlug={companySlug}
          onSuccess={() => {
            onRefresh();
            setIsCollectModalOpen(false);
          }}
        />
      )}

      {/* Make Invoice Modal */}
      {isMakeInvoiceModalOpen && (
        <MakeInvoiceModal
          isOpen={isMakeInvoiceModalOpen}
          onClose={() => setIsMakeInvoiceModalOpen(false)}
          invoice={invoice}
          companySlug={companySlug}
          onSuccess={() => {
            onRefresh();
            setIsMakeInvoiceModalOpen(false);
          }}
        />
      )}

      {/* Print Tax Invoice Modal */}
      {isPrintModalOpen && (
        <InvoiceModal
          invoice={invoice}
          company={invoice.company || { name: companyName }}
          isOpen={isPrintModalOpen}
          onClose={() => setIsPrintModalOpen(false)}
        />
      )}
    </>
  );
}
