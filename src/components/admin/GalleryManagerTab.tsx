"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, ImagePlus, RefreshCw, Share2, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { GalleryImage } from "@/types/database";

const GALLERY_CATEGORIES = [
  "Profile",
  "Architecture",
  "Cloud Labs",
  "Conferences",
  "Workstation",
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function GalleryManagerTab({
  images,
  onImagesChange,
  onNotify,
}: {
  images: GalleryImage[];
  onImagesChange: (next: GalleryImage[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState("Cloud Labs");
  const [externalUrl, setExternalUrl] = useState("");
  const [isProfileFeatured, setIsProfileFeatured] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const uploadToSupabaseOrCloudinary = async (selectedFile: File) => {
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (cloudName && uploadPreset) {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("upload_preset", uploadPreset);
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData }
      );
      if (!res.ok) throw new Error("Cloudinary upload failed.");
      const data = await res.json();
      return {
        imageUrl: data.secure_url as string,
        storagePath: data.public_id as string,
        provider: "cloudinary" as const,
      };
    }

    const supabase = createClient();
    const ext = selectedFile.name.split(".").pop() || "png";
    const path = `gallery/${Date.now()}-${slugify(selectedFile.name)}.${ext}`;
    const { error } = await supabase.storage
      .from("portfolio-media")
      .upload(path, selectedFile, { upsert: true });

    if (error) throw new Error(error.message);

    const { data: pub } = supabase.storage
      .from("portfolio-media")
      .getPublicUrl(path);

    return {
      imageUrl: pub.publicUrl,
      storagePath: path,
      provider: "supabase" as const,
    };
  };

  const handleAddImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (altText.trim().length < 3 || caption.trim().length < 3 || !category) {
      onNotify(
        "SEO Alt Text, Caption, and Category are mandatory for Google Image indexing.",
        true
      );
      return;
    }
    if (!file && !externalUrl.trim()) {
      onNotify("Select an image file or provide an image URL.", true);
      return;
    }

    setUploading(true);
    try {
      let imageUrl = externalUrl.trim();
      let storagePath = "";
      let provider: GalleryImage["provider"] = "external";

      if (file) {
        const uploaded = await uploadToSupabaseOrCloudinary(file);
        imageUrl = uploaded.imageUrl;
        storagePath = uploaded.storagePath;
        provider = uploaded.provider;
      }

      const supabase = createClient();
      const slug = `${slugify(title || altText)}-${Date.now().toString().slice(-4)}`;
      const { data, error } = await supabase
        .from("gallery_images")
        .insert({
          slug,
          image_url: imageUrl,
          storage_path: storagePath,
          provider,
          title: title.trim() || altText.trim(),
          alt_text: altText.trim(),
          caption: caption.trim(),
          category,
          is_profile_featured: isProfileFeatured,
          sort_order: images.length + 1,
        })
        .select()
        .single();

      if (error) throw new Error(error.message);

      if (data) {
        onImagesChange([...images, data]);
      }
      setTitle("");
      setAltText("");
      setCaption("");
      setExternalUrl("");
      setFile(null);
      setIsProfileFeatured(false);
      onNotify("Image added with SEO metadata and Schema.org registration.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "Image upload failed.",
        true
      );
    } finally {
      setUploading(false);
    }
  };

  const handleReplaceFile = async (
    item: GalleryImage,
    replacementFile: File
  ) => {
    setUploading(true);
    try {
      const uploaded = await uploadToSupabaseOrCloudinary(replacementFile);
      const supabase = createClient();

      if (item.provider === "supabase" && item.storage_path) {
        await supabase.storage
          .from("portfolio-media")
          .remove([item.storage_path]);
      }

      const { data, error } = await supabase
        .from("gallery_images")
        .update({
          image_url: uploaded.imageUrl,
          storage_path: uploaded.storagePath,
          provider: uploaded.provider,
        })
        .eq("id", item.id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      if (data) {
        onImagesChange(images.map((i) => (i.id === item.id ? data : i)));
      }
      onNotify(`Replaced image file for "${item.title}".`);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "Failed to replace image.",
        true
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSaveMeta = async (item: GalleryImage) => {
    if (
      item.alt_text.trim().length < 3 ||
      item.caption.trim().length < 3 ||
      !item.category.trim()
    ) {
      onNotify("Alt Text, Caption, and Category cannot be empty.", true);
      return;
    }
    const supabase = createClient();
    const { error } = await supabase
      .from("gallery_images")
      .update({
        title: item.title,
        alt_text: item.alt_text,
        caption: item.caption,
        category: item.category,
        is_profile_featured: item.is_profile_featured,
      })
      .eq("id", item.id);

    if (error) onNotify(error.message, true);
    else onNotify(`Saved SEO metadata for "${item.title}".`);
  };

  const handleDelete = async (item: GalleryImage) => {
    const supabase = createClient();
    if (item.provider === "supabase" && item.storage_path) {
      await supabase.storage
        .from("portfolio-media")
        .remove([item.storage_path]);
    }
    const { error } = await supabase
      .from("gallery_images")
      .delete()
      .eq("id", item.id);

    if (error) onNotify(error.message, true);
    else {
      onImagesChange(images.filter((i) => i.id !== item.id));
      onNotify(`Deleted "${item.title}" from gallery.`);
    }
  };

  const handleCopyShare = async (slug: string) => {
    const url = `${window.location.origin}/#image-${slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 1800);
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAddImage}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <ImagePlus className="h-5 w-5 text-primary" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Upload New Gallery Image (SEO Enforced)
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-xs mb-1">Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Databricks Photon Cluster Benchmark"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">Category *</label>
            <select
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            >
              {GALLERY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">
              Mandatory SEO Alt Text *
            </label>
            <input
              required
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Al Noor Istiak Azure Databricks cluster diagram..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">
              Mandatory Caption *
            </label>
            <input
              required
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Detailed caption displayed in figcaption & JSON-LD"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">
              Upload File (Supabase Storage / Cloudinary)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-xs font-mono file:mr-3 file:rounded-lg file:border-0 file:bg-primary/15 file:px-3 file:py-1.5 file:text-primary"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">
              Or Direct Image URL
            </label>
            <input
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 font-mono text-xs text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={isProfileFeatured}
              onChange={(e) => setIsProfileFeatured(e.target.checked)}
              className="rounded border-slate-600"
            />
            Link to Schema.org Person profile images (Google Image Ranking)
          </label>

          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 font-mono text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            {uploading ? "Uploading..." : "Upload & Publish"}
          </button>
        </div>
      </form>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {images.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface overflow-hidden flex flex-col justify-between"
          >
            <div className="relative aspect-[16/10] bg-slate-950">
              <Image
                src={item.image_url}
                alt={item.alt_text}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
            </div>

            <div className="p-4 space-y-2.5">
              <input
                value={item.title}
                onChange={(e) =>
                  onImagesChange(
                    images.map((i) =>
                      i.id === item.id ? { ...i, title: e.target.value } : i
                    )
                  )
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 text-xs font-semibold"
              />
              <input
                value={item.alt_text}
                onChange={(e) =>
                  onImagesChange(
                    images.map((i) =>
                      i.id === item.id ? { ...i, alt_text: e.target.value } : i
                    )
                  )
                }
                placeholder="Mandatory SEO alt text"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 font-mono text-[11px]"
              />
              <input
                value={item.caption}
                onChange={(e) =>
                  onImagesChange(
                    images.map((i) =>
                      i.id === item.id ? { ...i, caption: e.target.value } : i
                    )
                  )
                }
                placeholder="Mandatory caption"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 text-xs"
              />
              <select
                value={item.category}
                onChange={(e) =>
                  onImagesChange(
                    images.map((i) =>
                      i.id === item.id ? { ...i, category: e.target.value } : i
                    )
                  )
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 font-mono text-xs"
              >
                {GALLERY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleSaveMeta(item)}
                  className="rounded-lg bg-primary px-2.5 py-1 font-mono text-[11px] text-white"
                >
                  Save
                </button>

                <label className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1 font-mono text-[11px] cursor-pointer hover:border-primary">
                  <RefreshCw className="h-3 w-3" /> Replace
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleReplaceFile(item, f);
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => handleCopyShare(item.slug)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1 font-mono text-[11px]"
                >
                  {copiedSlug === item.slug ? (
                    <Check className="h-3 w-3 text-accent" />
                  ) : (
                    <Share2 className="h-3 w-3" />
                  )}
                  Share
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="rounded-lg border border-rose-500/40 p-1 text-rose-400 hover:bg-rose-500/10"
                  title="Delete image"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
