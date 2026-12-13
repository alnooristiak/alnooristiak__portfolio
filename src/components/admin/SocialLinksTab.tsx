"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { SOCIAL_ICON_OPTIONS, SocialIcon } from "@/components/SocialIcon";
import type { SocialLinkRecord } from "@/types/database";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function SocialLinksTab({
  socialLinks,
  onSocialLinksChange,
  onNotify,
}: {
  socialLinks: SocialLinkRecord[];
  onSocialLinksChange: (next: SocialLinkRecord[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [platform, setPlatform] = useState("");
  const [handle, setHandle] = useState("");
  const [url, setUrl] = useState("");
  const [iconName, setIconName] = useState<string>("Globe");
  const [isActive, setIsActive] = useState(true);
  const [busy, setBusy] = useState(false);

  const sorted = [...socialLinks].sort(
    (a, b) => a.display_order - b.display_order
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!platform.trim() || !url.trim()) {
      onNotify("Platform name and URL are required.", true);
      return;
    }

    setBusy(true);
    const supabase = createClient();
    const nextOrder =
      sorted.length > 0
        ? Math.max(...sorted.map((s) => s.display_order)) + 1
        : 1;

    const { data, error } = await supabase
      .from("social_links")
      .insert({
        platform: platform.trim(),
        handle: handle.trim(),
        url: url.trim(),
        icon_name: iconName,
        is_active: isActive,
        display_order: nextOrder,
      })
      .select()
      .single();

    setBusy(false);
    if (error) {
      onNotify(error.message, true);
      return;
    }

    if (data) {
      onSocialLinksChange([...sorted, data as SocialLinkRecord]);
    }
    setPlatform("");
    setHandle("");
    setUrl("");
    setIconName("Globe");
    setIsActive(true);
    onNotify(`Added social link "${platform.trim()}".`);
  };

  const handleSaveRow = async (item: SocialLinkRecord) => {
    if (!item.platform.trim() || !item.url.trim()) {
      onNotify("Platform and URL cannot be empty.", true);
      return;
    }

    setBusy(true);
    const supabase = createClient();

    if (!UUID_REGEX.test(item.id)) {
      const { data, error } = await supabase
        .from("social_links")
        .insert({
          platform: item.platform.trim(),
          handle: item.handle.trim(),
          url: item.url.trim(),
          icon_name: item.icon_name,
          is_active: item.is_active,
          display_order: item.display_order,
        })
        .select()
        .single();
      setBusy(false);
      if (error) {
        onNotify(error.message, true);
        return;
      }
      if (data) {
        onSocialLinksChange(
          sorted.map((s) => (s.id === item.id ? (data as SocialLinkRecord) : s))
        );
      }
      onNotify(`Saved "${item.platform}" to Supabase.`);
      return;
    }

    const { error } = await supabase
      .from("social_links")
      .update({
        platform: item.platform.trim(),
        handle: item.handle.trim(),
        url: item.url.trim(),
        icon_name: item.icon_name,
        is_active: item.is_active,
        display_order: item.display_order,
      })
      .eq("id", item.id);

    setBusy(false);
    if (error) onNotify(error.message, true);
    else onNotify(`Updated "${item.platform}".`);
  };

  const handleToggleActive = async (item: SocialLinkRecord) => {
    const nextActive = !item.is_active;
    const updated = sorted.map((s) =>
      s.id === item.id ? { ...s, is_active: nextActive } : s
    );
    onSocialLinksChange(updated);

    if (!UUID_REGEX.test(item.id)) {
      onNotify("Toggled visibility locally (save to persist).");
      return;
    }

    const supabase = createClient();
    const { error } = await supabase
      .from("social_links")
      .update({ is_active: nextActive })
      .eq("id", item.id);

    if (error) onNotify(error.message, true);
    else
      onNotify(
        `${item.platform} is now ${nextActive ? "VISIBLE" : "HIDDEN"} in Hero, Footer & JSON-LD.`
      );
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sorted.length) return;

    const copy = [...sorted];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);

    const reordered = copy.map((item, idx) => ({
      ...item,
      display_order: idx + 1,
    }));
    onSocialLinksChange(reordered);

    const uuidRows = reordered.filter((r) => UUID_REGEX.test(r.id));
    if (uuidRows.length === 0) return;

    setBusy(true);
    const supabase = createClient();
    const results = await Promise.all(
      uuidRows.map((row) =>
        supabase
          .from("social_links")
          .update({ display_order: row.display_order })
          .eq("id", row.id)
      )
    );
    setBusy(false);

    const failed = results.find((r) => r.error);
    if (failed?.error) onNotify(failed.error.message, true);
    else onNotify("Social link order updated.");
  };

  const handleDelete = async (item: SocialLinkRecord) => {
    if (!UUID_REGEX.test(item.id)) {
      onSocialLinksChange(sorted.filter((s) => s.id !== item.id));
      onNotify(`Removed "${item.platform}".`);
      return;
    }

    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("social_links")
      .delete()
      .eq("id", item.id);
    setBusy(false);

    if (error) onNotify(error.message, true);
    else {
      onSocialLinksChange(sorted.filter((s) => s.id !== item.id));
      onNotify(`Deleted "${item.platform}".`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Add New Social Link */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-6 space-y-4"
      >
        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Add Dynamic Social Link
          </h2>
          <span className="inline-block rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary">
            Appears in: Section 01 Hero Card, Section 05 Footer, CLI `socials` &amp; Schema.org `Person.sameAs`
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block font-mono text-xs mb-1">Platform *</label>
            <input
              required
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              placeholder="e.g. YouTube, Kaggle, Medium"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">Handle</label>
            <input
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="@alnooristiak"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">Profile URL *</label>
            <input
              required
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">Icon</label>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-primary">
                <SocialIcon name={iconName} className="h-4 w-4" />
              </span>
              <select
                value={iconName}
                onChange={(e) => setIconName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs"
              >
                {SOCIAL_ICON_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 font-mono text-xs text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-slate-600"
            />
            Visible immediately on portfolio &amp; JSON-LD
          </label>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 font-mono text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" /> Add Social Link
          </button>
        </div>
      </form>

      {/* Manage & Reorder Existing Social Links */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-6 space-y-3">
        <div className="space-y-1 mb-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Configured Social Links ({sorted.length})
          </h3>
          <p className="font-mono text-xs text-slate-500">
            Reorder links with ↑/↓ arrows, toggle ON/OFF visibility, or update profile handles and URLs.
          </p>
        </div>

        {sorted.map((item, idx) => (
          <div
            key={item.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 flex flex-col lg:flex-row lg:items-center gap-3"
          >
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={busy || idx === 0}
                onClick={() => handleMove(idx, -1)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 p-1.5 text-slate-500 hover:text-primary disabled:opacity-30"
                title="Move up"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={busy || idx === sorted.length - 1}
                onClick={() => handleMove(idx, 1)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 p-1.5 text-slate-500 hover:text-primary disabled:opacity-30"
                title="Move down"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-primary">
                <SocialIcon name={item.icon_name} className="h-4 w-4" />
              </span>
            </div>

            <div className="grid gap-2 grid-cols-1 sm:grid-cols-4 flex-1 min-w-0">
              <input
                value={item.platform}
                onChange={(e) =>
                  onSocialLinksChange(
                    sorted.map((s) =>
                      s.id === item.id ? { ...s, platform: e.target.value } : s
                    )
                  )
                }
                placeholder="Platform"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold"
              />
              <input
                value={item.handle}
                onChange={(e) =>
                  onSocialLinksChange(
                    sorted.map((s) =>
                      s.id === item.id ? { ...s, handle: e.target.value } : s
                    )
                  )
                }
                placeholder="Handle"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs"
              />
              <input
                value={item.url}
                onChange={(e) =>
                  onSocialLinksChange(
                    sorted.map((s) =>
                      s.id === item.id ? { ...s, url: e.target.value } : s
                    )
                  )
                }
                placeholder="URL"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs"
              />
              <select
                value={item.icon_name}
                onChange={(e) =>
                  onSocialLinksChange(
                    sorted.map((s) =>
                      s.id === item.id ? { ...s, icon_name: e.target.value } : s
                    )
                  )
                }
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs"
              >
                {SOCIAL_ICON_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleToggleActive(item)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-[11px] font-semibold ${
                  item.is_active
                    ? "bg-accent/15 border border-accent/40 text-accent"
                    : "border border-slate-300 dark:border-slate-700 text-slate-500"
                }`}
                title="Toggle visibility"
              >
                {item.is_active ? (
                  <>
                    <Eye className="h-3 w-3" /> ON
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3 w-3" /> OFF
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => handleSaveRow(item)}
                className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 font-mono text-[11px] text-white"
              >
                <Save className="h-3 w-3" /> Save
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => handleDelete(item)}
                className="rounded-lg border border-rose-500/40 p-1.5 text-rose-400 hover:bg-rose-500/10"
                title="Delete link"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
