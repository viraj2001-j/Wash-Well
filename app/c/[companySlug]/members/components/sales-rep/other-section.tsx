"use client";

import { FileText, ShieldCheck } from "lucide-react";

type OtherData = {
  notes: string;
  termsAccepted: boolean;
};

type Props = {
  data: OtherData;
  onChange: (field: keyof OtherData, value: string | boolean) => void;
};

export function OtherSection({ data, onChange }: Props) {
  return (
    <div className="space-y-4">
      <div className="border-b border-[#f1edff] pb-2">
        <h4 className="text-xs font-bold text-[#17141f]">Additional Notes & Terms Acceptance</h4>
        <p className="text-[10px] text-gray-500">Employee notes, special instructions, and legal registration consent</p>
      </div>

      <div className="space-y-3.5 text-xs">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Notes & Remarks <span className="text-gray-400 font-normal">(Optional)</span>
          </label>
          <textarea
            rows={3}
            value={data.notes}
            onChange={(e) => onChange("notes", e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            placeholder="Special sales territory remarks, equipment allocation notes..."
          />
        </div>

        <div className="rounded-xl border border-[#5420d8]/20 bg-[#f8f6fc] p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#5420d8] text-white shrink-0 mt-0.5">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <h5 className="text-xs font-bold text-[#17141f]">Company Terms & Conditions</h5>
              <p className="text-[10px] text-gray-600 mt-0.5">
                By registering this Sales Representative, you verify that their identity documents, background checks,
                and employment agreements have been validated in accordance with company policy.
              </p>

              <label className="mt-3 flex items-center gap-2 cursor-pointer font-bold text-xs text-[#5420d8]">
                <input
                  type="checkbox"
                  required
                  checked={data.termsAccepted}
                  onChange={(e) => onChange("termsAccepted", e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-[#5420d8] focus:ring-[#5420d8]"
                />
                I accept the Terms and Conditions *
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
