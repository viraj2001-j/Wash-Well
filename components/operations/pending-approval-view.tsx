"use client";

import React, { useState } from "react";
import { DataTableView, StatusBadge } from "@/components/ui/data-table-view";
import { FilterBar } from "@/components/ui/filter-bar";
import { BaseModal } from "@/components/ui/base-modal";
import { BaseDrawer } from "@/components/ui/base-drawer";
import { approveOrderAction, rejectOrderAction } from "@/lib/actions/orders-actions";
import { CheckCircle2, XCircle, Eye, Clock, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";

interface PendingApprovalViewProps {
  companyId: string;
  adminUserId: string;
  initialOrders: any[];
}

export function PendingApprovalView({
  companyId,
  adminUserId,
  initialOrders,
}: PendingApprovalViewProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  
  // Modals state
  const [approveModalOrder, setApproveModalOrder] = useState<any | null>(null);
  const [rejectModalOrder, setRejectModalOrder] = useState<any | null>(null);
  const [rejectReason, setRejectReason] = useState("");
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

  const handleApprove = async () => {
    if (!approveModalOrder) return;
    setLoading(true);
    setErrorMessage("");

    const res = await approveOrderAction(approveModalOrder.id, companyId, adminUserId);
    setLoading(false);

    if (res.success) {
      setApproveModalOrder(null);
      router.refresh();
    } else {
      setErrorMessage(res.error || "Failed to approve order");
    }
  };

  const handleReject = async () => {
    if (!rejectModalOrder) return;
    if (!rejectReason.trim()) {
      setErrorMessage("Please enter a reason for rejecting this order.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    const res = await rejectOrderAction(
      rejectModalOrder.id,
      companyId,
      adminUserId,
      rejectReason
    );
    setLoading(false);

    if (res.success) {
      setRejectModalOrder(null);
      setRejectReason("");
      router.refresh();
    } else {
      setErrorMessage(res.error || "Failed to reject order");
    }
  };

  const columns = [
    {
      key: "orderCode",
      header: "Order Code",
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
      key: "requestedDate",
      header: "Requested Pickup",
      render: (row: any) => (
        <span className="text-xs text-[#524a60]">
          {row.pickupDate ? new Date(row.pickupDate).toLocaleDateString() : "Today"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row: any) => (
        <StatusBadge status="PENDING APPROVAL" variant="warning" />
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
          <button
            type="button"
            onClick={() => {
              setApproveModalOrder(row);
              setErrorMessage("");
            }}
            className="flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Approve</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRejectModalOrder(row);
              setRejectReason("");
              setErrorMessage("");
            }}
            className="flex h-8 items-center gap-1.5 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <XCircle className="h-3.5 w-3.5" />
            <span>Reject</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search order code or customer..."
      />

      {/* Main Table */}
      <DataTableView
        columns={columns}
        data={filteredOrders}
        keyExtractor={(row) => row.id}
        onRowClick={(row) => setSelectedOrder(row)}
        emptyTitle="No orders pending approval"
        emptySubtitle="All incoming orders have been reviewed."
      />

      {/* Order Detail Drawer */}
      {selectedOrder && (
        <BaseDrawer
          isOpen={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
          title={`Order ${selectedOrder.orderCode}`}
          subtitle={`Customer: ${selectedOrder.customer?.name}`}
          badge={{ label: "PENDING APPROVAL", variant: "warning" }}
          footerActions={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setRejectModalOrder(selectedOrder);
                  setSelectedOrder(null);
                }}
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                Reject Order
              </button>
              <button
                type="button"
                onClick={() => {
                  setApproveModalOrder(selectedOrder);
                  setSelectedOrder(null);
                }}
                className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Approve Order
              </button>
            </div>
          }
        >
          <div className="space-y-5 text-xs text-[#322b3c]">
            <div className="rounded-2xl border border-[#ebe7f2] bg-[#fbfafd] p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Customer Account:</span>
                <span className="font-bold text-[#17141f]">{selectedOrder.customer?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Phone Number:</span>
                <span className="font-semibold">{selectedOrder.customer?.phone || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Pickup Address:</span>
                <span className="font-semibold">{selectedOrder.customer?.address || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Requested Date:</span>
                <span className="font-semibold">
                  {selectedOrder.pickupDate ? new Date(selectedOrder.pickupDate).toLocaleDateString() : "Today"}
                </span>
              </div>
            </div>

            {selectedOrder.notes && (
              <div>
                <h4 className="font-bold text-[#17141f]">Order Notes:</h4>
                <p className="mt-1 rounded-xl bg-amber-50/50 p-3 text-amber-900 border border-amber-200/50">
                  {selectedOrder.notes}
                </p>
              </div>
            )}
          </div>
        </BaseDrawer>
      )}

      {/* Approve Modal */}
      {approveModalOrder && (
        <BaseModal
          isOpen={!!approveModalOrder}
          onClose={() => setApproveModalOrder(null)}
          title="Approve Order Request"
          subtitle={`Confirm approval for ${approveModalOrder.orderCode}`}
          primaryActionLabel="Confirm & Approve Order"
          onPrimaryAction={handleApprove}
          primaryActionLoading={loading}
          primaryActionVariant="success"
          errorMessage={errorMessage}
        >
          <div className="space-y-3 text-xs text-[#484054]">
            <p>
              Are you sure you want to approve order <strong className="text-[#17141f]">{approveModalOrder.orderCode}</strong> for <strong className="text-[#17141f]">{approveModalOrder.customer?.name}</strong>?
            </p>
            <div className="rounded-xl border border-[#ebe7f2] bg-[#fbfafd] p-3 text-[11px] text-[#6d6679]">
              Approving this order will mark it <strong>READY FOR COLLECTION</strong> on the driver and field representative schedule.
            </div>
          </div>
        </BaseModal>
      )}

      {/* Reject Modal */}
      {rejectModalOrder && (
        <BaseModal
          isOpen={!!rejectModalOrder}
          onClose={() => setRejectModalOrder(null)}
          title="Reject Order Request"
          subtitle={`Provide reason for rejecting ${rejectModalOrder.orderCode}`}
          primaryActionLabel="Reject Order"
          onPrimaryAction={handleReject}
          primaryActionLoading={loading}
          primaryActionVariant="danger"
          errorMessage={errorMessage}
        >
          <div className="space-y-3 text-xs text-[#484054]">
            <label className="block font-bold text-[#17141f]">
              Rejection Reason <span className="text-rose-600">*</span>
            </label>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Outside service area, Out of capacity for requested date, Duplicate request..."
              className="w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] p-3 text-xs font-medium text-[#17141f] focus:border-rose-500 focus:bg-white focus:outline-none"
            />
          </div>
        </BaseModal>
      )}
    </div>
  );
}
