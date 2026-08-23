import prisma from "@/lib/db";
import { Role, RouteStatus, RouteFrequency } from "@/app/generated/prisma/client";
import { authorizeCompanyAccess } from "@/lib/company-users/authorization";

export type RouteInput = {
  code: string;
  name: string;
  area?: string | null;
  district?: string | null;
  province?: string | null;
  status?: RouteStatus;
  primaryRepId?: string | null;
  backupRepId?: string | null;
  driverId?: string | null;
  frequency?: RouteFrequency;
  targetCalls?: number;
  startDate?: string | Date | null;
  endDate?: string | Date | null;
  visitDays?: string[];
  description?: string | null;
  customerIds?: string[];
};

const routeIncludeSelect: any = {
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
};

export async function listCompanyRoutes(companySlug: string): Promise<any[]> {
  const { company } = await authorizeCompanyAccess(companySlug, [
    Role.SUPERADMIN,
    Role.ADMIN,
    Role.MANAGER,
    Role.STAFF,
    Role.CASHIER,
    Role.INVENTORY,
    Role.REP,
    Role.DRIVER,
  ]);

  return (await prisma.route.findMany({
    where: { companyId: company.id },
    include: routeIncludeSelect,
    orderBy: { code: "asc" },
  })) as any[];
}

export async function getCompanyRouteById(companySlug: string, routeId: string): Promise<any> {
  const { company } = await authorizeCompanyAccess(companySlug, [
    Role.SUPERADMIN,
    Role.ADMIN,
    Role.MANAGER,
    Role.STAFF,
    Role.CASHIER,
    Role.INVENTORY,
    Role.REP,
    Role.DRIVER,
  ]);

  const route = await prisma.route.findFirst({
    where: {
      id: routeId,
      companyId: company.id,
    },
    include: routeIncludeSelect,
  });

  if (!route) {
    throw new Error("Route not found.");
  }

  return route as any;
}

export async function createCompanyRoute(
  companySlug: string,
  input: RouteInput
): Promise<any> {
  const { company } = await authorizeCompanyAccess(companySlug, [
    Role.SUPERADMIN,
    Role.ADMIN,
    Role.MANAGER,
  ]);

  const code = input.code.trim().toUpperCase();
  const name = input.name.trim();

  if (!code) throw new Error("Route Code is required.");
  if (!name) throw new Error("Route Name is required.");

  const existing = await prisma.route.findUnique({
    where: {
      companyId_code: {
        companyId: company.id,
        code,
      },
    },
  });

  if (existing) {
    throw new Error("A route with this Code already exists in this company.");
  }

  // Create Route
  const route = await prisma.route.create({
    data: {
      companyId: company.id,
      code,
      name,
      area: input.area?.trim() || null,
      district: input.district?.trim() || null,
      province: input.province?.trim() || null,
      status: input.status || RouteStatus.ACTIVE,
      primaryRepId: input.primaryRepId || null,
      backupRepId: input.backupRepId || null,
      frequency: input.frequency || RouteFrequency.DAILY,
      targetCalls: input.targetCalls || 20,
      startDate: input.startDate ? new Date(input.startDate) : new Date(),
      endDate: input.endDate ? new Date(input.endDate) : null,
      visitDays: input.visitDays || ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      description: input.description?.trim() || null,
    },
  });

  // Assign Customers if provided
  if (input.customerIds && input.customerIds.length > 0) {
    const validCustomers = await prisma.customer.findMany({
      where: {
        id: { in: input.customerIds },
        companyId: company.id,
      },
      select: { id: true },
    });
    const validCustomerIds = validCustomers.map((c: { id: string }) => c.id);

    if (validCustomerIds.length > 0) {
      await prisma.routeCustomer.createMany({
        data: validCustomerIds.map((customerId: string) => ({
          routeId: route.id,
          customerId,
        })),
        skipDuplicates: true,
      });
    }
  }

  // Assign Driver if provided
  if (input.driverId) {
    await prisma.userRoute.createMany({
      data: [{ userId: input.driverId, routeId: route.id }],
      skipDuplicates: true,
    });
  }

  return await getCompanyRouteById(companySlug, route.id);
}

