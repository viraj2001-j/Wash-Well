"use client";

// ============================================================
// COMPANY BACKGROUND THEME - START
// Added for company-specific dashboard background customization
// ============================================================

import React from "react";
import { Palette } from "lucide-react";
import { useCompanyTheme } from "./company-theme-provider";

export function CompanyThemeButton() {
  const { setIsDrawerOpen, isDrawerOpen } = useCompanyTheme();

  return (
    <button
      type="button"
      onClick={() => setIsDrawerOpen(!isDrawerOpen)}
      className="inline-flex items-center gap-2 rounded-xl border border-[#e2ddec] bg-white px-4 py-2.5 text-xs font-semibold text-[#322b3c] shadow-sm transition hover:bg-[#f9f8fc] active:scale-95"
    >
      <Palette className="h-4 w-4 text-[#5420d8]" />
      <span>Customize Theme</span>
    </button>
  );
}

// ============================================================
// COMPANY BACKGROUND THEME - END
// ============================================================
