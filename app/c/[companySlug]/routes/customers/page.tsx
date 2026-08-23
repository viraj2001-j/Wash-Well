import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { PlusCircle } from "lucide-react";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";

export default async function RouteCustomersPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company } = await requireTenantAccessBySlug(companySlug);

  const routes = await prisma.route.findMany({
    where: { companyId: company.id },
    include: { _count: { select: { routeCustomers: true } } },
    orderBy: { code: "asc" },
  });

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
              ROUTES
            </span>
            <span className="text-[9px] text-[#c1bbc8]">•</span>
            <span className="text-[9px] font-medium text-[#aaa5b1]">Permanent Customers</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Route Customers
          </h1>
        </div>
      </div>

      {/* Route Selector */}
      <div className="flex flex-col gap-4 rounded-[20px] border border-[#ebe7f2] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1 max-w-md">
          <label className="mb-2 block text-xs font-bold text-[#322b3c]">
            Select Permanent Route
          </label>
          <select className="h-11 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-4 text-xs font-semibold text-[#322b3c] focus:border-[#5420d8] focus:outline-none">
            <option value="">-- Choose Route Zone --</option>
            {routes.map((r: any) => (
              <option key={r.id} value={r.id}>
                {r.code} - {r.name} ({r._count.routeCustomers} customers)
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="flex h-11 items-center gap-2 self-start rounded-xl bg-[#5420d8] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#4318b5] sm:self-end"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Add Customers to Route</span>
        </button>
      </div>

      <KPICardGrid
        cards={[
          { id: "1", label: "Total Permanent Routes", value: routes.length, icon: "Route" },
          { id: "2", label: "Assigned Customers", value: "0", icon: "Users" },
        ]}
      />

      <div className="rounded-[24px] border border-[#ebe7f2] bg-white p-8 text-center shadow-sm">
        <h4 className="text-sm font-bold text-[#17141f]">Select a Route Above</h4>
        <p className="mt-1 text-xs text-[#8c8599]">View and manage customers permanently attached to the selected route.</p>
      </div>
    </div>
  );
}
