"use client";

import { useState } from "react";
import { X, Loader2, Route as RouteIcon, MapPin } from "lucide-react";

type RouteDialogProps = {
  companySlug: string;
  companyName: string;
  companyUsers?: any[];
  companyCustomers?: any[];
  initialData?: any;
  mode?: "create" | "edit";
  onClose: () => void;
  onSubmit: (input: any) => Promise<void>;
  loading?: boolean;
};

export function RouteDialog({
  companySlug,
  companyName,
  initialData,
  mode = "create",
  onClose,
  onSubmit,
  loading = false,
}: RouteDialogProps) {
  const [code, setCode] = useState(initialData?.code || "");
  const [name, setName] = useState(initialData?.name || "");
  const [area, setArea] = useState(initialData?.area || "");
  const [district, setDistrict] = useState(initialData?.district || "");
  const [province, setProvince] = useState(initialData?.province || "");
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE">(initialData?.status || "ACTIVE");
  const [description, setDescription] = useState(initialData?.description || "");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!code.trim()) {
      setError("Route code is required.");
      return;
    }

    if (!name.trim()) {
      setError("Route name is required.");
      return;
    }

    try {
      await onSubmit({
        code: code.trim(),
        name: name.trim(),
        area: area.trim() || null,
        district: district.trim() || null,
        province: province.trim() || null,
        status,
        description: description.trim() || null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save route.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-[#ebe7f2] max-h-[90vh] flex flex-col my-auto">
        {/* Dialog Header */}
        <div className="flex items-center justify-between border-b border-[#f1edff] px-6 py-4 bg-[#faf9fc] shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#5420d8] text-white font-bold text-sm shadow-xs">
              <RouteIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#17141f]">
                {mode === "edit" ? "Edit Route" : "Create New Route"}
              </h3>
              <p className="text-xs text-gray-500">{companyName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Dialog Body Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {/* Section 1: Route Identifiers */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-[#f1edff] pb-2 text-xs font-bold text-[#17141f]">
              <MapPin className="h-4 w-4 text-[#5420d8]" />
              Route & Territory Information
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Route Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. RT-001"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs font-mono font-bold text-[#5420d8] focus:border-[#5420d8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Route Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kandy North Beat"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs font-semibold text-[#17141f] focus:border-[#5420d8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Area / Zone
                </label>
                <input
                  type="text"
                  placeholder="e.g. Katugastota"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  District
                </label>
                <input
                  type="text"
                  placeholder="e.g. Kandy"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Province / State
                </label>
                <input
                  type="text"
                  placeholder="e.g. Central Province"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e: any) => setStatus(e.target.value)}
                  className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs font-semibold text-gray-800 focus:border-[#5420d8] focus:outline-none"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Description / Notes
            </label>
            <textarea
              rows={2}
              placeholder="Add optional route notes or coverage details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#e2ddec] bg-white p-3 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
            />
          </div>

          {/* Dialog Footer Actions */}
          <div className="border-t border-[#f1edff] pt-4 flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#e2ddec] bg-white px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50 transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-1.5 rounded-xl bg-[#5420d8] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#4216b5] transition disabled:opacity-50"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {mode === "edit" ? "Update Route" : "Create Route"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
