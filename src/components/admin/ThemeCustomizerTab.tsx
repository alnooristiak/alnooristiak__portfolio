"use client";

import { useState } from "react";
import { Palette, RotateCcw, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { MONO_FONT_OPTIONS, SANS_FONT_OPTIONS } from "@/lib/font-options";
import { DEFAULT_SITE_SETTINGS } from "@/lib/default-data";
import { useThemeEngine } from "@/components/ThemeProvider";
import type { SiteSettings, ThemeConfig } from "@/types/database";

export function ThemeCustomizerTab({
  settings,
  onSettingsChange,
  onNotify,
}: {
  settings: SiteSettings;
  onSettingsChange: (next: SiteSettings) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const { applyLiveTheme, setMode } = useThemeEngine();
  const [saving, setSaving] = useState(false);

  const updateTheme = (patch: Partial<ThemeConfig>) => {
    const nextTheme: ThemeConfig = { ...settings.theme_config, ...patch };
    onSettingsChange({ ...settings, theme_config: nextTheme });
    applyLiveTheme(nextTheme);
    if (patch.defaultMode) {
      setMode(patch.defaultMode);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("site_settings")
      .upsert({
        id: 1,
        theme_config: settings.theme_config,
      });
    setSaving(false);
    if (error) onNotify(error.message, true);
    else onNotify("Global theme colors & Google Fonts saved to Supabase.");
  };

  const handleReset = () => {
    updateTheme(DEFAULT_SITE_SETTINGS.theme_config);
  };

  const tc = settings.theme_config;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <Palette className="h-5 w-5 text-primary" />
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Global Theme &amp; Google Font Customizer
            </h2>
            <span className="mt-1 inline-block rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary">
              Applies to: Entire Portfolio UI, Control Plane Accents, CLI &amp; OpenGraph Card
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 font-mono text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 font-mono text-xs font-semibold text-white hover:opacity-90"
          >
            <Save className="h-3.5 w-3.5" />{" "}
            {saving ? "Saving..." : "Save Theme"}
          </button>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {(
          [
            ["primaryColor", "Primary Color (Azure)"],
            ["accentColor", "Accent Color (Telemetry)"],
            ["backgroundColor", "Dark Background"],
            ["surfaceColor", "Dark Panel / Card Surface"],
          ] as const
        ).map(([field, label]) => (
          <div
            key={field}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4"
          >
            <label className="block font-mono text-xs text-slate-600 dark:text-slate-300 mb-2">
              {label}
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={tc[field]}
                onChange={(e) => updateTheme({ [field]: e.target.value })}
                className="h-10 w-12 cursor-pointer rounded border-0 bg-transparent"
              />
              <input
                type="text"
                value={tc[field]}
                onChange={(e) => updateTheme({ [field]: e.target.value })}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className="block font-mono text-xs mb-1.5">
            Default Color Mode
          </label>
          <select
            value={tc.defaultMode}
            onChange={(e) =>
              updateTheme({
                defaultMode: e.target.value === "light" ? "light" : "dark",
              })
            }
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
          >
            <option value="dark">Dark (Azure Observability)</option>
            <option value="light">Light (Clean Documentation)</option>
          </select>
        </div>

        <div>
          <label className="block font-mono text-xs mb-1.5">
            Primary Google Font (Sans)
          </label>
          <select
            value={tc.sansFont}
            onChange={(e) => updateTheme({ sansFont: e.target.value })}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
          >
            {SANS_FONT_OPTIONS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-mono text-xs mb-1.5">
            Telemetry / CLI Font (Mono)
          </label>
          <select
            value={tc.monoFont}
            onChange={(e) => updateTheme({ monoFont: e.target.value })}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
          >
            {MONO_FONT_OPTIONS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-primary/30 bg-primary/10 p-4">
        <div className="font-mono text-xs text-primary mb-1">
          LIVE TYPOGRAPHY &amp; TOKEN PREVIEW
        </div>
        <p className="text-base font-semibold">
          Al Noor Istiak — Azure Big Data, Cloud, DevOps &amp; MLOps Engineer
        </p>
        <p className="mt-1 font-mono text-xs text-accent">
          $ az aks get-credentials --resource-group rg-lakehouse-prod --name aks-mlops-01
        </p>
      </div>
    </div>
  );
}
