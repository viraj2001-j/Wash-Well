import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";

export default async function BillingOutstandingPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company } = await requireTenantAccessBySlug(companySlug);

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 p-6 lg:p-8">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
              BILLING
            </span>
            <span className="text-[9px] text-[#c1bbc8]">•</span>
            <span className="text-[9px] font-medium text-[#aaa5b1]">Accounts Receivable</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Outstanding Balances
          </h1>
        </div>
      </div>

      <KPICardGrid
        cards={[
          { id: "1", label: "Total Outstanding AR", value: "LKR 0.00", icon: "AlertCircle" },
          { id: "2", label: "Accounts With Debt", value: "0", icon: "Users" },
          { id: "3", label: "Overdue (>30 Days)", value: "LKR 0.00", icon: "Clock" },
          { id: "4", label: "Unpaid Invoices", value: "0", icon: "DollarSign" },
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-sm">
          <span className="text-xs font-bold text-[#837b92]">0–7 Days</span>
          <p className="mt-1 text-lg font-bold text-[#17141f]">LKR 0.00</p>
        </div>
        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-sm">
          <span className="text-xs font-bold text-[#837b92]">8–30 Days</span>
          <p className="mt-1 text-lg font-bold text-[#17141f]">LKR 0.00</p>
        </div>
        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-sm">
          <span className="text-xs font-bold text-[#837b92]">31–60 Days</span>
          <p className="mt-1 text-lg font-bold text-amber-600">LKR 0.00</p>
        </div>
        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-sm">
          <span className="text-xs font-bold text-[#837b92]">60+ Days Overdue</span>
          <p className="mt-1 text-lg font-bold text-rose-600">LKR 0.00</p>
        </div>
      </div>

      <div className="rounded-[24px] border border-[#ebe7f2] bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-[#17141f]">Outstanding Debtors Ledger</h3>
        <p className="mt-1 text-xs text-[#8c8599]">Manage accounts receivable, collection reminders, and statements.</p>
      </div>
    </div>
  );
}
