import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { redirect } from "next/navigation";
import { getWorkingDriverForRoute } from "@/lib/driver/get-working-driver";
import DriverHistoryClient from "./driver-history-client";

export const dynamic = "force-dynamic";

export default async function DriverHistoryPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;

  // Enforce company authentication & tenant access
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
  const isFieldDriver = user.role === Role.DRIVER || user.role === Role.REP;

  let activeWorkingRouteIds: string[] = [];

  if (isFieldDriver) {
    const assignedRoutes = await p.route.findMany({
      where: {
        companyId: company.id,
        OR: [{ primaryRepId: user.id }, { backupRepId: user.id }],
      },
      select: { id: true },
    });
    activeWorkingRouteIds = assignedRoutes.map((r: any) => r.id);
  }

  // Where clause for historical driver collection orders
  const whereClause: any = {
    companyId: company.id,
    status: { in: ["PROCESSING", "READY", "COMPLETED", "CANCELLED"] },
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

  const [historicalOrdersRaw, driversListRaw] = await Promise.all([
    p.order.findMany({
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
    }),
    p.companyUser.findMany({
      where: {
        companyId: company.id,
        role: { in: [Role.DRIVER, Role.REP] },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),
  ]);

  const historicalOrders = JSON.parse(JSON.stringify(historicalOrdersRaw));
  const driversList = JSON.parse(JSON.stringify(driversListRaw));

  return (
    <DriverHistoryClient
      companySlug={companySlug}
      companyName={company.name}
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }}
      historicalOrders={historicalOrders}
      driversList={driversList}
    />
  );
}
