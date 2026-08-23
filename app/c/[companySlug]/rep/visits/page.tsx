import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { CustomerVisitsView } from "@/components/customers/customer-visits-view";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";
import { serializeData } from "@/lib/utils/serialize";

export default async function RepCustomerVisitsPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  const [visits, customers] = await Promise.all([
    prisma.customerVisit.findMany({
      where: { companyId: company.id, refUserId: user.id },
      include: { customer: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.findMany({
      where: { companyId: company.id },
      orderBy: { name: "asc" },
    }),
  ]);

  const serializedVisits = serializeData(visits);
  const serializedCustomers = serializeData(customers);

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
              MY WORK
            </span>
            <span className="text-[9px] text-[#c1bbc8]">•</span>
            <span className="text-[9px] font-medium text-[#aaa5b1]">Field Visit Logs</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Customer Visits
          </h1>
        </div>
      </div>

      {/* KPI Overview */}
      <KPICardGrid
        cards={[
          {
            id: "1",
            label: "My Recorded Visits",
            value: serializedVisits.length,
            icon: "UserCheck",
          },
          {
            id: "2",
            label: "Orders Generated",
            value: serializedVisits.filter((v: any) => v.outcome === "ORDER_CREATED").length,
            icon: "ShoppingBag",
            status: "active",
          },
        ]}
      />

      {/* Interactive CustomerVisits Table & Modal */}
      <CustomerVisitsView
        companyId={company.id}
        userId={user.id}
        initialVisits={serializedVisits}
        customers={serializedCustomers}
      />
    </div>
  );
}
