"use client";

// ============================================================
// COMPANY BACKGROUND THEME - START
// Added for company-specific dashboard background customization
// ============================================================

import React, { useState } from "react";
import { X, Check, Palette, Sparkles, Loader2 } from "lucide-react";
import { useCompanyTheme } from "./company-theme-provider";
import { COMPANY_THEMES } from "./company-theme-config";
import { updateCompanyTheme } from "@/app/actions/company-theme-actions";

export function CompanyThemeDrawer({ companySlug }: { companySlug: string }) {
  const {
    activeThemeId,
    previewThemeId,
    setPreviewThemeId,
    isDrawerOpen,
    setIsDrawerOpen,
    setActiveThemeId,
  } = useCompanyTheme();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!isDrawerOpen) return null;

  const currentSelection = previewThemeId || activeThemeId;

  const handleSelectTheme = (themeId: string) => {
    setError("");
    setSuccessMsg("");
    setPreviewThemeId(themeId);
  };

  const handleCancel = () => {
    setPreviewThemeId(null);
    setError("");
    setSuccessMsg("");
    setIsDrawerOpen(false);
  };

  const handleSave = async () => {
    const targetThemeId = previewThemeId || activeThemeId;
    setSaving(true);
    setError("");
    setSuccessMsg("");

    try {
      await updateCompanyTheme({
        companySlug,
        themeId: targetThemeId,
      });

      setActiveThemeId(targetThemeId);
      setPreviewThemeId(null);
      setSuccessMsg("Company theme updated successfully!");

      setTimeout(() => {
        setSuccessMsg("");
        setIsDrawerOpen(false);
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update company theme. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-sm">
      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md bg-white p-6 shadow-2xl transition-all duration-300 sm:rounded-l-3xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eee8ff] text-[#5420d8]">
                <Palette className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#17141f]">
                  Customize Company Theme
                </h2>
                <p className="text-[11px] text-gray-500">
                  Select a professional color theme for this workspace
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCancel}
              className="rounded-xl p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Feedback messages */}
          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
              {successMsg}
            </div>
          )}

          {/* Theme List */}
          <div className="mt-6 space-y-3.5 overflow-y-auto max-h-[calc(100vh-220px)] pr-1">
            {Object.values(COMPANY_THEMES).map((theme) => {
              const isSelected = currentSelection === theme.id;
              const isSavedActive = activeThemeId === theme.id;

              return (
                <div
                  key={theme.id}
                  onClick={() => handleSelectTheme(theme.id)}
                  className={`group relative cursor-pointer rounded-2xl border p-4 transition-all duration-200 ${
                    isSelected
                      ? "border-[#5420d8] bg-[#f8f6ff] shadow-md ring-2 ring-[#5420d8]/20"
                      : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#17141f]">
                          {theme.name}
                        </span>
                        {isSavedActive && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
                            Active Theme
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-gray-500">
                        {theme.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-5 w-5 rounded-full border border-black/10 shadow-sm"
                        style={{ backgroundColor: theme.primary }}
                        title="Primary Color"
                      />
                      <span
                        className="h-5 w-5 rounded-full border border-black/10 shadow-sm"
                        style={{ backgroundColor: theme.secondary }}
                        title="Secondary Color"
                      />
                      <span
                        className="h-5 w-5 rounded-full border border-black/10 shadow-sm"
                        style={{ backgroundColor: theme.background }}
                        title="Background"
                      />
                    </div>
                  </div>

                  {/* Visual Dashboard Mini Preview Box */}
                  <div
                    className="mt-3.5 overflow-hidden rounded-xl border border-black/5 p-2.5 transition"
                    style={{ backgroundColor: theme.background }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="h-2 w-16 rounded-full"
                        style={{ backgroundColor: theme.primary }}
                      />
                      <div
                        className="h-2 w-8 rounded-full opacity-60"
                        style={{ backgroundColor: theme.text }}
                      />
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      <div
                        className="h-6 rounded-lg p-1"
                        style={{ backgroundColor: theme.surface }}
                      >
                        <div
                          className="h-1.5 w-full rounded"
                          style={{ backgroundColor: theme.primary }}
                        />
                      </div>
                      <div
                        className="h-6 rounded-lg p-1"
                        style={{ backgroundColor: theme.surface }}
                      >
                        <div
                          className="h-1.5 w-full rounded"
                          style={{ backgroundColor: theme.secondary }}
                        />
                      </div>
                      <div
                        className="h-6 rounded-lg p-1"
                        style={{ backgroundColor: theme.surface }}
                      >
                        <div
                          className="h-1.5 w-[60%] rounded opacity-40"
                          style={{ backgroundColor: theme.text }}
                        />
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#5420d8] text-white">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer Actions */}
          <div className="absolute bottom-0 left-0 right-0 border-t border-gray-100 bg-white p-5 sm:rounded-bl-3xl">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="w-1/2 rounded-xl border border-gray-200 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex w-1/2 items-center justify-center gap-2 rounded-xl bg-[#5420d8] py-2.5 text-xs font-semibold text-white hover:bg-[#4518b5] transition disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Save Theme</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// COMPANY BACKGROUND THEME - END
// ============================================================
