import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { authorizeCompanyAccess } from "@/lib/company-users/authorization";
import RoutesClient from "./routes-client";

export const dynamic = "force-dynamic";

type RoutesPageProps = {
  params: Promise<{ companySlug: string }>;
  searchParams: Promise<{
    search?: string;
    status?: string;
    frequency?: string;
    repId?: string;
    driverId?: string;
    page?: string;
  }>;
};

const PAGE_SIZE = 50;

export default async function RoutesPage({
  params,
  searchParams,
}: RoutesPageProps) {
  const { companySlug } = await params;
  const { search, status, frequency, repId, driverId, page } = await searchParams;

  let authResult;
  try {
    authResult = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
      Role.STAFF,
      Role.CASHIER,
      Role.INVENTORY,
      Role.REP,
      Role.DRIVER,
    ]);
  } catch (err) {
    notFound();
  }

  const { company } = authResult;

  // Build Filter Clause for Server Query
  const whereClause: any = {
    companyId: company.id,
  };

  const searchQuery = search?.trim();
  if (searchQuery) {
    whereClause.OR = [
      { code: { contains: searchQuery, mode: "insensitive" } },
      { name: { contains: searchQuery, mode: "insensitive" } },
      { area: { contains: searchQuery, mode: "insensitive" } },
      { district: { contains: searchQuery, mode: "insensitive" } },
      { province: { contains: searchQuery, mode: "insensitive" } },
    ];
  }

  if (status && status !== "ALL") {
    whereClause.status = status;
  }

  if (frequency && frequency !== "ALL") {
    whereClause.frequency = frequency;
  }

  if (repId && repId !== "ALL") {
    whereClause.OR = [
      ...(whereClause.OR || []),
      { primaryRepId: repId },
      { backupRepId: repId },
    ];
  }

  if (driverId && driverId !== "ALL") {
    whereClause.userRoutes = {
      some: {
        userId: driverId,
      },
    };
  }

  // Count Statistics for Stats Cards
  const p = prisma as any;
  const [
    totalRoutesCount,
    activeRoutesCount,
    inactiveRoutesCount,
    assignedRoutesCount,
    filteredRoutesCount,
    companyUsers,
    companyCustomers,
  ] = await Promise.all([
    p.route.count({ where: { companyId: company.id } }),
    p.route.count({ where: { companyId: company.id, status: "ACTIVE" } }),
    p.route.count({ where: { companyId: company.id, status: "INACTIVE" } }),
    p.route.count({
      where: {
        companyId: company.id,
        OR: [
          { primaryRepId: { not: null } },
          { backupRepId: { not: null } },
          { userRoutes: { some: {} } },
        ],
      },
    }),
    p.route.count({ where: whereClause }),
    p.companyUser.findMany({
      where: { companyId: company.id, isActive: true },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
    }),
    p.customer.findMany({
      where: { companyId: company.id, isActive: true },
      select: {
        id: true,
        code: true,
        name: true,
        phone: true,
        city: true,
        isActive: true,
      },
      orderBy: { code: "asc" },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredRoutesCount / PAGE_SIZE));
  const rawPage = parseInt(page || "1", 10);
  const currentPage = Math.min(Math.max(1, isNaN(rawPage) ? 1 : rawPage), totalPages);

  // Fetch Paginated Routes
  const routeOptions: any = {
    where: whereClause,
    include: {
      primaryRep: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
        },
      },
      backupRep: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
        },
      },
      routeCustomers: {
        include: {
          customer: {
            select: {
              id: true,
              code: true,
              name: true,
              phone: true,
              email: true,
              address: true,
              city: true,
              isActive: true,
            },
          },
        },
      },
      userRoutes: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              role: true,
            },
          },
        },
      },
    },
    orderBy: { code: "asc" },
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  };

  const routes: any[] = await (p.route as any).findMany(routeOptions);

  return (
    <div className="min-h-screen bg-[#f8f7fb] p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px]">
        <RoutesClient
          companySlug={companySlug}
          companyName={company.name}
          routes={routes as any[]}
          companyUsers={companyUsers as any[]}
          companyCustomers={companyCustomers as any[]}
          currentPage={currentPage}
          totalPages={totalPages}
          totalRoutes={filteredRoutesCount}
          pageSize={PAGE_SIZE}
          initialStats={{
            totalRoutes: totalRoutesCount,
            activeRoutes: activeRoutesCount,
            inactiveRoutes: inactiveRoutesCount,
            assignedRoutes: assignedRoutesCount,
          }}
          initialSearch={searchQuery || ""}
          initialStatus={status || "ALL"}
          initialFrequency={frequency || "ALL"}
          initialRepId={repId || "ALL"}
          initialDriverId={driverId || "ALL"}
        />
      </div>
    </div>
  );
}