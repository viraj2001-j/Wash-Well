"use server";

import prisma from "@/lib/db";
import { AuditAction, PaymentMethod } from "@/app/generated/prisma/client";
import { revalidatePath } from "next/cache";

/**
 * 1. Create Customer Action
 */
export async function createCustomerAction(formData: {
  companyId: string;
  name: string;
  ownerName?: string;
  businessType?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  routeId?: string;
  creatorUserId?: string;
}) {
  try {
    const count = await prisma.customer.count({
      where: { companyId: formData.companyId },
    });
    const code = `CUST-${1001 + count}`;

    const customer = await prisma.customer.create({
      data: {
        companyId: formData.companyId,
        code,
        name: formData.name,
        ownerName: formData.ownerName || null,
        businessType: formData.businessType || "Retail",
        phone: formData.phone || null,
        email: formData.email || null,
        address: formData.address || null,
        city: formData.city || null,
        latitude: formData.latitude || null,
        longitude: formData.longitude || null,
      },
    });

    if (formData.routeId) {
      await prisma.routeCustomer.create({
        data: {
          routeId: formData.routeId,
          customerId: customer.id,
        },
      });
    }

    await prisma.auditLog.create({
      data: {
        companyId: formData.companyId,
        actorUserId: formData.creatorUserId || null,
        action: AuditAction.CREATE,
        entity: "Customer",
        entityId: customer.id,
        description: `Created customer ${customer.name} (${code})`,
      },
    });

    revalidatePath(`/c/[companySlug]/retail-shops`, "page");
    revalidatePath(`/c/[companySlug]/rep/customers`, "page");
    return { success: true, customerId: customer.id, code };
  } catch (error: any) {
    console.error("createCustomerAction error:", error);
    return { success: false, error: error.message || "Failed to create customer" };
  }
}

/**
 * 2. Record Customer Visit Action (REF)
 */
export async function recordCustomerVisitAction(formData: {
  companyId: string;
  customerId: string;
  refUserId: string;
  visitType: string;
  outcome: string;
  purpose?: string;
  notes?: string;
  createdOrderId?: string;
  latitude?: number;
  longitude?: number;
}) {
  try {
    const visit = await prisma.customerVisit.create({
      data: {
        companyId: formData.companyId,
        customerId: formData.customerId,
        refUserId: formData.refUserId,
        visitType: formData.visitType,
        outcome: formData.outcome,
        purpose: formData.purpose || null,
        notes: formData.notes || null,
        createdOrderId: formData.createdOrderId || null,
        latitude: formData.latitude || null,
        longitude: formData.longitude || null,
      },
    });

    await prisma.auditLog.create({
      data: {
        companyId: formData.companyId,
        actorUserId: formData.refUserId,
        action: AuditAction.CREATE,
        entity: "CustomerVisit",
        entityId: visit.id,
        description: `Recorded customer visit (${formData.visitType} - ${formData.outcome})`,
      },
    });

    revalidatePath(`/c/[companySlug]/rep/visits`, "page");
    revalidatePath(`/c/[companySlug]/rep/todays-route`, "page");
    return { success: true, visitId: visit.id };
  } catch (error: any) {
    console.error("recordCustomerVisitAction error:", error);
    return { success: false, error: error.message || "Failed to record customer visit" };
  }
}

/**
 * 3. Record Payment Action
 */
export async function recordPaymentAction(formData: {
  companyId: string;
  invoiceId: string;
  customerId: string;
  amount: number;
  paymentMethod: string;
  reference?: string;
  notes?: string;
  receivedByUserId?: string;
}) {
  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id: formData.invoiceId },
    });

    if (!invoice) {
      return { success: false, error: "Invoice not found" };
    }

    const countPayments = await prisma.payment.count({
      where: { companyId: formData.companyId },
    });
    const receiptNumber = `PAY-${1001 + countPayments}`;

    let payMethod: PaymentMethod = PaymentMethod.CASH;
    if (formData.paymentMethod === "CARD") payMethod = PaymentMethod.CARD;
    if (formData.paymentMethod === "BANK_TRANSFER") payMethod = PaymentMethod.BANK_TRANSFER;
    if (formData.paymentMethod === "ONLINE") payMethod = PaymentMethod.ONLINE;

    const payment = await prisma.payment.create({
      data: {
        companyId: formData.companyId,
        customerId: formData.customerId,
        orderId: invoice.orderId,
        receiptNumber: receiptNumber,
        amount: formData.amount,
        paymentMethod: payMethod,
        paymentDate: new Date(),
        transactionReference: formData.reference || null,
        notes: formData.notes || null,
        receivedById: formData.receivedByUserId || null,
      },
    });

    await prisma.auditLog.create({
      data: {
        companyId: formData.companyId,
        actorUserId: formData.receivedByUserId || null,
        action: AuditAction.CREATE,
        entity: "Payment",
        entityId: payment.id,
        description: `Recorded payment of LKR ${formData.amount} via ${formData.paymentMethod}`,
      },
    });

    revalidatePath(`/c/[companySlug]/billing/payments`, "page");
    revalidatePath(`/c/[companySlug]/billing/outstanding`, "page");
    revalidatePath(`/c/[companySlug]/driver/invoices`, "page");
    return { success: true, receiptNumber };
  } catch (error: any) {
    console.error("recordPaymentAction error:", error);
    return { success: false, error: error.message || "Failed to record payment" };
  }
}
