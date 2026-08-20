import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { authorizeCompanyAccess } from "@/lib/company-users/authorization";
import { getWorkingDriverForRoute } from "@/lib/driver/get-working-driver";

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
      Role.DRIVER,
      Role.REP,
    ]);

    const { company, user } = access;
    const p = prisma as any;
    const today = new Date();

    const search = searchParams.get("search")?.trim().toLowerCase() || "";
    const statusFilter = searchParams.get("status") || "ALL"; // ALL | PENDING | ACCEPTED

    const isAdminOrManager =
      user.role === Role.SUPERADMIN ||
      user.role === Role.ADMIN ||
      user.role === Role.MANAGER;

    let driverWorkingRouteIds: string[] = [];

    if (!isAdminOrManager) {
      // Find routes assigned to driver
      const assignedRoutesRaw = await p.route.findMany({
        where: {
          companyId: company.id,
          OR: [{ primaryRepId: user.id }, { backupRepId: user.id }],
        },
        select: { id: true },
      });

      for (const r of assignedRoutesRaw) {
        const workingInfo = await getWorkingDriverForRoute(r.id, today);
        if (workingInfo.workingDriverId === user.id) {
          driverWorkingRouteIds.push(r.id);
        }
      }
    }

    // Build query filter for invoices
    const whereClause: any = {
      companyId: company.id,
    };

    if (!isAdminOrManager) {
      whereClause.OR = [
        {
          customer: {
            routeCustomers: {
              some: { routeId: { in: driverWorkingRouteIds } },
            },
          },
        },
        {
          order: {
            userId: user.id,
          },
        },
      ];
    }

    const rawInvoices = await p.invoice.findMany({
      where: whereClause,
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
                  select: { id: true, code: true, name: true },
                },
              },
            },
          },
        },
        order: {
          select: {
            id: true,
            status: true,
            totalAmount: true,
            notes: true,
            createdAt: true,
            userId: true,
            items: {
              include: {
                process: true,
                service: true,
              },
            },
          },
        },
      },
      orderBy: { issuedAt: "desc" },
    });

    const invoiceIds = rawInvoices.map((inv: any) => inv.id);

    // Query driver acceptance records from AuditLog
    const acceptedLogs =
      invoiceIds.length > 0
        ? await p.auditLog.findMany({
            where: {
              companyId: company.id,
              entity: "Invoice",
              entityId: { in: invoiceIds },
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
          })
        : [];

    const acceptedMap = new Map<string, any>();
    acceptedLogs.forEach((log: any) => {
      if (log.entityId && !acceptedMap.has(log.entityId)) {
        acceptedMap.set(log.entityId, log);
      }
    });

    // Map invoices with acceptance details
    const mappedInvoices = rawInvoices.map((inv: any) => {
      const acceptanceLog = acceptedMap.get(inv.id);
      return {
        ...inv,
        driverAcceptanceStatus: acceptanceLog ? "ACCEPTED" : "PENDING",
        driverAcceptedAt: acceptanceLog ? acceptanceLog.createdAt : null,
        driverAcceptedBy: acceptanceLog ? acceptanceLog.actorUser : null,
      };
    });

    // Apply acceptance status filter
    const statusFilteredInvoices = mappedInvoices.filter((inv: any) => {
      if (statusFilter === "ALL") return true;
      if (statusFilter === "ACCEPTED") return inv.driverAcceptanceStatus === "ACCEPTED";
      if (statusFilter === "PENDING") return inv.driverAcceptanceStatus === "PENDING";
      return true;
    });

    // Apply search filter
    const finalInvoices = statusFilteredInvoices.filter((inv: any) => {
      if (!search) return true;
      const invNum = (inv.invoiceNumber || "").toLowerCase();
      const custName = (inv.customer?.name || "").toLowerCase();
      const custCode = (inv.customer?.code || "").toLowerCase();
      const custPhone = (inv.customer?.phone || "").toLowerCase();
      const custCity = (inv.customer?.city || "").toLowerCase();

      return (
        invNum.includes(search) ||
        custName.includes(search) ||
        custCode.includes(search) ||
        custPhone.includes(search) ||
        custCity.includes(search)
      );
    });

    const totalCount = mappedInvoices.length;
    const pendingCount = mappedInvoices.filter(
      (inv: any) => inv.driverAcceptanceStatus !== "ACCEPTED"
    ).length;
    const acceptedCount = mappedInvoices.filter(
      (inv: any) => inv.driverAcceptanceStatus === "ACCEPTED"
    ).length;

    return NextResponse.json({
      success: true,
      invoices: finalInvoices,
      stats: {
        totalCount,
        pendingCount,
        acceptedCount,
      },
    });
  } catch (error) {
    console.error("GET driver invoices error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to fetch driver invoices.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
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
      Role.DRIVER,
      Role.REP,
    ]);

    const { company, user } = access;
    const body = await request.json();
    const { invoiceId, action, paymentMethod, amountPaid, notes } = body;

    if (!invoiceId) {
      return NextResponse.json(
        { error: "Invoice ID is required." },
        { status: 400 }
      );
    }

    const p = prisma as any;
    const today = new Date();

    // 1. Fetch invoice and verify company boundary
    const invoice = await p.invoice.findFirst({
      where: {
        id: invoiceId,
        companyId: company.id,
      },
      include: {
        customer: {
          include: {
            routeCustomers: {
              select: { routeId: true },
            },
          },
        },
        order: true,
      },
    });

    if (!invoice) {
      return NextResponse.json(
        { error: "Invoice not found or does not belong to your company." },
        { status: 404 }
      );
    }

    // 2. Server-side Authorization Check
    const isAdminOrManager =
      user.role === Role.SUPERADMIN ||
      user.role === Role.ADMIN ||
      user.role === Role.MANAGER;

    if (!isAdminOrManager) {
      const customerRouteIds = (invoice.customer?.routeCustomers || []).map(
        (rc: any) => rc.routeId
      );

      let isAuthorizedDriver = false;

      // Check if order belongs directly to user
      if (invoice.order?.userId === user.id) {
        isAuthorizedDriver = true;
      } else if (customerRouteIds.length > 0) {
        // Check if user is working driver for any of customer's routes
        for (const routeId of customerRouteIds) {
          const workingInfo = await getWorkingDriverForRoute(routeId, today);
          if (workingInfo.workingDriverId === user.id) {
            isAuthorizedDriver = true;
            break;
          }
        }
      }

      if (!isAuthorizedDriver) {
        return NextResponse.json(
          { error: "You are not authorized to perform actions on this invoice." },
          { status: 403 }
        );
      }
    }

    // 3. Handle TOGGLE_COLLECTION Action
    if (action === "TOGGLE_COLLECTION") {
      const existingLog = await p.auditLog.findFirst({
        where: {
          companyId: company.id,
          entity: "Invoice",
          entityId: invoiceId,
          description: "DRIVER_ACCEPTED",
        },
      });

      if (existingLog) {
        await p.auditLog.delete({ where: { id: existingLog.id } });
        return NextResponse.json({
          success: true,
          message: "Marked as Uncollected.",
          status: "PENDING",
        });
      } else {
        await p.auditLog.create({
          data: {
            companyId: company.id,
            actorUserId: user.id,
            action: "UPDATE",
            entity: "Invoice",
            entityId: invoiceId,
            description: "DRIVER_ACCEPTED",
            metadata: {
              acceptedAt: new Date().toISOString(),
              acceptedByUserId: user.id,
            },
          },
        });

        if (invoice.order?.status === "PENDING") {
          await p.order.update({
            where: { id: invoice.orderId },
            data: { status: "ACCEPT" },
          });
        }

        return NextResponse.json({
          success: true,
          message: "Marked as Collected.",
          status: "ACCEPTED",
        });
      }
    }

    // 4. Handle MAKE_INVOICE Action
    if (action === "MAKE_INVOICE") {
      const { items, totalWeightKg, discountAmount, drivingFee, notes: invNotes } = body;

      let itemsSubtotal = 0;
      const formattedItems = (items || []).map((it: any) => {
        const qty = Number(it.quantity) || 1;
        const price = Number(it.unitPrice) || 0;
        const sub = qty * price;
        itemsSubtotal += sub;

        return {
          orderId: invoice.orderId,
          serviceId: it.serviceId ? Number(it.serviceId) : null,
          processId: it.processId ? Number(it.processId) : null,
          quantity: qty,
          unitPrice: price,
          subTotal: sub,
        };
      });

      const recalculatedGrandTotal = Math.max(
        0,
        itemsSubtotal - Number(discountAmount || 0) + Number(drivingFee || 0)
      );

      await p.$transaction([
        p.orderItem.deleteMany({ where: { orderId: invoice.orderId } }),
        ...(formattedItems.length > 0
          ? [p.orderItem.createMany({ data: formattedItems })]
          : []),
        p.order.update({
          where: { id: invoice.orderId },
          data: {
            totalAmount: itemsSubtotal,
            notes: invNotes ? String(invNotes).trim() : null,
          },
        }),
        p.invoice.update({
          where: { id: invoice.id },
          data: {
            subTotal: itemsSubtotal,
            totalWeightKg: Number(totalWeightKg || 0),
            discountAmount: Number(discountAmount || 0),
            drivingFee: Number(drivingFee || 0),
            grandTotal: recalculatedGrandTotal,
            notes: invNotes ? String(invNotes).trim() : null,
          },
        }),
      ]);

      if (typeof amountPaid === "number" && amountPaid > 0) {
        await p.payment.create({
          data: {
            companyId: company.id,
            orderId: invoice.orderId,
            customerId: invoice.customerId,
            amount: amountPaid,
            currency: "LKR",
            paymentMethod: paymentMethod || "CASH",
            paymentStatus: "PAID",
            receivedById: user.id,
            notes: "Make Invoice Payment",
          },
        });
      }

      return NextResponse.json({
        success: true,
        message: "Invoice created & saved successfully.",
      });
    }

    // 5. Default COLLECT Action
    if (typeof amountPaid === "number" && amountPaid > 0) {
      await p.payment.create({
        data: {
          companyId: company.id,
          orderId: invoice.orderId,
          customerId: invoice.customerId,
          amount: amountPaid,
          currency: "LKR",
          paymentMethod: paymentMethod || "CASH",
          paymentStatus: "PAID",
          receivedById: user.id,
          notes: notes ? `Driver Collection: ${notes}` : "Driver Collection",
        },
      });
    }

    if (invoice.order?.status === "PENDING") {
      await p.order.update({
        where: { id: invoice.orderId },
        data: { status: "ACCEPT" },
      });
    }

    const existingLog = await p.auditLog.findFirst({
      where: {
        companyId: company.id,
        entity: "Invoice",
        entityId: invoiceId,
        description: "DRIVER_ACCEPTED",
      },
    });

    let acceptanceDate = new Date();

    if (!existingLog) {
      const newLog = await p.auditLog.create({
        data: {
          companyId: company.id,
          actorUserId: user.id,
          action: "UPDATE",
          entity: "Invoice",
          entityId: invoiceId,
          description: "DRIVER_ACCEPTED",
          metadata: {
            acceptedAt: acceptanceDate.toISOString(),
            acceptedByUserId: user.id,
            paymentMethod: paymentMethod || "CASH",
            amountPaid: amountPaid || 0,
            notes: notes || "",
          },
        },
      });
      acceptanceDate = newLog.createdAt;
    } else {
      acceptanceDate = existingLog.createdAt;
    }

    const resultInvoice = {
      ...invoice,
      driverAcceptanceStatus: "ACCEPTED",
      driverAcceptedAt: acceptanceDate,
      driverAcceptedBy: {
        id: user.id,
        name: user.name || user.email,
        email: user.email,
      },
    };

    return NextResponse.json({
      success: true,
      message: "Invoice accepted successfully.",
      invoice: resultInvoice,
    });
  } catch (error) {
    console.error("PATCH accept driver invoice error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to accept invoice.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
