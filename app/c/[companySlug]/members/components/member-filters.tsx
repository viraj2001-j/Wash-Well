"use client";

import { Search, RotateCcw, Filter } from "lucide-react";

type MemberFiltersProps = {
  search: string;
  roleFilter: string;
  statusFilter: string;
  availableRoles: string[];
  onSearchChange: (value: string) => void;
  onRoleChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onClear: () => void;
};

export function MemberFilters({
  search,
  roleFilter,
  statusFilter,
  availableRoles,
  onSearchChange,
  onRoleChange,
  onStatusChange,
  onClear,
}: MemberFiltersProps) {
  const isFiltered = search !== "" || roleFilter !== "ALL" || statusFilter !== "ALL";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl bg-white p-3.5 sm:p-4 border border-[#ebe7f2] shadow-xs">
      {/* Search Input */}
      <div className="relative flex-1">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search members by name, email, username, phone..."
          className="w-full rounded-xl border border-[#e2ddec] bg-white pl-10 pr-3.5 py-2 text-xs text-[#17141f] focus:border-[#5420d8] focus:outline-hidden"
        />
      </div>

      {/* Select Dropdowns & Actions */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5 shrink-0">
          <Filter className="h-3.5 w-3.5 text-gray-400" />
          <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider hidden sm:inline">
            Filters:
          </span>
        </div>

        {/* Role Select */}
        <select
          value={roleFilter}
          onChange={(e) => onRoleChange(e.target.value)}
          className="rounded-xl border border-[#e2ddec] bg-white px-3 py-2 text-xs font-medium text-[#17141f] focus:border-[#5420d8] focus:outline-hidden shrink-0"
        >
          <option value="ALL">All Roles</option>
          {availableRoles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        {/* Status Select */}
        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          className="rounded-xl border border-[#e2ddec] bg-white px-3 py-2 text-xs font-medium text-[#17141f] focus:border-[#5420d8] focus:outline-hidden shrink-0"
        >
          <option value="ALL">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>

        {/* Clear Filters Button */}
        {isFiltered && (
          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
