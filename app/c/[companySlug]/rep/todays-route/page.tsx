import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { MapPin, Phone, Navigation } from "lucide-react";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";

export default async function RepTodaysRoutePage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  const assignedRoutes = await prisma.route.findMany({
    where: { companyId: company.id, primaryRepId: user.id },
    include: {
      routeCustomers: {
        include: { customer: true },
      },
    },
  });

  const activeRoute = assignedRoutes[0];
  const customers = activeRoute?.routeCustomers.map((rc: any) => rc.customer) || [];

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
            <span className="text-[9px] font-medium text-[#aaa5b1]">
              {activeRoute ? `${activeRoute.code} - ${activeRoute.name}` : "No Route Assigned"}
            </span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            Today's Field Route
          </h1>
        </div>
      </div>

      {/* KPI Overview */}
      <KPICardGrid
        cards={[
          { id: "1", label: "Assigned Customers", value: customers.length, icon: "Users" },
          { id: "2", label: "Visited Today", value: "0", icon: "CheckCircle2" },
          { id: "3", label: "Remaining Stops", value: customers.length, icon: "Clock" },
          { id: "4", label: "Orders Generated", value: "0", icon: "Route" },
        ]}
      />

      {/* Customer Route Manifest */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-[#17141f]">Route Manifest & Customer Stops</h3>

        {customers.length === 0 ? (
          <div className="rounded-[24px] border border-[#ebe7f2] bg-white p-8 text-center shadow-sm">
            <h4 className="mt-3 text-sm font-bold text-[#17141f]">No Customers Assigned to Route</h4>
            <p className="mt-1 text-xs text-[#8c8599]">Contact your organization administrator to assign customers to your daily route.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {customers.map((customer: any, idx: number) => (
              <div
                key={customer.id}
                className="flex flex-col justify-between rounded-[20px] border border-[#ebe7f2] bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-[0.05em] text-[#5420d8]">
                      Stop #{idx + 1}
                    </span>
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-700">
                      Not Visited
                    </span>
                  </div>

                  <h4 className="mt-2 text-base font-bold text-[#17141f]">
                    {customer.name}
                  </h4>
                  <p className="mt-0.5 text-xs text-[#867f93]">
                    {customer.ownerName ? `Owner: ${customer.ownerName}` : customer.code}
                  </p>

                  <div className="mt-4 space-y-1.5 text-xs text-[#524a60]">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#a39cb0]" />
                      <span className="truncate">{customer.address || customer.city || "No address"}</span>
                    </div>
                    {customer.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-[#a39cb0]" />
                        <span>{customer.phone}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-[#ece7f5] pt-4">
                  {customer.phone && (
                    <a
                      href={`tel:${customer.phone}`}
                      className="flex-1 rounded-xl border border-[#e2ddec] bg-[#fbfafd] py-2 text-center text-xs font-semibold text-[#484054] transition hover:bg-white"
                    >
                      Call
                    </a>
                  )}
                  {customer.latitude && customer.longitude && (
                    <a
                      href={`https://maps.google.com/?q=${customer.latitude},${customer.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1 flex-1 rounded-xl border border-[#e2ddec] bg-[#fbfafd] py-2 text-center text-xs font-semibold text-[#484054] transition hover:bg-white"
                    >
                      <Navigation className="h-3.5 w-3.5 text-[#5420d8]" />
                      <span>Navigate</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
