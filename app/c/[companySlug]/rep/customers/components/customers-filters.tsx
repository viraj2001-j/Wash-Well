"use client";

import React from "react";
import { Search, X } from "lucide-react";
import { RouteOption } from "./types";

type CustomersFiltersProps = {
  search: string;
  setSearch: (val: string) => void;
  routeFilter: string;
  setRouteFilter: (val: string) => void;
  statusFilter: string;
  setStatusFilter: (val: string) => void;
  assignedRoutes: RouteOption[];
  onFilterChange: (search: string, routeId: string, status: string) => void;
  onClearFilters: () => void;
};

export function CustomersFilters({
  search,
  setSearch,
  routeFilter,
  setRouteFilter,
  statusFilter,
  setStatusFilter,
  assignedRoutes,
  onFilterChange,
  onClearFilters,
}: CustomersFiltersProps) {
  const isFiltered = search || routeFilter !== "ALL" || statusFilter !== "ALL";

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-3 rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
      <div className="relative w-full md:w-80">
        <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name, code, owner, phone, city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onFilterChange(search, routeFilter, statusFilter);
          }}
          className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] pl-9 pr-8 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
        />
        {search && (
          <button
            onClick={() => {
              setSearch("");
              onFilterChange("", routeFilter, statusFilter);
            }}
            className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
        {/* Route Filter Dropdown */}
        <div className="flex items-center gap-1.5 min-w-[170px]">
          <span className="text-[11px] font-bold text-gray-500">Route:</span>
          <select
            value={routeFilter}
            onChange={(e) => {
              setRouteFilter(e.target.value);
              onFilterChange(search, e.target.value, statusFilter);
            }}
            className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] px-3 py-2 text-xs font-semibold text-gray-800 focus:border-[#5420d8] focus:outline-none"
          >
            <option value="ALL">All Assigned Routes</option>
            {assignedRoutes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.code} — {r.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter Dropdown */}
        <div className="flex items-center gap-1.5 min-w-[140px]">
          <span className="text-[11px] font-bold text-gray-500">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              onFilterChange(search, routeFilter, e.target.value);
            }}
            className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] px-3 py-2 text-xs font-semibold text-gray-800 focus:border-[#5420d8] focus:outline-none"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>

        {isFiltered && (
          <button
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
