"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { ProjectImage } from "@/types/database";

export function ProjectCaseStudyGallery({
  title,
  images,
  initialCoverUrl,
}: {
  title: string;
  images: ProjectImage[];
  initialCoverUrl?: string;
}) {
  const startIdx = initialCoverUrl
    ? Math.max(
        0,
        images.findIndex((img) => img.url === initialCoverUrl)
      )
    : 0;

  const [activeIndex, setActiveIndex] = useState(startIdx);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev + 1) % images.length);
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, images.length]);

  if (images.length === 0) return null;

  const active = images[activeIndex] || images[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 group">
        <Image
          src={active.url}
          alt={active.alt || title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 1024px"
          className="object-contain cursor-pointer"
          onClick={() => setLightboxOpen(true)}
        />

        <div className="absolute top-3 left-3 rounded-md bg-slate-950/85 border border-slate-700 px-2.5 py-1 font-mono text-[11px] text-slate-200">
          {activeIndex + 1} / {images.length} Visuals
        </div>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="absolute top-3 right-3 rounded-md bg-slate-950/85 border border-slate-700 p-1.5 text-slate-200 hover:border-primary"
          aria-label="Expand image"
        >
          <Expand className="h-4 w-4" />
        </button>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setActiveIndex(
                  (activeIndex - 1 + images.length) % images.length
                )
              }
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/85 border border-slate-700 p-2 text-slate-200 hover:border-primary"
              aria-label="Previous visual"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((activeIndex + 1) % images.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/85 border border-slate-700 p-2 text-slate-200 hover:border-primary"
              aria-label="Next visual"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={`${img.url}-${i}`}
              type="button"
              onClick={() => setActiveIndex(i)}
              className={`relative h-16 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                activeIndex === i
                  ? "border-primary ring-2 ring-primary/40"
                  : "border-slate-300 dark:border-slate-700 opacity-70 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt || `${title} visual ${i + 1}`}
                fill
                sizes="112px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative h-[88vh] w-full max-w-6xl flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-3 right-3 z-10 rounded-full bg-slate-900/80 border border-slate-700 p-2.5 text-slate-200 hover:border-primary"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="relative h-full w-full">
              <Image
                src={active.url}
                alt={active.alt || title}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
