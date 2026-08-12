"use client";

import {
  Building2,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import type { CompanyStats as CompanyStatsType } from "./company";

type Props = {
  stats: CompanyStatsType;
};

export default function CompanyStats({
  stats,
}: Props) {
  return (
    <div className="mb-6 grid gap-4 sm:grid-cols-3">
      {/* Total */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
          <Building2 className="h-5 w-5" />
        </div>

        <p className="text-xs font-medium text-gray-400">
          Total Companies
        </p>

        <p className="mt-1 text-2xl font-semibold tracking-tight text-gray-950">
          {stats.total}
        </p>
      </div>

      {/* Active */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
          <CheckCircle2 className="h-5 w-5" />
        </div>

        <p className="text-xs font-medium text-gray-400">
          Active
        </p>

        <p className="mt-1 text-2xl font-semibold tracking-tight text-gray-950">
          {stats.active}
        </p>
      </div>

      {/* Inactive */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
          <XCircle className="h-5 w-5" />
        </div>

        <p className="text-xs font-medium text-gray-400">
          Inactive
        </p>

        <p className="mt-1 text-2xl font-semibold tracking-tight text-gray-950">
          {stats.inactive}
        </p>
      </div>
    </div>
  );
}




