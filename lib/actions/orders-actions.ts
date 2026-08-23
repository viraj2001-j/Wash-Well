"use server";

import prisma from "@/lib/db";
import { OrderStatus, PaymentMethod, AuditAction } from "@/app/generated/prisma/client";
import { revalidatePath } from "next/cache";

/**
 * 1. Create Order Action (REF / Admin)
 */
export async function createOrderAction(formData: {
  companyId: string;
  customerId: string;
  refUserId: string;
  notes?: string;
}) {
  try {
    const customer = await prisma.customer.findUnique({
      where: { id: formData.customerId },
    });

    if (!customer) {
      return { success: false, error: "Customer not found" };
    }

    const order = await prisma.order.create({
      data: {
        companyId: formData.companyId,
        customerId: formData.customerId,
        userId: formData.refUserId,
        status: OrderStatus.PENDING,
        notes: formData.notes || null,
      },
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        companyId: formData.companyId,
        actorUserId: formData.refUserId,
        action: AuditAction.CREATE,
        entity: "Order",
        entityId: order.id,
        description: `Created order for customer ${customer.name}`,
      },
    });

    revalidatePath(`/c/[companySlug]/rep/orders`, "page");
    revalidatePath(`/c/[companySlug]/rep/orders/admin-accept`, "page");
    return { success: true, orderId: order.id };
  } catch (error: any) {
    console.error("createOrderAction error:", error);
    return { success: false, error: error.message || "Failed to create order" };
  }
}

/**
 * 2. Approve Order Action (Admin)
 */
export async function approveOrderAction(
  orderId: string,
  companyId: string,
  adminUserId: string
) {
  try {
    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: OrderStatus.ACCEPT,
      },
    });

    await prisma.auditLog.create({
      data: {
        companyId,
        actorUserId: adminUserId,
        action: AuditAction.UPDATE,
        entity: "Order",
        entityId: order.id,
        description: `Approved order - Status set to ACCEPT`,
      },
    });

    revalidatePath(`/c/[companySlug]/rep/orders/admin-accept`, "page");
    revalidatePath(`/c/[companySlug]/rep/orders`, "page");
    return { success: true };
  } catch (error: any) {
    console.error("approveOrderAction error:", error);
    return { success: false, error: error.message || "Failed to approve order" };
  }
}

/**
 * 3. Reject / Cancel Order Action (Admin)
 */
export async function rejectOrderAction(
  orderId: string,
  companyId: string,
  adminUserId: string,
  reason: string
) {
  try {
    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: OrderStatus.CANCELLED,
        notes: reason ? `Rejected reason: ${reason}` : undefined,
      },
    });

    await prisma.auditLog.create({
      data: {
        companyId,
        actorUserId: adminUserId,
        action: AuditAction.UPDATE,
        entity: "Order",
        entityId: order.id,
        description: `Rejected order. Reason: ${reason}`,
      },
    });

    revalidatePath(`/c/[companySlug]/rep/orders/admin-accept`, "page");
    revalidatePath(`/c/[companySlug]/rep/orders`, "page");
    return { success: true };
  } catch (error: any) {
    console.error("rejectOrderAction error:", error);
    return { success: false, error: error.message || "Failed to reject order" };
  }
}

/**
 * 4. Record Collection Action (Driver / REF)
 */
export async function recordCollectionAction(formData: {
  orderId: string;
  companyId: string;
  collectorUserId: string;
  collectedKg: number;
  itemCounts?: { name: string; qty: number; price?: number }[];
  paymentAmount?: number;
  paymentMethod?: string;
}) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: formData.orderId },
      include: { customer: true },
    });

    if (!order) {
      return { success: false, error: "Order not found" };
    }

    const activeKiloPrice = await prisma.kiloPrice.findFirst({
      where: { companyId: formData.companyId, isActive: true },
      orderBy: { createdAt: "desc" },
    });

    const pricePerKg = activeKiloPrice ? Number(activeKiloPrice.pricePerKg) : 250;
    const kgTotal = formData.collectedKg * pricePerKg;

    let itemsTotal = 0;
    if (formData.itemCounts) {
      itemsTotal = formData.itemCounts.reduce(
        (sum, item) => sum + item.qty * (item.price || 150),
        0
      );
    }

    const totalAmount = kgTotal + itemsTotal;

    // Update order
    await prisma.order.update({
      where: { id: formData.orderId },
      data: {
        status: OrderStatus.PROCESSING,
        totalAmount: totalAmount,
      },
    });

    // Create or update Invoice
    const countInvoices = await prisma.invoice.count({
      where: { companyId: formData.companyId },
    });
    const invoiceNumber = `INV-${1001 + countInvoices}`;

    const invoice = await prisma.invoice.create({
      data: {
        companyId: formData.companyId,
        customerId: order.customerId,
        orderId: order.id,
        invoiceNumber: invoiceNumber,
        totalWeightKg: formData.collectedKg,
        subTotal: totalAmount,
        grandTotal: totalAmount,
      },
    });

    const paidNow = formData.paymentAmount || 0;
    if (paidNow > 0) {
      const countPayments = await prisma.payment.count({
        where: { companyId: formData.companyId },
      });
      const receiptNumber = `PAY-${1001 + countPayments}`;

      let payMethod: PaymentMethod = PaymentMethod.CASH;
      if (formData.paymentMethod === "CARD") payMethod = PaymentMethod.CARD;
      if (formData.paymentMethod === "BANK_TRANSFER") payMethod = PaymentMethod.BANK_TRANSFER;
      if (formData.paymentMethod === "ONLINE") payMethod = PaymentMethod.ONLINE;

      await prisma.payment.create({
        data: {
          companyId: formData.companyId,
          customerId: order.customerId,
          orderId: order.id,
          receiptNumber: receiptNumber,
          amount: paidNow,
          paymentMethod: payMethod,
          paymentDate: new Date(),
          receivedById: formData.collectorUserId,
        },
      });
    }

    await prisma.auditLog.create({
      data: {
        companyId: formData.companyId,
        actorUserId: formData.collectorUserId,
        action: AuditAction.UPDATE,
        entity: "Order",
        entityId: order.id,
        description: `Collected ${formData.collectedKg} KG for order. Total: LKR ${totalAmount}, Paid: LKR ${paidNow}`,
      },
    });

    revalidatePath(`/c/[companySlug]/driver/collect-products`, "page");
    revalidatePath(`/c/[companySlug]/londary-details`, "page");
    return { success: true, invoiceNumber };
  } catch (error: any) {
    console.error("recordCollectionAction error:", error);
    return { success: false, error: error.message || "Failed to record collection" };
  }
}

