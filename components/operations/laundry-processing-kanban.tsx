"use client";

import React, { useState } from "react";
import { updateProcessingStageAction } from "@/lib/actions/orders-actions";
import { BaseDrawer } from "@/components/ui/base-drawer";
import { WashingMachine, Clock, ArrowRight, CheckCircle2, User, Scale } from "lucide-react";
import { useRouter } from "next/navigation";

interface Order {
  id: string;
  orderCode: string;
  collectedKg?: number | null;
  orderStatus: string;
  customer?: { name: string; phone?: string | null } | null;
  items?: any[];
  notes?: string | null;
  updatedAt: Date | string;
}

interface LaundryProcessingKanbanProps {
  companyId: string;
  userId: string;
  orders: Order[];
}

const STAGES = [
  { key: "RECEIVED", label: "Received", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { key: "WASHING", label: "Washing", color: "bg-purple-50 text-purple-700 border-purple-200" },
  { key: "DRYING", label: "Drying", color: "bg-amber-50 text-amber-700 border-amber-200" },
  { key: "FINISHING", label: "Finishing", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  { key: "QUALITY_CHECK", label: "Quality Check", color: "bg-cyan-50 text-cyan-700 border-cyan-200" },
  { key: "READY", label: "Ready for Delivery", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
];

export function LaundryProcessingKanban({
  companyId,
  userId,
  orders,
}: LaundryProcessingKanbanProps) {
  const router = useRouter();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loadingOrderId, setLoadingOrderId] = useState<string | null>(null);

  // Helper to categorize orders into stage buckets (fallback to RECEIVED)
  const getStageOrders = (stageKey: string) => {
    return orders.filter((o) => {
      if (stageKey === "READY" && o.orderStatus === "READY_FOR_DELIVERY") return true;
      if (stageKey === "RECEIVED" && o.orderStatus === "COLLECTED") return true;
      // Default matching or mock stage
      return o.orderStatus === stageKey;
    });
  };

  const handleAdvanceStage = async (orderId: string, currentStage: string) => {
    const currentIndex = STAGES.findIndex((s) => s.key === currentStage);
    const nextStage = STAGES[currentIndex + 1]?.key || "READY";

    setLoadingOrderId(orderId);
    const res = await updateProcessingStageAction(orderId, companyId, userId, nextStage);
    setLoadingOrderId(null);

    if (res.success) {
      if (selectedOrder?.id === orderId) setSelectedOrder(null);
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      {/* Kanban Board Columns */}
      <div className="flex gap-4 overflow-x-auto pb-4 pt-1">
        {STAGES.map((stage, idx) => {
          const stageOrders = getStageOrders(stage.key);
          const nextStage = STAGES[idx + 1];

          return (
            <div
              key={stage.key}
              className="flex w-72 shrink-0 flex-col rounded-[24px] border border-[#ebe7f2] bg-[#fbfafd] p-4 shadow-sm"
            >
              {/* Stage Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#ece7f5]">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${stage.color}`}>
                    {stage.label}
                  </span>
                  <span className="text-xs font-bold text-[#8c8599]">
                    ({stageOrders.length})
                  </span>
                </div>
              </div>

              {/* Order Cards List */}
              <div className="mt-3 flex-1 space-y-3 overflow-y-auto max-h-[600px]">
                {stageOrders.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#a39cb0] italic">
                    No orders in this stage
                  </div>
                ) : (
                  stageOrders.map((order) => (
                    <div
                      key={order.id}
                      onClick={() => setSelectedOrder(order)}
                      className="group cursor-pointer rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-sm transition hover:border-[#5420d8]/30 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#5420d8]">
                          {order.orderCode}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] font-medium text-[#8c8599]">
                          <Clock className="h-3 w-3" />
                          {new Date(order.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <h5 className="mt-1 text-xs font-bold text-[#17141f] truncate">
                        {order.customer?.name || "Customer Account"}
                      </h5>

                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#524a60]">
                        <span className="flex items-center gap-1 font-semibold">
                          <Scale className="h-3.5 w-3.5 text-[#5420d8]" />
                          {order.collectedKg || 0} KG
                        </span>
                        <span className="text-[10px] text-[#8c8599]">
                          {order.items?.length || 0} items
                        </span>
                      </div>

                      {nextStage && (
                        <button
                          type="button"
                          disabled={loadingOrderId === order.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAdvanceStage(order.id, stage.key);
                          }}
                          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#e2ddec] bg-[#fbfafd] py-2 text-[10px] font-bold text-[#5420d8] transition hover:bg-[#5420d8] hover:text-white disabled:opacity-50"
                        >
                          <span>Move to {nextStage.label}</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail Drawer */}
      {selectedOrder && (
        <BaseDrawer
          isOpen={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
          title={`Laundry Order ${selectedOrder.orderCode}`}
          subtitle={`Customer: ${selectedOrder.customer?.name}`}
          badge={{ label: selectedOrder.orderStatus, variant: "purple" }}
        >
          <div className="space-y-4 text-xs text-[#322b3c]">
            <div className="rounded-2xl border border-[#ebe7f2] bg-[#fbfafd] p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Collected Weight:</span>
                <span className="font-bold text-[#17141f]">{selectedOrder.collectedKg || 0} KG</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Current Status:</span>
                <span className="font-bold text-[#5420d8]">{selectedOrder.orderStatus}</span>
              </div>
            </div>

            {selectedOrder.notes && (
              <div>
                <h4 className="font-bold text-[#17141f]">Special Instructions:</h4>
                <p className="mt-1 rounded-xl bg-[#f4f2f7] p-3 text-[#524a60]">
                  {selectedOrder.notes}
                </p>
              </div>
            )}
          </div>
        </BaseDrawer>
      )}
    </div>
  );
}