export async function updateCompanyRoute(
  companySlug: string,
  routeId: string,
  input: Partial<RouteInput>
): Promise<any> {
  const { company } = await authorizeCompanyAccess(companySlug, [
    Role.SUPERADMIN,
    Role.ADMIN,
    Role.MANAGER,
  ]);

  const existing = await prisma.route.findFirst({
    where: { id: routeId, companyId: company.id },
  });

  if (!existing) {
    throw new Error("Route not found.");
  }

  // Code uniqueness check if changing code
  if (input.code && input.code.trim().toUpperCase() !== existing.code) {
    const code = input.code.trim().toUpperCase();
    const duplicate = await prisma.route.findUnique({
      where: {
        companyId_code: {
          companyId: company.id,
          code,
        },
      },
    });
    if (duplicate) {
      throw new Error("A route with this Code already exists in this company.");
    }
  }

  const updateData: any = {};
  if (input.code !== undefined) updateData.code = input.code.trim().toUpperCase();
  if (input.name !== undefined) updateData.name = input.name.trim();
  if (input.area !== undefined) updateData.area = input.area?.trim() || null;
  if (input.district !== undefined) updateData.district = input.district?.trim() || null;
  if (input.province !== undefined) updateData.province = input.province?.trim() || null;
  if (input.status !== undefined) updateData.status = input.status;
  if (input.primaryRepId !== undefined) updateData.primaryRepId = input.primaryRepId || null;
  if (input.backupRepId !== undefined) updateData.backupRepId = input.backupRepId || null;
  if (input.frequency !== undefined) updateData.frequency = input.frequency;
  if (input.targetCalls !== undefined) updateData.targetCalls = input.targetCalls;
  if (input.startDate !== undefined) updateData.startDate = input.startDate ? new Date(input.startDate) : new Date();
  if (input.endDate !== undefined) updateData.endDate = input.endDate ? new Date(input.endDate) : null;
  if (input.visitDays !== undefined) updateData.visitDays = input.visitDays;
  if (input.description !== undefined) updateData.description = input.description?.trim() || null;

  await prisma.route.update({
    where: { id: routeId },
    data: updateData,
  });

  // Sync Customers if customerIds specified
  if (input.customerIds !== undefined) {
    await prisma.routeCustomer.deleteMany({ where: { routeId } });
    if (input.customerIds.length > 0) {
      const validCustomers = await prisma.customer.findMany({
        where: {
          id: { in: input.customerIds },
          companyId: company.id,
        },
        select: { id: true },
      });
      const validCustomerIds = validCustomers.map((c: { id: string }) => c.id);

      if (validCustomerIds.length > 0) {
        await prisma.routeCustomer.createMany({
          data: validCustomerIds.map((customerId: string) => ({
            routeId,
            customerId,
          })),
          skipDuplicates: true,
        });
      }
    }
  }

  // Sync Driver if driverId specified
  if (input.driverId !== undefined) {
    await prisma.userRoute.deleteMany({ where: { routeId } });
    if (input.driverId) {
      await prisma.userRoute.create({
        data: {
          userId: input.driverId,
          routeId,
        },
      });
    }
  }

  return await getCompanyRouteById(companySlug, routeId);
}

export async function deleteCompanyRoute(companySlug: string, routeId: string) {
  const { company } = await authorizeCompanyAccess(companySlug, [
    Role.SUPERADMIN,
    Role.ADMIN,
    Role.MANAGER,
  ]);

  const existing = await prisma.route.findFirst({
    where: { id: routeId, companyId: company.id },
  });

  if (!existing) {
    throw new Error("Route not found.");
  }

  await prisma.route.delete({
    where: { id: routeId },
  });

  return { success: true, message: "Route deleted successfully." };
}
