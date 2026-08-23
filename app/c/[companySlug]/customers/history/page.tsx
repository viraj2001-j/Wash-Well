import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";

export default async function CustomerHistoryPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company } = await requireTenantAccessBySlug(companySlug);

  const customers = await prisma.customer.findMany({
    where: { companyId: company.id },
    take: 20,
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
              CUSTOMERS
            </span>
            <span className="text-[9px] text-[#c1bbc8]">•</span>
            <span className="text-[9px] font-medium text-[#aaa5b1]">360 Timeline</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Customer History
          </h1>
        </div>
      </div>

      {/* Customer Selector Header */}
      <div className="rounded-[20px] border border-[#ebe7f2] bg-white p-5 shadow-sm">
        <label className="mb-2 block text-xs font-bold text-[#322b3c]">
          Select Customer Account
        </label>
        <select className="h-11 w-full max-w-md rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-4 text-xs font-semibold text-[#322b3c] focus:border-[#5420d8] focus:outline-none">
          <option value="">-- Choose a Customer --</option>
          {customers.map((c: any) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.code}) - {c.phone || "No phone"}
            </option>
          ))}
        </select>
      </div>

      {/* KPI Overview */}
      <KPICardGrid
        cards={[
          { id: "1", label: "Lifetime Orders", value: "0", icon: "ShoppingBag" },
          { id: "2", label: "Total Processed (KG)", value: "0 KG", icon: "Clock" },
          { id: "3", label: "Total Paid", value: "LKR 0.00", icon: "CreditCard" },
          { id: "4", label: "Outstanding Balance", value: "LKR 0.00", icon: "User" },
        ]}
      />

      {/* Timeline Stream */}
      <div className="rounded-[24px] border border-[#ebe7f2] bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-bold text-[#17141f]">Activity History Stream</h3>
        <p className="text-xs text-[#8c8599]">Select a customer above to view complete transaction history timeline.</p>
      </div>
    </div>
  );
}
