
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
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_6px_24px_rgba(15,23,42,0.05)]">
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
          <Building2 className="h-5 w-5" />
        </div>

        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
          Total Companies
        </p>

        <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          {stats.total}
        </p>
      </div>

      {/* Active */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_6px_24px_rgba(15,23,42,0.05)]">
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
          <CheckCircle2 className="h-5 w-5" />
        </div>

        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
          Active
        </p>

        <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          {stats.active}
        </p>
      </div>

      {/* Inactive */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_6px_24px_rgba(15,23,42,0.05)]">
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
          <XCircle className="h-5 w-5" />
        </div>

        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
          Inactive
        </p>

        <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          {stats.inactive}
        </p>
      </div>
    </div>
  );
}