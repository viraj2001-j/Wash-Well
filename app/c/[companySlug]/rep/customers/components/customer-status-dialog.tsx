"use client";

import React from "react";
import { Power, Loader2 } from "lucide-react";
import { Customer } from "./types";

type CustomerStatusDialogProps = {
  customer: Customer | null;
  onClose: () => void;
  onConfirmToggle: () => Promise<void>;
  loading: boolean;
};

export function CustomerStatusDialog({
  customer,
  onClose,
  onConfirmToggle,
  loading,
}: CustomerStatusDialogProps) {
  if (!customer) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-[#ebe7f2] space-y-4 animate-in zoom-in-95">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
              customer.isActive
                ? "bg-amber-100 text-amber-600"
                : "bg-emerald-100 text-emerald-600"
            }`}
          >
            <Power className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900">
              {customer.isActive ? "Deactivate Customer?" : "Activate Customer?"}
            </h3>
            <p className="text-[11px] text-gray-500">{customer.name}</p>
          </div>
        </div>

        <p className="text-xs text-gray-600">
          Are you sure you want to{" "}
          <span className="font-bold text-gray-800">
            {customer.isActive ? "deactivate" : "activate"}
          </span>{" "}
          this retail outlet?
        </p>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-gray-200 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirmToggle}
            disabled={loading}
            className={`flex-1 rounded-xl py-2.5 text-xs font-bold text-white ${
              customer.isActive
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1 inline" />}
            {customer.isActive ? "Deactivate" : "Activate"}
          </button>
        </div>
      </div>
    </div>
  );
}
