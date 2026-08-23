import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import { Download } from "lucide-react";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";

export default async function FinancialReportsPage({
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
              REPORTS
            </span>
            <span className="text-[9px] text-[#c1bbc8]">•</span>
            <span className="text-[9px] font-medium text-[#aaa5b1]">Financial Statements</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Financial Reports
          </h1>
        </div>

        <button
          type="button"
          className="flex h-11 items-center gap-2 rounded-xl bg-[#5420d8] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#4318b5]"
        >
          <Download className="h-4 w-4" />
          <span>Export Financial Statement</span>
        </button>
      </div>

      <KPICardGrid
        cards={[
          { id: "1", label: "Gross Invoiced Revenue", value: "LKR 0.00", icon: "DollarSign" },
          { id: "2", label: "Total Cash Collections", value: "LKR 0.00", icon: "CreditCard" },
          { id: "3", label: "Bank & Online Collections", value: "LKR 0.00", icon: "PieChart" },
          { id: "4", label: "Accounts Receivable", value: "LKR 0.00", icon: "AlertCircle" },
        ]}
      />

      <div className="rounded-[24px] border border-[#ebe7f2] bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-[#17141f]">Financial Ledger Overview</h3>
        <p className="mt-1 text-xs text-[#8c8599]">General ledger overview, revenue streams, collection channels, and outstanding liabilities.</p>
      </div>
    </div>
  );
}
