"use client";

import { AlertTriangle, Loader2, Power, X } from "lucide-react";
import type { Member } from "../types";

// ============================================================
// COMPANY USER CREATION - START
// Full company user details + company isolation
// ============================================================

type Props = {
  member: Member;
  onClose: () => void;
  onConfirm: (member: Member) => Promise<void>;
  loading: boolean;
  error?: string;
};

export function MemberStatusDialog({
  member,
  onClose,
  onConfirm,
  loading,
  error,
}: Props) {
  const targetActive = !member.isActive;
  const isLastAdminError = error?.includes("at least one active administrator");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-xl border border-[#ebe7f2]">
        <div className="flex items-center justify-between border-b border-[#f1edff] pb-4">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                targetActive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"
              }`}
            >
              <Power className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#17141f]">
                {targetActive ? "Activate" : "Deactivate"} Company Member?
              </h3>
              <p className="text-[10px] text-gray-500">Toggle member active status</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? (
          isLastAdminError ? (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                Cannot Complete Action
              </div>
              <p className="mt-2 text-xs text-amber-700 leading-relaxed">
                This company must have at least one active administrator.
              </p>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-[10px] font-medium text-red-700">
              {error}
            </div>
          )
        ) : (
          <p className="mt-4 text-xs text-gray-600 leading-relaxed">
            {targetActive
              ? `${member.user.name || member.user.email} will be allowed to log in again.`
              : `${member.user.name || member.user.email} will no longer be able to log in.`}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-5 mt-4 border-t border-[#f1edff]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#e2ddec] px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
          >
            {isLastAdminError ? "Close" : "Cancel"}
          </button>
          {!isLastAdminError && (
            <button
              type="button"
              onClick={() => onConfirm(member)}
              disabled={loading}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm disabled:opacity-50 ${
                targetActive ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {loading
                ? targetActive
                  ? "Activating..."
                  : "Deactivating..."
                : targetActive
                ? "Activate"
                : "Deactivate"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// COMPANY USER CREATION - END
// ============================================================
