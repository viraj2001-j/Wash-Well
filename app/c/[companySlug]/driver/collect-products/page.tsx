import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { OrderStatus } from "@/app/generated/prisma/client";
import { CollectionsView } from "@/components/operations/collections-view";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";
import { serializeData } from "@/lib/utils/serialize";

export default async function CollectProductsPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  const collectionOrders = await prisma.order.findMany({
    where: {
      companyId: company.id,
      status: {
        in: [OrderStatus.ACCEPT, OrderStatus.PROCESSING],
      },
    },
    include: {
      customer: true,
      invoices: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const serializedOrders = serializeData(collectionOrders);
  const totalKg = serializedOrders.reduce((sum: any, o: any) => sum + (o.collectedKg || 0), 0);

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
              COLLECTION
            </span>
            <span className="text-[9px] text-[#c1bbc8]">•</span>
            <span className="text-[9px] font-medium text-[#aaa5b1]">Weight & Item Receipts</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Collections
          </h1>
        </div>
      </div>

      {/* KPI Overview */}
      <KPICardGrid
        cards={[
          {
            id: "1",
            label: "Total Collection Orders",
            value: serializedOrders.length,
            icon: "Truck",
          },
          {
            id: "2",
            label: "Total KG Collected",
            value: `${totalKg.toFixed(1)} KG`,
            icon: "Scale",
            status: "active",
          },
        ]}
      />

      {/* Interactive Collections Table & Modal */}
      <CollectionsView
        companyId={company.id}
        userId={user.id}
        initialOrders={serializedOrders}
      />
    </div>
  );
}
