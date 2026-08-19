"use client";

import React from "react";
import { Layers, Tag, CheckCircle2, DollarSign } from "lucide-react";
import { LaundryStatsData } from "./types";

type LaundryStatsProps = {
  stats: LaundryStatsData;
};

export function LaundryStats({ stats }: LaundryStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-5 shadow-xs transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Process Catalog
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8]">
            <Layers className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-[#17141f]">{stats.totalProcesses}</p>
        <p className="text-[11px] text-gray-500 mt-0.5">Active treatment processes</p>
      </div>

      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-5 shadow-xs transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Service Packages
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Tag className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-indigo-600">{stats.totalServices}</p>
        <p className="text-[11px] text-gray-500 mt-0.5">Laundry garment packages</p>
      </div>

      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-5 shadow-xs transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Process Categories
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-emerald-600">{stats.totalCategories}</p>
        <p className="text-[11px] text-gray-500 mt-0.5">Operational categories</p>
      </div>

      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-5 shadow-xs transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Garment Types
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <DollarSign className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-amber-600">{stats.totalGarments}</p>
        <p className="text-[11px] text-gray-500 mt-0.5">Configured garment types</p>
      </div>
    </div>
  );
}
