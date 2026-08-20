import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { authorizeCompanyAccess } from "@/lib/company-users/authorization";

async function resolveRouteId(p: any, id: string, companyId: string): Promise<string | null> {
  if (id.startsWith("primary-") || id.startsWith("backup-") || id.startsWith("driver-")) {
    const parts = id.split("-");
    return parts.length >= 3 ? parts.slice(1, -1).join("-") : parts[1];
  }

  // 1. Check if id is a Route ID directly
  const routeCheck = await p.route.findFirst({
    where: { id, companyId },
    select: { id: true },
  });
  if (routeCheck) return routeCheck.id;

  // 2. Check if id is a UserRoute ID
  const userRoute = await p.userRoute.findUnique({
    where: { id },
    select: { routeId: true },
  });
  if (userRoute) return userRoute.routeId;

  return null;
}

export async function DELETE(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
      id: string;
    }>;
  }
) {
  try {
    const { companySlug, id } = await params;
    const { company } = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
    ]);

    const p = prisma as any;
    const routeId = await resolveRouteId(p, id, company.id);

    if (routeId) {
      const route = await p.route.findFirst({
        where: { id: routeId, companyId: company.id },
      });

      if (route) {
        // Clear route assignments
        await p.route.update({
          where: { id: routeId },
          data: {
            primaryRepId: null,
            backupRepId: null,
          },
        });

        await p.userRoute.deleteMany({
          where: { routeId },
        });

        await p.routeCustomer.deleteMany({
          where: { routeId },
        });
      }
    } else {
      return NextResponse.json({ error: "Route assignment not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Route assignment removed successfully.",
    });
  } catch (error) {
    console.error("Delete route assignment error:", error);
    const message = error instanceof Error ? error.message : "Failed to remove route assignment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PUT(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
      id: string;
    }>;
  }
) {
  try {
    const { companySlug, id } = await params;
    const { company } = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
    ]);

    const body = await request.json();
    const {
      primaryRepId,
      backupRepId,
      primaryDriverId,
      backupDriverId,
      status,
      frequency,
      targetCalls,
      startDate,
      endDate,
      visitDays,
      customerIds,
    } = body;
    const p = prisma as any;

    const routeIdToUpdate = await resolveRouteId(p, id, company.id);

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (end < start) {
        return NextResponse.json({ error: "End Date cannot be earlier than Start Date." }, { status: 400 });
      }
    }

    if (routeIdToUpdate) {
      const route = await p.route.findFirst({
        where: { id: routeIdToUpdate, companyId: company.id },
      });

      if (route) {
        const updateData: any = {};
        if (status) updateData.status = status === "ACTIVE" ? "ACTIVE" : "INACTIVE";
        if (primaryRepId !== undefined) updateData.primaryRepId = primaryRepId || null;
        if (backupRepId !== undefined) updateData.backupRepId = backupRepId || null;
        if (frequency) updateData.frequency = frequency;
        if (targetCalls !== undefined && targetCalls !== null && !isNaN(Number(targetCalls))) {
          updateData.targetCalls = Number(targetCalls);
        }
        if (startDate) updateData.startDate = new Date(startDate);
        if (endDate !== undefined) updateData.endDate = endDate ? new Date(endDate) : null;
        if (Array.isArray(visitDays)) updateData.visitDays = visitDays;

        if (Object.keys(updateData).length > 0) {
          await p.route.update({
            where: { id: routeIdToUpdate },
            data: updateData,
          });
        }

        // Sync drivers
        if (primaryDriverId !== undefined || backupDriverId !== undefined) {
          await p.userRoute.deleteMany({
            where: { routeId: routeIdToUpdate },
          });

          const driversToAssign = [primaryDriverId, backupDriverId].filter(Boolean) as string[];
          for (const dId of driversToAssign) {
            await p.userRoute.create({
              data: {
                userId: dId,
                routeId: routeIdToUpdate,
              },
            });
          }
        }

        // Sync customers
        if (Array.isArray(customerIds)) {
          await p.routeCustomer.deleteMany({
            where: { routeId: routeIdToUpdate },
          });

          if (customerIds.length > 0) {
            const validCustomers = await p.customer.findMany({
              where: {
                id: { in: customerIds },
                companyId: company.id,
              },
              select: { id: true },
            });
            const validCustomerIds = validCustomers.map((c: any) => c.id);

            if (validCustomerIds.length > 0) {
              await p.routeCustomer.createMany({
                data: validCustomerIds.map((cId: string) => ({
                  routeId: routeIdToUpdate,
                  customerId: cId,
                })),
                skipDuplicates: true,
              });
            }
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: "Route assignment updated successfully.",
    });
  } catch (error) {
    console.error("Update route assignment error:", error);
    const message = error instanceof Error ? error.message : "Failed to update route assignment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
