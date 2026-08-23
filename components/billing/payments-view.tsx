"use client";

import React, { useState } from "react";
import { DataTableView, StatusBadge } from "@/components/ui/data-table-view";
import { FilterBar } from "@/components/ui/filter-bar";
import { BaseModal } from "@/components/ui/base-modal";
import { BaseDrawer } from "@/components/ui/base-drawer";
import { recordPaymentAction } from "@/lib/actions/customer-route-actions";
import { CreditCard, DollarSign, PlusCircle, Eye } from "lucide-react";
import { useRouter } from "next/navigation";

interface PaymentsViewProps {
  companyId: string;
  userId: string;
  initialPayments: any[];
  invoices: any[];
}

export function PaymentsView({
  companyId,
  userId,
  initialPayments,
  invoices,
}: PaymentsViewProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPayment, setSelectedPayment] = useState<any | null>(null);

  // New Payment Modal State
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [invoiceId, setInvoiceId] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const filteredPayments = initialPayments.filter((p) => {
    const term = searchQuery.toLowerCase();
    return (
      p.paymentCode?.toLowerCase().includes(term) ||
      p.customer?.name?.toLowerCase().includes(term) ||
      p.paymentMethod?.toLowerCase().includes(term)
    );
  });

  const handleRecordPayment = async () => {
    if (!invoiceId) {
      setErrorMessage("Please select an invoice.");
      return;
    }
    const payAmt = parseFloat(amount);
    if (isNaN(payAmt) || payAmt <= 0) {
      setErrorMessage("Please enter a valid payment amount.");
      return;
    }

    const selectedInv = invoices.find((i) => i.id === invoiceId);
    if (!selectedInv) {
      setErrorMessage("Invoice not found.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    const res = await recordPaymentAction({
      companyId,
      invoiceId,
      customerId: selectedInv.customerId,
      amount: payAmt,
      paymentMethod,
      reference,
      notes,
      receivedByUserId: userId,
    });

    setLoading(false);

    if (res.success) {
      setIsRecordModalOpen(false);
      setInvoiceId("");
      setAmount("");
      setReference("");
      setNotes("");
      router.refresh();
    } else {
      setErrorMessage(res.error || "Failed to record payment");
    }
  };

  const columns = [
    {
      key: "paymentCode",
      header: "Payment ID",
      render: (row: any) => (
        <span className="font-bold text-[#5420d8]">{row.paymentCode}</span>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      render: (row: any) => (
        <div>
          <div className="font-bold text-[#17141f]">{row.customer?.name || "N/A"}</div>
          <div className="text-[10px] text-[#8c8599]">{row.customer?.code}</div>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount Paid",
      render: (row: any) => (
        <span className="font-bold text-emerald-600">
          LKR {(row.amount || 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "paymentMethod",
      header: "Method",
      render: (row: any) => (
        <StatusBadge status={row.paymentMethod} variant="purple" />
      ),
    },
    {
      key: "date",
      header: "Date Recorded",
      render: (row: any) => (
        <span className="text-xs text-[#524a60]">
          {new Date(row.paymentDate).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right" as const,
      render: (row: any) => (
        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setSelectedPayment(row)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e2ddec] text-[#5420d8] hover:bg-[#f2ecff]"
            title="View Details"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Top Header Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search payment ID, customer or method..."
        />

        <button
          type="button"
          onClick={() => {
            setIsRecordModalOpen(true);
            setErrorMessage("");
          }}
          className="flex h-10 items-center gap-2 rounded-xl bg-[#5420d8] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#4318b5] shrink-0"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Record Payment</span>
        </button>
      </div>

      {/* Table */}
      <DataTableView
        columns={columns}
        data={filteredPayments}
        keyExtractor={(row) => row.id}
        onRowClick={(row) => setSelectedPayment(row)}
        emptyTitle="No payments recorded"
        emptySubtitle="Record cash, card, or bank transfer payments received."
      />

      {/* Record Payment Modal */}
      {isRecordModalOpen && (
        <BaseModal
          isOpen={isRecordModalOpen}
          onClose={() => setIsRecordModalOpen(false)}
          title="Record Customer Payment"
          subtitle="Apply payment against an outstanding invoice"
          primaryActionLabel="Save Payment Receipt"
          onPrimaryAction={handleRecordPayment}
          primaryActionLoading={loading}
          primaryActionVariant="success"
          errorMessage={errorMessage}
        >
          <div className="space-y-4 text-xs text-[#322b3c]">
            <div>
              <label className="block font-bold text-[#17141f]">
                Select Invoice <span className="text-rose-600">*</span>
              </label>
              <select
                value={invoiceId}
                onChange={(e) => {
                  setInvoiceId(e.target.value);
                  const inv = invoices.find((i) => i.id === e.target.value);
                  if (inv) setAmount(String(inv.balanceAmount));
                }}
                className="mt-1 h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 font-semibold focus:border-[#5420d8] focus:bg-white focus:outline-none"
              >
                <option value="">-- Choose Invoice --</option>
                {invoices.map((inv: any) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.invoiceCode} - {inv.customer?.name} (Balance: LKR {inv.balanceAmount})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-bold text-[#17141f]">
                  Amount (LKR) <span className="text-rose-600">*</span>
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="mt-1 h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 font-bold text-[#17141f] focus:border-[#5420d8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-[#17141f]">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 font-semibold focus:border-[#5420d8] focus:bg-white focus:outline-none"
                >
                  <option value="CASH">Cash</option>
                  <option value="CARD">Card</option>
                  <option value="ONLINE">Online Transfer</option>
                  <option value="BANK_TRANSFER">Bank Deposit</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#17141f]">Transaction Reference (Optional)</label>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="e.g. Cheque #1024 or Slip #8821"
                className="mt-1 h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 font-semibold focus:border-[#5420d8] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </BaseModal>
      )}

      {/* Drawer */}
      {selectedPayment && (
        <BaseDrawer
          isOpen={!!selectedPayment}
          onClose={() => setSelectedPayment(null)}
          title={`Payment Receipt ${selectedPayment.paymentCode}`}
          subtitle={`Customer: ${selectedPayment.customer?.name}`}
          badge={{ label: selectedPayment.paymentMethod, variant: "purple" }}
        >
          <div className="space-y-4 text-xs text-[#322b3c]">
            <div className="rounded-2xl border border-[#ebe7f2] bg-[#fbfafd] p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Amount Paid:</span>
                <span className="font-bold text-emerald-600">
                  LKR {(selectedPayment.amount || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Date Recorded:</span>
                <span className="font-semibold">
                  {new Date(selectedPayment.paymentDate).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </BaseDrawer>
      )}
    </div>
  );
}
