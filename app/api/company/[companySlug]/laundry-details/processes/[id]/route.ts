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
    const processId = parseInt(id, 10);

    if (isNaN(processId)) {
      return NextResponse.json({ error: "Invalid process ID." }, { status: 400 });
    }

    const existingProcess = await p.process.findFirst({
      where: { id: processId, companyId: company.id },
    });

    if (!existingProcess) {
      return NextResponse.json({ error: "Process record not found or does not belong to this company." }, { status: 404 });
    }

    const body = await request.json();
    const { processName, category, description, suggestedPrice } = body;

    const updateData: any = {};
    if (processName) updateData.processName = String(processName).trim();
    if (category) updateData.category = String(category).trim();
    if (description !== undefined) updateData.description = String(description).trim();
    if (suggestedPrice !== undefined) {
      const priceNum = Number(suggestedPrice);
      if (isNaN(priceNum) || priceNum < 0) {
        return NextResponse.json({ error: "Price must be a valid non-negative number." }, { status: 400 });
      }
      updateData.suggestedPrice = priceNum;
    }

    const updatedProcess = await p.process.update({
      where: { id: processId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "Process updated successfully",
      process: updatedProcess,
    });
  } catch (error) {
    console.error("PUT process error:", error);
    const message = error instanceof Error ? error.message : "Failed to update process.";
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
    const processId = parseInt(id, 10);

    if (isNaN(processId)) {
      return NextResponse.json({ error: "Invalid process ID." }, { status: 400 });
    }

    const existingProcess = await p.process.findFirst({
      where: { id: processId, companyId: company.id },
    });

    if (!existingProcess) {
      return NextResponse.json({ error: "Process record not found or does not belong to this company." }, { status: 404 });
    }

    await p.process.delete({
      where: { id: processId },
    });

    return NextResponse.json({
      success: true,
      message: "Process deleted successfully",
    });
  } catch (error) {
    console.error("DELETE process error:", error);
    const message = error instanceof Error ? error.message : "Failed to delete process.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
