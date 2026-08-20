import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { authorizeCompanyAccess } from "@/lib/company-users/authorization";
import RouteAssignmentsClient from "./route-assignments-client";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ companySlug: string }>;
  searchParams: Promise<{
    search?: string;
    role?: string;
    status?: string;
    page?: string;
  }>;
};

const PAGE_SIZE = 50;

export default async function RouteAssignmentsPage({
  params,
  searchParams,
}: PageProps) {
  const { companySlug } = await params;
  const { search, role, status, page } = await searchParams;

  let authResult;
  try {
    authResult = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
    ]);
  } catch (err) {
    notFound();
  }

  const { company } = authResult;
  const currentPage = Math.max(1, Number(page) || 1);

  const p = prisma as any;

  // Fetch company users, routes, and customers matching exact schema relations
  const [companyUsers, companyRoutes, companyCustomers] = await Promise.all([
    p.companyUser.findMany({
      where: { companyId: company.id, isActive: true },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            username: true,
            role: true,
            phone: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    (() => {
      const options: any = {
        where: { companyId: company.id },
        include: {
          primaryRep: {
            select: { id: true, name: true, email: true, phone: true },
          },
          backupRep: {
            select: { id: true, name: true, email: true, phone: true },
          },
          routeCustomers: {
            include: {
              customer: true,
            },
          },
        },
        orderBy: { code: "asc" },
      };
      return (p.route as any).findMany(options);
    })(),
    p.customer.findMany({
      where: { companyId: company.id, isActive: true },
      select: {
        id: true,
        code: true,
        name: true,
        city: true,
        address: true,
        phone: true,
        isActive: true,
        routeCustomers: {
          include: {
            route: {
              select: { id: true, code: true, name: true },
            },
          },
        },
      },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="min-h-screen bg-[#f8f7fb] p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px]">
        <RouteAssignmentsClient
          companySlug={company.slug}
          companyName={company.name}
          companyUsers={companyUsers}
          companyRoutes={companyRoutes}
          companyCustomers={companyCustomers}
          currentPage={currentPage}
          pageSize={PAGE_SIZE}
          initialSearch={search || ""}
          initialRole={role || "ALL"}
          initialStatus={status || "ALL"}
        />
      </div>
    </div>
  );
}