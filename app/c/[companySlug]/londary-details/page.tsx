import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { OrderStatus } from "@/app/generated/prisma/client";
import { LaundryProcessingKanban } from "@/components/operations/laundry-processing-kanban";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";
import { serializeData } from "@/lib/utils/serialize";

export default async function LaundryDetailsPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  const processingOrders = await prisma.order.findMany({
    where: {
      companyId: company.id,
      status: {
        in: [
          OrderStatus.ACCEPT,
          OrderStatus.PROCESSING,
          OrderStatus.READY,
        ],
      },
    },
    include: {
      customer: true,
      items: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  const serializedOrders = serializeData(processingOrders);

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
              OPERATIONS
            </span>
            <span className="text-[9px] text-[#c1bbc8]">•</span>
            <span className="text-[9px] font-medium text-[#aaa5b1]">Physical Laundry Workflow</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Laundry Processing
          </h1>
        </div>
      </div>

      {/* KPI Overview */}
      <KPICardGrid
        cards={[
          {
            id: "1",
            label: "In Factory Processing",
            value: serializedOrders.length,
            icon: "WashingMachine",
            status: "active",
          },
          {
            id: "2",
            label: "Ready for Delivery",
            value: serializedOrders.filter((o: any) => o.status === OrderStatus.READY).length,
            icon: "PackageCheck",
            status: "active",
          },
        ]}
      />

      {/* Interactive Kanban Workflow */}
      <LaundryProcessingKanban
        companyId={company.id}
        userId={user.id}
        orders={serializedOrders}
      />
    </div>
  );
}