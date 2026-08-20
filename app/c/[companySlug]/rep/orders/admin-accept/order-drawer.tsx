"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import InvoiceModal from "./invoice";

interface OrderDrawerProps {
  order: any;
  company: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function OrderDrawer({ order, company, isOpen, onClose }: OrderDrawerProps) {
  const router = useRouter();
  const [status, setStatus] = useState(order?.status || "PENDING");
  const [weight, setWeight] = useState(
    order?.invoices?.[0]?.totalWeightKg || order?.invoice?.totalWeightKg || ""
  );
  const [discount, setDiscount] = useState(
    order?.invoices?.[0]?.discountAmount || order?.invoice?.discountAmount || ""
  );
  const [drivingFee, setDrivingFee] = useState(
    order?.invoices?.[0]?.drivingFee || order?.invoice?.drivingFee || ""
  );
  const [loading, setLoading] = useState(false);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    if (order) {
      setStatus(order.status || "PENDING");
      const inv = order.invoices?.[0] || order.invoice;
      setWeight(inv?.totalWeightKg ?? "");
      setDiscount(inv?.discountAmount ?? "");
      setDrivingFee(inv?.drivingFee ?? "");
    }
  }, [order]);

  if (!isOpen || !order) return null;

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleStatusUpdate = async (newStatus: string) => {
    setStatus(newStatus);
    setLoading(true);

    try {
      const companySlug = company?.slug;
      const res = await fetch(`/api/company/${companySlug}/orders/${order.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newStatus,
          totalWeightKg: weight ? parseFloat(weight.toString()) : 0,
          discountAmount: discount ? parseFloat(discount.toString()) : 0,
          drivingFee: drivingFee ? parseFloat(drivingFee.toString()) : 0,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        showToast("Failed to save invoice details: " + (data.error || "Unknown error"), "error");
      } else {
        showToast("Invoice details saved successfully", "success");
        router.refresh();
      }
    } catch (err: any) {
      console.error(err);
      showToast("Error updating invoice details: " + (err.message || "Network error"), "error");
    } finally {
      setLoading(false);
    }
  };

  const subtotal = order.items.reduce((acc: number, item: any) => acc + item.subTotal, 0);
  const calculatedGrandTotal = subtotal - (parseFloat(discount as string) || 0) + (parseFloat(drivingFee as string) || 0);

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex justify-end">
        <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-y-auto">
          
          {/* Drawer Header */}
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-purple-600">#{order.id.slice(-6).toUpperCase()}</span>
                <span className="px-2 py-0.5 text-xs font-semibold rounded bg-amber-100 text-amber-800">{status}</span>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mt-1">{order.customer?.name}</h2>
              <p className="text-xs text-gray-500">Booked: {new Date(order.createdAt).toLocaleString()}</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg font-bold p-2">✕</button>
          </div>

          <div className="p-6 space-y-6 flex-1">
            
            {/* Status Changer & Invoice Extra Fields */}
            <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 space-y-4">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-purple-900 uppercase">Update Progress / Status</label>
                {(status === "ACCEPT" || order.invoice) && (
                  <button
                    onClick={() => setIsInvoiceOpen(true)}
                    className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg shadow transition"
                  >
                    📄 View Tax Invoice
                  </button>
                )}
              </div>

              <select
                value={status}
                onChange={(e) => handleStatusUpdate(e.target.value)}
                disabled={loading}
                className="w-full bg-white border border-purple-200 rounded-lg p-2.5 text-sm font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="PENDING">PENDING</option>
                <option value="ACCEPT">ACCEPT (Generate Invoice)</option>
                <option value="PROCESSING">PROCESSING</option>
                <option value="READY">READY</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>

              {/* Extra invoice controls visible when accepted */}
              {status === "ACCEPT" && (
                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-purple-200/60">
                  <div>
                    <label className="block text-[11px] font-bold text-purple-900 mb-1">Weight (Kg)</label>
                    <input
                      type="number"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      placeholder="0.0"
                      className="w-full bg-white border border-purple-200 rounded p-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-purple-900 mb-1">Discount (Rs.)</label>
                    <input
                      type="number"
                      value={discount}
                      onChange={(e) => setDiscount(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-white border border-purple-200 rounded p-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-purple-900 mb-1">Driving Fee (Rs.)</label>
                    <input
                      type="number"
                      value={drivingFee}
                      onChange={(e) => setDrivingFee(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-white border border-purple-200 rounded p-2 text-xs"
                    />
                  </div>
                  <div className="col-span-3">
                    <button
                      onClick={() => handleStatusUpdate("ACCEPT")}
                      className="w-full mt-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold py-2 rounded shadow"
                    >
                      Save Invoice Details & Recalculate
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Customer & Outlet Information */}
            <div className="bg-white border border-gray-100 shadow-sm rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Customer & Outlet Information</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-gray-500">Outlet / Name</p>
                  <p className="font-semibold text-gray-800">{order.customer?.name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Customer Code</p>
                  <p className="font-semibold text-purple-600">{order.customer?.code}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="font-semibold text-gray-800">{order.customer?.phone || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">City</p>
                  <p className="font-semibold text-gray-800">{order.customer?.city || "N/A"}</p>
                </div>
              </div>
            </div>

            {/* Order Items Breakdown */}
            <div className="bg-white border border-gray-100 shadow-sm rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Order Items Breakdown ({order.items.length})</h3>
              <div className="space-y-2">
                {order.items.map((item: any) => (
                  <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0 text-sm">
                    <div>
                      <p className="font-semibold text-gray-800">{item.process?.processName || item.service?.serviceName || "Laundry Item"}</p>
                      <p className="text-xs text-gray-400">{item.quantity} x Rs. {item.unitPrice}</p>
                    </div>
                    <p className="font-bold text-gray-800">Rs. {item.subTotal}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Modern Financial Summary Box */}
            <div className="bg-gray-50 border border-gray-200/80 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-xs text-gray-600">
                <span>Subtotal</span>
                <span>Rs. {subtotal.toFixed(2)}</span>
              </div>
              {Number(discount) > 0 && (
                <div className="flex justify-between text-xs text-emerald-600">
                  <span>Discount Applied</span>
                  <span>- Rs. {Number(discount).toFixed(2)}</span>
                </div>
              )}
              {Number(drivingFee) > 0 && (
                <div className="flex justify-between text-xs text-blue-600">
                  <span>Driving / Delivery Fee</span>
                  <span>+ Rs. {Number(drivingFee).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 border-t border-gray-200 font-bold text-base text-gray-900">
                <span>Grand Total Amount</span>
                <span className="text-purple-600">Rs. {calculatedGrandTotal.toFixed(2)}</span>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Render Invoice Modal when toggled */}
      <InvoiceModal
        isOpen={isInvoiceOpen}
        onClose={() => setIsInvoiceOpen(false)}
        invoice={order.invoice || {
          invoiceNumber: `INV-${Math.floor(100000 + Math.random() * 900000)}`,
          totalWeightKg: weight,
          subTotal: subtotal,
          discountAmount: discount,
          drivingFee,
          grandTotal: calculatedGrandTotal,
          issuedAt: new Date(),
        }}
        order={order}
        company={company}
      />

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-bold text-white shadow-lg transition-all ${
            toast.type === "success" ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {toast.message}
        </div>
      )}
    </>
  );
}