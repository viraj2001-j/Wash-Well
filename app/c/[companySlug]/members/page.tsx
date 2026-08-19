import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { requireTenantPageAccess } from "@/lib/auth/company-authorization";
import MembersClient from "./members-client";

const PAGE_SIZE = 50;

export default async function TenantMembersPage({
  params,
  searchParams,
}: {
  params: Promise<{
    companySlug: string;
  }>;
  searchParams: Promise<{
    page?: string;
    search?: string;
    role?: string;
    status?: string;
  }>;
}) {
  const { companySlug } = await params;
  const { page, search, role, status } = await searchParams;

  const requestedPage = Number(page);
  const currentPage = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const { company } = await requireTenantPageAccess(companySlug, [
    Role.SUPERADMIN,
    Role.ADMIN,
    Role.MANAGER,
  ]);

  // Statistics queries (Company-scoped - ALL MEMBERS)
  const [totalMembers, activeMembers, inactiveMembers, totalCustomers] = await Promise.all([
    prisma.companyUser.count({
      where: { companyId: company.id },
    }),
    prisma.companyUser.count({
      where: { companyId: company.id, isActive: true },
    }),
    prisma.companyUser.count({
      where: { companyId: company.id, isActive: false },
    }),
    prisma.customer.count({
      where: { companyId: company.id },
    }),
  ]);

  // Where clause for list queries
  const whereClause: any = { companyId: company.id };
  if (role && role !== "ALL") {
    whereClause.role = role as Role;
  }
  if (status && status !== "ALL") {
    if (status === "ACTIVE") whereClause.isActive = true;
    if (status === "INACTIVE") whereClause.isActive = false;
  }
  if (search && search.trim()) {
    const q = search.trim();
    whereClause.user = {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { username: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
        { nationalId: { contains: q, mode: "insensitive" } },
      ],
    };
  }

  const filteredMembersCount = await prisma.companyUser.count({
    where: whereClause,
  });

  const totalPages = Math.max(1, Math.ceil(filteredMembersCount / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const members = await prisma.companyUser.findMany({
    where: whereClause,
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          username: true,
          nationalId: true,
          employeeId: true,
          phone: true,
          workPhone: true,
          salary: true,
          commissionRate: true,
          commissionType: true,
          role: true,
          isActive: true,
          mustChangePassword: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    skip: (safePage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  const availableRoles = Object.values(Role).filter((r) => r !== Role.SUPERADMIN);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1400px]">
        <MembersClient
          companySlug={companySlug}
          companyName={company.name}
          members={members}
          currentPage={safePage}
          totalPages={totalPages}
          totalMembers={totalMembers}
          pageSize={PAGE_SIZE}
          availableRoles={availableRoles}
          initialStats={{
            totalMembers,
            activeMembers,
            inactiveMembers,
            totalCustomers,
          }}
          initialSearch={search || ""}
          initialRole={role || "ALL"}
          initialStatus={status || "ALL"}
        />
      </div>
    </div>
  );
}
