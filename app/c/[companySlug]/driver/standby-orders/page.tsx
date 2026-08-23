import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { redirect } from "next/navigation";
import { getWorkingDriverForRoute } from "@/lib/driver/get-working-driver";
import StandbyOrdersClient from "./standby-orders-client";

export const dynamic = "force-dynamic";

export default async function StandbyOrdersPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  // Authorization check (Driver, Rep, Admin, Manager, Superadmin)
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
  const isFieldDriver = user.role === Role.DRIVER || user.role === Role.REP;

  const now = new Date();
  const daysOfWeek = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
  const currentDayName = daysOfWeek[now.getDay()];

  let driverAssignedRouteIds: string[] = [];
  let assignedRouteCodes: string[] = [];
  let activeWorkingRouteCount = 0;

  if (isFieldDriver) {
    // 1. Determine driver's assigned routes from primary, backup, or UserRoute assignments
    const assignedRoutes = await p.route.findMany({
      where: {
        companyId: company.id,
        status: "ACTIVE",
        OR: [
          { primaryRepId: user.id },
          { backupRepId: user.id },
          { userRoutes: { some: { userId: user.id } } },
        ],
      },
      select: {
        id: true,
        code: true,
        name: true,
        visitDays: true,
      },
    });

    driverAssignedRouteIds = assignedRoutes.map((r: any) => r.id);
    assignedRouteCodes = assignedRoutes.map((r: any) => `${r.code} (${r.name})`);

    // 2. Evaluate active working routes for today
    for (const r of assignedRoutes) {
      try {
        const workingInfo = await getWorkingDriverForRoute(r.id, now);
        if (workingInfo.workingDriverId === user.id) {
          activeWorkingRouteCount++;
        }
      } catch (err) {
        console.error(`Error evaluating working driver for route ${r.id}:`, err);
      }
    }
  }

  // =========================================================================
  // STRICT SERVER-SIDE / DATABASE-SIDE READY ORDERS SCOPING
  // Rule: READY orders -> Customer's route IN Driver's assigned routes -> Same company
  // =========================================================================
  const whereClause: any = {
    companyId: company.id,
    status: "READY",
  };

  if (isFieldDriver) {
    whereClause.customer = {
      routeCustomers: {
        some: {
          routeId: { in: driverAssignedRouteIds },
        },
      },
    };
  }

  const readyOrdersRaw = await p.order.findMany({
    where: whereClause,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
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
      invoices: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  const readyOrders = JSON.parse(JSON.stringify(readyOrdersRaw));

  const stats = {
    totalReadyCount: readyOrders.length,
    totalItemsCount: readyOrders.reduce((acc: number, o: any) => acc + (o.items?.length || 0), 0),
    totalAmountSum: readyOrders.reduce((acc: number, o: any) => acc + Number(o.totalAmount || 0), 0),
    outletsCount: new Set(readyOrders.map((o: any) => o.customerId).filter(Boolean)).size,
  };

  return (
    <StandbyOrdersClient
      companySlug={companySlug}
      companyName={company.name}
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }}
      readyOrders={readyOrders}
      stats={stats}
      isFieldDriver={isFieldDriver}
      activeWorkingRouteCount={activeWorkingRouteCount}
      currentDayName={currentDayName}
      assignedRouteCodes={assignedRouteCodes}
    />
  );
}
