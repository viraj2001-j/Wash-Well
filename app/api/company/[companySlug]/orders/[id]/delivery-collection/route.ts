import { NextRequest, NextResponse } from "next/server";
import { getDbClient } from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { authorizeCompanyAccess } from "@/lib/company-users/authorization";
import { getWorkingDriverForRoute } from "@/lib/driver/get-working-driver";

export async function POST(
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

    const { company, user } = access;
    const isFieldDriver = user.role === Role.DRIVER || user.role === Role.REP;
    const body = await request.json();

    const {
      amountPaid = 0,
      paymentMethod = "CASH",
      transactionReference = "",
      deliveryNotes = "",
      receivedByPerson = "",
      newStatus = "COMPLETED",
    } = body;

    // Validate payment method if amount paid > 0
    const validMethods = ["CASH", "CARD", "BANK_TRANSFER", "ONLINE"];
    if (amountPaid > 0 && !validMethods.includes(paymentMethod)) {
      return NextResponse.json(
        { success: false, error: "Invalid payment method provided." },
        { status: 400 }
      );
    }

    const validStatuses = ["READY", "OUT_FOR_DELIVERY", "COMPLETED"];
    if (newStatus && !validStatuses.includes(newStatus)) {
      return NextResponse.json(
        { success: false, error: "Invalid order delivery status." },
        { status: 400 }
      );
    }

    const db = getDbClient() as any;
    const today = new Date();

    // Fetch existing order with customer, invoices, payments, finalization
    const existingOrder = await db.order.findFirst({
      where: {
        id: orderId,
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
        invoices: true,
        receivedPayments: true,
        readyOrderFinalization: {
          include: { items: true },
        },
      },
    });

    if (!existingOrder) {
      return NextResponse.json(
        { success: false, error: "Order not found or does not belong to your company." },
        { status: 404 }
      );
    }

    // Driver Route Authorization Scoping
    if (isFieldDriver) {
      const customerRouteIds = (existingOrder.customer?.routeCustomers || []).map(
        (rc: any) => rc.routeId
      );

      let isAuthorizedDriver = false;
      if (existingOrder.userId === user.id) {
        isAuthorizedDriver = true;
      } else if (customerRouteIds.length > 0) {
        for (const routeId of customerRouteIds) {
          const workingDriverId = await getWorkingDriverForRoute(routeId, today);
          if (workingDriverId === user.id) {
            isAuthorizedDriver = true;
            break;
          }
        }
      }

      if (!isAuthorizedDriver) {
        return NextResponse.json(
          {
            success: false,
            error: "You are not authorized to perform delivery actions for this customer route.",
          },
          { status: 403 }
        );
      }
    }

    // Determine finalized invoice total
    const invoice = existingOrder.invoices?.[0];
    const finalization = existingOrder.readyOrderFinalization;
    const grandTotal = Number(
      invoice?.grandTotal || finalization?.grandTotal || existingOrder.totalAmount || 0
    );

    // Calculate previous payments
    const previousPayments = existingOrder.receivedPayments || [];
    const prevPaidSum = previousPayments.reduce(
      (sum: number, p: any) =>
        p.paymentStatus !== "REFUNDED" ? sum + Number(p.amount || 0) : sum,
      0
    );

    const pendingBalance = Math.max(0, grandTotal - prevPaidSum);
    const collectAmountVal = Number(amountPaid) || 0;

    if (collectAmountVal < 0) {
      return NextResponse.json(
        { success: false, error: "Payment amount cannot be negative." },
        { status: 400 }
      );
    }

    // Strict Validation: Cannot collect more than remaining balance
    if (collectAmountVal > pendingBalance + 0.01) {
      return NextResponse.json(
        {
          success: false,
          error: `Payment amount (Rs. ${collectAmountVal.toFixed(
            2
          )}) cannot exceed pending balance (Rs. ${pendingBalance.toFixed(2)}).`,
        },
        { status: 400 }
      );
    }

    // Execute atomic transaction
    const result = await db.$transaction(async (tx: any) => {
      let createdPayment = null;

      // 1. Create Payment record if collecting funds
      if (collectAmountVal > 0) {
        createdPayment = await tx.payment.create({
          data: {
            companyId: company.id,
            orderId: existingOrder.id,
            customerId: existingOrder.customerId,
            amount: collectAmountVal,
            currency: "LKR",
            paymentMethod,
            paymentStatus: "PAID",
            transactionReference: transactionReference.trim() || null,
            receivedById: user.id,
            notes: deliveryNotes.trim()
              ? `Driver Collection (${user.name || user.email}): ${deliveryNotes.trim()}`
              : `Driver Collection (${user.name || user.email})`,
            paymentDate: new Date(),
          },
        });
      }

      // 2. Re-calculate total paid & payment status
      const newTotalPaid = prevPaidSum + collectAmountVal;
      let calculatedPaymentStatus = "PENDING";
      if (newTotalPaid >= grandTotal - 0.01) {
        calculatedPaymentStatus = "PAID";
      } else if (newTotalPaid > 0) {
        calculatedPaymentStatus = "PARTIAL";
      }

      // 3. Format delivery notes for Order
      const existingNotesStr = existingOrder.notes ? `${existingOrder.notes}\n` : "";
      const handoffInfo = receivedByPerson.trim()
        ? `[HANDED OVER TO: ${receivedByPerson.trim()}]`
        : "";
      const driverNotesStr = deliveryNotes.trim()
        ? `[DELIVERY NOTES: ${deliveryNotes.trim()}]`
        : "";
      const paymentSummaryStr = collectAmountVal > 0
        ? `[PAYMENT COLLECTED: Rs. ${collectAmountVal.toFixed(2)} via ${paymentMethod}]`
        : "[NO PAYMENT COLLECTED]";
      const formattedNotes = `${existingNotesStr}[DELIVERY HANDOVER BY DRIVER (${user.name || user.email}) AT ${new Date().toLocaleString()} ${paymentSummaryStr} ${handoffInfo} ${driverNotesStr}]`.trim();

      // 4. Update Order status & notes
      const updatedOrder = await tx.order.update({
        where: { id: existingOrder.id },
        data: {
          status: newStatus,
          notes: formattedNotes,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          customer: {
            include: {
              routeCustomers: {
                include: {
                  route: {
                    select: {
                      id: true,
                      code: true,
                      name: true,
                    },
                  },
                },
              },
            },
          },
          items: {
            include: {
              process: true,
              service: true,
            },
          },
          invoices: true,
          receivedPayments: {
            include: {
              receivedBy: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
            orderBy: { paymentDate: "desc" },
          },
          readyOrderFinalization: {
            include: {
              finalizedByUser: {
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
          },
        },
      });

      // 5. Create Audit Log Entry
      await tx.auditLog.create({
        data: {
          companyId: company.id,
          actorUserId: user.id,
          action: "UPDATE",
          entity: "Order",
          entityId: existingOrder.id,
          description: `DRIVER_DELIVERY_HANDOVER`,
          metadata: {
            orderCode: existingOrder.code,
            previousStatus: existingOrder.status,
            newStatus,
            amountCollected: collectAmountVal,
            paymentMethod,
            calculatedPaymentStatus,
            deliveredByUserId: user.id,
            receivedByPerson: receivedByPerson.trim() || null,
          },
        },
      });

      return {
        order: updatedOrder,
        createdPayment,
        calculatedPaymentStatus,
        totalPaid: newTotalPaid,
        remainingBalance: Math.max(0, grandTotal - newTotalPaid),
      };
    });

    return NextResponse.json(
      {
        success: true,
        message: "Delivery handover & payment collection saved successfully.",
        data: result,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("POST driver delivery collection error:", error);
    const message =
      error instanceof Error ? error.message : "Internal Server Error during delivery collection.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
