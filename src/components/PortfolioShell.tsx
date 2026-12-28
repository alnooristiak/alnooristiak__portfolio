"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ControlPlaneHeader } from "@/components/ControlPlaneHeader";
import { TelemetryHero } from "@/components/TelemetryHero";
import { ProjectsGrid } from "@/components/ProjectsGrid";
import { SkillsMatrix } from "@/components/SkillsMatrix";
import { CredentialsSection } from "@/components/CredentialsSection";
import { DirectMessageForm } from "@/components/DirectMessageForm";
import { NewsletterForm } from "@/components/NewsletterForm";
import { SocialIcon } from "@/components/SocialIcon";
import type { PortfolioBundle } from "@/lib/data";

const PipelineArchitecture = dynamic(
  () =>
    import("@/components/PipelineArchitecture").then(
      (mod) => mod.PipelineArchitecture
    ),
  {
    ssr: false,
    loading: () => (
      <section id="architecture" className="py-10">
        <div className="h-[430px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/60 animate-pulse flex items-center justify-center font-mono text-xs text-slate-500">
          Initializing Azure React Flow Topology...
        </div>
      </section>
    ),
  }
);

const CliTerminalModal = dynamic(
  () =>
    import("@/components/CliTerminalModal").then(
      (mod) => mod.CliTerminalModal
    ),
  { ssr: false }
);

export function PortfolioShell({ data }: { data: PortfolioBundle }) {
  const router = useRouter();
  const [cliOpen, setCliOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        router.push("/admin");
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCliOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  const {
    settings,
    sections,
    pipelineNodes,
    projects,
    galleryImages,
    socialLinks,
    skillCategories,
    credentials,
  } = data;

  const activeSocials = socialLinks
    .filter((item) => item.is_active && item.url.trim().length > 0)
    .sort((a, b) => a.display_order - b.display_order);

  return (
    <div className="min-h-screen overflow-x-hidden bg-grid-pattern bg-grid-24">
      <ControlPlaneHeader
        fullName={settings.full_name}
        onOpenCli={() => setCliOpen(true)}
        resumeUrl={settings.resume_url}
        resumeLabel={settings.resume_label}
        showResume={settings.show_resume}
      />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 pb-16">
        <TelemetryHero
          settings={settings}
          socialLinks={socialLinks}
          heroBio={sections.hero_bio}
          aboutNarrative={sections.about_narrative}
          onOpenCli={() => setCliOpen(true)}
        />

        <PipelineArchitecture
          nodes={pipelineNodes}
          summarySection={sections.pipeline_summary}
        />

        <SkillsMatrix categories={skillCategories} />

        <ProjectsGrid projects={projects} />

        <CredentialsSection credentials={credentials} />

        <section id="contact" className="py-10 space-y-6">
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/90 p-5 sm:p-6 shadow-sm">
              <p className="font-mono text-xs uppercase tracking-widest text-primary mb-2">
                // 05. Direct Uplink
              </p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {sections.contact_note?.title || "Deploy Collaboration Channel"}
              </h2>
              {sections.contact_note && (
                <div
                  className="cms-prose mt-3 text-sm text-slate-600 dark:text-slate-300"
                  dangerouslySetInnerHTML={{
                    __html: sections.contact_note.content_html,
                  }}
                />
              )}
              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 font-mono text-xs space-y-1.5">
                <div>
                  <span className="text-slate-500">EMAIL: </span>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-primary hover:underline break-all"
                  >
                    {settings.email}
                  </a>
                </div>
                <div>
                  <span className="text-slate-500">REGION: </span>
                  <span className="text-slate-700 dark:text-slate-200">
                    {settings.location}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 min-w-0">
              <DirectMessageForm />
            </div>
          </div>

          {/* Full-Width Horizontal Subscription Banner */}
          <NewsletterForm />
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-canvas/90 py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 font-mono text-xs text-slate-500 dark:text-slate-400">
          <span>
            &copy; {new Date().getFullYear()} {settings.full_name} · Azure Big
            Data, Cloud, DevOps &amp; MLOps Engineer
          </span>
          {activeSocials.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              {activeSocials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="me noopener noreferrer"
                  aria-label={social.platform}
                  title={
                    social.handle
                      ? `${social.platform} (${social.handle})`
                      : social.platform
                  }
                  className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-primary transition-colors"
                >
                  <SocialIcon name={social.icon_name} className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{social.platform}</span>
                </a>
              ))}
            </div>
          )}
          <div className="flex items-center gap-4">
            <Link
              href="/gallery"
              className="hover:text-primary transition-colors"
            >
              Gallery
            </Link>
            <span>Press Ctrl+K for interactive CLI · Built on Next.js + Supabase</span>
          </div>
        </div>
      </footer>

      {cliOpen && (
        <CliTerminalModal
          open={cliOpen}
          onClose={() => setCliOpen(false)}
          settings={settings}
          socialLinks={socialLinks}
          skillCategories={skillCategories}
          heroBioHtml={sections.hero_bio?.content_html || settings.tagline}
          projects={projects}
          pipelineNodes={pipelineNodes}
          galleryImages={galleryImages}
        />
      )}
    </div>
  );
}
