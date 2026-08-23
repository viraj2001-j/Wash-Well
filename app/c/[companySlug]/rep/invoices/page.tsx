import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";

export default async function RepInvoicesPage({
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
            <span className="text-[9px] font-medium text-[#aaa5b1]">My Account Invoices</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            My Invoices
          </h1>
        </div>
      </div>

      <KPICardGrid
        cards={[
          { id: "1", label: "Invoices Generated", value: "0", icon: "FileText" },
          { id: "2", label: "Invoiced Total", value: "LKR 0.00", icon: "DollarSign" },
          { id: "3", label: "Collected Payments", value: "LKR 0.00", icon: "CreditCard" },
        ]}
      />

      <div className="rounded-[24px] border border-[#ebe7f2] bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-[#17141f]">Account Invoices Ledger</h3>
        <p className="mt-1 text-xs text-[#8c8599]">View invoices generated for orders under your managed customer accounts.</p>
      </div>
    </div>
  );
}
