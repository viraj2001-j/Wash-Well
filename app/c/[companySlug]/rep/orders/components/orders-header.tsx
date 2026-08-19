"use client";

import React from "react";
import { Plus } from "lucide-react";

type OrdersHeaderProps = {
  companyName: string;
  onCreateNew: () => void;
};

export function OrdersHeader({ companyName, onCreateNew }: OrdersHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#f1edff] pb-5">
      <div>
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-[#f1edff] px-2.5 py-1 text-xs font-bold text-[#5420d8]">
            {companyName}
          </span>
          <span className="text-xs text-gray-400">•</span>
          <span className="text-xs font-semibold text-gray-500">Orders & Bookings</span>
        </div>
        <h1 className="mt-1 text-2xl font-black text-[#17141f]">Laundry Orders</h1>
        <p className="mt-0.5 text-xs text-gray-500">
          Track customer laundry bookings, update order progress, and generate new orders.
        </p>
      </div>

      <button
        type="button"
        onClick={onCreateNew}
        className="flex items-center justify-center gap-2 rounded-xl bg-[#5420d8] px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#4216b5] transition self-start sm:self-auto"
      >
        <Plus className="h-4 w-4" /> + Create New Order
      </button>
    </div>
  );
}
