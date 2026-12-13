"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Star,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ProjectImage } from "@/types/database";

const MAX_PROJECT_IMAGES = 8;

export function ProjectImagesEditor({
  projectSlug,
  images,
  coverImageUrl,
  onChange,
  onNotify,
}: {
  projectSlug: string;
  images: ProjectImage[];
  coverImageUrl: string;
  onChange: (nextImages: ProjectImage[], nextCoverUrl: string) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [urlInput, setUrlInput] = useState("");
  const [altInput, setAltInput] = useState("");
  const [uploading, setUploading] = useState(false);

  const safeImages = Array.isArray(images) ? images : [];
  const activeCover = coverImageUrl || safeImages[0]?.url || "";

  const handleUploadFiles = async (files: FileList) => {
    const remaining = MAX_PROJECT_IMAGES - safeImages.length;
    if (remaining <= 0) {
      onNotify(`Maximum ${MAX_PROJECT_IMAGES} images per project reached.`, true);
      return;
    }

    const selected = Array.from(files).slice(0, remaining);
    setUploading(true);
    try {
      const supabase = createClient();
      const uploaded: ProjectImage[] = [];

      for (const file of selected) {
        const ext = file.name.split(".").pop() || "png";
        const safeBase = file.name
          .toLowerCase()
          .replace(/[^a-z0-9.-]+/g, "-")
          .slice(0, 40);
        const path = `projects/${projectSlug || "project"}/${Date.now()}-${safeBase}.${ext}`;
        const { error } = await supabase.storage
          .from("portfolio-media")
          .upload(path, file, { upsert: true });

        if (error) throw new Error(error.message);

        const { data: pub } = supabase.storage
          .from("portfolio-media")
          .getPublicUrl(path);

        uploaded.push({
          url: pub.publicUrl,
          alt: `${projectSlug} architecture screenshot`,
        });
      }

      const nextList = [...safeImages, ...uploaded];
      const nextCover = activeCover || nextList[0]?.url || "";
      onChange(nextList, nextCover);
      onNotify(`Uploaded ${uploaded.length} project image(s). Click Save to persist.`);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "Failed to upload project image.",
        true
      );
    } finally {
      setUploading(false);
    }
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (safeImages.length >= MAX_PROJECT_IMAGES) {
      onNotify(`Maximum ${MAX_PROJECT_IMAGES} images per project reached.`, true);
      return;
    }
    const nextList = [
      ...safeImages,
      { url: trimmed, alt: altInput.trim() || `${projectSlug} screenshot` },
    ];
    const nextCover = activeCover || trimmed;
    onChange(nextList, nextCover);
    setUrlInput("");
    setAltInput("");
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= safeImages.length) return;
    const copy = [...safeImages];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChange(copy, activeCover);
  };

  const handleRemove = (idx: number) => {
    const removed = safeImages[idx];
    const nextList = safeImages.filter((_, i) => i !== idx);
    const nextCover =
      removed?.url === activeCover ? nextList[0]?.url || "" : activeCover;
    onChange(nextList, nextCover);
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
            Project Screenshots &amp; Architecture Visuals (2–8 Images)
          </div>
          <p className="font-mono text-[11px] text-slate-500">
            Select a Main Cover image for the Section 03 card. Visitors can browse all visuals in the project carousel.
          </p>
        </div>
        <span
          className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
            safeImages.length < 2
              ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
              : "bg-accent/15 text-accent border border-accent/30"
          }`}
        >
          {safeImages.length} / {MAX_PROJECT_IMAGES} Visuals
        </span>
      </div>

      {/* Upload or Paste URL */}
      <div className="grid gap-2 grid-cols-1 sm:grid-cols-12 items-center">
        <label className="sm:col-span-4 w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-xs cursor-pointer hover:border-primary">
          <ImagePlus className="h-3.5 w-3.5 text-primary" />
          <span>{uploading ? "Uploading..." : "Upload Images"}</span>
          <input
            type="file"
            multiple
            accept="image/*"
            disabled={uploading || safeImages.length >= MAX_PROJECT_IMAGES}
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) handleUploadFiles(e.target.files);
            }}
          />
        </label>

        <input
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Or paste image URL (https://...)"
          className="sm:col-span-4 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-mono text-xs"
        />
        <input
          value={altInput}
          onChange={(e) => setAltInput(e.target.value)}
          placeholder="Image alt text (optional)"
          className="sm:col-span-3 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-mono text-xs"
        />
        <button
          type="button"
          onClick={handleAddUrl}
          disabled={!urlInput.trim() || safeImages.length >= MAX_PROJECT_IMAGES}
          className="sm:col-span-1 w-full rounded-lg bg-primary px-2.5 py-2 font-mono text-xs text-white disabled:opacity-40"
        >
          Add
        </button>
      </div>

      {/* Thumbnails Grid */}
      {safeImages.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {safeImages.map((img, idx) => {
            const isMain = img.url === activeCover;
            return (
              <div
                key={`${img.url}-${idx}`}
                className={`rounded-xl border overflow-hidden bg-white dark:bg-slate-900 ${
                  isMain
                    ? "border-accent ring-1 ring-accent/50"
                    : "border-slate-200 dark:border-slate-800"
                }`}
              >
                <div className="relative aspect-[16/10] bg-slate-950">
                  <Image
                    src={img.url}
                    alt={img.alt || `Project visual ${idx + 1}`}
                    fill
                    sizes="240px"
                    className="object-cover"
                  />
                  {isMain && (
                    <span className="absolute top-2 left-2 rounded bg-accent px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                      MAIN COVER
                    </span>
                  )}
                </div>

                <div className="p-2 flex items-center justify-between gap-1">
                  {isMain ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-accent">
                      <Star className="h-3 w-3 fill-current" /> Main Image
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onChange(safeImages, img.url)}
                      className="rounded border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-[10px] text-primary hover:bg-primary/20"
                    >
                      Set as Main Image
                    </button>
                  )}

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      className="rounded border border-slate-300 dark:border-slate-700 p-1 text-slate-500 disabled:opacity-30"
                      title="Move left"
                    >
                      <ArrowLeft className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === safeImages.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      className="rounded border border-slate-300 dark:border-slate-700 p-1 text-slate-500 disabled:opacity-30"
                      title="Move right"
                    >
                      <ArrowRight className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      className="rounded border border-rose-500/40 p-1 text-rose-400 hover:bg-rose-500/10"
                      title="Remove image"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
