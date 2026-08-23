import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";

export default async function KgReportPage({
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
            <span className="text-[9px] font-medium text-[#aaa5b1]">Weight Metrics</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            KG Weight Report
          </h1>
        </div>
      </div>

      <KPICardGrid
        cards={[
          { id: "1", label: "Total KG Collected", value: "0.0 KG", icon: "Truck" },
          { id: "2", label: "Total KG Processed", value: "0.0 KG", icon: "WashingMachine" },
          { id: "3", label: "Total KG Delivered", value: "0.0 KG", icon: "PackageCheck" },
          { id: "4", label: "Avg KG / Order", value: "0.0 KG", icon: "Scale" },
        ]}
      />

      <div className="rounded-[24px] border border-[#ebe7f2] bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-[#17141f]">Weight Volume Breakdown</h3>
        <p className="mt-1 text-xs text-[#8c8599]">Kilogram laundry volume reporting grouped by route, REF, driver, and account.</p>
      </div>
    </div>
  );
}
