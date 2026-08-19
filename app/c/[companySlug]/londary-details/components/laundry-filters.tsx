"use client";

import React from "react";
import { Search, X } from "lucide-react";
import { ActiveTab } from "./types";

type LaundryFiltersProps = {
  activeTab: ActiveTab;
  search: string;
  setSearch: (val: string) => void;
  categoryOrGarmentFilter: string;
  setCategoryOrGarmentFilter: (val: string) => void;
  options: string[];
  onFilterChange: (search: string, categoryFilter: string) => void;
  onClearFilters: () => void;
};

export function LaundryFilters({
  activeTab,
  search,
  setSearch,
  categoryOrGarmentFilter,
  setCategoryOrGarmentFilter,
  options,
  onFilterChange,
  onClearFilters,
}: LaundryFiltersProps) {
  const isFiltered = search || categoryOrGarmentFilter !== "ALL";
  const filterLabel = activeTab === "processes" ? "Category:" : "Garment:";

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-3 rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
      <div className="relative w-full md:w-80">
        <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder={`Search ${activeTab === "processes" ? "process name or scope..." : "service package or scope..."}`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onFilterChange(search, categoryOrGarmentFilter);
          }}
          className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] pl-9 pr-8 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
        />
        {search && (
          <button
            onClick={() => {
              setSearch("");
              onFilterChange("", categoryOrGarmentFilter);
            }}
            className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
        <div className="flex items-center gap-1.5 min-w-[180px]">
          <span className="text-[11px] font-bold text-gray-500">{filterLabel}</span>
          <select
            value={categoryOrGarmentFilter}
            onChange={(e) => {
              setCategoryOrGarmentFilter(e.target.value);
              onFilterChange(search, e.target.value);
            }}
            className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] px-3 py-2 text-xs font-semibold text-gray-800 focus:border-[#5420d8] focus:outline-none"
          >
            <option value="ALL">All {activeTab === "processes" ? "Categories" : "Garment Types"}</option>
            {options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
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
