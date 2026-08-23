import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { PlusCircle } from "lucide-react";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";

export default async function RepCollectionsPage({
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
              COLLECTION
            </span>
            <span className="text-[9px] text-[#c1bbc8]">•</span>
            <span className="text-[9px] font-medium text-[#aaa5b1]">Laundry Pickups</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Collections
          </h1>
        </div>

        <button
          type="button"
          className="flex h-11 items-center gap-2 rounded-xl bg-[#5420d8] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#4318b5]"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Record Collection</span>
        </button>
      </div>

      <KPICardGrid
        cards={[
          { id: "1", label: "My Collections Today", value: "0", icon: "Truck" },
          { id: "2", label: "Total Weight (KG)", value: "0.0 KG", icon: "Scale" },
          { id: "3", label: "Payments Received", value: "LKR 0.00", icon: "DollarSign" },
        ]}
      />

      <div className="rounded-[24px] border border-[#ebe7f2] bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-[#17141f]">Actual Laundry Collections</h3>
        <p className="mt-1 text-xs text-[#8c8599]">Record physical weights, item breakdowns, and collection payments.</p>
      </div>
    </div>
  );
}
