import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { requireTenantPageAccess } from "@/lib/auth/company-authorization";
import RetailShopsClient from "./retail-shops-client";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ companySlug: string }>;
  searchParams: Promise<{
    search?: string;
    routeId?: string;
    status?: string;
    page?: string;
  }>;
};

const PAGE_SIZE = 50;

export default async function RetailShopsPage({
  params,
  searchParams,
}: PageProps) {
  const { companySlug } = await params;
  const { search, routeId, status, page } = await searchParams;

  let authResult;
  try {
    authResult = await requireTenantPageAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
    ]);
  } catch (err) {
    notFound();
  }

  const { company } = authResult;
  const requestedPage = Number(page);
  const currentPage = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const p = prisma as any;

  // Build filter clause
  const whereClause: any = { companyId: company.id };

  if (status && status !== "ALL") {
    whereClause.isActive = status === "ACTIVE";
  }

  if (routeId && routeId !== "ALL") {
    whereClause.routeCustomers = {
      some: {
        routeId: routeId,
      },
    };
  }

  if (search && search.trim()) {
    const q = search.trim();
    whereClause.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { code: { contains: q, mode: "insensitive" } },
      { phone: { contains: q, mode: "insensitive" } },
      { city: { contains: q, mode: "insensitive" } },
      { address: { contains: q, mode: "insensitive" } },
    ];
  }

  const [
    totalShopsCount,
    activeShopsCount,
    inactiveShopsCount,
    companyRoutes,
    filteredCount,
    dbBusinessTypes,
  ] = await Promise.all([
    p.customer.count({ where: { companyId: company.id } }),
    p.customer.count({ where: { companyId: company.id, isActive: true } }),
    p.customer.count({ where: { companyId: company.id, isActive: false } }),
    p.route.findMany({
      where: { companyId: company.id },
      select: {
        id: true,
        code: true,
        name: true,
        area: true,
        district: true,
      },
      orderBy: { code: "asc" },
    }),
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
      : ["Grocery", "Wholesale", "Supermarket", "Pharmacy", "Hardware", "Bakery"];

  return (
    <div className="min-h-screen bg-[#f8f7fb] p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px]">
        <RetailShopsClient
          companySlug={companySlug}
          companyName={company.name}
          initialCustomers={customers}
          companyRoutes={companyRoutes}
          businessTypes={businessTypesList}
          currentPage={safePage}
          totalPages={totalPages}
          totalCustomers={filteredCount}
          pageSize={PAGE_SIZE}
          initialStats={{
            totalShops: totalShopsCount,
            activeShops: activeShopsCount,
            inactiveShops: inactiveShopsCount,
            totalRoutesCount: companyRoutes.length,
          }}
          initialSearch={search || ""}
          initialRouteId={routeId || "ALL"}
          initialStatus={status || "ALL"}
        />
      </div>
    </div>
  );
}
