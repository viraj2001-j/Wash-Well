"use client";

import React from "react";
import { ShoppingCart, Clock, RefreshCw, CheckCircle2, CheckSquare } from "lucide-react";
import { OrderStatsData } from "./types";

type OrdersStatsProps = {
  stats: OrderStatsData;
};

export function OrdersStats({ stats }: OrdersStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Total Orders
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8]">
            <ShoppingCart className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-[#17141f]">{stats.totalOrders}</p>
        <p className="text-[11px] text-gray-500 mt-0.5">All customer bookings</p>
      </div>

      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Pending
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-amber-600">{stats.pendingOrders}</p>
        <p className="text-[11px] text-gray-500 mt-0.5">Awaiting processing</p>
      </div>

      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Processing
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <RefreshCw className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-blue-600">{stats.processingOrders}</p>
        <p className="text-[11px] text-gray-500 mt-0.5">In laundry cleaning</p>
      </div>

      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Ready
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <CheckCircle2 className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-indigo-600">{stats.readyOrders}</p>
        <p className="text-[11px] text-gray-500 mt-0.5">Ready for dispatch</p>
      </div>

      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Completed
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckSquare className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-emerald-600">{stats.completedOrders}</p>
        <p className="text-[11px] text-gray-500 mt-0.5">Delivered & finalized</p>
      </div>
    </div>
  );
}
