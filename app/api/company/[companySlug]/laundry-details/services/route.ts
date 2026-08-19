import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { authorizeCompanyAccess } from "@/lib/company-users/authorization";

export async function GET(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{ companySlug: string }>;
  }
) {
  try {
    const { companySlug } = await params;
    const access = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
      Role.STAFF,
      Role.CASHIER,
      Role.INVENTORY,
      Role.REP,
      Role.DRIVER,
    ]);

    const { company } = access;
    const p = prisma as any;

    const services = await p.service.findMany({
      where: {
        OR: [{ companyId: company.id }, { companyId: null }],
      },
      orderBy: { serviceName: "asc" },
    });

    return NextResponse.json({ success: true, services });
  } catch (error) {
    console.error("GET services error:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch services.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{ companySlug: string }>;
  }
) {
  try {
    const { companySlug } = await params;
    const access = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
      Role.REP,
    ]);

    const { company } = access;
    const p = prisma as any;

    const body = await request.json();
    const { serviceName, garmentType, includes, suggestedPrice } = body;

    if (!serviceName || !garmentType || !includes || !suggestedPrice) {
      return NextResponse.json(
        { error: "Service name, garment type, includes description, and price are required." },
        { status: 400 }
      );
    }

    const newService = await p.service.create({
      data: {
        companyId: company.id,
        serviceName: String(serviceName).trim(),
        garmentType: String(garmentType).trim(),
        includes: String(includes).trim(),
        suggestedPrice: String(suggestedPrice).trim(),
      },
    });

    return NextResponse.json(
      { success: true, message: "Service package created successfully", service: newService },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST service error:", error);
    const message = error instanceof Error ? error.message : "Failed to create service.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
