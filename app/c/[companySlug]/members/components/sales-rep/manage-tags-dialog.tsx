"use client";

import { useState } from "react";
import { Loader2, Plus, Tag, X } from "lucide-react";

type CustomerTagItem = {
  id: string;
  name: string;
  color?: string | null;
};

type Props = {
  companySlug: string;
  existingTags: CustomerTagItem[];
  onClose: () => void;
  onTagCreated: (newTag: CustomerTagItem) => void;
};

export function ManageTagsDialog({
  companySlug,
  existingTags,
  onClose,
  onTagCreated,
}: Props) {
  const [name, setName] = useState("");
  const [color, setColor] = useState("#5420d8");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreateTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Tag name is required.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await fetch(`/api/company/${companySlug}/customer-tags`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), color }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to create customer tag.");
      }

      onTagCreated(data.tag);
      setName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error creating tag.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#ebe7f2]">
        <div className="flex items-center justify-between border-b border-[#f1edff] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8]">
              <Tag className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#17141f]">Manage Customer Tags</h4>
              <p className="text-[10px] text-gray-500">Create new tags for customer access</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-2.5 text-[10px] font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleCreateTag} className="mt-4 space-y-3">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Tag Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. VIP Accounts"
              className="w-full rounded-xl border border-[#e2ddec] px-3 py-2 text-xs focus:border-[#5420d8] focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Badge Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-8 w-12 cursor-pointer rounded-lg border border-[#e2ddec] bg-white p-0.5"
              />
              <span className="text-xs font-mono text-gray-600">{color}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#5420d8] py-2.5 text-xs font-bold text-white hover:bg-[#4216b5] disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            {loading ? "Creating..." : "Add Tag"}
          </button>
        </form>

        <div className="mt-5 border-t border-[#f1edff] pt-4">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">
            Available Tags ({existingTags.length})
          </label>
          <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-1">
            {existingTags.map((t) => (
              <span
                key={t.id}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold border border-gray-200"
                style={{ backgroundColor: `${t.color || "#5420d8"}15`, color: t.color || "#5420d8" }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: t.color || "#5420d8" }} />
                {t.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
