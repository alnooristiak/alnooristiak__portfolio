import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, FolderGit2, Gauge } from "lucide-react";
import { getPortfolioData } from "@/lib/data";
import { getSiteUrl, stripHtml, toAbsoluteUrl } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { ProjectShareToolbar } from "@/components/ProjectShareToolbar";
import { ProjectCaseStudyGallery } from "@/components/ProjectCaseStudyGallery";
import type { ProjectImage, ProjectRecord } from "@/types/database";

export const dynamic = "force-dynamic";

function collectProjectImages(project: ProjectRecord): ProjectImage[] {
  const list = Array.isArray(project.images)
    ? project.images.filter(
        (img) => img && typeof img.url === "string" && img.url.trim().length > 0
      )
    : [];

  if (list.length > 0) {
    if (
      project.cover_image_url &&
      !list.some((img) => img.url === project.cover_image_url)
    ) {
      return [{ url: project.cover_image_url, alt: project.title }, ...list];
    }
    return list;
  }

  if (project.cover_image_url) {
    return [{ url: project.cover_image_url, alt: project.title }];
  }
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { settings, projects } = await getPortfolioData();
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  const siteUrl = getSiteUrl();
  const summary = stripHtml(project.summary_html) || settings.tagline;
  const imgs = collectProjectImages(project);
  const firstImg =
    imgs[0]?.url || project.cover_image_url || `${siteUrl}/opengraph-image`;
  const absoluteOg = toAbsoluteUrl(firstImg);

  return {
    title: project.title,
    description: summary,
    keywords: [
      project.title,
      ...project.architecture_stack,
      settings.full_name,
      "Azure Data Engineering",
    ],
    alternates: {
      canonical: `/projects/${project.slug}`,
    },
    openGraph: {
      type: "article",
      url: `${siteUrl}/projects/${project.slug}`,
      title: `${project.title} | ${settings.full_name}`,
      description: summary,
      images: [
        {
          url: absoluteOg,
          alt: imgs[0]?.alt || project.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} | ${settings.full_name}`,
      description: summary,
      images: [absoluteOg],
    },
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { settings, projects } = await getPortfolioData();
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const imgs = collectProjectImages(project);
  const summary = stripHtml(project.summary_html) || settings.tagline;

  const projectJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      "@id": `${siteUrl}/projects/${project.slug}#work`,
      name: project.title,
      description: summary,
      url: `${siteUrl}/projects/${project.slug}`,
      author: {
        "@id": `${siteUrl}/#person`,
      },
      keywords: project.architecture_stack.join(", "),
      image: imgs.map((img) => toAbsoluteUrl(img.url)),
      ...(project.repo_url ? { codeRepository: project.repo_url } : {}),
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-grid-pattern bg-grid-24 pb-16">
      <JsonLd data={projectJsonLd} />

      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900/90 px-3 py-1.5 font-mono text-xs text-slate-700 dark:text-slate-200 hover:border-primary hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </Link>

          <Link
            href="/gallery"
            className="font-mono text-xs text-slate-500 dark:text-slate-400 hover:text-primary transition-colors"
          >
            Visual Gallery
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-8 sm:pt-10 space-y-6">
        <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/95 p-5 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/30 px-3 py-1 font-mono text-xs text-primary">
              <Gauge className="h-3.5 w-3.5" />
              {project.metrics_badge || "Production Case Study"}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-500 dark:text-slate-400">
              <FolderGit2 className="h-3.5 w-3.5 text-accent" />
              slug: {project.slug}
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              {project.title}
            </h1>
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Authored by {settings.full_name} · {settings.role_title}
            </p>
          </div>

          {/* Share Toolbar */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-2">
            <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
              Share Case Study
            </div>
            <ProjectShareToolbar
              slug={project.slug}
              title={project.title}
              siteUrl={siteUrl}
            />
          </div>

          {/* Interactive Screenshots & Architecture Visuals */}
          <ProjectCaseStudyGallery
            title={project.title}
            images={imgs}
            initialCoverUrl={project.cover_image_url}
          />

          {/* Full Architecture Notes */}
          <div className="space-y-2">
            <h2 className="font-mono text-xs uppercase tracking-widest text-primary">
              // Architecture &amp; Engineering Notes
            </h2>
            <div
              className="cms-prose text-sm sm:text-base text-slate-700 dark:text-slate-200"
              dangerouslySetInnerHTML={{ __html: project.summary_html }}
            />
          </div>

          {/* Tech Stack Tags */}
          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="font-mono text-xs uppercase tracking-widest text-slate-500">
              Tech Stack
            </div>
            <div className="flex flex-wrap gap-2">
              {project.architecture_stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-1 font-mono text-xs text-slate-700 dark:text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* External Links */}
          {(project.repo_url || project.live_url) && (
            <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 font-mono text-xs">
              {project.repo_url && (
                <a
                  href={project.repo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 font-semibold text-white hover:opacity-90 transition-opacity"
                >
                  View GitHub Repository <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              {project.live_url && (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-accent/50 bg-accent/15 px-4 py-2 font-semibold text-accent hover:bg-accent/25 transition-colors"
                >
                  Open Live Telemetry <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}
        </article>
      </main>
    </div>
  );
}
