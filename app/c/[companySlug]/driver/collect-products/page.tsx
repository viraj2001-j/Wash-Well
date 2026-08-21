import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { redirect } from "next/navigation";
import { getWorkingDriverForRoute } from "@/lib/driver/get-working-driver";
import CollectProductsClient from "./collect-products-client";

export const dynamic = "force-dynamic";

export default async function CollectProductsPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;

  // Enforce company authentication and tenant access
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  // Enforce role authorization (Driver, Rep, Admin, Manager, Superadmin)
  if (
    user.role !== Role.DRIVER &&
    user.role !== Role.REP &&
    user.role !== Role.ADMIN &&
    user.role !== Role.SUPERADMIN &&
    user.role !== Role.MANAGER
  ) {
    redirect(`/c/${companySlug}`);
  }

  const p = prisma as any;
  const today = new Date();
  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDayName = daysOfWeek[today.getDay()];

  const isFieldDriver = user.role === Role.DRIVER || user.role === Role.REP;

  let activeWorkingRouteIds: string[] = [];

  if (isFieldDriver) {
    // Fetch active routes where user is primaryRep or backupRep for this company
    const assignedRoutes = await p.route.findMany({
      where: {
        companyId: company.id,
        status: "ACTIVE",
        OR: [{ primaryRepId: user.id }, { backupRepId: user.id }],
      },
      select: { id: true },
    });

    // Evaluate working driver & scheduled visit day for each route today
    for (const r of assignedRoutes) {
      const workingInfo = await getWorkingDriverForRoute(r.id, today);
      if (workingInfo.workingDriverId === user.id) {
        activeWorkingRouteIds.push(r.id);
      }
    }
  }

  // Build query for ACCEPT orders: strict driver scoping vs admin company view
  const whereClause: any = {
    companyId: company.id,
    status: "ACCEPT",
  };

  if (isFieldDriver) {
    whereClause.OR = [
      { userId: user.id },
      {
        customer: {
          routeCustomers: {
            some: { routeId: { in: activeWorkingRouteIds } },
          },
        },
      },
    ];
  }

  // Fetch accepted orders, processes, and services concurrently
  const [acceptedOrdersRaw, processesRaw, servicesRaw] = await Promise.all([
    p.order.findMany({
      where: whereClause,
      include: {
        customer: {
          include: {
            routeCustomers: {
              include: {
                route: {
                  select: {
                    id: true,
                    code: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
        items: {
          include: {
            process: true,
            service: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    p.process.findMany({
      where: {
        OR: [{ companyId: company.id }, { companyId: null }],
      },
      orderBy: { processName: "asc" },
    }),
    p.service.findMany({
      where: {
        OR: [{ companyId: company.id }, { companyId: null }],
      },
      orderBy: { serviceName: "asc" },
    }),
  ]);

  const acceptedOrders = JSON.parse(JSON.stringify(acceptedOrdersRaw));
  const processes = JSON.parse(JSON.stringify(processesRaw));
  const services = JSON.parse(JSON.stringify(servicesRaw));

  const totalItems = acceptedOrders.reduce(
    (acc: number, o: any) => acc + (o.items?.length || 0),
    0
  );
  const totalAmount = acceptedOrders.reduce(
    (acc: number, o: any) => acc + Number(o.totalAmount || 0),
    0
  );
  const outletsCount = new Set(
    acceptedOrders.map((o: any) => o.customerId).filter(Boolean)
  ).size;

  return (
    <CollectProductsClient
      companySlug={companySlug}
      companyName={company.name}
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }}
      acceptedOrders={acceptedOrders}
      stats={{
        totalAccepted: acceptedOrders.length,
        totalItems,
        totalAmount,
        outletsCount,
      }}
      isFieldDriver={isFieldDriver}
      activeWorkingRouteCount={activeWorkingRouteIds.length}
      currentDayName={currentDayName}
      processes={processes}
      services={services}
    />
  );
}
