import {
  Fira_Code,
  IBM_Plex_Sans,
  Inter,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Source_Code_Pro,
  Space_Grotesk,
} from "next/font/google";

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex",
  display: "swap",
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const firaCode = Fira_Code({
  subsets: ["latin"],
  variable: "--font-fira-code",
  display: "swap",
});

export const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  variable: "--font-source-code",
  display: "swap",
});

export const SANS_FONT_OPTIONS = [
  { label: "Inter", value: "Inter", cssVar: "var(--font-inter)" },
  {
    label: "Plus Jakarta Sans",
    value: "Plus Jakarta Sans",
    cssVar: "var(--font-plus-jakarta)",
  },
  {
    label: "Space Grotesk",
    value: "Space Grotesk",
    cssVar: "var(--font-space-grotesk)",
  },
  {
    label: "IBM Plex Sans",
    value: "IBM Plex Sans",
    cssVar: "var(--font-ibm-plex)",
  },
] as const;

export const MONO_FONT_OPTIONS = [
  {
    label: "JetBrains Mono",
    value: "JetBrains Mono",
    cssVar: "var(--font-jetbrains)",
  },
  { label: "Fira Code", value: "Fira Code", cssVar: "var(--font-fira-code)" },
  {
    label: "Source Code Pro",
    value: "Source Code Pro",
    cssVar: "var(--font-source-code)",
  },
] as const;

export function getAllFontVariablesClassName(): string {
  return [
    inter.variable,
    plusJakartaSans.variable,
    spaceGrotesk.variable,
    ibmPlexSans.variable,
    jetbrainsMono.variable,
    firaCode.variable,
    sourceCodePro.variable,
  ].join(" ");
}

export function resolveSansCssVar(fontName?: string): string {
  const found = SANS_FONT_OPTIONS.find((f) => f.value === fontName);
  return found ? found.cssVar : "var(--font-inter)";
}

export function resolveMonoCssVar(fontName?: string): string {
  const found = MONO_FONT_OPTIONS.find((f) => f.value === fontName);
  return found ? found.cssVar : "var(--font-jetbrains)";
}
