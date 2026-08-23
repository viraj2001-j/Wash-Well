import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";

export default async function PaymentHistoryPage({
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
            <span className="text-[9px] font-medium text-[#aaa5b1]">Transaction History</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Payment History
          </h1>
        </div>
      </div>

      <KPICardGrid
        cards={[
          { id: "1", label: "Lifetime Transactions", value: "0", icon: "History" },
          { id: "2", label: "Completed Payments", value: "LKR 0.00", icon: "CreditCard" },
          { id: "3", label: "Refunds / Adjustments", value: "LKR 0.00", icon: "DollarSign" },
        ]}
      />

      <div className="rounded-[24px] border border-[#ebe7f2] bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-[#17141f]">Financial Audit History</h3>
        <p className="mt-1 text-xs text-[#8c8599]">Historical log of all payment events, receipts, refunds, and cancellations.</p>
      </div>
    </div>
  );
}
