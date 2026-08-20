import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { authorizeCompanyAccess } from "@/lib/company-users/authorization";

export async function GET(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
    }>;
  }
) {
  try {
    const { companySlug } = await params;
    const { searchParams } = new URL(request.url);

    const { company } = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
    ]);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 50));
    const search = searchParams.get("search")?.trim().toLowerCase() || "";
    const roleFilter = searchParams.get("role") || "ALL";
    const statusFilter = searchParams.get("status") || "ALL";

    const p = prisma as any;
    const routes = await p.route.findMany({
      where: { companyId: company.id },
      include: {
        primaryRep: {
          select: {
            id: true,
            name: true,
            email: true,
            username: true,
            phone: true,
            role: true,
            isActive: true,
          },
        },
        backupRep: {
          select: {
            id: true,
            name: true,
            email: true,
            username: true,
            phone: true,
            role: true,
            isActive: true,
          },
        },
        userRoutes: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                username: true,
                phone: true,
                role: true,
                isActive: true,
              },
            },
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
      },
      orderBy: { code: "asc" },
    });

    type AssignmentRecord = {
      id: string;
      routeId: string;
      userId: string;
      assignmentType: "PRIMARY" | "BACKUP" | "GENERAL";
      status: "ACTIVE" | "INACTIVE";
      user: any;
      route: {
        id: string;
        code: string;
        name: string;
        area: string | null;
        district: string | null;
        province: string | null;
        status: string;
        frequency: string;
        targetCalls: number;
        startDate: Date | null;
        endDate: Date | null;
        visitDays: string[];
        primaryRep: any;
        backupRep: any;
        primaryDriver: any;
        backupDriver: any;
        customers: any[];
      };
      createdAt: Date;
    };

    const assignments: AssignmentRecord[] = [];

    for (const r of routes) {
      const customersList = (r.routeCustomers || []).map((rc: any) => rc.customer || rc).filter(Boolean);
      const drivers = (r.userRoutes || [])
        .map((ur: any) => ur.user)
        .filter((u: any) => u && u.role === "DRIVER");

      const primaryDriver = drivers[0] || null;
      const backupDriver = drivers[1] || null;

      const routeInfo = {
        id: r.id,
        code: r.code,
        name: r.name,
        area: r.area,
        district: r.district,
        province: r.province,
        status: r.status,
        frequency: r.frequency || "DAILY",
        targetCalls: r.targetCalls || 20,
        startDate: r.startDate,
        endDate: r.endDate,
        visitDays: r.visitDays || ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        primaryRep: r.primaryRep || null,
        backupRep: r.backupRep || null,
        primaryDriver,
        backupDriver,
        customers: customersList,
      };

      // Only create assignment entries when an actual assignment exists
      if (r.primaryRep) {
        assignments.push({
          id: `primary-${r.id}-${r.primaryRep.id}`,
          routeId: r.id,
          userId: r.primaryRep.id,
          assignmentType: "PRIMARY",
          user: r.primaryRep,
          route: routeInfo,
          status: r.primaryRep.isActive && r.status === "ACTIVE" ? "ACTIVE" : "INACTIVE",
          createdAt: r.createdAt,
        });
      }

      if (r.backupRep) {
        assignments.push({
          id: `backup-${r.id}-${r.backupRep.id}`,
          routeId: r.id,
          userId: r.backupRep.id,
          assignmentType: "BACKUP",
          user: r.backupRep,
          route: routeInfo,
          status: r.backupRep.isActive && r.status === "ACTIVE" ? "ACTIVE" : "INACTIVE",
          createdAt: r.createdAt,
        });
      }

      if (primaryDriver) {
        assignments.push({
          id: `driver-primary-${r.id}-${primaryDriver.id}`,
          routeId: r.id,
          userId: primaryDriver.id,
          assignmentType: "GENERAL",
          user: primaryDriver,
          route: routeInfo,
          status: primaryDriver.isActive && r.status === "ACTIVE" ? "ACTIVE" : "INACTIVE",
          createdAt: r.createdAt,
        });
      }

      if (backupDriver) {
        assignments.push({
          id: `driver-backup-${r.id}-${backupDriver.id}`,
          routeId: r.id,
          userId: backupDriver.id,
          assignmentType: "BACKUP",
          user: backupDriver,
          route: routeInfo,
          status: backupDriver.isActive && r.status === "ACTIVE" ? "ACTIVE" : "INACTIVE",
          createdAt: r.createdAt,
        });
      }
    }

    // Apply filtering
    const filtered = assignments.filter((item) => {
      if (search) {
        const uName = (item.user.name || "").toLowerCase();
        const uEmail = (item.user.email || "").toLowerCase();
        const rCode = (item.route.code || "").toLowerCase();
        const rName = (item.route.name || "").toLowerCase();
        const rArea = (item.route.area || "").toLowerCase();
        const match =
          uName.includes(search) ||
          uEmail.includes(search) ||
          rCode.includes(search) ||
          rName.includes(search) ||
          rArea.includes(search);
        if (!match) return false;
      }

      if (roleFilter !== "ALL") {
        if (item.user.role !== roleFilter) {
          return false;
        }
      }

      if (statusFilter !== "ALL") {
        if (item.status !== statusFilter) {
          return false;
        }
      }

      return true;
    });

    const totalAssignments = assignments.length;
    const activeAssignments = assignments.filter((a) => a.status === "ACTIVE").length;
    const repsAssigned = new Set(assignments.filter((a) => a.user.role === "REP").map((a) => a.userId)).size;
    const driversAssigned = new Set(assignments.filter((a) => a.user.role === "DRIVER").map((a) => a.userId)).size;
    const assignedRouteIds = new Set(assignments.map((a) => a.routeId));
    const unassignedRoutes = routes.filter((r: any) => !assignedRouteIds.has(r.id)).length;

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const skip = (page - 1) * limit;
    const paginatedAssignments = filtered.slice(skip, skip + limit);

    return NextResponse.json({
      success: true,
      assignments: paginatedAssignments,
      total,
      page,
      totalPages,
      stats: {
        totalAssignments,
        activeAssignments,
        repsAssigned,
        driversAssigned,
        unassignedRoutes,
      },
    });
  } catch (error) {
    console.error("Fetch route assignments error:", error);
    const message = error instanceof Error ? error.message : "Unable to load route assignments.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
    }>;
  }
) {
  try {
    const { companySlug } = await params;
    const { company } = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
    ]);

    const body = await request.json();
    const {
      routeId,
      primaryRepId,
      backupRepId,
      primaryDriverId,
      backupDriverId,
      frequency = "DAILY",
      targetCalls = 20,
      startDate,
      endDate,
      visitDays,
      customerIds,
    } = body;

    if (!routeId) {
      return NextResponse.json({ error: "Route is required." }, { status: 400 });
    }

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (end < start) {
        return NextResponse.json({ error: "End Date cannot be earlier than Start Date." }, { status: 400 });
      }
    }

    const p = prisma as any;

    // Verify Route belongs to Company
    const route = await p.route.findFirst({
      where: {
        id: routeId,
        companyId: company.id,
      },
    });

    if (!route) {
      return NextResponse.json({ error: "Selected route does not belong to this company." }, { status: 404 });
    }

    // Helper to verify user belongs to company
    const verifyCompanyUser = async (userId: string | null) => {
      if (!userId) return null;
      const cu = await p.companyUser.findUnique({
        where: {
          userId_companyId: {
            userId,
            companyId: company.id,
          },
        },
      });
      return cu ? userId : null;
    };

    const validPrimaryRepId = await verifyCompanyUser(primaryRepId);
    const validBackupRepId = await verifyCompanyUser(backupRepId);
    const validPrimaryDriverId = await verifyCompanyUser(primaryDriverId);
    const validBackupDriverId = await verifyCompanyUser(backupDriverId);

    // Update Route fields
    await p.route.update({
      where: { id: route.id },
      data: {
        primaryRepId: validPrimaryRepId,
        backupRepId: validBackupRepId,
        frequency: frequency || "DAILY",
        targetCalls: Number(targetCalls) || 20,
        startDate: startDate ? new Date(startDate) : new Date(),
        endDate: endDate ? new Date(endDate) : null,
        visitDays: Array.isArray(visitDays) ? visitDays : ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      },
    });

    // Update Drivers in UserRoute
    await p.userRoute.deleteMany({
      where: { routeId: route.id },
    });

    const driverIdsToAssign = [validPrimaryDriverId, validBackupDriverId].filter(Boolean) as string[];

    for (const dId of driverIdsToAssign) {
      await p.userRoute.create({
        data: {
          userId: dId,
          routeId: route.id,
        },
      });
    }

    // Update Customer/Shop assignments for the route if provided
    if (Array.isArray(customerIds)) {
      await p.routeCustomer.deleteMany({
        where: { routeId: route.id },
      });

      if (customerIds.length > 0) {
        // Validate customerIds to ensure they are valid Customer IDs belonging to this company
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
              routeId: route.id,
              customerId: cId,
            })),
            skipDuplicates: true,
          });
        }
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: "Route assignment saved successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Save route assignment error:", error);
    const message = error instanceof Error ? error.message : "Failed to save route assignment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
