"use client";

import React from "react";
import { Search, X } from "lucide-react";

type OrdersFiltersProps = {
  search: string;
  setSearch: (val: string) => void;
  statusFilter: string;
  setStatusFilter: (val: string) => void;
  onFilterChange: (search: string, status: string) => void;
  onClearFilters: () => void;
};

export function OrdersFilters({
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  onFilterChange,
  onClearFilters,
}: OrdersFiltersProps) {
  const isFiltered = search || statusFilter !== "ALL";

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-3 rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
      <div className="relative w-full md:w-80">
        <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by order ID, customer name, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onFilterChange(search, statusFilter);
          }}
          className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] pl-9 pr-8 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
        />
        {search && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              onFilterChange("", statusFilter);
            }}
            className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
        <div className="flex items-center gap-1.5 min-w-[160px]">
          <span className="text-[11px] font-bold text-gray-500">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              onFilterChange(search, e.target.value);
            }}
            className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] px-3 py-2 text-xs font-semibold text-gray-800 focus:border-[#5420d8] focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="PROCESSING">Processing</option>
            <option value="READY">Ready</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {isFiltered && (
          <button
            type="button"
            onClick={onClearFilters}
            className="rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
          >
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
}
