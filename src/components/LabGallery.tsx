"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  Share2,
  X,
} from "lucide-react";
import type { GalleryImage } from "@/types/database";

const BENTO_SPANS = [
  "sm:col-span-2 sm:row-span-2",
  "sm:col-span-1 sm:row-span-1",
  "sm:col-span-1 sm:row-span-2",
  "sm:col-span-1 sm:row-span-1",
  "sm:col-span-2 sm:row-span-1",
  "sm:col-span-1 sm:row-span-1",
];

export function LabGallery({
  images,
  galleryMode = "bento_pure",
}: {
  images: GalleryImage[];
  galleryMode?: "bento_pure" | "lab_captions";
}) {
  const sortedImages = useMemo(
    () => [...images].sort((a, b) => a.sort_order - b.sort_order),
    [images]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(sortedImages.map((i) => i.category)));
    return ["All", ...unique];
  }, [sortedImages]);

  const [activeCategory, setActiveCategory] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (galleryMode === "bento_pure" || activeCategory === "All") {
      return sortedImages;
    }
    return sortedImages.filter((img) => img.category === activeCategory);
  }, [sortedImages, activeCategory, galleryMode]);

  // Open lightbox automatically when visiting #image-<slug> deep link
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith("#image-")) {
      const slug = hash.replace("#image-", "");
      const idx = sortedImages.findIndex((i) => i.slug === slug);
      if (idx >= 0) {
        setActiveCategory("All");
        setLightboxIndex(idx);
      }
    }
  }, [sortedImages]);

  // Keyboard navigation in lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, filtered.length]);

  const handleShare = async (img: GalleryImage) => {
    const shareUrl = `${window.location.origin}/#image-${img.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedSlug(img.slug);
      setTimeout(() => setCopiedSlug(null), 2000);
    } catch {
      window.prompt("Copy image share link:", shareUrl);
    }
  };

  const activeLightboxItem =
    lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <section id="gallery" className="py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            {galleryMode === "bento_pure"
              ? "// 04. Visual Moments"
              : "// 04. Photo & Lab Gallery"}
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {galleryMode === "bento_pure"
              ? "Visual Moments & Engineering Mosaic"
              : "Architecture Diagrams & Cloud Lab Captures"}
          </h2>
        </div>

        {galleryMode === "lab_captions" && (
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Gallery category filter"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setLightboxIndex(null);
                }}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
                  activeCategory === cat
                    ? "border-primary bg-primary text-white"
                    : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-primary/60"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {galleryMode === "bento_pure" ? (
        /* Pure Visual Asymmetric Bento Grid — 100% text-free UI, SEO alt preserved on <img> */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[200px] sm:auto-rows-[210px] gap-3.5 sm:gap-4 grid-flow-dense">
          {filtered.map((img, idx) => {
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
      ) : (
        /* Lab Architecture Captions Mode */
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {filtered.map((img, idx) => (
            <figure
              key={img.id}
              id={`image-${img.slug}`}
              className="break-inside-avoid rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/90 overflow-hidden shadow-sm group"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
                <Image
                  src={img.image_url}
                  alt={img.alt_text}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105 cursor-pointer"
                  onClick={() => setLightboxIndex(idx)}
                />
                <div className="absolute top-3 left-3">
                  <span className="rounded-md bg-slate-950/80 backdrop-blur border border-slate-700 px-2 py-0.5 font-mono text-[10px] text-sky-300">
                    {img.category}
                  </span>
                </div>
                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleShare(img)}
                    className="inline-flex items-center gap-1 rounded-md bg-slate-950/80 backdrop-blur border border-slate-700 px-2 py-1 font-mono text-[10px] text-slate-200 hover:border-primary"
                    title="Copy direct SEO image share link"
                  >
                    {copiedSlug === img.slug ? (
                      <>
                        <Check className="h-3 w-3 text-accent" /> Copied
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3 w-3" /> Share
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="inline-flex items-center justify-center rounded-md bg-slate-950/80 backdrop-blur border border-slate-700 p-1 text-slate-200 hover:border-primary"
                    aria-label={`Inspect ${img.title} in lightbox`}
                  >
                    <Expand className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <figcaption className="p-4">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {img.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {img.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {/* Full-Screen Image Lightbox */}
      {activeLightboxItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.alt_text || activeLightboxItem.title}
          onClick={() => setLightboxIndex(null)}
        >
          {galleryMode === "bento_pure" ? (
            <div
              className="relative h-[86vh] w-full max-w-6xl flex items-center justify-center"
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

              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filtered.length) % filtered.length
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
                      setLightboxIndex((lightboxIndex + 1) % filtered.length)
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
          ) : (
            <div
              className="relative w-full max-w-4xl rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-800 mb-4">
                <div>
                  <span className="font-mono text-[11px] text-accent">
                    {activeLightboxItem.category}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    {activeLightboxItem.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleShare(activeLightboxItem)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 font-mono text-xs text-slate-200 hover:border-primary"
                  >
                    {copiedSlug === activeLightboxItem.slug ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-accent" /> Link
                        Copied
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3.5 w-3.5" /> Copy Link
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(null)}
                    className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:text-white"
                    aria-label="Close lightbox"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-950">
                <Image
                  src={activeLightboxItem.image_url}
                  alt={activeLightboxItem.alt_text}
                  fill
                  sizes="(max-width: 1024px) 100vw, 900px"
                  className="object-contain"
                />
              </div>

              <div className="mt-4 flex items-center justify-between gap-4">
                <p className="text-sm text-slate-300">
                  {activeLightboxItem.caption}
                </p>
                {filtered.length > 1 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          (lightboxIndex - 1 + filtered.length) %
                            filtered.length
                        )
                      }
                      className="rounded-lg border border-slate-700 p-2 text-slate-200 hover:border-primary"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((lightboxIndex + 1) % filtered.length)
                      }
                      className="rounded-lg border border-slate-700 p-2 text-slate-200 hover:border-primary"
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
