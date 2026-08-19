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

    const processes = await p.process.findMany({
      where: {
        OR: [{ companyId: company.id }, { companyId: null }],
      },
      orderBy: { category: "asc" },
    });

    return NextResponse.json({ success: true, processes });
  } catch (error) {
    console.error("GET processes error:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch processes.";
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
    const { processName, category, description, suggestedPrice } = body;

    if (!processName || !category || suggestedPrice === undefined || suggestedPrice === null) {
      return NextResponse.json(
        { error: "Process name, category, and suggested price are required." },
        { status: 400 }
      );
    }

    const priceNum = Number(suggestedPrice);
    if (isNaN(priceNum) || priceNum < 0) {
      return NextResponse.json(
        { error: "Suggested price must be a non-negative number." },
        { status: 400 }
      );
    }

    const newProcess = await p.process.create({
      data: {
        companyId: company.id,
        processName: String(processName).trim(),
        category: String(category).trim(),
        description: description ? String(description).trim() : "",
        suggestedPrice: priceNum,
      },
    });

    return NextResponse.json(
      { success: true, message: "Process created successfully", process: newProcess },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST process error:", error);
    const message = error instanceof Error ? error.message : "Failed to create process.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
