"use client";

import { Search, Filter } from "lucide-react";

// ============================================================
// COMPANY MEMBERS - START
// Responsibility: Search and role filtering toolbar component
// ============================================================

type Props = {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedRole: string;
  onRoleChange: (role: string) => void;
  availableRoles: string[];
};

export function MembersToolbar({
  searchQuery,
  onSearchChange,
  selectedRole,
  onRoleChange,
  availableRoles,
}: Props) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-2xl border border-[#ebe7f2] shadow-xs">
      {/* Search Input */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by name, email, or username..."
          className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] pl-10 pr-4 py-2 text-xs focus:border-[#5420d8] focus:bg-white focus:outline-hidden transition"
        />
      </div>

      {/* Role Filter */}
      <div className="flex items-center gap-2">
        <Filter className="h-3.5 w-3.5 text-gray-400" />
        <select
          value={selectedRole}
          onChange={(e) => onRoleChange(e.target.value)}
          className="rounded-xl border border-[#e2ddec] bg-white px-3 py-2 text-xs text-gray-700 font-medium focus:border-[#5420d8] focus:outline-hidden"
        >
          <option value="ALL">All Roles</option>
          {availableRoles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

// ============================================================
// COMPANY MEMBERS - END
// ============================================================
