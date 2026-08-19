"use client";

import React from "react";
import { Store, Calendar, ArrowRight } from "lucide-react";
import { OrderRecord } from "./types";

type OrdersMobileListProps = {
  orders: OrderRecord[];
  selectedOrderId?: string | null;
  onCardClick: (order: OrderRecord) => void;
};

export function OrdersMobileList({
  orders,
  selectedOrderId,
  onCardClick,
}: OrdersMobileListProps) {
  const getStatusBadge = (status: OrderRecord["status"]) => {
    switch (status) {
      case "COMPLETED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "READY":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "PROCESSING":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "CANCELLED":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-amber-50 text-amber-700 border-amber-200";
    }
  };

  if (orders.length === 0) {
    return (
      <div className="md:hidden p-8 text-center bg-white rounded-2xl border border-[#ebe7f2]">
        <p className="text-xs text-gray-400 italic">No orders found matching your filters.</p>
      </div>
    );
  }

  return (
    <div className="md:hidden space-y-3">
      {orders.map((ord) => {
        const isSelected = selectedOrderId === ord.id;
        const shortId = `#${ord.id.slice(-6).toUpperCase()}`;

        return (
          <div
            key={ord.id}
            onClick={() => onCardClick(ord)}
            className={`rounded-2xl border bg-white p-4 shadow-2xs transition cursor-pointer space-y-3 ${
              isSelected ? "border-[#5420d8] bg-[#f1edff]/20" : "border-[#ebe7f2] hover:border-[#5420d8]"
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#f1edff] pb-2.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#5420d8]">{shortId}</span>
                <span className="text-[10px] text-gray-400">•</span>
                <span className="text-[11px] font-bold text-gray-500">{ord.customer?.code}</span>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${getStatusBadge(
                  ord.status
                )}`}
              >
                {ord.status}
              </span>
            </div>

            <div className="flex items-start justify-between text-xs">
              <div className="space-y-1">
                <p className="font-bold text-gray-900 flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-[#5420d8]" />
                  {ord.customer?.name || "Customer"}
                </p>
                <p className="text-[11px] text-gray-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" />
                  {new Date(ord.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="text-right">
                <span className="font-mono text-base font-bold text-emerald-600">
                  Rs. {ord.totalAmount.toLocaleString()}
                </span>
                <span className="text-[10px] text-gray-400 block font-semibold">
                  {ord.items?.length || 0} items
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-[#f1edff] flex items-center justify-between text-[11px]">
              <span className="text-gray-500">
                Rep: <strong className="text-gray-800">{ord.user?.name || "Staff"}</strong>
              </span>
              <span className="text-[#5420d8] font-bold flex items-center gap-1">
                View Details <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
