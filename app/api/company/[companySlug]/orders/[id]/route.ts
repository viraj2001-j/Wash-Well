import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { authorizeCompanyAccess } from "@/lib/company-users/authorization";

export async function GET(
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
      Role.STAFF,
      Role.CASHIER,
      Role.INVENTORY,
      Role.REP,
      Role.DRIVER,
    ]);

    const { company } = access;
    const p = prisma as any;

    const order = await p.order.findFirst({
      where: {
        id,
        companyId: company.id,
      },
      include: {
        customer: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            process: true,
            service: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error("GET single order error:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch order details.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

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
      Role.STAFF,
      Role.CASHIER,
      Role.INVENTORY,
      Role.REP,
    ]);

    const { company } = access;
    const p = prisma as any;

    const existingOrder = await p.order.findFirst({
      where: {
        id,
        companyId: company.id,
      },
    });

    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const body = await request.json();
    const { status, notes } = body;

    const updateData: any = {};
    if (status) {
      const validStatuses = ["PENDING", "PROCESSING", "READY", "COMPLETED", "CANCELLED"];
      if (!validStatuses.includes(status)) {
        return NextResponse.json({ error: "Invalid order status value." }, { status: 400 });
      }
      updateData.status = status;
    }
    if (notes !== undefined) {
      updateData.notes = notes ? String(notes).trim() : null;
    }

    const updatedOrder = await p.order.update({
      where: { id },
      data: updateData,
      include: {
        customer: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            process: true,
            service: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Order updated successfully.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("PUT order error:", error);
    const message = error instanceof Error ? error.message : "Failed to update order.";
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
      Role.REP,
    ]);

    const { company } = access;
    const p = prisma as any;

    const existingOrder = await p.order.findFirst({
      where: {
        id,
        companyId: company.id,
      },
    });

    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    // Mark as CANCELLED or delete
    const updatedOrder = await p.order.update({
      where: { id },
      data: { status: "CANCELLED" },
    });

    return NextResponse.json({
      success: true,
      message: "Order cancelled successfully.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("DELETE order error:", error);
    const message = error instanceof Error ? error.message : "Failed to cancel order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
