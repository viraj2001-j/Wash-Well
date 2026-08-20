import { requireTenantPageAccess } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { getWorkingDriverForRoute } from "@/lib/driver/get-working-driver";
import InvoicesClient from "./invoices-client";

export const dynamic = "force-dynamic";

type InvoicesPageProps = {
  params: Promise<{ companySlug: string }>;
  searchParams: Promise<{
    search?: string;
    status?: string;
    page?: string;
  }>;
};

const PAGE_SIZE = 50;

export default async function InvoicesPage({
  params,
  searchParams,
}: InvoicesPageProps) {
  const { companySlug } = await params;
  const { search = "", status = "ALL", page = "1" } = await searchParams;

  const access = await requireTenantPageAccess(companySlug, [
    Role.SUPERADMIN,
    Role.ADMIN,
    Role.MANAGER,
    Role.STAFF,
    Role.CASHIER,
    Role.INVENTORY,
    Role.REP,
    Role.DRIVER,
  ]);

  const { company, user, isSuperAdminOverride } = access;
  const userRole = access.companyUser?.role || user.role;
  const isRep = (userRole === Role.REP || userRole === Role.DRIVER) && !isSuperAdminOverride;

  const p = prisma as any;
  const currentPage = Math.max(1, Number(page) || 1);
  const skip = (currentPage - 1) * PAGE_SIZE;

  // Base tenant filter
  const whereClause: any = {
    companyId: company.id,
  };

  // Primary & Backup Driver Access Control via getWorkingDriverForRoute
  if (isRep) {
    const candidateRoutes = await p.route.findMany({
      where: {
        companyId: company.id,
        status: "ACTIVE",
        OR: [{ primaryRepId: user.id }, { backupRepId: user.id }],
      },
    });

    const activeWorkingRouteIds: string[] = [];
    const today = new Date();

    for (const r of candidateRoutes) {
      const workingInfo = await getWorkingDriverForRoute(r.id, today);
      if (workingInfo.workingDriverId === user.id) {
        activeWorkingRouteIds.push(r.id);
      }
    }

    whereClause.order = {
      OR: [
        { userId: user.id },
        {
          customer: {
            routeCustomers: {
              some: { routeId: { in: activeWorkingRouteIds } },
            },
          },
        },
      ],
    };
  }

  if (status && status !== "ALL") {
    whereClause.order = {
      ...(whereClause.order || {}),
      status: status,
    };
  }

  const searchTrim = search.trim();
  if (searchTrim) {
    whereClause.AND = [
      {
        OR: [
          { invoiceNumber: { contains: searchTrim, mode: "insensitive" } },
          { order: { code: { contains: searchTrim, mode: "insensitive" } } },
          { order: { id: { contains: searchTrim, mode: "insensitive" } } },
          { customer: { name: { contains: searchTrim, mode: "insensitive" } } },
          { customer: { code: { contains: searchTrim, mode: "insensitive" } } },
          { customer: { phone: { contains: searchTrim, mode: "insensitive" } } },
        ],
      },
    ];
  }

  // Calculate Metrics & Fetch Paginated Invoices
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [
    totalInvoicesCount,
    matchingInvoicesCount,
    invoicesTodayCount,
    totalBillingAggregate,
    invoicesRaw,
  ] = await Promise.all([
    p.invoice.count({ where: { companyId: company.id } }),
    p.invoice.count({ where: whereClause }),
    p.invoice.count({
      where: {
        companyId: company.id,
        issuedAt: { gte: startOfDay },
      },
    }),
    p.invoice.aggregate({
      where: { companyId: company.id },
      _sum: { grandTotal: true },
    }),
    p.invoice.findMany({
      where: whereClause,
      skip,
      take: PAGE_SIZE,
      include: {
        customer: {
          include: {
            routeCustomers: {
              include: {
                route: {
                  include: {
                    primaryRep: true,
                    backupRep: true,
                  },
                },
              },
            },
          },
        },
        order: {
          include: {
            items: {
              include: {
                process: true,
                service: true,
              },
            },
          },
        },
      },
      orderBy: { issuedAt: "desc" },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(matchingInvoicesCount / PAGE_SIZE));
  const totalBillingAmount = Number(totalBillingAggregate?._sum?.grandTotal || 0);

  return (
    <InvoicesClient
      companySlug={companySlug}
      companyName={company.name}
      company={JSON.parse(JSON.stringify(company))}
      invoices={JSON.parse(JSON.stringify(invoicesRaw))}
      totalInvoices={matchingInvoicesCount}
      totalBillingAmount={totalBillingAmount}
      invoicesToday={invoicesTodayCount}
      currentPage={currentPage}
      totalPages={totalPages}
      pageSize={PAGE_SIZE}
      initialSearch={search}
      initialStatus={status}
    />
  );
}
