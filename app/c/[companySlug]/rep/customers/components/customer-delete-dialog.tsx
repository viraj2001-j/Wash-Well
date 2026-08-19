"use client";

import React from "react";
import { Trash2, Loader2 } from "lucide-react";
import { Customer } from "./types";

type CustomerDeleteDialogProps = {
  customer: Customer | null;
  onClose: () => void;
  onConfirmDelete: () => Promise<void>;
  loading: boolean;
};

export function CustomerDeleteDialog({
  customer,
  onClose,
  onConfirmDelete,
  loading,
}: CustomerDeleteDialogProps) {
  if (!customer) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-[#ebe7f2] space-y-4 animate-in zoom-in-95">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-100 text-red-600">
            <Trash2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900">Delete Customer Outlet?</h3>
            <p className="text-[11px] text-gray-500">{customer.name}</p>
          </div>
        </div>

        <p className="text-xs text-gray-600">
          Are you sure you want to permanently delete customer outlet{" "}
          <span className="font-bold text-gray-800">{customer.name} ({customer.code})</span>? This action cannot be undone.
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
            onClick={onConfirmDelete}
            disabled={loading}
            className="flex-1 rounded-xl bg-red-600 py-2.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1 inline" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
