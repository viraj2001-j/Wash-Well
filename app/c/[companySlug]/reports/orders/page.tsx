import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";

export default async function OrdersReportPage({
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
            <span className="text-[9px] font-medium text-[#aaa5b1]">Volume Analytics</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Orders Report
          </h1>
        </div>
      </div>

      <KPICardGrid
        cards={[
          { id: "1", label: "Total Orders Volume", value: "0", icon: "ShoppingBag" },
          { id: "2", label: "Completed Orders", value: "0", icon: "CheckCircle2" },
          { id: "3", label: "Avg Turnaround Time", value: "0.0 Hrs", icon: "Clock" },
          { id: "4", label: "Cancelled Orders", value: "0", icon: "XCircle" },
        ]}
      />

      <div className="rounded-[24px] border border-[#ebe7f2] bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-[#17141f]">Order Pipeline Performance</h3>
        <p className="mt-1 text-xs text-[#8c8599]">Order throughput analytics by status, service type, and day of week.</p>
      </div>
    </div>
  );
}
