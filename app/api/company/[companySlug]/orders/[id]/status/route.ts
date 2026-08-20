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
    ]);

    const { company } = access;
    const body = await request.json();
    const { newStatus, totalWeightKg, discountAmount, drivingFee, notes } = body;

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

      // 2. Update status if provided
      const updateData: any = {};
      if (newStatus) {
        updateData.status = newStatus;
      }

      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: updateData,
      });

      // 3. Create or update Tax Invoice if status is ACCEPT or invoice fields passed
      const targetStatus = newStatus || order.status;
      if (
        targetStatus === "ACCEPT" ||
        totalWeightKg !== undefined ||
        discountAmount !== undefined ||
        drivingFee !== undefined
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
          items: order.items || [],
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
    console.error("Error updating order status & invoice:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}