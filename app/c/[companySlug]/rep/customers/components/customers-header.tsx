"use client";

import React from "react";
import { Plus } from "lucide-react";

type CustomersHeaderProps = {
  onRegisterNew: () => void;
};

export function CustomersHeader({ onRegisterNew }: CustomersHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#f1edff] pb-5">
      <div>
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-[#f1edff] px-2.5 py-1 text-xs font-bold text-[#5420d8]">
            Sales Representative
          </span>
          <span className="text-xs text-gray-400">•</span>
          <span className="text-xs font-semibold text-gray-500">Retail Outlets</span>
        </div>
        <h1 className="mt-1 text-2xl font-black text-[#17141f]">Customers & Shops</h1>
        <p className="mt-0.5 text-xs text-gray-500">
          Manage your assigned retail customers, register new outlets, and view beat details.
        </p>
      </div>

      <button
        type="button"
        onClick={onRegisterNew}
        className="flex items-center justify-center gap-2 rounded-xl bg-[#5420d8] px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#4216b5] transition self-start sm:self-auto"
      >
        <Plus className="h-4 w-4" /> + Register New Customer
      </button>
    </div>
  );
}
