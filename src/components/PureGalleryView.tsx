"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, Moon, Sun, X } from "lucide-react";
import { useThemeEngine } from "@/components/ThemeProvider";
import type { GalleryImage, SiteSettings } from "@/types/database";

const BENTO_SPANS = [
  "sm:col-span-2 sm:row-span-2",
  "sm:col-span-1 sm:row-span-1",
  "sm:col-span-1 sm:row-span-2",
  "sm:col-span-1 sm:row-span-1",
  "sm:col-span-2 sm:row-span-1",
  "sm:col-span-1 sm:row-span-1",
];

export function PureGalleryView({
  settings,
  images,
}: {
  settings: SiteSettings;
  images: GalleryImage[];
}) {
  const { mode, toggleMode } = useThemeEngine();

  const sortedImages = useMemo(
    () => [...images].sort((a, b) => a.sort_order - b.sort_order),
    [images]
  );

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith("#image-")) {
      const slug = hash.replace("#image-", "");
      const idx = sortedImages.findIndex((i) => i.slug === slug);
      if (idx >= 0) {
        setLightboxIndex(idx);
      }
    }
  }, [sortedImages]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % sortedImages.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + sortedImages.length) % sortedImages.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, sortedImages.length]);

  const activeLightboxItem =
    lightboxIndex !== null ? sortedImages[lightboxIndex] : null;

  return (
    <div className="min-h-screen overflow-x-hidden bg-grid-pattern bg-grid-24">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900/90 px-3 py-1.5 font-mono text-xs text-slate-700 dark:text-slate-200 hover:border-primary hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>← Back to Portfolio</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline font-mono text-xs text-slate-500 dark:text-slate-400">
              {settings.full_name} // Visual Gallery
            </span>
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
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        {sortedImages.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/90 p-12 text-center font-mono text-xs text-slate-500">
            No photos published in gallery yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[210px] sm:auto-rows-[230px] gap-3.5 sm:gap-4 grid-flow-dense">
            {sortedImages.map((img, idx) => {
              const spanClass = BENTO_SPANS[idx % BENTO_SPANS.length];
              return (
                <figure
                  key={img.id}
                  id={`image-${img.slug}`}
                  className={`${spanClass} relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-slate-950 shadow-sm group cursor-pointer`}
                  onClick={() => setLightboxIndex(idx)}
                >
                  <Image
                    src={img.image_url}
                    alt={img.alt_text}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </figure>
              );
            })}
          </div>
        )}
      </main>

      {activeLightboxItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.alt_text || activeLightboxItem.title}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative h-[88vh] w-full max-w-6xl flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="absolute top-3 right-3 z-10 rounded-full bg-slate-900/80 border border-slate-700 p-2.5 text-slate-200 hover:text-white hover:border-primary"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5" />
            </button>

            {sortedImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + sortedImages.length) %
                        sortedImages.length
                    )
                  }
                  className="absolute left-3 z-10 rounded-full bg-slate-900/80 border border-slate-700 p-2.5 text-slate-200 hover:text-white hover:border-primary"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % sortedImages.length)
                  }
                  className="absolute right-3 z-10 rounded-full bg-slate-900/80 border border-slate-700 p-2.5 text-slate-200 hover:text-white hover:border-primary"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <div className="relative h-full w-full">
              <Image
                src={activeLightboxItem.image_url}
                alt={activeLightboxItem.alt_text}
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
