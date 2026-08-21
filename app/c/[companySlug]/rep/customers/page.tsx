import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { redirect } from "next/navigation";
import RepCustomersClient from "./create-customer";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ companySlug: string }>;
  searchParams: Promise<{
    page?: string;
    search?: string;
    routeId?: string;
    status?: string;
  }>;
};

const PAGE_SIZE = 50;

export default async function RepCustomersPage({ params, searchParams }: PageProps) {
  const { companySlug } = await params;
  const { page, search, routeId, status } = await searchParams;

  const { company, user } = await requireTenantAccessBySlug(companySlug);

  if (user.role !== Role.REP && user.role !== Role.ADMIN && user.role !== Role.SUPERADMIN) {
    redirect(`/c/${companySlug}`);
  }

  const requestedPage = Number(page);
  const currentPage = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const p = prisma as any;

  const isOnlyRep = user.role === Role.REP;

  // Fetch assigned routes for Rep (primaryRep, backupRep, or userRoutes), or all company routes for Admin/Manager
  const routesWhereClause: any = { companyId: company.id };
  if (isOnlyRep) {
    routesWhereClause.OR = [
      { primaryRepId: user.id },
      { backupRepId: user.id },
      { userRoutes: { some: { userId: user.id } } },
    ];
  }

  let assignedRoutes = await p.route.findMany({
    where: routesWhereClause,
    select: {
      id: true,
      code: true,
      name: true,
      area: true,
      district: true,
    },
    orderBy: { code: "asc" },
  });

  // Fallback: If no routes found specifically assigned to rep, load all active company routes
  if (assignedRoutes.length === 0) {
    assignedRoutes = await p.route.findMany({
      where: { companyId: company.id },
      select: {
        id: true,
        code: true,
        name: true,
        area: true,
        district: true,
      },
      orderBy: { code: "asc" },
    });
  }

  const assignedRouteIds = assignedRoutes.map((r: any) => r.id);

  // Where clause for Customer query
  const whereClause: any = {
    companyId: company.id,
  };

  const routeFilterValue = routeId && routeId !== "ALL" ? routeId : "ALL";

  if (routeFilterValue !== "ALL") {
    whereClause.routeCustomers = {
      some: { routeId: routeFilterValue },
    };
  } else if (isOnlyRep) {
    whereClause.routeCustomers = {
      some: { routeId: { in: assignedRouteIds } },
    };
  }

  if (status && status !== "ALL") {
    whereClause.isActive = status === "ACTIVE";
  }

  if (search && search.trim()) {
    const q = search.trim();
    whereClause.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { code: { contains: q, mode: "insensitive" } },
      { ownerName: { contains: q, mode: "insensitive" } },
      { phone: { contains: q, mode: "insensitive" } },
      { city: { contains: q, mode: "insensitive" } },
      { address: { contains: q, mode: "insensitive" } },
    ];
  }

  // Scoped stats for assigned routes (or all for Admin)
  const statsWhereBase: any = {
    companyId: company.id,
  };
  if (isOnlyRep) {
    statsWhereBase.routeCustomers = {
      some: { routeId: { in: assignedRouteIds } },
    };
  }

  const [
    totalAssignedShops,
    activeShopsCount,
    inactiveShopsCount,
    filteredCount,
    dbBusinessTypes,
  ] = await Promise.all([
    p.customer.count({ where: statsWhereBase }),
    p.customer.count({ where: { ...statsWhereBase, isActive: true } }),
    p.customer.count({ where: { ...statsWhereBase, isActive: false } }),
    p.customer.count({ where: whereClause }),
    p.businessType.findMany({
      where: { companyId: company.id },
      orderBy: { name: "asc" },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const customers = await p.customer.findMany({
    where: whereClause,
    include: {
      routeCustomers: {
        include: {
          route: {
            select: {
              id: true,
              code: true,
              name: true,
              area: true,
              primaryRep: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  phone: true,
                },
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    skip: (safePage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  const businessTypesList =
    dbBusinessTypes.length > 0
      ? dbBusinessTypes.map((bt: any) => bt.name)
      : ["Grocery", "Pharmacy", "Hardware", "Supermarket", "Bakery"];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px]">
        <RepCustomersClient
          companySlug={companySlug}
          assignedRoutes={assignedRoutes}
          initialCustomers={customers}
          currentPage={safePage}
          totalPages={totalPages}
          totalCustomers={filteredCount}
          pageSize={PAGE_SIZE}
          initialStats={{
            totalShops: totalAssignedShops,
            activeShops: activeShopsCount,
            inactiveShops: inactiveShopsCount,
            totalRoutesCount: assignedRoutes.length,
          }}
          initialBusinessTypes={businessTypesList}
          initialSearch={search || ""}
          initialRouteId={routeFilterValue}
          initialStatus={status || "ALL"}
        />
      </div>
    </div>
  );
}