"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface OrderDrawerProps {
  order: any;
  company: any;
  isOpen: boolean;
  onClose: () => void;
}

const STATUS_OPTIONS = [
  { value: "PENDING", label: "PENDING", color: "bg-amber-50 text-amber-800 border-amber-200" },
  { value: "ACCEPT", label: "ACCEPT", color: "bg-purple-50 text-purple-800 border-purple-200" },
  { value: "PROCESSING", label: "PROCESSING", color: "bg-blue-50 text-blue-800 border-blue-200" },
  { value: "READY", label: "READY", color: "bg-indigo-50 text-indigo-800 border-indigo-200" },
  { value: "COMPLETED", label: "COMPLETED", color: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  { value: "CANCELLED", label: "CANCELLED", color: "bg-red-50 text-red-800 border-red-200" },
];

export default function OrderDrawer({ order, company, isOpen, onClose }: OrderDrawerProps) {
  const router = useRouter();
  const [status, setStatus] = useState(order?.status || "PENDING");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    if (order) {
      setStatus(order.status || "PENDING");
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
        body: JSON.stringify({ newStatus }),
      });

      const data = await res.json();
      if (!data.success) {
        showToast("Failed to update status: " + (data.error || "Unknown error"), "error");
      } else {
        showToast("Order status updated successfully", "success");
        router.refresh();
      }
    } catch (err: any) {
      console.error(err);
      showToast("Error updating status: " + (err.message || "Network error"), "error");
    } finally {
      setLoading(false);
    }
  };

  const subtotal = (order.items || []).reduce((acc: number, item: any) => acc + (item.subTotal || 0), 0);
  const totalAmount = order.totalAmount || subtotal;

  const currentStatusObj = STATUS_OPTIONS.find((s) => s.value === status) || STATUS_OPTIONS[0];

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex justify-end backdrop-blur-xs animate-in fade-in">
        <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col overflow-y-auto animate-in slide-in-from-right duration-200">
          
          {/* Drawer Header */}
          <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-[#faf9fc]">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-[#5420d8]">#{order.code || order.id.slice(-6).toUpperCase()}</span>
                <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full uppercase border ${currentStatusObj.color}`}>
                  {status}
                </span>
              </div>
              <h2 className="text-lg font-bold text-gray-900 mt-1">{order.customer?.name || "Customer"}</h2>
              <p className="text-xs text-gray-500">Booked: {new Date(order.createdAt).toLocaleString()}</p>
            </div>
            <button onClick={onClose} className="rounded-xl p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition">
              ✕
            </button>
          </div>

          <div className="p-6 space-y-6 flex-1">
            
            {/* Status Changer */}
            <div className="bg-[#faf9fc] p-4 rounded-2xl border border-[#ebe7f2] space-y-3">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Update Order Status
              </label>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {STATUS_OPTIONS.map((opt) => {
                  const isSelected = status === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={loading}
                      onClick={() => handleStatusUpdate(opt.value)}
                      className={`px-3 py-2 text-xs font-bold rounded-xl border transition flex items-center justify-center ${
                        isSelected
                          ? "bg-[#5420d8] text-white border-[#5420d8] shadow-xs"
                          : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Customer & Outlet Information */}
            <div className="bg-white border border-[#ebe7f2] rounded-2xl p-4 space-y-3 shadow-2xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 border-b border-[#f1edff] pb-2">
                Customer Profile
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase block">Customer Name</span>
                  <span className="font-bold text-gray-800">{order.customer?.name || "—"}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase block">Customer Code</span>
                  <span className="font-mono font-bold text-[#5420d8]">{order.customer?.code || "—"}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase block">Phone</span>
                  <span className="font-bold text-gray-800">{order.customer?.phone || "N/A"}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase block">City</span>
                  <span className="font-bold text-gray-800">{order.customer?.city || "N/A"}</span>
                </div>
              </div>
            </div>

            {/* Order Items Breakdown */}
            <div className="bg-white border border-[#ebe7f2] rounded-2xl p-4 space-y-3 shadow-2xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 border-b border-[#f1edff] pb-2">
                Order Items ({order.items?.length || 0})
              </h3>
              <div className="space-y-2.5">
                {(order.items || []).map((item: any) => (
                  <div key={item.id} className="flex justify-between items-center py-1.5 border-b border-gray-50 last:border-0 text-xs">
                    <div>
                      <p className="font-bold text-gray-800">{item.process?.processName || item.service?.serviceName || "Laundry Item"}</p>
                      <p className="text-[10px] text-gray-400">{item.quantity} x Rs. {(item.unitPrice || 0).toLocaleString()}</p>
                    </div>
                    <p className="font-bold text-gray-900">Rs. {(item.subTotal || 0).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Summary */}
            <div className="bg-[#faf9fc] border border-[#ebe7f2] rounded-2xl p-4 space-y-2">
              <div className="flex justify-between text-xs text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold">Rs. {subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-[#e2ddec] font-bold text-sm text-gray-900">
                <span>Total Amount</span>
                <span className="text-[#5420d8] font-black text-base">
                  Rs. {totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

          </div>
        </div>
      </div>

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold text-white shadow-xl transition-all animate-in fade-in ${
            toast.type === "success" ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {toast.message}
        </div>
      )}
    </>
  );
}