/**
 * 5. Update Laundry Processing Stage Action
 */
export async function updateProcessingStageAction(
  orderId: string,
  companyId: string,
  userId: string,
  newStage: string
) {
  try {
    let orderStatus: OrderStatus = OrderStatus.PROCESSING;
    if (newStage === "READY") orderStatus = OrderStatus.READY;

    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: orderStatus,
      },
    });

    await prisma.auditLog.create({
      data: {
        companyId,
        actorUserId: userId,
        action: AuditAction.UPDATE,
        entity: "Order",
        entityId: order.id,
        description: `Advanced laundry processing stage to ${newStage}`,
      },
    });

    revalidatePath(`/c/[companySlug]/londary-details`, "page");
    revalidatePath(`/c/[companySlug]/driver/deliver-products`, "page");
    return { success: true };
  } catch (error: any) {
    console.error("updateProcessingStageAction error:", error);
    return { success: false, error: error.message || "Failed to update processing stage" };
  }
}

/**
 * 6. Dispatch Delivery Order Action
 */
export async function dispatchDeliveryAction(
  orderId: string,
  companyId: string,
  driverUserId: string
) {
  try {
    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: OrderStatus.READY,
      },
    });

    await prisma.auditLog.create({
      data: {
        companyId,
        actorUserId: driverUserId,
        action: AuditAction.UPDATE,
        entity: "Order",
        entityId: order.id,
        description: `Dispatched order for delivery`,
      },
    });

    revalidatePath(`/c/[companySlug]/driver/deliver-products`, "page");
    return { success: true };
  } catch (error: any) {
    console.error("dispatchDeliveryAction error:", error);
    return { success: false, error: error.message || "Failed to dispatch delivery" };
  }
}

/**
 * 7. Confirm Delivery Action
 */
export async function confirmDeliveryAction(formData: {
  orderId: string;
  companyId: string;
  driverUserId: string;
  collectedBalance?: number;
  paymentMethod?: string;
  notes?: string;
}) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: formData.orderId },
      include: { invoices: true },
    });

    if (!order) {
      return { success: false, error: "Order not found" };
    }

    if (formData.collectedBalance && formData.collectedBalance > 0) {
      const countPayments = await prisma.payment.count({
        where: { companyId: formData.companyId },
      });
      const receiptNumber = `PAY-${1001 + countPayments}`;

      let payMethod: PaymentMethod = PaymentMethod.CASH;
      if (formData.paymentMethod === "CARD") payMethod = PaymentMethod.CARD;
      if (formData.paymentMethod === "BANK_TRANSFER") payMethod = PaymentMethod.BANK_TRANSFER;
      if (formData.paymentMethod === "ONLINE") payMethod = PaymentMethod.ONLINE;

      await prisma.payment.create({
        data: {
          companyId: formData.companyId,
          customerId: order.customerId,
          orderId: order.id,
          receiptNumber: receiptNumber,
          amount: formData.collectedBalance,
          paymentMethod: payMethod,
          paymentDate: new Date(),
          receivedById: formData.driverUserId,
          notes: "Collected on delivery",
        },
      });
    }

    // Mark order COMPLETED
    await prisma.order.update({
      where: { id: formData.orderId },
      data: {
        status: OrderStatus.COMPLETED,
      },
    });

    await prisma.auditLog.create({
      data: {
        companyId: formData.companyId,
        actorUserId: formData.driverUserId,
        action: AuditAction.UPDATE,
        entity: "Order",
        entityId: order.id,
        description: `Confirmed delivery for order.`,
      },
    });

    revalidatePath(`/c/[companySlug]/driver/deliver-products`, "page");
    return { success: true };
  } catch (error: any) {
    console.error("confirmDeliveryAction error:", error);
    return { success: false, error: error.message || "Failed to confirm delivery" };
  }
}
