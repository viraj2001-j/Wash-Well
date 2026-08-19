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

    const { company, user, isSuperAdminOverride } = access;
    const userRole = access.companyUser?.role || user.role;
    const isRep = userRole === Role.REP && !isSuperAdminOverride;

    const p = prisma as any;

    const whereClause: any = {
      companyId: company.id,
    };

    // If REP user, restrict orders to those created by the REP or assigned to their customers
    if (isRep) {
      const assignedRoutes = await p.route.findMany({
        where: {
          companyId: company.id,
          OR: [{ primaryRepId: user.id }, { backupRepId: user.id }],
        },
        select: { id: true },
      });
      const routeIds = assignedRoutes.map((r: any) => r.id);

      whereClause.OR = [
        { userId: user.id },
        {
          customer: {
            routeCustomers: {
              some: { routeId: { in: routeIds } },
            },
          },
        },
      ];
    }

    const orders = await p.order.findMany({
      where: whereClause,
      include: {
        customer: {
          select: {
            id: true,
            code: true,
            name: true,
            phone: true,
            city: true,
          },
        },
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
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, orders });
  } catch (error) {
    console.error("GET orders error:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch orders.";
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
      Role.STAFF,
      Role.CASHIER,
      Role.INVENTORY,
      Role.REP,
    ]);

    const { company, user } = access;
    const p = prisma as any;

    const body = await request.json();
    const { customerId, items, notes } = body;

    if (!customerId || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Missing required customerId or empty order items array." },
        { status: 400 }
      );
    }

    // Verify customer belongs to this company
    const customer = await p.customer.findFirst({
      where: {
        id: customerId,
        companyId: company.id,
      },
    });

    if (!customer) {
      return NextResponse.json(
        { error: "Invalid customer selected for this company." },
        { status: 400 }
      );
    }

    let calculatedTotal = 0;
    const formattedOrderItems = items.map((item: any) => {
      const price = Number(item.price) || 0;
      const qty = Number(item.quantity) || 1;
      const subTotal = price * qty;
      calculatedTotal += subTotal;

      return {
        quantity: qty,
        unitPrice: price,
        subTotal,
        processId: item.type === "process" ? Number(item.id) : null,
        serviceId: item.type === "service" ? Number(item.id) : null,
      };
    });

    const newOrder = await p.$transaction(async (tx: any) => {
      return await tx.order.create({
        data: {
          companyId: company.id,
          customerId: customer.id,
          userId: user.id,
          totalAmount: calculatedTotal,
          status: "PENDING",
          notes: notes ? String(notes).trim() : null,
          items: {
            create: formattedOrderItems,
          },
        },
        include: {
          items: {
            include: {
              process: true,
              service: true,
            },
          },
          customer: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    });

    return NextResponse.json(
      { success: true, message: "Order created successfully", order: newOrder },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST order error:", error);
    const message = error instanceof Error ? error.message : "Failed to create order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
