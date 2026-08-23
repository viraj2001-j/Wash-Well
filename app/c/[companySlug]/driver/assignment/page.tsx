import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";

export default async function DriverAssignmentPage({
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
            <span className="text-[9px] font-medium text-[#aaa5b1]">Daily Logistics Schedule</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Today's Assignment
          </h1>
        </div>
      </div>

      <KPICardGrid
        cards={[
          { id: "1", label: "Assigned Route Zone", value: "R001", icon: "Route" },
          { id: "2", label: "Pickup Stops", value: "0", icon: "Truck" },
          { id: "3", label: "Delivery Stops", value: "0", icon: "PackageCheck" },
          { id: "4", label: "Total Route Customers", value: "0", icon: "Users" },
        ]}
      />

      <div className="rounded-[24px] border border-[#ebe7f2] bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-[#17141f]">Route Stop Manifest</h3>
        <p className="mt-1 text-xs text-[#8c8599]">Sequential list of customer stops for pickups and deliveries today.</p>
      </div>
    </div>
  );
}
