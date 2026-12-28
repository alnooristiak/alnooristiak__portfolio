"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderGit2,
  Gauge,
  Images,
  X,
} from "lucide-react";
import { ProjectShareToolbar } from "@/components/ProjectShareToolbar";
import type { ProjectImage, ProjectRecord } from "@/types/database";

function getProjectImages(project: ProjectRecord): ProjectImage[] {
  const list = Array.isArray(project.images)
    ? project.images.filter((img) => img && typeof img.url === "string" && img.url.trim().length > 0)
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

export function ProjectsGrid({ projects }: { projects: ProjectRecord[] }) {
  const [modalState, setModalState] = useState<{
    project: ProjectRecord;
    images: ProjectImage[];
    index: number;
  } | null>(null);

  useEffect(() => {
    if (!modalState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalState(null);
      if (e.key === "ArrowRight") {
        setModalState((prev) =>
          prev
            ? { ...prev, index: (prev.index + 1) % prev.images.length }
            : null
        );
      }
      if (e.key === "ArrowLeft") {
        setModalState((prev) =>
          prev
            ? {
                ...prev,
                index:
                  (prev.index - 1 + prev.images.length) % prev.images.length,
              }
            : null
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalState]);

  const openProjectGallery = (project: ProjectRecord) => {
    const imgs = getProjectImages(project);
    if (imgs.length === 0) return;
    const coverIdx = project.cover_image_url
      ? Math.max(
          0,
          imgs.findIndex((i) => i.url === project.cover_image_url)
        )
      : 0;
    setModalState({ project, images: imgs, index: coverIdx });
  };

  return (
    <section id="projects" className="py-10">
      <div className="mb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          // 03. Production Workloads &amp; Architecture Showcase
        </p>
        <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Featured Projects &amp; Case Studies
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => {
          const imgs = getProjectImages(project);
          const coverUrl = project.cover_image_url || imgs[0]?.url || "";
          const coverAlt =
            imgs.find((i) => i.url === coverUrl)?.alt || project.title;

          return (
            <article
              key={project.id}
              id={`project-${project.slug}`}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/90 overflow-hidden shadow-sm hover:border-primary/60 transition-colors"
            >
              <div>
                {coverUrl && (
                  <div
                    onClick={() => openProjectGallery(project)}
                    className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950 border-b border-slate-200 dark:border-slate-800 group cursor-pointer"
                  >
                    <Image
                      src={coverUrl}
                      alt={coverAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 right-3 rounded-md bg-slate-950/80 backdrop-blur border border-slate-700 px-2.5 py-1 font-mono text-[11px] text-slate-100">
                      1 / {imgs.length}{" "}
                      {imgs.length === 1 ? "Visual" : "Visuals"}
                    </div>
                  </div>
                )}

                <div className="p-6 pb-0">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/30 px-2.5 py-0.5 font-mono text-[11px] text-primary">
                      <Gauge className="h-3 w-3" />
                      {project.metrics_badge || "Production"}
                    </span>
                    <FolderGit2 className="h-4 w-4 text-slate-400" />
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="hover:text-primary transition-colors"
                    >
                      {project.title}
                    </Link>
                  </h3>

                  <div
                    className="cms-prose mt-3 text-sm text-slate-600 dark:text-slate-300"
                    dangerouslySetInnerHTML={{ __html: project.summary_html }}
                  />
                </div>
              </div>

              <div className="p-6 pt-4 mt-5 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {project.architecture_stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1 font-semibold text-white hover:opacity-90 transition-opacity"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Case Study
                  </Link>
                  {imgs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => openProjectGallery(project)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1 text-primary hover:bg-primary/20 transition-colors"
                    >
                      <Images className="h-3.5 w-3.5" />
                      Screenshots ({imgs.length})
                    </button>
                  )}
                  <ProjectShareToolbar
                    slug={project.slug}
                    title={project.title}
                    compact
                  />
                  {project.repo_url && (
                    <a
                      href={project.repo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      Repo <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {project.live_url && (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-accent hover:underline"
                    >
                      Live <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Multi-Image Project Showcase Lightbox / Carousel */}
      {modalState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/92 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${modalState.project.title} Screenshots`}
          onClick={() => setModalState(null)}
        >
          <div
            className="w-full max-w-5xl rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-3">
              <div>
                <span className="font-mono text-[11px] text-accent">
                  PROJECT SHOWCASE // {modalState.index + 1} OF{" "}
                  {modalState.images.length}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  {modalState.project.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setModalState(null)}
                className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:text-white"
                aria-label="Close project screenshots"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-slate-950">
              <Image
                src={modalState.images[modalState.index].url}
                alt={
                  modalState.images[modalState.index].alt ||
                  modalState.project.title
                }
                fill
                sizes="(max-width: 1024px) 100vw, 1000px"
                className="object-contain"
              />

              {modalState.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setModalState((prev) =>
                        prev
                          ? {
                              ...prev,
                              index:
                                (prev.index - 1 + prev.images.length) %
                                prev.images.length,
                            }
                          : null
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/85 border border-slate-700 p-2 text-slate-200 hover:border-primary"
                    aria-label="Previous screenshot"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setModalState((prev) =>
                        prev
                          ? {
                              ...prev,
                              index: (prev.index + 1) % prev.images.length,
                            }
                          : null
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/85 border border-slate-700 p-2 text-slate-200 hover:border-primary"
                    aria-label="Next screenshot"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {modalState.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {modalState.images.map((img, i) => (
                  <button
                    key={`${img.url}-${i}`}
                    type="button"
                    onClick={() =>
                      setModalState((prev) =>
                        prev ? { ...prev, index: i } : null
                      )
                    }
                    className={`relative h-16 w-28 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                      modalState.index === i
                        ? "border-primary ring-2 ring-primary/40"
                        : "border-slate-700 opacity-65 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img.url}
                      alt={img.alt || `Screenshot ${i + 1}`}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
