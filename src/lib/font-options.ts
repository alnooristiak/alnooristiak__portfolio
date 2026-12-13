export const SANS_FONT_OPTIONS = [
  {
    key: "inter",
    label: "Inter",
    value: "Inter",
    cssVar: "var(--font-inter)",
    fallbackStack: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
  },
  {
    key: "plus-jakarta-sans",
    label: "Plus Jakarta Sans",
    value: "Plus Jakarta Sans",
    cssVar: "var(--font-plus-jakarta)",
    fallbackStack: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
  },
  {
    key: "space-grotesk",
    label: "Space Grotesk",
    value: "Space Grotesk",
    cssVar: "var(--font-space-grotesk)",
    fallbackStack: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
  },
  {
    key: "ibm-plex-sans",
    label: "IBM Plex Sans",
    value: "IBM Plex Sans",
    cssVar: "var(--font-ibm-plex)",
    fallbackStack: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
  },
] as const;

export const MONO_FONT_OPTIONS = [
  {
    key: "jetbrains-mono",
    label: "JetBrains Mono",
    value: "JetBrains Mono",
    cssVar: "var(--font-jetbrains)",
    fallbackStack: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  },
  {
    key: "fira-code",
    label: "Fira Code",
    value: "Fira Code",
    cssVar: "var(--font-fira-code)",
    fallbackStack: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  },
  {
    key: "source-code-pro",
    label: "Source Code Pro",
    value: "Source Code Pro",
    cssVar: "var(--font-source-code)",
    fallbackStack: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  },
] as const;

export function resolveSansCssVar(fontName?: string): string {
  const found = SANS_FONT_OPTIONS.find((f) => f.value === fontName);
  return found ? found.cssVar : "var(--font-inter)";
}

export function resolveMonoCssVar(fontName?: string): string {
  const found = MONO_FONT_OPTIONS.find((f) => f.value === fontName);
  return found ? found.cssVar : "var(--font-jetbrains)";
}
