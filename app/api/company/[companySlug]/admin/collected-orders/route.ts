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
    const { searchParams } = new URL(request.url);

    const access = await authorizeCompanyAccess(companySlug, [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
    ]);

    const { company } = access;
    const p = prisma as any;

    const search = searchParams.get("search")?.trim().toLowerCase() || "";

    // 1. Query AuditLogs for driver collection events in this company
    const collectionLogs = await p.auditLog.findMany({
      where: {
        companyId: company.id,
        entity: "Invoice",
        description: "DRIVER_ACCEPTED",
      },
      include: {
        actorUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    if (collectionLogs.length === 0) {
      return NextResponse.json({
        success: true,
        collectedOrders: [],
        stats: {
          totalCollectedCount: 0,
          totalCollectedAmount: 0,
          collectedTodayCount: 0,
        },
      });
    }

    const invoiceIds = collectionLogs.map((log: any) => log.entityId).filter(Boolean);

    // 2. Query invoices matching collection events
    const invoices = await p.invoice.findMany({
      where: {
        id: { in: invoiceIds },
        companyId: company.id,
      },
      include: {
        customer: {
          select: {
            id: true,
            code: true,
            name: true,
            phone: true,
            address: true,
            city: true,
            routeCustomers: {
              include: {
                route: {
                  select: { id: true, code: true, name: true, primaryRep: true },
                },
              },
            },
          },
        },
        order: {
          include: {
            items: {
              include: {
                process: true,
                service: true,
              },
            },
            receivedPayments: true,
          },
        },
      },
      orderBy: { issuedAt: "desc" },
    });

    const invoiceMap = new Map<string, any>();
    invoices.forEach((inv: any) => invoiceMap.set(inv.id, inv));

    // Combine audit logs with invoice and order data
    const collectedOrders = collectionLogs
      .map((log: any) => {
        const inv = invoiceMap.get(log.entityId);
        if (!inv) return null;

        const metadata = log.metadata || {};

        return {
          ...inv,
          collectedAt: log.createdAt,
          collectedByDriver: log.actorUser,
          collectionNotes: metadata.notes || "",
          paymentMethod: metadata.paymentMethod || "CASH",
          amountPaidAtCollection: metadata.amountPaid || 0,
        };
      })
      .filter(Boolean);

    // Apply search filtering
    const filteredOrders = collectedOrders.filter((item: any) => {
      if (!search) return true;
      const invNum = (item.invoiceNumber || "").toLowerCase();
      const orderCode = (item.order?.code || item.order?.id || "").toLowerCase();
      const custName = (item.customer?.name || "").toLowerCase();
      const custCode = (item.customer?.code || "").toLowerCase();
      const custPhone = (item.customer?.phone || "").toLowerCase();
      const driverName = (item.collectedByDriver?.name || item.collectedByDriver?.email || "").toLowerCase();

      return (
        invNum.includes(search) ||
        orderCode.includes(search) ||
        custName.includes(search) ||
        custCode.includes(search) ||
        custPhone.includes(search) ||
        driverName.includes(search)
      );
    });

    const todayStr = new Date().toISOString().split("T")[0];
    const totalCollectedCount = filteredOrders.length;
    const totalCollectedAmount = filteredOrders.reduce(
      (sum: number, item: any) => sum + Number(item.grandTotal || 0),
      0
    );
    const collectedTodayCount = filteredOrders.filter((item: any) => {
      const itemDate = new Date(item.collectedAt).toISOString().split("T")[0];
      return itemDate === todayStr;
    }).length;

    return NextResponse.json({
      success: true,
      collectedOrders: filteredOrders,
      stats: {
        totalCollectedCount,
        totalCollectedAmount,
        collectedTodayCount,
      },
    });
  } catch (error) {
    console.error("GET admin collected orders error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to fetch collected orders.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
