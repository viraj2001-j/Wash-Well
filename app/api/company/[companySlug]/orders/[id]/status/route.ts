import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { authorizeCompanyAccess } from "@/lib/company-users/authorization";
import { calculateOrderTotals } from "@/lib/orders/calculator";

export async function PATCH(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
      id: string;
    }>;
  }
) {
  try {
    const { companySlug, id: orderId } = await params;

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
    const body = await request.json();
    const { newStatus, totalWeightKg, discountAmount, drivingFee, notes, items } = body;

    const validStatuses = [
      "PENDING",
      "ACCEPT",
      "PROCESSING",
      "READY",
      "COMPLETED",
      "CANCELLED",
    ];

    if (newStatus && !validStatuses.includes(newStatus)) {
      return NextResponse.json(
        { success: false, error: "Invalid status provided." },
        { status: 400 }
      );
    }

    const p = prisma as any;

    const result = await p.$transaction(async (tx: any) => {
      // 1. Fetch order with items and customer scoped by companyId
      const order = await tx.order.findFirst({
        where: {
          id: orderId,
          companyId: company.id,
        },
        include: {
          items: true,
          customer: true,
          invoices: true,
        },
      });

      if (!order) {
        throw new Error("Order not found or does not belong to this company.");
      }

      // 2. If new items array is provided, replace order items and compute new total
      let currentItems = order.items || [];
      let calculatedOrderTotal = order.totalAmount || 0;

      if (Array.isArray(items) && items.length > 0) {
        await tx.orderItem.deleteMany({ where: { orderId } });

        currentItems = [];
        calculatedOrderTotal = 0;

        for (const item of items) {
          const qty = Math.max(1, Number(item.quantity || 1));
          const uPrice = Number(item.unitPrice || 0);
          const subTot = Number(item.subTotal || qty * uPrice);
          calculatedOrderTotal += subTot;

          const createdItem = await tx.orderItem.create({
            data: {
              orderId,
              serviceId: item.serviceId ? Number(item.serviceId) : null,
              processId: item.processId ? Number(item.processId) : null,
              quantity: qty,
              unitPrice: uPrice,
              subTotal: subTot,
            },
          });
          currentItems.push(createdItem);
        }
      }

      // 3. Update order status, notes, & total amount
      const updateData: any = {};
      if (newStatus) {
        updateData.status = newStatus;
      }
      if (notes !== undefined) {
        updateData.notes = notes;
      }
      if (Array.isArray(items) && items.length > 0) {
        updateData.totalAmount = calculatedOrderTotal;
      }

      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: updateData,
      });

      // 4. Create or update Tax Invoice if status is ACCEPT or invoice fields/items passed
      const targetStatus = newStatus || order.status;
      if (
        targetStatus === "ACCEPT" ||
        targetStatus === "PENDING" ||
        totalWeightKg !== undefined ||
        discountAmount !== undefined ||
        drivingFee !== undefined ||
        (Array.isArray(items) && items.length > 0)
      ) {
        const weightVal =
          totalWeightKg !== undefined && totalWeightKg !== null
            ? parseFloat(String(totalWeightKg))
            : 0;
        const discount =
          discountAmount !== undefined && discountAmount !== null
            ? parseFloat(String(discountAmount))
            : 0;
        const deliveryFee =
          drivingFee !== undefined && drivingFee !== null
            ? parseFloat(String(drivingFee))
            : 0;

        const totals = calculateOrderTotals({
          items: currentItems,
          totalWeightKg: weightVal,
          discountAmount: discount,
          drivingFee: deliveryFee,
        });

        const existingInvoice = await tx.invoice.findUnique({
          where: { orderId: order.id },
        });

        if (!existingInvoice) {
          const invoiceNumber = `INV-${Math.floor(100000 + Math.random() * 900000)}`;
          await tx.invoice.create({
            data: {
              companyId: company.id,
              orderId: order.id,
              customerId: order.customerId,
              invoiceNumber,
              totalWeightKg: weightVal,
              subTotal: totals.subTotal,
              discountAmount: totals.discountAmount,
              drivingFee: totals.drivingFee,
              taxAmount: totals.taxAmount,
              grandTotal: totals.grandTotal,
              notes: notes || null,
            },
          });
        } else {
          await tx.invoice.update({
            where: { orderId: order.id },
            data: {
              totalWeightKg: weightVal,
              subTotal: totals.subTotal,
              discountAmount: totals.discountAmount,
              drivingFee: totals.drivingFee,
              taxAmount: totals.taxAmount,
              grandTotal: totals.grandTotal,
              notes: notes || existingInvoice.notes,
            },
          });
        }
      }

      return updatedOrder;
    });

    return NextResponse.json({ success: true, data: result }, { status: 200 });
  } catch (error: any) {
    console.error("Error updating order status & items:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}