// ============================================================
// COMPANY BACKGROUND THEME - START
// Added for company-specific dashboard background customization
// ============================================================

export interface CompanyThemeConfig {
  id: string;
  name: string;
  description: string;
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  border: string;
  accentBadgeBg: string;
  accentBadgeText: string;
  isDark?: boolean;
}

export const COMPANY_THEMES: Record<string, CompanyThemeConfig> = {
  ocean: {
    id: "ocean",
    name: "Ocean Blue",
    description: "Crisp blue tones with refreshing azure background",
    primary: "#2563EB",
    secondary: "#0EA5E9",
    background: "#F0F9FF",
    surface: "#FFFFFF",
    text: "#0F172A",
    border: "#E0F2FE",
    accentBadgeBg: "#E0F2FE",
    accentBadgeText: "#0369A1",
    isDark: false,
  },
  emerald: {
    id: "emerald",
    name: "Emerald",
    description: "Lush green accents with clean mint environment",
    primary: "#059669",
    secondary: "#10B981",
    background: "#ECFDF5",
    surface: "#FFFFFF",
    text: "#064E3B",
    border: "#D1FAE5",
    accentBadgeBg: "#D1FAE5",
    accentBadgeText: "#047857",
    isDark: false,
  },
  violet: {
    id: "violet",
    name: "Violet",
    description: "Vibrant purple highlights with soft lavender background",
    primary: "#7C3AED",
    secondary: "#8B5CF6",
    background: "#F5F3FF",
    surface: "#FFFFFF",
    text: "#2E1065",
    border: "#EDE9FE",
    accentBadgeBg: "#EDE9FE",
    accentBadgeText: "#6D28D9",
    isDark: false,
  },
  rose: {
    id: "rose",
    name: "Rose",
    description: "Elegant crimson tones with delicate rose wash",
    primary: "#E11D48",
    secondary: "#F43F5E",
    background: "#FFF1F2",
    surface: "#FFFFFF",
    text: "#4C0519",
    border: "#FFE4E6",
    accentBadgeBg: "#FFE4E6",
    accentBadgeText: "#BE123C",
    isDark: false,
  },
  amber: {
    id: "amber",
    name: "Amber",
    description: "Warm golden hues with subtle amber backdrop",
    primary: "#D97706",
    secondary: "#F59E0B",
    background: "#FFFBEB",
    surface: "#FFFFFF",
    text: "#451A03",
    border: "#FEF3C7",
    accentBadgeBg: "#FEF3C7",
    accentBadgeText: "#B45309",
    isDark: false,
  },
  slate: {
    id: "slate",
    name: "Slate",
    description: "Sophisticated corporate grey with clean slate background",
    primary: "#475569",
    secondary: "#64748B",
    background: "#F8FAFC",
    surface: "#FFFFFF",
    text: "#0F172A",
    border: "#E2E8F0",
    accentBadgeBg: "#F1F5F9",
    accentBadgeText: "#334155",
    isDark: false,
  },
  indigo: {
    id: "indigo",
    name: "Indigo",
    description: "Deep indigo primary with calming ultramarine background",
    primary: "#4F46E5",
    secondary: "#6366F1",
    background: "#EEF2FF",
    surface: "#FFFFFF",
    text: "#1E1B4B",
    border: "#E0E7FF",
    accentBadgeBg: "#E0E7FF",
    accentBadgeText: "#3730A3",
    isDark: false,
  },
  cyan: {
    id: "cyan",
    name: "Cyan",
    description: "Bright teal-cyan highlights with crisp seafoam wash",
    primary: "#0891B2",
    secondary: "#06B6D4",
    background: "#ECFEFF",
    surface: "#FFFFFF",
    text: "#083344",
    border: "#CFFAFE",
    accentBadgeBg: "#CFFAFE",
    accentBadgeText: "#0E7490",
    isDark: false,
  },
  "dark-premium": {
    id: "dark-premium",
    name: "Dark Premium",
    description: "Sleek dark theme with neon purple accents",
    primary: "#A78BFA",
    secondary: "#6366F1",
    background: "#0F172A",
    surface: "#1E293B",
    text: "#F8FAFC",
    border: "#334155",
    accentBadgeBg: "#312E81",
    accentBadgeText: "#C7D2FE",
    isDark: true,
  },
  graphite: {
    id: "graphite",
    name: "Graphite",
    description: "Ultra-dark obsidian theme with sharp neutral contrasts",
    primary: "#888888",
    secondary: "#AAAAAA",
    background: "#18181B",
    surface: "#27272A",
    text: "#FAFAFA",
    border: "#3F3F46",
    accentBadgeBg: "#3F3F46",
    accentBadgeText: "#E4E4E7",
    isDark: true,
  },
};

export const DEFAULT_COMPANY_THEME_ID = "ocean";

export function getCompanyTheme(themeId?: string | null): CompanyThemeConfig {
  if (!themeId || !COMPANY_THEMES[themeId]) {
    return COMPANY_THEMES[DEFAULT_COMPANY_THEME_ID];
  }
  return COMPANY_THEMES[themeId];
}

// ============================================================
// COMPANY BACKGROUND THEME - END
// ============================================================
