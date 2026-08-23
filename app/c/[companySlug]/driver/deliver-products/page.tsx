import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { OrderStatus } from "@/app/generated/prisma/client";
import { DeliveriesView } from "@/components/operations/deliveries-view";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";
import { serializeData } from "@/lib/utils/serialize";

export default async function DeliverProductsPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  const deliveryOrders = await prisma.order.findMany({
    where: {
      companyId: company.id,
      status: {
        in: [OrderStatus.READY, OrderStatus.COMPLETED],
      },
    },
    include: {
      customer: true,
      invoices: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  const serializedOrders = serializeData(deliveryOrders);

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
              DELIVERY
            </span>
            <span className="text-[9px] text-[#c1bbc8]">•</span>
            <span className="text-[9px] font-medium text-[#aaa5b1]">Logistics Dispatch</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Out for Delivery
          </h1>
        </div>
      </div>

      {/* KPI Overview */}
      <KPICardGrid
        cards={[
          {
            id: "1",
            label: "Ready for Delivery",
            value: serializedOrders.filter((o: any) => o.status === OrderStatus.READY).length,
            icon: "PackageCheck",
          },
          {
            id: "2",
            label: "Out for Delivery",
            value: serializedOrders.filter((o: any) => o.status === OrderStatus.READY).length,
            icon: "Truck",
            status: "active",
          },
          {
            id: "3",
            label: "Completed Today",
            value: serializedOrders.filter((o: any) => o.status === OrderStatus.COMPLETED).length,
            icon: "CheckCircle2",
            status: "active",
          },
        ]}
      />

      {/* Interactive Deliveries Table & Modal */}
      <DeliveriesView
        companyId={company.id}
        userId={user.id}
        initialOrders={serializedOrders}
      />
    </div>
  );
}
