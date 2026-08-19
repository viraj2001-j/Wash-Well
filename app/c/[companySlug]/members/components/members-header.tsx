"use client";

import { Plus } from "lucide-react";

// ============================================================
// COMPANY USER CREATION - START
// Full company user details + company isolation
// ============================================================

type Props = {
  companyName: string;
  onAddClick: () => void;
};

export function MembersHeader({ companyName, onAddClick }: Props) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center bg-white p-6 rounded-2xl border border-[#ebe7f2] shadow-xs">
      <div>
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-[#f1edff] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5420d8]">
            Team Access
          </span>
          <span className="text-xs text-gray-400">•</span>
          <span className="text-xs text-gray-500 font-medium">{companyName}</span>
        </div>
        <h1 className="mt-2 text-xl font-bold tracking-tight text-[#191621]">
          Company Users & Access Control
        </h1>
        <p className="mt-1 text-xs text-gray-500">
          Manage company administrators, managers, and operational staff permissions.
        </p>
      </div>

      <button
        type="button"
        onClick={onAddClick}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5420d8] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#4216b5]"
      >
        <Plus className="h-4 w-4" />
        Add User
      </button>
    </div>
  );
}

// ============================================================
// COMPANY USER CREATION - END
// ============================================================
