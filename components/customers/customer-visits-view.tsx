"use client";

import React, { useState } from "react";
import { DataTableView, StatusBadge } from "@/components/ui/data-table-view";
import { FilterBar } from "@/components/ui/filter-bar";
import { BaseModal } from "@/components/ui/base-modal";
import { BaseDrawer } from "@/components/ui/base-drawer";
import { recordCustomerVisitAction } from "@/lib/actions/customer-route-actions";
import { UserCheck, PlusCircle, CheckCircle2, Eye, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";

interface CustomerVisitsViewProps {
  companyId: string;
  userId: string;
  initialVisits: any[];
  customers: any[];
}

export function CustomerVisitsView({
  companyId,
  userId,
  initialVisits,
  customers,
}: CustomerVisitsViewProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVisit, setSelectedVisit] = useState<any | null>(null);

  // New Visit Modal State
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [visitType, setVisitType] = useState("REGULAR_VISIT");
  const [outcome, setOutcome] = useState("NO_ORDER");
  const [purpose, setPurpose] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const filteredVisits = initialVisits.filter((v) => {
    const term = searchQuery.toLowerCase();
    return (
      v.customer?.name?.toLowerCase().includes(term) ||
      v.visitType?.toLowerCase().includes(term) ||
      v.outcome?.toLowerCase().includes(term)
    );
  });

  const handleRecordVisit = async () => {
    if (!customerId) {
      setErrorMessage("Please select a customer account.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    const res = await recordCustomerVisitAction({
      companyId,
      customerId,
      refUserId: userId,
      visitType,
      outcome,
      purpose,
      notes,
    });

    setLoading(false);

    if (res.success) {
      setIsRecordModalOpen(false);
      setCustomerId("");
      setPurpose("");
      setNotes("");
      router.refresh();
    } else {
      setErrorMessage(res.error || "Failed to record visit");
    }
  };

  const columns = [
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
      key: "visitType",
      header: "Visit Type",
      render: (row: any) => (
        <span className="font-semibold text-[#5420d8]">
          {row.visitType?.replace("_", " ")}
        </span>
      ),
    },
    {
      key: "outcome",
      header: "Outcome",
      render: (row: any) => (
        <StatusBadge
          status={row.outcome?.replace("_", " ")}
          variant={row.outcome === "ORDER_CREATED" ? "success" : "neutral"}
        />
      ),
    },
    {
      key: "date",
      header: "Visit Date & Time",
      render: (row: any) => (
        <span className="text-xs text-[#524a60]">
          {new Date(row.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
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
            onClick={() => setSelectedVisit(row)}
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
          searchPlaceholder="Search customer or visit type..."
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
          <span>Record Visit</span>
        </button>
      </div>

      {/* Table */}
      <DataTableView
        columns={columns}
        data={filteredVisits}
        keyExtractor={(row) => row.id}
        onRowClick={(row) => setSelectedVisit(row)}
        emptyTitle="No visits recorded"
        emptySubtitle="Record field customer visits, sales calls, and follow-ups."
      />

      {/* Record Visit Modal */}
      {isRecordModalOpen && (
        <BaseModal
          isOpen={isRecordModalOpen}
          onClose={() => setIsRecordModalOpen(false)}
          title="Record Customer Visit"
          subtitle="Log field visit purpose and outcome"
          primaryActionLabel="Save Visit Log"
          onPrimaryAction={handleRecordVisit}
          primaryActionLoading={loading}
          errorMessage={errorMessage}
        >
          <div className="space-y-4 text-xs text-[#322b3c]">
            <div>
              <label className="block font-bold text-[#17141f]">
                Select Customer Account <span className="text-rose-600">*</span>
              </label>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 font-semibold focus:border-[#5420d8] focus:bg-white focus:outline-none"
              >
                <option value="">-- Choose Customer --</option>
                {customers.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code}) - {c.phone || "No phone"}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-bold text-[#17141f]">Visit Type</label>
                <select
                  value={visitType}
                  onChange={(e) => setVisitType(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 font-semibold focus:border-[#5420d8] focus:bg-white focus:outline-none"
                >
                  <option value="REGULAR_VISIT">Regular Route Visit</option>
                  <option value="COLLECTION_VISIT">Collection Visit</option>
                  <option value="SALES_VISIT">Sales Onboarding Visit</option>
                  <option value="FOLLOW_UP">Follow-up Visit</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#17141f]">Visit Outcome</label>
                <select
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 font-semibold focus:border-[#5420d8] focus:bg-white focus:outline-none"
                >
                  <option value="ORDER_CREATED">Order Created</option>
                  <option value="COLLECTION_COMPLETED">Collection Completed</option>
                  <option value="NO_ORDER">No Order</option>
                  <option value="CUSTOMER_UNAVAILABLE">Customer Unavailable</option>
                  <option value="FOLLOW_UP_REQUIRED">Follow-up Required</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#17141f]">Visit Notes / Discussion</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Met manager Kamal, discussed weekly bedsheet volume..."
                className="mt-1 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] p-3 text-xs font-medium text-[#17141f] focus:border-[#5420d8] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </BaseModal>
      )}

      {/* Drawer */}
      {selectedVisit && (
        <BaseDrawer
          isOpen={!!selectedVisit}
          onClose={() => setSelectedVisit(null)}
          title={`Visit - ${selectedVisit.customer?.name}`}
          subtitle={`Type: ${selectedVisit.visitType}`}
          badge={{ label: selectedVisit.outcome, variant: "purple" }}
        >
          <div className="space-y-4 text-xs text-[#322b3c]">
            <div className="rounded-2xl border border-[#ebe7f2] bg-[#fbfafd] p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Date & Time:</span>
                <span className="font-semibold">
                  {new Date(selectedVisit.createdAt).toLocaleString()}
                </span>
              </div>
            </div>

            {selectedVisit.notes && (
              <div>
                <h4 className="font-bold text-[#17141f]">Visit Notes:</h4>
                <p className="mt-1 rounded-xl bg-[#f4f2f7] p-3 text-[#524a60]">
                  {selectedVisit.notes}
                </p>
              </div>
            )}
          </div>
        </BaseDrawer>
      )}
    </div>
  );
}
