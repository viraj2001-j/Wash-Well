"use client";

import React, { useState } from "react";
import {
  ShoppingCart,
  Store,
  User,
  Calendar,
  FileText,
  DollarSign,
  Loader2,
  X,
  Layers,
  Tag,
  Clock,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { OrderRecord } from "./types";

type OrderDrawerProps = {
  order: OrderRecord | null;
  onClose: () => void;
  onUpdateStatus: (orderId: string, status: OrderRecord["status"]) => Promise<void>;
  onCancelOrder: (orderId: string) => Promise<void>;
};

export function OrderDrawer({
  order,
  onClose,
  onUpdateStatus,
  onCancelOrder,
}: OrderDrawerProps) {
  const [updating, setUpdating] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  if (!order) return null;

  const shortId = `#${order.id.slice(-6).toUpperCase()}`;

  const handleStatusChange = async (newStatus: OrderRecord["status"]) => {
    setUpdating(true);
    try {
      await onUpdateStatus(order.id, newStatus);
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await onCancelOrder(order.id);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
        
        {/* Drawer Header */}
        <div className="flex items-start justify-between border-b border-[#f1edff] p-5 bg-[#faf9fc]">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f1edff] text-[#5420d8] font-bold">
              <ShoppingCart className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#5420d8]">{shortId}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold border ${
                    order.status === "COMPLETED"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : order.status === "CANCELLED"
                      ? "bg-red-50 text-red-700 border-red-200"
                      : "bg-amber-50 text-amber-700 border-amber-200"
                  }`}
                >
                  {order.status}
                </span>
              </div>
              <h2 className="text-lg font-bold text-gray-900">
                {order.customer?.name || "Order Details"}
              </h2>
              <p className="text-xs text-gray-500">
                Booked: {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-gray-400 hover:bg-gray-200 hover:text-gray-700 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* In-Drawer Status Action Bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#f1edff] bg-white text-xs gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-500 text-[11px]">Update Progress:</span>
            <select
              value={order.status}
              onChange={(e) => handleStatusChange(e.target.value as OrderRecord["status"])}
              disabled={updating || cancelling}
              className="rounded-xl border border-[#e2ddec] bg-[#faf9fc] px-3 py-1.5 font-bold text-gray-800 focus:border-[#5420d8] focus:outline-none"
            >
              <option value="PENDING">PENDING</option>
              <option value="PROCESSING">PROCESSING</option>
              <option value="READY">READY</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
            {updating && <Loader2 className="w-4 h-4 animate-spin text-[#5420d8]" />}
          </div>

          {order.status !== "CANCELLED" && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={updating || cancelling}
              className="flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 shadow-2xs transition disabled:opacity-50"
            >
              {cancelling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
              Cancel Order
            </button>
          )}
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          
          {/* Section 1: Customer Profile */}
          <div className="rounded-2xl border border-[#ebe7f2] bg-[#faf9fc] p-4 space-y-3">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#f1edff] pb-2">
              <Store className="h-4 w-4 text-[#5420d8]" /> Customer & Outlet Information
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">Outlet Name</span>
                <p className="font-bold text-gray-800">{order.customer?.name || "N/A"}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">Customer Code</span>
                <p className="font-mono font-bold text-[#5420d8]">{order.customer?.code || "N/A"}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">Phone</span>
                <p className="font-bold text-gray-800">{order.customer?.phone || "N/A"}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">City</span>
                <p className="font-bold text-gray-800">{order.customer?.city || "N/A"}</p>
              </div>
            </div>
          </div>

          {/* Section 2: Order Items Breakdown */}
          <div className="rounded-2xl border border-[#ebe7f2] bg-[#faf9fc] p-4 space-y-3">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#f1edff] pb-2">
              <ShoppingCart className="h-4 w-4 text-[#5420d8]" /> Order Items Breakdown ({order.items?.length || 0})
            </h3>

            <div className="divide-y divide-[#f1edff]">
              {(order.items || []).map((item, idx) => {
                const isProcess = !!item.process;
                const itemName = isProcess
                  ? item.process?.processName
                  : item.service
                  ? `${item.service.serviceName} - ${item.service.garmentType}`
                  : "Item";
                const itemSubtitle = isProcess
                  ? item.process?.category
                  : item.service?.includes;

                return (
                  <div key={idx} className="py-2.5 flex justify-between items-center text-xs">
                    <div>
                      <div className="flex items-center gap-1.5">
                        {isProcess ? (
                          <Layers className="w-3.5 h-3.5 text-[#5420d8]" />
                        ) : (
                          <Tag className="w-3.5 h-3.5 text-indigo-600" />
                        )}
                        <span className="font-bold text-gray-800">{itemName}</span>
                      </div>
                      <p className="text-[10px] text-gray-500 mt-0.5">
                        {itemSubtitle} • {item.quantity} x Rs. {item.unitPrice.toLocaleString()}
                      </p>
                    </div>

                    <span className="font-mono font-bold text-emerald-600">
                      Rs. {item.subTotal.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 3: Financial Summary */}
          <div className="rounded-2xl border border-[#ebe7f2] bg-[#faf9fc] p-4 flex justify-between items-center">
            <div className="flex items-center gap-2 text-gray-500 font-bold uppercase tracking-wider text-[10px]">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              <span>Grand Total Amount</span>
            </div>
            <span className="font-mono text-lg font-bold text-emerald-600">
              Rs. {order.totalAmount.toLocaleString()}
            </span>
          </div>

          {/* Section 4: Special Notes */}
          {order.notes && (
            <div className="rounded-2xl border border-[#ebe7f2] bg-[#faf9fc] p-4 space-y-1.5">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-gray-500" /> Notes & Instructions
              </h3>
              <p className="text-xs text-gray-700 whitespace-pre-wrap bg-white p-3 rounded-xl border border-[#e2ddec]">
                {order.notes}
              </p>
            </div>
          )}

          {/* Section 5: Audit Log */}
          <div className="rounded-2xl border border-[#ebe7f2] bg-[#faf9fc] p-4 space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-gray-500 font-semibold">Booked By:</span>
              <span className="font-bold text-gray-800">{order.user?.name || order.user?.email || "Staff"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500 font-semibold">Created At:</span>
              <span className="font-mono text-gray-700">{new Date(order.createdAt).toLocaleString()}</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
