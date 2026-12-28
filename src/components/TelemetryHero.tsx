import Image from "next/image";
import {
  Activity,
  Cloud,
  Cpu,
  Database,
  ExternalLink,
  FileDown,
  GitBranch,
  MapPin,
  Terminal,
} from "lucide-react";
import { SocialIcon } from "@/components/SocialIcon";
import type { CmsSection, SiteSettings, SocialLinkRecord } from "@/types/database";

const TELEMETRY_KPI = [
  {
    label: "EVENT STREAM THROUGHPUT",
    value: "1.4M / min",
    delta: "+18.4% Photon",
    icon: Activity,
  },
  {
    label: "LAKEHOUSE MANAGED",
    value: "185 TB",
    delta: "Delta ZSTD 4.8x",
    icon: Database,
  },
  {
    label: "AKS INFERENCE P95",
    value: "18.4 ms",
    delta: "99.98% SLA",
    icon: Cpu,
  },
  {
    label: "TERRAFORM DRIFT",
    value: "0 Resources",
    delta: "GitOps Synced",
    icon: GitBranch,
  },
];

export function TelemetryHero({
  settings,
  socialLinks,
  heroBio,
  aboutNarrative,
  onOpenCli,
}: {
  settings: SiteSettings;
  socialLinks: SocialLinkRecord[];
  heroBio?: CmsSection;
  aboutNarrative?: CmsSection;
  onOpenCli?: () => void;
}) {
  const activeSocials = socialLinks
    .filter((item) => item.is_active && item.url.trim().length > 0)
    .sort((a, b) => a.display_order - b.display_order);

  const effectiveResumeUrl =
    settings.resume_url?.trim() ||
    process.env.NEXT_PUBLIC_RESUME_URL?.trim() ||
    "";
  const showResumeCta = Boolean(
    settings.show_resume !== false && effectiveResumeUrl.length > 0
  );

  return (
    <section id="overview" className="relative pt-6 pb-10 sm:pt-14 sm:pb-12">
      <div className="grid gap-5 sm:gap-6 lg:grid-cols-12">
        {/* Main Identity & Control Plane Card */}
        <div className="lg:col-span-8 min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/90 p-4 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200 dark:border-slate-800 pb-4 mb-5 sm:mb-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 border border-accent/30 px-2.5 sm:px-3 py-1 font-mono text-[10px] sm:text-xs text-accent">
              <span className="h-2 w-2 shrink-0 rounded-full bg-accent animate-pulse" />
              <span className="leading-tight">AVAILABLE FOR CLOUD &amp; MLOPS</span>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
              {settings.location}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <div className="relative h-28 w-28 sm:h-32 sm:w-32 shrink-0 overflow-hidden rounded-2xl border-2 border-primary/40 bg-slate-900 shadow-lg">
              <Image
                src={
                  settings.profile_image_url ||
                  "/images/al-noor-istiak-avatar.svg"
                }
                alt={settings.profile_image_alt || settings.full_name}
                fill
                priority
                sizes="128px"
                className="object-cover"
              />
            </div>

            <div className="space-y-2 sm:space-y-2.5 flex-1 min-w-0">
              <p className="font-mono text-[11px] sm:text-xs uppercase tracking-widest text-primary break-words">
                // Azure Cloud Control Plane &amp; Observability Profile
              </p>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white break-words">
                {settings.full_name}
              </h1>
              <p className="font-mono text-sm sm:text-base text-sky-600 dark:text-sky-400 font-medium">
                {settings.role_title}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {settings.tagline}
              </p>
            </div>
          </div>

          {heroBio && (
            <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 sm:p-5">
              <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                $ cat /etc/control-plane/{heroBio.section_key}.md
              </div>
              <div
                className="cms-prose text-sm sm:text-base text-slate-700 dark:text-slate-200"
                dangerouslySetInnerHTML={{ __html: heroBio.content_html }}
              />
            </div>
          )}

          {/* Row 1: Social Links (rel="me" for Google Entity Verification) */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {activeSocials.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="me noopener noreferrer"
                title={
                  social.handle
                    ? `${social.platform} (${social.handle})`
                    : social.platform
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 px-3 py-1.5 font-mono text-xs text-slate-700 dark:text-slate-200 hover:border-primary hover:text-primary transition-colors"
              >
                <SocialIcon name={social.icon_name} className="h-3.5 w-3.5 text-primary" />
                <span>{social.platform}</span>
                <ExternalLink className="h-3 w-3 opacity-60" />
              </a>
            ))}
          </div>

          {/* Row 2: Action Buttons aligned together on the left */}
          {(showResumeCta || onOpenCli) && (
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center gap-3">
              {showResumeCta && (
                <a
                  href="/api/resume"
                  download
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-accent/50 bg-accent/15 px-4 py-2 font-mono text-xs font-semibold text-accent hover:bg-accent/25 transition-colors"
                >
                  <FileDown className="h-3.5 w-3.5 shrink-0" />
                  <span>{settings.resume_label || "Download Resume"}</span>
                </a>
              )}
              {onOpenCli && (
                <button
                  type="button"
                  onClick={onOpenCli}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 font-mono text-xs font-semibold text-white hover:opacity-90 transition-opacity"
                >
                  <Terminal className="h-3.5 w-3.5 shrink-0" />
                  <span>Launch CLI (Ctrl+K)</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Grafana Observability Side Panel */}
        <div className="lg:col-span-4 min-w-0 flex flex-col gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/90 p-5 shadow-sm flex-1">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                <Cloud className="h-4 w-4 text-primary" />
                GRAFANA // CLUSTER TELEMETRY
              </span>
              <span className="font-mono text-[11px] text-accent">LIVE</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {TELEMETRY_KPI.map((metric) => {
                const Icon = metric.icon;
                return (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-3.5"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      <span>{metric.label}</span>
                      <Icon className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div className="mt-1 flex items-baseline justify-between">
                      <span className="font-mono text-lg font-bold text-slate-900 dark:text-white">
                        {metric.value}
                      </span>
                      <span className="font-mono text-[11px] text-accent">
                        {metric.delta}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {aboutNarrative && (
        <article className="mt-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/90 p-6 shadow-sm">
          <h2 className="font-mono text-xs uppercase tracking-wider text-primary mb-2">
            // {aboutNarrative.title}
          </h2>
          <div
            className="cms-prose text-sm sm:text-base text-slate-700 dark:text-slate-200"
            dangerouslySetInnerHTML={{ __html: aboutNarrative.content_html }}
          />
        </article>
      )}
    </section>
  );
}
