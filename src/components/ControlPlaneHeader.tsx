"use client";

import Link from "next/link";
import { FileDown, Moon, ShieldCheck, Sun, Terminal } from "lucide-react";
import { useThemeEngine } from "@/components/ThemeProvider";

export function ControlPlaneHeader({
  fullName,
  onOpenCli,
  resumeUrl,
  resumeLabel,
  showResume,
}: {
  fullName: string;
  onOpenCli: () => void;
  resumeUrl?: string;
  resumeLabel?: string;
  showResume?: boolean;
}) {
  const { mode, toggleMode } = useThemeEngine();
  const hasResume = Boolean(showResume && resumeUrl && resumeUrl.trim().length > 0);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 border border-primary/40 text-primary font-mono text-xs font-bold">
              AZ
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {fullName}
              </span>
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                ctrl-plane // prod-eastus2
              </span>
            </div>
          </Link>
        </div>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 text-xs font-mono text-slate-600 dark:text-slate-300"
        >
          <a href="#overview" className="hover:text-primary transition-colors">
            01.overview
          </a>
          <a href="#architecture" className="hover:text-primary transition-colors">
            02.pipeline
          </a>
          <a href="#projects" className="hover:text-primary transition-colors">
            03.workloads
          </a>
          <a href="#gallery" className="hover:text-primary transition-colors">
            04.gallery
          </a>
          <a href="#contact" className="hover:text-primary transition-colors">
            05.uplink
          </a>
        </nav>

        <div className="flex items-center gap-2">
          {hasResume && (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              title={resumeLabel || "Download Resume (PDF)"}
              className="inline-flex items-center gap-1.5 rounded-lg border border-accent/40 bg-accent/10 px-2.5 py-1.5 font-mono text-xs font-medium text-accent hover:bg-accent/20 transition-colors"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Resume</span>
            </a>
          )}

          <button
            type="button"
            onClick={onOpenCli}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900/90 px-2.5 py-1.5 font-mono text-xs text-slate-700 dark:text-slate-200 hover:border-primary/60 hover:text-primary transition-colors"
            title="Open CLI / Terminal Mode (Ctrl+K)"
          >
            <Terminal className="h-3.5 w-3.5 text-accent" />
            <span className="hidden sm:inline">CLI</span>
            <kbd className="rounded bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-500 dark:text-slate-400">
              Ctrl+K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleMode}
            aria-label="Toggle dark or light mode"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-primary/60 transition-colors"
          >
            {mode === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" />
            )}
          </button>

          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono text-xs text-slate-600 dark:text-slate-300 hover:border-primary hover:text-primary transition-colors"
            title="Control Plane Admin CMS"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Admin</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
