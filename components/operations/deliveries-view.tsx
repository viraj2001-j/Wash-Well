"use client";

import React, { useState } from "react";
import { DataTableView, StatusBadge } from "@/components/ui/data-table-view";
import { FilterBar } from "@/components/ui/filter-bar";
import { BaseModal } from "@/components/ui/base-modal";
import { BaseDrawer } from "@/components/ui/base-drawer";
import { dispatchDeliveryAction, confirmDeliveryAction } from "@/lib/actions/orders-actions";
import { PackageCheck, Truck, DollarSign, CheckCircle2, Phone, Navigation, Eye } from "lucide-react";
import { useRouter } from "next/navigation";

interface DeliveriesViewProps {
  companyId: string;
  userId: string;
  initialOrders: any[];
}

export function DeliveriesView({
  companyId,
  userId,
  initialOrders,
}: DeliveriesViewProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  // Delivery confirmation modal
  const [confirmDeliveryOrder, setConfirmDeliveryOrder] = useState<any | null>(null);
  const [collectedBalance, setCollectedBalance] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("CASH");
  const [deliveryNotes, setDeliveryNotes] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const filteredOrders = initialOrders.filter((order) => {
    const term = searchQuery.toLowerCase();
    return (
      order.orderCode?.toLowerCase().includes(term) ||
      order.customer?.name?.toLowerCase().includes(term) ||
      order.customer?.phone?.includes(term)
    );
  });

  const handleStartDelivery = async (orderId: string) => {
    setLoading(true);
    const res = await dispatchDeliveryAction(orderId, companyId, userId);
    setLoading(false);
    if (res.success) {
      router.refresh();
    }
  };

  const handleConfirmDelivery = async () => {
    if (!confirmDeliveryOrder) return;
    setLoading(true);
    setErrorMessage("");

    const res = await confirmDeliveryAction({
      orderId: confirmDeliveryOrder.id,
      companyId,
      driverUserId: userId,
      collectedBalance: parseFloat(collectedBalance) || 0,
      paymentMethod,
      notes: deliveryNotes,
    });

    setLoading(false);

    if (res.success) {
      setConfirmDeliveryOrder(null);
      setCollectedBalance("");
      setDeliveryNotes("");
      router.refresh();
    } else {
      setErrorMessage(res.error || "Failed to confirm delivery");
    }
  };

  const columns = [
    {
      key: "orderCode",
      header: "Order ID",
      render: (row: any) => (
        <span className="font-bold text-[#5420d8]">{row.orderCode}</span>
      ),
    },
    {
      key: "customer",
      header: "Customer & Address",
      render: (row: any) => (
        <div>
          <div className="font-bold text-[#17141f]">{row.customer?.name || "N/A"}</div>
          <div className="text-[10px] text-[#8c8599]">{row.customer?.address || row.customer?.phone}</div>
        </div>
      ),
    },
    {
      key: "financials",
      header: "Invoice & Balance",
      render: (row: any) => {
        const inv = row.invoices?.[0];
        const total = inv?.total || 0;
        const balance = inv?.balanceAmount || 0;

        return (
          <div>
            <div className="font-bold text-[#17141f]">LKR {total.toLocaleString()}</div>
            {balance > 0 ? (
              <span className="text-[10px] font-bold text-rose-600">
                Due: LKR {balance.toLocaleString()}
              </span>
            ) : (
              <span className="text-[10px] font-bold text-emerald-600">PAID IN FULL</span>
            )}
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (row: any) => (
        <StatusBadge
          status={row.orderStatus}
          variant={
            row.orderStatus === "DELIVERED"
              ? "success"
              : row.orderStatus === "OUT_FOR_DELIVERY"
              ? "purple"
              : "warning"
          }
        />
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
            onClick={() => setSelectedOrder(row)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e2ddec] text-[#5420d8] hover:bg-[#f2ecff]"
            title="View Details"
          >
            <Eye className="h-4 w-4" />
          </button>

          {row.orderStatus === "READY_FOR_DELIVERY" && (
            <button
              type="button"
              onClick={() => handleStartDelivery(row.id)}
              className="flex h-8 items-center gap-1.5 rounded-lg bg-[#5420d8] px-3 text-xs font-semibold text-white hover:bg-[#4318b5]"
            >
              <Truck className="h-3.5 w-3.5" />
              <span>Start Delivery</span>
            </button>
          )}

          {row.orderStatus === "OUT_FOR_DELIVERY" && (
            <button
              type="button"
              onClick={() => {
                setConfirmDeliveryOrder(row);
                const inv = row.invoices?.[0];
                setCollectedBalance(inv?.balanceAmount ? String(inv.balanceAmount) : "");
                setErrorMessage("");
              }}
              className="flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Confirm Delivery</span>
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search order, customer or address..."
      />

      <DataTableView
        columns={columns}
        data={filteredOrders}
        keyExtractor={(row) => row.id}
        onRowClick={(row) => setSelectedOrder(row)}
        emptyTitle="No delivery orders"
        emptySubtitle="All delivery dispatches are up to date."
      />

      {/* Confirm Delivery Modal */}
      {confirmDeliveryOrder && (
        <BaseModal
          isOpen={!!confirmDeliveryOrder}
          onClose={() => setConfirmDeliveryOrder(null)}
          title={`Confirm Delivery - ${confirmDeliveryOrder.orderCode}`}
          subtitle={`Customer: ${confirmDeliveryOrder.customer?.name}`}
          primaryActionLabel="Confirm Handover & Complete Delivery"
          onPrimaryAction={handleConfirmDelivery}
          primaryActionLoading={loading}
          primaryActionVariant="success"
          errorMessage={errorMessage}
        >
          <div className="space-y-4 text-xs text-[#322b3c]">
            <div className="rounded-2xl border border-[#ebe7f2] bg-[#fbfafd] p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Total Invoice Amount:</span>
                <span className="font-bold text-[#17141f]">
                  LKR {(confirmDeliveryOrder.invoices?.[0]?.total || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Outstanding Balance Due:</span>
                <span className="font-bold text-rose-600">
                  LKR {(confirmDeliveryOrder.invoices?.[0]?.balanceAmount || 0).toLocaleString()}
                </span>
              </div>
            </div>

            {(confirmDeliveryOrder.invoices?.[0]?.balanceAmount || 0) > 0 && (
              <div>
                <label className="block font-bold text-[#17141f]">
                  Collect Payment Balance (LKR)
                </label>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <input
                    type="number"
                    value={collectedBalance}
                    onChange={(e) => setCollectedBalance(e.target.value)}
                    placeholder="0.00"
                    className="h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 text-xs font-semibold text-[#17141f] focus:border-[#5420d8] focus:bg-white focus:outline-none"
                  />
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 text-xs font-semibold text-[#17141f] focus:border-[#5420d8] focus:bg-white focus:outline-none"
                  >
                    <option value="CASH">Cash</option>
                    <option value="CARD">Card</option>
                    <option value="ONLINE">Online Transfer</option>
                    <option value="BANK_TRANSFER">Bank Deposit</option>
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block font-bold text-[#17141f]">Delivery Notes / Remarks</label>
              <textarea
                rows={2}
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                placeholder="Received in good condition by manager..."
                className="mt-1 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] p-3 text-xs font-medium text-[#17141f] focus:border-[#5420d8] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </BaseModal>
      )}

      {/* Detail Drawer */}
      {selectedOrder && (
        <BaseDrawer
          isOpen={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
          title={`Order ${selectedOrder.orderCode}`}
          subtitle={`Customer: ${selectedOrder.customer?.name}`}
          badge={{ label: selectedOrder.orderStatus, variant: "purple" }}
        >
          <div className="space-y-4 text-xs text-[#322b3c]">
            <div className="rounded-2xl border border-[#ebe7f2] bg-[#fbfafd] p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Customer Phone:</span>
                <span className="font-semibold">{selectedOrder.customer?.phone || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Address:</span>
                <span className="font-semibold">{selectedOrder.customer?.address || "N/A"}</span>
              </div>
            </div>
          </div>
        </BaseDrawer>
      )}
    </div>
  );
}
