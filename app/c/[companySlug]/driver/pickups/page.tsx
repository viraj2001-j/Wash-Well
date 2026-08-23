import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";

export default async function DriverPickupsPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 p-6 lg:p-8">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
              MY WORK
            </span>
            <span className="text-[9px] text-[#c1bbc8]">•</span>
            <span className="text-[9px] font-medium text-[#aaa5b1]">Pickup Stops</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Pickup Orders
          </h1>
        </div>
      </div>

      <KPICardGrid
        cards={[
          { id: "1", label: "Assigned Pickups", value: "0", icon: "Truck" },
          { id: "2", label: "Ready for Collection", value: "0", icon: "Clock" },
          { id: "3", label: "Completed Pickups", value: "0", icon: "CheckCircle2" },
          { id: "4", label: "Failed / Delayed", value: "0", icon: "AlertTriangle" },
        ]}
      />

      <div className="rounded-[24px] border border-[#ebe7f2] bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-[#17141f]">Pickup Schedule</h3>
        <p className="mt-1 text-xs text-[#8c8599]">Orders assigned to you for laundry pickup and weight collection.</p>
      </div>
    </div>
  );
}
