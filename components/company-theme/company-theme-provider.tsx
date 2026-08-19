"use client";

// ============================================================
// COMPANY BACKGROUND THEME - START
// Added for company-specific dashboard background customization
// ============================================================

import React, { createContext, useContext, useState, useMemo } from "react";
import {
  CompanyThemeConfig,
  getCompanyTheme,
  DEFAULT_COMPANY_THEME_ID,
} from "./company-theme-config";

interface CompanyThemeContextType {
  activeThemeId: string;
  previewThemeId: string | null;
  currentTheme: CompanyThemeConfig;
  setPreviewThemeId: (id: string | null) => void;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  setActiveThemeId: (id: string) => void;
}

const CompanyThemeContext = createContext<CompanyThemeContextType | undefined>(
  undefined
);

export function CompanyThemeProvider({
  initialTheme,
  children,
}: {
  initialTheme?: string | null;
  children: React.ReactNode;
}) {
  const [activeThemeId, setActiveThemeId] = useState<string>(
    initialTheme || DEFAULT_COMPANY_THEME_ID
  );
  const [previewThemeId, setPreviewThemeId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const effectiveThemeId = previewThemeId || activeThemeId;
  const currentTheme = useMemo(
    () => getCompanyTheme(effectiveThemeId),
    [effectiveThemeId]
  );

  const themeStyle = useMemo(
    () =>
      ({
        "--company-primary": currentTheme.primary,
        "--company-secondary": currentTheme.secondary,
        "--company-background": currentTheme.background,
        "--company-surface": currentTheme.surface,
        "--company-text": currentTheme.text,
        "--company-border": currentTheme.border,
        "--company-badge-bg": currentTheme.accentBadgeBg,
        "--company-badge-text": currentTheme.accentBadgeText,
        backgroundColor: currentTheme.background,
        color: currentTheme.text,
      } as React.CSSProperties),
    [currentTheme]
  );

  return (
    <CompanyThemeContext.Provider
      value={{
        activeThemeId,
        previewThemeId,
        currentTheme,
        setPreviewThemeId,
        isDrawerOpen,
        setIsDrawerOpen,
        setActiveThemeId,
      }}
    >
      <div
        className="min-h-screen transition-colors duration-300"
        style={themeStyle}
      >
        {children}
      </div>
    </CompanyThemeContext.Provider>
  );
}

export function useCompanyTheme() {
  const context = useContext(CompanyThemeContext);
  if (!context) {
    throw new Error(
      "useCompanyTheme must be used within a CompanyThemeProvider"
    );
  }
  return context;
}

// ============================================================
// COMPANY BACKGROUND THEME - END
// ============================================================
