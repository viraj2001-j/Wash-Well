import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { OrderStatus } from "@/app/generated/prisma/client";
import { PendingApprovalView } from "@/components/operations/pending-approval-view";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";
import { serializeData } from "@/lib/utils/serialize";

export default async function PendingApprovalPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  const pendingOrders = await prisma.order.findMany({
    where: {
      companyId: company.id,
      status: OrderStatus.PENDING,
    },
    include: {
      customer: true,
      user: true,
      items: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const serializedOrders = serializeData(pendingOrders);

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
            <span className="text-[9px] font-medium text-[#aaa5b1]">Approval Queue</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Pending Approval
          </h1>
        </div>
      </div>

      {/* KPI Overview */}
      <KPICardGrid
        cards={[
          {
            id: "1",
            label: "Pending Approval",
            value: serializedOrders.length,
            icon: "Clock",
            status: "warning",
          },
          {
            id: "2",
            label: "High Priority",
            value: "0",
            icon: "AlertTriangle",
          },
          {
            id: "3",
            label: "Total Orders Today",
            value: serializedOrders.length,
            icon: "ShoppingBag",
          },
        ]}
      />

      {/* Main Interactive Table & Modals */}
      <PendingApprovalView
        companyId={company.id}
        adminUserId={user.id}
        initialOrders={serializedOrders}
      />
    </div>
  );
}