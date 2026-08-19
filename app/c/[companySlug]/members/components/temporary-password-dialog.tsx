"use client";

import { useState } from "react";
import { Check, CheckCircle2, Clipboard, X } from "lucide-react";

// ============================================================
// COMPANY USER CREATION - START
// Full company user details + company isolation
// ============================================================

type Props = {
  companySlug: string;
  credentials: {
    name: string;
    username: string;
    email: string;
    tempPass: string;
  };
  onClose: () => void;
};

export function TemporaryPasswordDialog({
  companySlug,
  credentials,
  onClose,
}: Props) {
  const [copiedPass, setCopiedPass] = useState(false);

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");
  const loginUrl = `${baseUrl}/c/${companySlug}/login`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-[460px] rounded-2xl bg-white p-6 shadow-xl border border-[#ebe7f2]">
        <div className="flex items-center justify-between border-b border-[#f1edff] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#17141f]">Member Created Successfully</h3>
              <p className="text-[10px] text-gray-500">Save user credentials securely</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="rounded-xl bg-[#faf9fc] p-3.5 border border-[#ebe7f2] grid grid-cols-2 gap-2 text-xs">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Full Name</p>
              <p className="font-bold text-[#191621] mt-0.5 truncate">{credentials.name}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Username</p>
              <p className="font-bold text-[#5420d8] mt-0.5 font-mono truncate">{credentials.username}</p>
            </div>
            <div className="col-span-2 mt-1">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Email</p>
              <p className="font-medium text-gray-600 truncate">{credentials.email}</p>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Temporary Password
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[#e2ddec] bg-white p-2">
              <code className="flex-1 font-mono text-xs font-bold text-[#5420d8] px-2">
                {credentials.tempPass}
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(credentials.tempPass);
                  setCopiedPass(true);
                  setTimeout(() => setCopiedPass(false), 2000);
                }}
                className="flex items-center gap-1 rounded-lg bg-[#f1edff] px-3 py-1.5 text-xs font-bold text-[#5420d8]"
              >
                {copiedPass ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Clipboard className="h-3.5 w-3.5" />}
                {copiedPass ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Company Login URL
            </label>
            <div className="rounded-xl border border-[#e2ddec] bg-gray-50 px-3 py-2 text-[11px] font-mono text-gray-700 truncate">
              {loginUrl}
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-[#f1edff] pt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#191621] px-5 py-2 text-xs font-bold text-white hover:bg-[#302b38]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// COMPANY USER CREATION - END
// ============================================================
