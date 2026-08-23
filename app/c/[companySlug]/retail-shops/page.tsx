import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { CustomersView } from "@/components/customers/customers-view";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";
import { serializeData } from "@/lib/utils/serialize";

export default async function RetailShopsPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  const [customers, routes] = await Promise.all([
    prisma.customer.findMany({
      where: { companyId: company.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.route.findMany({
      where: { companyId: company.id },
      orderBy: { code: "asc" },
    }),
  ]);

  const serializedCustomers = serializeData(customers);
  const serializedRoutes = serializeData(routes);

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
              CUSTOMERS
            </span>
            <span className="text-[9px] text-[#c1bbc8]">•</span>
            <span className="text-[9px] font-medium text-[#aaa5b1]">Account Registry</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Customers
          </h1>
        </div>
      </div>

      {/* KPI Overview */}
      <KPICardGrid
        cards={[
          {
            id: "1",
            label: "Total Customer Accounts",
            value: serializedCustomers.length,
            icon: "Store",
          },
          {
            id: "2",
            label: "Active Accounts",
            value: serializedCustomers.filter((c: any) => c.isActive).length,
            icon: "CheckCircle2",
            status: "active",
          },
          {
            id: "3",
            label: "Inactive Accounts",
            value: serializedCustomers.filter((c: any) => !c.isActive).length,
            icon: "XCircle",
          },
        ]}
      />

      {/* Interactive Customers Table & Modal */}
      <CustomersView
        companyId={company.id}
        userId={user.id}
        initialCustomers={serializedCustomers}
        routes={serializedRoutes}
      />
    </div>
  );
}
