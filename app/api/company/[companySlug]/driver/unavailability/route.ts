import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { authorizeCompanyAccess } from "@/lib/company-users/authorization";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ companySlug: string }> }
) {
  try {
    const { companySlug } = await params;

    const access = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
      Role.STAFF,
      Role.REP,
      Role.DRIVER,
    ]);

    const { company, user } = access;
    const body = await request.json();
    const { routeId, date, reason } = body;

    if (!routeId) {
      return NextResponse.json(
        { success: false, error: "Route ID is required." },
        { status: 400 }
      );
    }

    const p = prisma as any;

    // 1. Fetch Route
    const route = await p.route.findFirst({
      where: {
        id: routeId,
        companyId: company.id,
      },
      include: {
        primaryRep: true,
        backupRep: true,
      },
    });

    if (!route) {
      return NextResponse.json(
        { success: false, error: "Route not found for this company." },
        { status: 404 }
      );
    }

    // 2. Verify logged in user is Primary Driver
    if (route.primaryRepId !== user.id) {
      return NextResponse.json(
        {
          success: false,
          error: "You are not the primary driver for this route.",
        },
        { status: 403 }
      );
    }

    // 3. Verify Backup Driver is assigned
    if (!route.backupRepId) {
      return NextResponse.json(
        {
          success: false,
          error: "No backup driver is assigned to this route. Please contact an admin.",
        },
        { status: 400 }
      );
    }

    // 4. Target date parsing (default today)
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    // 5. Create or update DriverDailyUnavailability record
    const existing = await p.driverDailyUnavailability.findFirst({
      where: {
        routeId: route.id,
        driverId: user.id,
        date: targetDate,
      },
    });

    if (!existing) {
      await p.driverDailyUnavailability.create({
        data: {
          companyId: company.id,
          routeId: route.id,
          driverId: user.id,
          date: targetDate,
          reason: reason || "Driver declared unavailable for today",
          status: "UNAVAILABLE",
        },
      });
    }

    return NextResponse.json(
      {
        success: true,
        message: "Availability updated. Your backup driver has been assigned for today.",
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error updating driver daily unavailability:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
