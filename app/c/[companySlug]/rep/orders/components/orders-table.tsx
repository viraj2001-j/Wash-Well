"use client";

import React from "react";
import { Eye } from "lucide-react";
import { OrderRecord } from "./types";

type OrdersTableProps = {
  orders: OrderRecord[];
  selectedOrderId?: string | null;
  onRowClick: (order: OrderRecord) => void;
};

export function OrdersTable({
  orders,
  selectedOrderId,
  onRowClick,
}: OrdersTableProps) {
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

  return (
    <div className="hidden md:block rounded-2xl border border-[#ebe7f2] bg-white shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#faf9fc] border-b border-[#ebe7f2] text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              <th className="py-3 px-4">Order ID</th>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Sales Rep / Staff</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-center">Items</th>
              <th className="py-3 px-4 text-right">Total Value</th>
              <th className="py-3 px-4">Booking Date</th>
              <th className="py-3 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1edff] text-xs">
            {orders.length > 0 ? (
              orders.map((ord) => {
                const isSelected = selectedOrderId === ord.id;
                const shortId = `#${ord.id.slice(-6).toUpperCase()}`;
                const itemCount = ord.items?.length || 0;

                return (
                  <tr
                    key={ord.id}
                    onClick={() => onRowClick(ord)}
                    className={`hover:bg-[#f1edff]/40 cursor-pointer transition ${
                      isSelected ? "bg-[#f1edff]/70" : ""
                    }`}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-[#5420d8]">
                      {shortId}
                    </td>
                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-bold text-gray-900">{ord.customer?.name || "Customer"}</p>
                        <p className="text-[10px] text-gray-500">{ord.customer?.code || ""}</p>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-gray-700">
                      {ord.user?.name || ord.user?.email || "System"}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(
                          ord.status
                        )}`}
                      >
                        {ord.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-gray-700">
                      {itemCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-600">
                      Rs. {ord.totalAmount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-gray-500 font-medium">
                      {new Date(ord.createdAt).toLocaleDateString()}
                    </td>
                    <td
                      className="py-3.5 px-4 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onRowClick(ord)}
                        title="View Order Details"
                        className="p-1.5 text-gray-400 hover:text-[#5420d8] hover:bg-[#f1edff] rounded-lg transition"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="py-12 text-center text-gray-400 italic">
                  No orders found matching your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
