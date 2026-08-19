"use client";

import React from "react";
import { Store, CheckCircle2, Power, Route as RouteIcon } from "lucide-react";
import { CustomerStatsData } from "./types";

type CustomersStatsProps = {
  stats: CustomerStatsData;
};

export function CustomersStats({ stats }: CustomersStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-5 shadow-xs transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Total Assigned
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8]">
            <Store className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-[#17141f]">{stats.totalShops}</p>
        <p className="text-[11px] text-gray-500 mt-0.5">Assigned retail shops</p>
      </div>

      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-5 shadow-xs transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Active Outlets
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-emerald-600">{stats.activeShops}</p>
        <p className="text-[11px] text-gray-500 mt-0.5">Operational beat shops</p>
      </div>

      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-5 shadow-xs transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Inactive Outlets
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <Power className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-red-600">{stats.inactiveShops}</p>
        <p className="text-[11px] text-gray-500 mt-0.5">Suspended / closed</p>
      </div>

      <div className="rounded-2xl border border-[#ebe7f2] bg-white p-5 shadow-xs transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Assigned Routes
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
            <RouteIcon className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-purple-600">
          {stats.totalRoutesCount}
        </p>
        <p className="text-[11px] text-gray-500 mt-0.5">Active beat routes</p>
      </div>
    </div>
  );
}
