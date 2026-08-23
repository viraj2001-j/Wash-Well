"use client";

import React, { useState } from "react";
import { DataTableView, StatusBadge } from "@/components/ui/data-table-view";
import { FilterBar } from "@/components/ui/filter-bar";
import { BaseModal } from "@/components/ui/base-modal";
import { BaseDrawer } from "@/components/ui/base-drawer";
import { recordCollectionAction } from "@/lib/actions/orders-actions";
import { Scale, Truck, DollarSign, Plus, Eye, CreditCard } from "lucide-react";
import { useRouter } from "next/navigation";

interface CollectionsViewProps {
  companyId: string;
  userId: string;
  initialOrders: any[];
}

export function CollectionsView({
  companyId,
  userId,
  initialOrders,
}: CollectionsViewProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  
  // Record Collection Modal
  const [collectModalOrder, setCollectModalOrder] = useState<any | null>(null);
  const [collectedKg, setCollectedKg] = useState<string>("");
  const [paymentAmount, setPaymentAmount] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("CASH");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const filteredOrders = initialOrders.filter((order) => {
    const term = searchQuery.toLowerCase();
    return (
      order.orderCode?.toLowerCase().includes(term) ||
      order.customer?.name?.toLowerCase().includes(term)
    );
  });

  const handleRecordCollection = async () => {
    if (!collectModalOrder) return;
    const kg = parseFloat(collectedKg);
    if (isNaN(kg) || kg <= 0) {
      setErrorMessage("Please enter a valid weight in KG.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    const res = await recordCollectionAction({
      orderId: collectModalOrder.id,
      companyId,
      collectorUserId: userId,
      collectedKg: kg,
      paymentAmount: parseFloat(paymentAmount) || 0,
      paymentMethod,
    });

    setLoading(false);

    if (res.success) {
      setCollectModalOrder(null);
      setCollectedKg("");
      setPaymentAmount("");
      router.refresh();
    } else {
      setErrorMessage(res.error || "Failed to record collection");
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
      header: "Customer",
      render: (row: any) => (
        <div>
          <div className="font-bold text-[#17141f]">{row.customer?.name || "N/A"}</div>
          <div className="text-[10px] text-[#8c8599]">{row.customer?.phone || row.customer?.code}</div>
        </div>
      ),
    },
    {
      key: "weight",
      header: "Collected Weight",
      render: (row: any) => (
        <span className="font-bold text-[#17141f]">
          {row.collectedKg ? `${row.collectedKg} KG` : "Pending Weight"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row: any) => (
        <StatusBadge
          status={row.orderStatus}
          variant={row.orderStatus === "COLLECTED" ? "success" : "warning"}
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

          {row.orderStatus !== "COLLECTED" && (
            <button
              type="button"
              onClick={() => {
                setCollectModalOrder(row);
                setCollectedKg("");
                setPaymentAmount("");
                setErrorMessage("");
              }}
              className="flex h-8 items-center gap-1.5 rounded-lg bg-[#5420d8] px-3 text-xs font-semibold text-white hover:bg-[#4318b5]"
            >
              <Scale className="h-3.5 w-3.5" />
              <span>Record KG</span>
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
        searchPlaceholder="Search order or customer..."
      />

      <DataTableView
        columns={columns}
        data={filteredOrders}
        keyExtractor={(row) => row.id}
        onRowClick={(row) => setSelectedOrder(row)}
        emptyTitle="No collection records"
        emptySubtitle="All approved pickup requests have been processed."
      />

      {/* Record Collection Modal */}
      {collectModalOrder && (
        <BaseModal
          isOpen={!!collectModalOrder}
          onClose={() => setCollectModalOrder(null)}
          title={`Record Collection - ${collectModalOrder.orderCode}`}
          subtitle={`Customer: ${collectModalOrder.customer?.name}`}
          primaryActionLabel="Save Collection & Generate Invoice"
          onPrimaryAction={handleRecordCollection}
          primaryActionLoading={loading}
          errorMessage={errorMessage}
        >
          <div className="space-y-4 text-xs text-[#322b3c]">
            <div>
              <label className="block font-bold text-[#17141f]">
                Actual Laundry Weight (KG) <span className="text-rose-600">*</span>
              </label>
              <input
                type="number"
                step="0.1"
                value={collectedKg}
                onChange={(e) => setCollectedKg(e.target.value)}
                placeholder="e.g. 20.5"
                className="mt-1 h-11 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-4 text-sm font-bold text-[#17141f] focus:border-[#5420d8] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="border-t border-[#ece7f5] pt-4">
              <label className="block font-bold text-[#17141f]">
                Initial Payment Collected (Optional)
              </label>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <div>
                  <span className="text-[10px] text-[#8c8599]">Amount (LKR)</span>
                  <input
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    placeholder="0.00"
                    className="h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 text-xs font-semibold text-[#17141f] focus:border-[#5420d8] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-[#8c8599]">Payment Method</span>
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
            </div>
          </div>
        </BaseModal>
      )}

      {/* Drawer */}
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
                <span className="text-[#8c8599]">Weight:</span>
                <span className="font-bold text-[#17141f]">{selectedOrder.collectedKg || 0} KG</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Status:</span>
                <span className="font-bold text-[#5420d8]">{selectedOrder.orderStatus}</span>
              </div>
            </div>
          </div>
        </BaseDrawer>
      )}
    </div>
  );
}
