import type { ThemeConfig } from "@/types/database";
import { resolveMonoCssVar, resolveSansCssVar } from "@/lib/font-options";

export function hexToRgbTuple(hex: string, fallback = "0 120 212"): string {
  const cleaned = (hex || "").replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return fallback;
  }
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

export function buildThemeCssVariables(theme: ThemeConfig): Record<string, string> {
  return {
    "--color-primary-rgb": hexToRgbTuple(theme.primaryColor, "0 120 212"),
    "--color-accent-rgb": hexToRgbTuple(theme.accentColor, "16 185 129"),
    "--color-bg-rgb": hexToRgbTuple(theme.backgroundColor, "9 13 22"),
    "--color-surface-rgb": hexToRgbTuple(theme.surfaceColor, "17 24 39"),
    "--color-panel-rgb": hexToRgbTuple(theme.surfaceColor, "17 24 39"),
    "--color-border-rgb": "51 65 85",
    "--font-sans": resolveSansCssVar(theme.sansFont),
    "--font-mono": resolveMonoCssVar(theme.monoFont),
  };
}
