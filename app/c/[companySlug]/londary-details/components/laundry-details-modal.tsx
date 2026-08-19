"use client";

import React, { useState, useEffect } from "react";
import { X, Loader2, Plus, Check } from "lucide-react";
import { ProcessItem, ServiceItem, ActiveTab } from "./types";

interface ModalProps {
  isOpen: boolean;
  mode: "CREATE" | "EDIT";
  activeTab: ActiveTab;
  item?: ProcessItem | ServiceItem | null;
  onClose: () => void;
  onSubmit: (formData: any) => Promise<void>;
}

export default function LaundryDetailsModal({
  isOpen,
  mode,
  activeTab,
  item,
  onClose,
  onSubmit,
}: ModalProps) {
  const isProcess = activeTab === "processes";

  const [name, setName] = useState("");
  const [categoryOrGarment, setCategoryOrGarment] = useState("");
  const [descriptionOrIncludes, setDescriptionOrIncludes] = useState("");
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (item && mode === "EDIT") {
      if (isProcess) {
        const p = item as ProcessItem;
        setName(p.processName || "");
        setCategoryOrGarment(p.category || "");
        setDescriptionOrIncludes(p.description || "");
        setPrice(String(p.suggestedPrice || ""));
      } else {
        const s = item as ServiceItem;
        setName(s.serviceName || "");
        setCategoryOrGarment(s.garmentType || "");
        setDescriptionOrIncludes(s.includes || "");
        setPrice(String(s.suggestedPrice || ""));
      }
    } else {
      setName("");
      setCategoryOrGarment("");
      setDescriptionOrIncludes("");
      setPrice("");
    }
    setError("");
  }, [item, mode, isProcess, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !categoryOrGarment.trim() || !price.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (isProcess) {
        await onSubmit({
          processName: name.trim(),
          category: categoryOrGarment.trim(),
          description: descriptionOrIncludes.trim(),
          suggestedPrice: Number(price) || 0,
        });
      } else {
        await onSubmit({
          serviceName: name.trim(),
          garmentType: categoryOrGarment.trim(),
          includes: descriptionOrIncludes.trim(),
          suggestedPrice: price.trim(),
        });
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl border border-[#ebe7f2] animate-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b border-[#f1edff] pb-4 mb-4">
          <div>
            <h3 className="text-base font-bold text-gray-900">
              {mode === "CREATE"
                ? isProcess
                  ? "Add New Process Record"
                  : "Add New Service Package"
                : isProcess
                ? "Edit Process Record"
                : "Edit Service Package"}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Enter detail specifications and pricing rates.
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 font-bold p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
            {error}
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              {isProcess ? "Process Name *" : "Service Name *"}
            </label>
            <input
              type="text"
              required
              placeholder={isProcess ? "e.g. Basic Stain Treatment" : "e.g. Wash & Fold"}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] p-3 text-xs text-gray-900 font-semibold focus:border-[#5420d8] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                {isProcess ? "Category *" : "Garment Type *"}
              </label>
              <input
                type="text"
                required
                placeholder={isProcess ? "e.g. Pre-treatment / Washing" : "e.g. Shirt / Suit / Saree"}
                value={categoryOrGarment}
                onChange={(e) => setCategoryOrGarment(e.target.value)}
                className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] p-3 text-xs text-gray-900 font-semibold focus:border-[#5420d8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Price (LKR) *
              </label>
              <input
                type={isProcess ? "number" : "text"}
                required
                placeholder={isProcess ? "e.g. 150" : "e.g. 350 or 1,000+"}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] p-3 text-xs text-gray-900 font-semibold focus:border-[#5420d8] focus:outline-none font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              {isProcess ? "Description" : "Package Includes"}
            </label>
            <textarea
              rows={3}
              placeholder={isProcess ? "Describe process details..." : "e.g. Wash + Dry + Fold"}
              value={descriptionOrIncludes}
              onChange={(e) => setDescriptionOrIncludes(e.target.value)}
              className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] p-3 text-xs text-gray-900 font-medium focus:border-[#5420d8] focus:outline-none resize-none"
            />
          </div>

          <div className="pt-3 border-t border-[#f1edff] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#5420d8] hover:bg-[#4216b5] text-white px-5 py-2.5 text-xs font-bold shadow-md transition flex items-center gap-1.5 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {mode === "CREATE" ? "Create Record" : "Save Changes"}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
