import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { authorizeCompanyAccess } from "@/lib/company-users/authorization";

export async function PUT(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{ companySlug: string; id: string }>;
  }
) {
  try {
    const { companySlug, id } = await params;
    const access = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
      Role.REP,
    ]);

    const { company } = access;
    const p = prisma as any;
    const serviceId = parseInt(id, 10);

    if (isNaN(serviceId)) {
      return NextResponse.json({ error: "Invalid service ID." }, { status: 400 });
    }

    const existingService = await p.service.findFirst({
      where: { id: serviceId, companyId: company.id },
    });

    if (!existingService) {
      return NextResponse.json({ error: "Service package not found or does not belong to this company." }, { status: 404 });
    }

    const body = await request.json();
    const { serviceName, garmentType, includes, suggestedPrice } = body;

    const updateData: any = {};
    if (serviceName) updateData.serviceName = String(serviceName).trim();
    if (garmentType) updateData.garmentType = String(garmentType).trim();
    if (includes) updateData.includes = String(includes).trim();
    if (suggestedPrice) updateData.suggestedPrice = String(suggestedPrice).trim();

    const updatedService = await p.service.update({
      where: { id: serviceId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "Service package updated successfully",
      service: updatedService,
    });
  } catch (error) {
    console.error("PUT service error:", error);
    const message = error instanceof Error ? error.message : "Failed to update service.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{ companySlug: string; id: string }>;
  }
) {
  try {
    const { companySlug, id } = await params;
    const access = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
    ]);

    const { company } = access;
    const p = prisma as any;
    const serviceId = parseInt(id, 10);

    if (isNaN(serviceId)) {
      return NextResponse.json({ error: "Invalid service ID." }, { status: 400 });
    }

    const existingService = await p.service.findFirst({
      where: { id: serviceId, companyId: company.id },
    });

    if (!existingService) {
      return NextResponse.json({ error: "Service package not found or does not belong to this company." }, { status: 404 });
    }

    await p.service.delete({
      where: { id: serviceId },
    });

    return NextResponse.json({
      success: true,
      message: "Service package deleted successfully",
    });
  } catch (error) {
    console.error("DELETE service error:", error);
    const message = error instanceof Error ? error.message : "Failed to delete service package.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
