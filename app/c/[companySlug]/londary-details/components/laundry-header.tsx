"use client";

import React from "react";
import { Plus } from "lucide-react";
import { ActiveTab } from "./types";

type LaundryHeaderProps = {
  companyName: string;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onAddNew: () => void;
};

export function LaundryHeader({
  companyName,
  activeTab,
  onTabChange,
  onAddNew,
}: LaundryHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#f1edff] pb-5">
      <div>
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-[#f1edff] px-2.5 py-1 text-xs font-bold text-[#5420d8]">
            {companyName}
          </span>
          <span className="text-xs text-gray-400">•</span>
          <span className="text-xs font-semibold text-gray-500">Laundry Catalog Management</span>
        </div>
        <h1 className="mt-1 text-2xl font-black text-[#17141f]">Laundry Details & Services</h1>
        <p className="mt-0.5 text-xs text-gray-500">
          Manage operations, processes, and service package specifications efficiently.
        </p>
      </div>

      <div className="flex items-center gap-3 self-start sm:self-auto">
        <div className="bg-[#f1edff] p-1 rounded-xl flex border border-[#e2ddec]">
          <button
            type="button"
            onClick={() => onTabChange("processes")}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition ${
              activeTab === "processes"
                ? "bg-[#5420d8] text-white shadow-xs"
                : "text-[#5420d8] hover:bg-white/50"
            }`}
          >
            Process Catalog
          </button>
          <button
            type="button"
            onClick={() => onTabChange("services")}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition ${
              activeTab === "services"
                ? "bg-[#5420d8] text-white shadow-xs"
                : "text-[#5420d8] hover:bg-white/50"
            }`}
          >
            Service Packages
          </button>
        </div>

        <button
          type="button"
          onClick={onAddNew}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#5420d8] px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#4216b5] transition"
        >
          <Plus className="h-4 w-4" /> + Add {activeTab === "processes" ? "Process" : "Service"}
        </button>
      </div>
    </div>
  );
}
