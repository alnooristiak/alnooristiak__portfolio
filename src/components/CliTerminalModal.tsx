"use client";

import { useEffect, useRef, useState } from "react";
import { Terminal, X } from "lucide-react";
import { stripHtml } from "@/lib/seo";
import { useThemeEngine } from "@/components/ThemeProvider";
import type {
  GalleryImage,
  PipelineNodeRecord,
  ProjectRecord,
  SiteSettings,
  SkillCategoryRecord,
  SocialLinkRecord,
} from "@/types/database";

type LogEntry = {
  id: number;
  command?: string;
  lines: string[];
  tone?: "info" | "accent" | "error";
};

export function CliTerminalModal({
  open,
  onClose,
  settings,
  socialLinks,
  skillCategories,
  heroBioHtml,
  projects,
  pipelineNodes,
  galleryImages,
}: {
  open: boolean;
  onClose: () => void;
  settings: SiteSettings;
  socialLinks: SocialLinkRecord[];
  skillCategories: SkillCategoryRecord[];
  heroBioHtml: string;
  projects: ProjectRecord[];
  pipelineNodes: PipelineNodeRecord[];
  galleryImages: GalleryImage[];
}) {
  const { setMode } = useThemeEngine();
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<LogEntry[]>([
    {
      id: 0,
      lines: [
        `Connected to ${settings.full_name} Azure Control Plane CLI v2.6`,
        `Type "help" to view available commands (whoami, projects, skills, pipeline, gallery, socials, theme dark|light, clear, exit).`,
      ],
      tone: "accent",
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  if (!open) return null;

  const execute = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const lower = cmd.toLowerCase();

    if (lower === "clear") {
      setHistory([]);
      return;
    }
    if (lower === "exit" || lower === "quit") {
      onClose();
      return;
    }

    let lines: string[] = [];
    let tone: LogEntry["tone"] = "info";

    if (lower === "help") {
      lines = [
        "Available commands:",
        "  whoami            - Engineer identity, role, location & bio",
        "  skills            - Azure Big Data, DevOps, Cloud & MLOps stack",
        "  pipeline          - Inspect Medallion Lakehouse nodes",
        "  projects          - List deployed cloud workloads",
        "  gallery           - Show Photo & Lab Gallery items",
        "  socials           - Print verified social & profile endpoints",
        "  theme dark|light  - Switch UI color mode",
        "  clear | exit      - Clear buffer or close CLI",
      ];
    } else if (lower === "whoami") {
      lines = [
        `Name:     ${settings.full_name}`,
        `Role:     ${settings.role_title}`,
        `Location: ${settings.location}`,
        `Email:    ${settings.email}`,
        `Bio:      ${stripHtml(heroBioHtml) || settings.tagline}`,
      ];
      tone = "accent";
    } else if (lower === "skills") {
      const sortedCats = [...skillCategories].sort(
        (a, b) => a.sort_order - b.sort_order
      );
      lines =
        sortedCats.length > 0
          ? sortedCats.map(
              (c) =>
                `${c.category_name.padEnd(32, " ")} : ${c.skills
                  .map((s) => s.name)
                  .join(", ")}`
            )
          : ["No skills configured."];
    } else if (lower === "pipeline") {
      lines = pipelineNodes.map(
        (n, idx) =>
          `[${idx + 1}] ${n.label} (${n.service_name}) -> ${
            n.metrics[0]?.label || "SLA"
          }: ${n.metrics[0]?.value || "OK"}`
      );
    } else if (lower === "projects") {
      lines = projects.map(
        (p, idx) =>
          `[${idx + 1}] ${p.title} | ${p.metrics_badge} | [${p.architecture_stack.join(
            ", "
          )}]`
      );
    } else if (lower === "gallery") {
      lines = galleryImages.map(
        (g, idx) =>
          `[${idx + 1}] (${g.category}) ${g.title} -> /gallery#image-${g.slug}`
      );
    } else if (lower === "socials") {
      const active = socialLinks
        .filter((s) => s.is_active && s.url.trim().length > 0)
        .sort((a, b) => a.display_order - b.display_order);
      lines =
        active.length > 0
          ? active.map(
              (s) =>
                `${s.platform.padEnd(11, " ")} ${(s.handle || "").padEnd(18, " ")} : ${s.url}`
            )
          : ["No active social links configured."];
    } else if (lower === "theme dark") {
      setMode("dark");
      lines = ["Color mode switched to DARK."];
      tone = "accent";
    } else if (lower === "theme light") {
      setMode("light");
      lines = ["Color mode switched to LIGHT."];
      tone = "accent";
    } else {
      lines = [`Command not found: "${cmd}". Type "help" for valid commands.`];
      tone = "error";
    }

    setHistory((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), command: cmd, lines, tone },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    execute(input);
    setInput("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="CLI Terminal Mode"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-950 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3 sm:px-4 py-3">
          <div className="flex items-center gap-2 font-mono text-[11px] sm:text-xs text-slate-300 min-w-0">
            <Terminal className="h-4 w-4 shrink-0 text-accent" />
            <span className="truncate">al-noor-istiak@azure-ctrl-plane:~</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {["whoami", "skills", "projects", "gallery", "socials"].map(
              (quick) => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => execute(quick)}
                  className="hidden md:inline-block rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 font-mono text-[10px] text-slate-300 hover:border-primary hover:text-white"
                >
                  {quick}
                </button>
              )
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded p-1 text-slate-400 hover:text-white"
              aria-label="Close CLI mode"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mobile Quick-Command Strip */}
        <div className="flex md:hidden items-center gap-1.5 overflow-x-auto border-b border-slate-800 bg-slate-900/60 px-3 py-2">
          {["whoami", "skills", "projects", "gallery", "socials"].map(
            (quick) => (
              <button
                key={quick}
                type="button"
                onClick={() => execute(quick)}
                className="shrink-0 rounded border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-mono text-[11px] text-slate-300 hover:border-primary hover:text-white"
              >
                {quick}
              </button>
            )
          )}
        </div>

        <div className="h-64 sm:h-80 overflow-y-auto p-3 sm:p-4 font-mono text-xs sm:text-sm space-y-3">
          {history.map((entry) => (
            <div key={entry.id} className="space-y-1">
              {entry.command && (
                <div className="text-sky-400">
                  <span className="text-accent">$</span> {entry.command}
                </div>
              )}
              {entry.lines.map((line, i) => (
                <div
                  key={i}
                  className={
                    entry.tone === "error"
                      ? "text-rose-400 whitespace-pre-wrap break-words"
                      : entry.tone === "accent"
                      ? "text-emerald-300 whitespace-pre-wrap break-words"
                      : "text-slate-300 whitespace-pre-wrap break-words"
                  }
                >
                  {line}
                </div>
              ))}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-slate-800 bg-slate-900/70 px-4 py-3 font-mono text-sm"
        >
          <span className="text-accent font-bold">$</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a command (e.g. whoami, projects, skills, gallery, socials)..."
            className="w-full bg-transparent text-slate-100 placeholder-slate-500 focus:outline-none"
          />
        </form>
      </div>
    </div>
  );
}
