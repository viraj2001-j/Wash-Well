import React from "react";
import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { PaymentsView } from "@/components/billing/payments-view";
import { KPICardGrid } from "@/components/ui/kpi-card-grid";
import { serializeData } from "@/lib/utils/serialize";

export default async function RepPaymentsPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  const [payments, invoices] = await Promise.all([
    prisma.payment.findMany({
      where: { companyId: company.id, receivedById: user.id },
      include: { customer: true, order: true },
      orderBy: { paymentDate: "desc" },
    }),
    prisma.invoice.findMany({
      where: { companyId: company.id },
      include: { customer: true },
      orderBy: { issuedAt: "desc" },
    }),
  ]);

  const serializedPayments = serializeData(payments);
  const serializedInvoices = serializeData(invoices);
  const totalCollected = serializedPayments.reduce((sum: any, p: any) => sum + (Number(p.amount) || 0), 0);

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
              BILLING
            </span>
            <span className="text-[9px] text-[#c1bbc8]">•</span>
            <span className="text-[9px] font-medium text-[#aaa5b1]">Personal Ledger</span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#17141f]">
            My Payments
          </h1>
        </div>
      </div>

      {/* KPI Overview */}
      <KPICardGrid
        cards={[
          {
            id: "1",
            label: "Payments Recorded by Me",
            value: serializedPayments.length,
            icon: "CreditCard",
          },
          {
            id: "2",
            label: "Total Amount Collected",
            value: `LKR ${totalCollected.toLocaleString()}`,
            icon: "DollarSign",
            status: "active",
          },
        ]}
      />

      {/* Interactive Payments Table & Modal */}
      <PaymentsView
        companyId={company.id}
        userId={user.id}
        initialPayments={serializedPayments}
        invoices={serializedInvoices}
      />
    </div>
  );
}
