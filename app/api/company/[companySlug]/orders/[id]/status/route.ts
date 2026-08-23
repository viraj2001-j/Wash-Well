import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { authorizeCompanyAccess } from "@/lib/company-users/authorization";
import { calculateOrderTotals } from "@/lib/orders/calculator";

async function ensureFinalizationTablesExist(db: any) {
  try {
    const ddl1 = `
      CREATE TABLE IF NOT EXISTS "ReadyOrderFinalization" (
        "id" TEXT NOT NULL,
        "companyId" TEXT NOT NULL,
        "orderId" TEXT NOT NULL,
        "customerId" TEXT NOT NULL,
        "finalizedByUserId" TEXT NOT NULL,
        "totalWeightKg" DOUBLE PRECISION NOT NULL DEFAULT 0,
        "subTotal" DOUBLE PRECISION NOT NULL DEFAULT 0,
        "additionalCharges" DOUBLE PRECISION NOT NULL DEFAULT 0,
        "discountAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
        "grandTotal" DOUBLE PRECISION NOT NULL DEFAULT 0,
        "notes" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "ReadyOrderFinalization_pkey" PRIMARY KEY ("id")
      );
    `;
    const ddl2 = `
      CREATE TABLE IF NOT EXISTS "ReadyOrderFinalizationItem" (
        "id" TEXT NOT NULL,
        "finalizationId" TEXT NOT NULL,
        "serviceId" INTEGER,
        "processId" INTEGER,
        "itemCategory" TEXT,
        "itemName" TEXT NOT NULL,
        "quantity" INTEGER NOT NULL DEFAULT 1,
        "unitPrice" DOUBLE PRECISION NOT NULL DEFAULT 0,
        "subTotal" DOUBLE PRECISION NOT NULL DEFAULT 0,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "ReadyOrderFinalizationItem_pkey" PRIMARY KEY ("id")
      );
    `;
    const ddlIdx = `
      CREATE UNIQUE INDEX IF NOT EXISTS "ReadyOrderFinalization_orderId_key" ON "ReadyOrderFinalization"("orderId");
      CREATE INDEX IF NOT EXISTS "ReadyOrderFinalization_companyId_idx" ON "ReadyOrderFinalization"("companyId");
      CREATE INDEX IF NOT EXISTS "ReadyOrderFinalization_customerId_idx" ON "ReadyOrderFinalization"("customerId");
      CREATE INDEX IF NOT EXISTS "ReadyOrderFinalization_finalizedByUserId_idx" ON "ReadyOrderFinalization"("finalizedByUserId");
      CREATE INDEX IF NOT EXISTS "ReadyOrderFinalizationItem_finalizationId_idx" ON "ReadyOrderFinalizationItem"("finalizationId");
    `;

    await db.$executeRawUnsafe(ddl1);
    await db.$executeRawUnsafe(ddl2);
    await db.$executeRawUnsafe(ddlIdx);
  } catch (err) {
    console.error("Auto-table creation warning:", err);
  }
}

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
    const { newStatus, totalWeightKg, discountAmount, drivingFee, notes, items, finalizationData } = body;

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

    const db = getDbClient() as any;

    // Ensure database tables exist if database migration was delayed
    if (newStatus === "READY" && finalizationData) {
      await ensureFinalizationTablesExist(db);
    }

    const result = await db.$transaction(async (tx: any) => {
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

      let currentItems = order.items || [];
      let calculatedOrderTotal = order.totalAmount || 0;

      // 2. If new items array is provided, replace order items and compute new total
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

      // 3. Handle ReadyOrderFinalization if marking as READY with finalization details
      if (newStatus === "READY" && finalizationData) {
        const fData = finalizationData;
        const totalWeightKgVal = Number(fData.totalWeightKg || 0);
        const subTotalVal = Number(fData.subTotal || 0);
        const additionalChargesVal = Number(fData.additionalCharges || 0);
        const discountAmountVal = Number(fData.discountAmount || 0);
        const grandTotalVal = Number(
          fData.grandTotal || subTotalVal + additionalChargesVal - discountAmountVal
        );
        const finalNotes = fData.notes || notes || null;

        const finalizationModel = tx.readyOrderFinalization || db.readyOrderFinalization;
        const finalizationItemModel = tx.readyOrderFinalizationItem || db.readyOrderFinalizationItem;

        if (finalizationModel) {
          let existingFinalization = null;
          try {
            existingFinalization = await finalizationModel.findUnique({
              where: { orderId },
            });
          } catch (err: any) {
            console.warn("ReadyOrderFinalization findUnique warning:", err?.message);
          }

          let finalization;
          if (existingFinalization) {
            finalization = await finalizationModel.update({
              where: { orderId },
              data: {
                finalizedByUserId: access.user.id,
                totalWeightKg: totalWeightKgVal,
                subTotal: subTotalVal,
                additionalCharges: additionalChargesVal,
                discountAmount: discountAmountVal,
                grandTotal: grandTotalVal,
                notes: finalNotes,
              },
            });
            if (finalizationItemModel) {
              await finalizationItemModel.deleteMany({
                where: { finalizationId: finalization.id },
              });
            }
          } else {
            finalization = await finalizationModel.create({
              data: {
                companyId: company.id,
                orderId,
                customerId: order.customerId,
                finalizedByUserId: access.user.id,
                totalWeightKg: totalWeightKgVal,
                subTotal: subTotalVal,
                additionalCharges: additionalChargesVal,
                discountAmount: discountAmountVal,
                grandTotal: grandTotalVal,
                notes: finalNotes,
              },
            });
          }

          // Create ReadyOrderFinalizationItem records
          if (Array.isArray(fData.items) && fData.items.length > 0 && finalizationItemModel) {
            for (const item of fData.items) {
              await finalizationItemModel.create({
                data: {
                  finalizationId: finalization.id,
                  serviceId: item.serviceId ? Number(item.serviceId) : null,
                  processId: item.processId ? Number(item.processId) : null,
                  itemCategory: item.itemCategory || null,
                  itemName: item.itemName || "Garment Item",
                  quantity: Math.max(1, Number(item.quantity || 1)),
                  unitPrice: Number(item.unitPrice || 0),
                  subTotal: Number(item.subTotal || 0),
                },
              });
            }
          }
        }

        calculatedOrderTotal = grandTotalVal;
      }

      // 4. Update order status, notes, & total amount
      const updateData: any = {};
      if (newStatus) {
        updateData.status = newStatus;
      }
      if (notes !== undefined) {
        updateData.notes = notes;
      }
      if (
        (Array.isArray(items) && items.length > 0) ||
        (newStatus === "READY" && finalizationData)
      ) {
        updateData.totalAmount = calculatedOrderTotal;
      }

      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: updateData,
      });

      // 5. Create or update Tax Invoice if invoice fields/items passed
      const targetStatus = newStatus || order.status;
      if (
        targetStatus === "ACCEPT" ||
        targetStatus === "PENDING" ||
        targetStatus === "READY" ||
        totalWeightKg !== undefined ||
        discountAmount !== undefined ||
        drivingFee !== undefined ||
        (Array.isArray(items) && items.length > 0)
      ) {
        const weightVal =
          totalWeightKg !== undefined && totalWeightKg !== null
            ? parseFloat(String(totalWeightKg))
            : finalizationData?.totalWeightKg || 0;
        const discount =
          discountAmount !== undefined && discountAmount !== null
            ? parseFloat(String(discountAmount))
            : finalizationData?.discountAmount || 0;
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

        const invoiceGrandTotal = finalizationData?.grandTotal || totals.grandTotal;
        const invoiceSubTotal = finalizationData?.subTotal || totals.subTotal;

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
              subTotal: invoiceSubTotal,
              discountAmount: discount,
              drivingFee: deliveryFee,
              taxAmount: totals.taxAmount,
              grandTotal: invoiceGrandTotal,
              notes: notes || null,
            },
          });
        } else {
          await tx.invoice.update({
            where: { orderId: order.id },
            data: {
              totalWeightKg: weightVal,
              subTotal: invoiceSubTotal,
              discountAmount: discount,
              drivingFee: deliveryFee,
              taxAmount: totals.taxAmount,
              grandTotal: invoiceGrandTotal,
              notes: notes || existingInvoice.notes,
            },
          });
        }
      }

      return updatedOrder;
    });

    return NextResponse.json({ success: true, data: result }, { status: 200 });
  } catch (error: any) {
    console.error("Error updating order status & finalization:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}