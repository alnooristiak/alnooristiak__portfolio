"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Cpu,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { SkillCategoryRecord } from "@/types/database";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

export function SkillsManagerTab({
  categories,
  onCategoriesChange,
  onNotify,
}: {
  categories: SkillCategoryRecord[];
  onCategoriesChange: (next: SkillCategoryRecord[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newSkillDrafts, setNewSkillDrafts] = useState<
    Record<string, { name: string; tag: string }>
  >({});
  const [busy, setBusy] = useState(false);

  const sorted = [...categories].sort((a, b) => a.sort_order - b.sort_order);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newCategoryName.trim();
    if (!name) return;

    const nextOrder =
      sorted.length > 0
        ? Math.max(...sorted.map((c) => c.sort_order)) + 1
        : 1;
    const key = `${slugify(name)}-${Date.now().toString().slice(-4)}`;

    setBusy(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("skill_categories")
      .insert({
        category_key: key,
        category_name: name,
        skills: [],
        sort_order: nextOrder,
      })
      .select()
      .single();
    setBusy(false);

    if (error) {
      onNotify(error.message, true);
      return;
    }

    if (data) {
      onCategoriesChange([...sorted, data as SkillCategoryRecord]);
    }
    setNewCategoryName("");
    onNotify(`Added skill category "${name}".`);
  };

  const handleSaveCategory = async (cat: SkillCategoryRecord) => {
    if (!cat.category_name.trim()) {
      onNotify("Category name cannot be empty.", true);
      return;
    }
    setBusy(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("skill_categories")
      .upsert(
        {
          ...(UUID_REGEX.test(cat.id) ? { id: cat.id } : {}),
          category_key: cat.category_key,
          category_name: cat.category_name.trim(),
          skills: cat.skills,
          sort_order: cat.sort_order,
        },
        { onConflict: "category_key" }
      )
      .select()
      .single();
    setBusy(false);

    if (error) {
      onNotify(error.message, true);
      return;
    }
    if (data) {
      onCategoriesChange(
        sorted.map((c) => (c.id === cat.id ? (data as SkillCategoryRecord) : c))
      );
    }
    onNotify(`Saved skill category "${cat.category_name}".`);
  };

  const handleDeleteCategory = async (cat: SkillCategoryRecord) => {
    if (!UUID_REGEX.test(cat.id)) {
      onCategoriesChange(sorted.filter((c) => c.id !== cat.id));
      onNotify(`Removed fallback category "${cat.category_name}".`);
      return;
    }
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("skill_categories")
      .delete()
      .eq("id", cat.id);
    setBusy(false);
    if (error) onNotify(error.message, true);
    else {
      onCategoriesChange(sorted.filter((c) => c.id !== cat.id));
      onNotify(`Deleted category "${cat.category_name}".`);
    }
  };

  const handleMoveCategory = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    const copy = [...sorted];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);

    const reordered = copy.map((c, i) => ({ ...c, sort_order: i + 1 }));
    onCategoriesChange(reordered);

    const uuidRows = reordered.filter((c) => UUID_REGEX.test(c.id));
    if (uuidRows.length === 0) return;

    const supabase = createClient();
    await Promise.all(
      uuidRows.map((row) =>
        supabase
          .from("skill_categories")
          .update({ sort_order: row.sort_order })
          .eq("id", row.id)
      )
    );
    onNotify("Updated skill category order.");
  };

  const addSkillToCategory = (catId: string) => {
    const draft = newSkillDrafts[catId];
    if (!draft?.name?.trim()) return;

    onCategoriesChange(
      sorted.map((c) =>
        c.id === catId
          ? {
              ...c,
              skills: [
                ...c.skills,
                { name: draft.name.trim(), tag: draft.tag?.trim() || "" },
              ],
            }
          : c
      )
    );
    setNewSkillDrafts({ ...newSkillDrafts, [catId]: { name: "", tag: "" } });
  };

  const moveSkill = (catId: string, skillIdx: number, dir: -1 | 1) => {
    onCategoriesChange(
      sorted.map((c) => {
        if (c.id !== catId) return c;
        const target = skillIdx + dir;
        if (target < 0 || target >= c.skills.length) return c;
        const nextSkills = [...c.skills];
        const [item] = nextSkills.splice(skillIdx, 1);
        nextSkills.splice(target, 0, item);
        return { ...c, skills: nextSkills };
      })
    );
  };

  const removeSkill = (catId: string, skillIdx: number) => {
    onCategoriesChange(
      sorted.map((c) =>
        c.id === catId
          ? { ...c, skills: c.skills.filter((_, i) => i !== skillIdx) }
          : c
      )
    );
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAddCategory}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-6 space-y-4"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Skills &amp; Categorized Tech Stack Manager
            </h2>
          </div>
          <span className="inline-block rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary">
            Appears in: Portfolio Tech Stack Matrix (`#skills`) &amp; CLI `skills` Command
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            required
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="New category name (e.g. MLOps & Observability)"
            className="w-full sm:flex-1 min-w-0 sm:min-w-[240px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 font-mono text-xs font-semibold text-white hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" /> Add Category
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {sorted.map((cat, idx) => {
          const draft = newSkillDrafts[cat.id] || { name: "", tag: "" };
          return (
            <div
              key={cat.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-1 min-w-0 sm:min-w-[240px]">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMoveCategory(idx, -1)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 p-1.5 text-slate-500 disabled:opacity-30"
                    title="Move category up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sorted.length - 1}
                    onClick={() => handleMoveCategory(idx, 1)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 p-1.5 text-slate-500 disabled:opacity-30"
                    title="Move category down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <input
                    value={cat.category_name}
                    onChange={(e) =>
                      onCategoriesChange(
                        sorted.map((c) =>
                          c.id === cat.id
                            ? { ...c, category_name: e.target.value }
                            : c
                        )
                      )
                    }
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-sm font-bold"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleSaveCategory(cat)}
                    className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 font-mono text-xs text-white"
                  >
                    <Save className="h-3.5 w-3.5" /> Save Category
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDeleteCategory(cat)}
                    className="rounded-lg border border-rose-500/40 p-1.5 text-rose-400 hover:bg-rose-500/10"
                    title="Delete category"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Skills Chips Editor */}
              <div className="flex flex-wrap gap-2">
                {cat.skills.map((skill, sIdx) => (
                  <div
                    key={`${skill.name}-${sIdx}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 font-mono text-xs"
                  >
                    <button
                      type="button"
                      disabled={sIdx === 0}
                      onClick={() => moveSkill(cat.id, sIdx, -1)}
                      className="text-slate-400 hover:text-primary disabled:opacity-25"
                      title="Move left"
                    >
                      <ArrowLeft className="h-3 w-3" />
                    </button>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {skill.name}
                    </span>
                    {skill.tag && (
                      <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] text-primary">
                        {skill.tag}
                      </span>
                    )}
                    <button
                      type="button"
                      disabled={sIdx === cat.skills.length - 1}
                      onClick={() => moveSkill(cat.id, sIdx, 1)}
                      className="text-slate-400 hover:text-primary disabled:opacity-25"
                      title="Move right"
                    >
                      <ArrowRight className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSkill(cat.id, sIdx)}
                      className="text-rose-400 hover:text-rose-300 ml-0.5"
                      title="Remove skill"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add Skill Row */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <input
                  value={draft.name}
                  onChange={(e) =>
                    setNewSkillDrafts({
                      ...newSkillDrafts,
                      [cat.id]: { ...draft, name: e.target.value },
                    })
                  }
                  placeholder="Add skill (e.g. Kubernetes, PySpark, Linux)"
                  className="w-full sm:flex-1 min-w-0 sm:min-w-[200px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 font-mono text-xs"
                />
                <input
                  value={draft.tag}
                  onChange={(e) =>
                    setNewSkillDrafts({
                      ...newSkillDrafts,
                      [cat.id]: { ...draft, tag: e.target.value },
                    })
                  }
                  placeholder="Tag (optional, e.g. Core)"
                  className="w-full sm:w-40 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => addSkillToCategory(cat.id)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1 rounded-lg border border-primary/50 bg-primary/10 px-3 py-1.5 font-mono text-xs text-primary hover:bg-primary/20"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Skill
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
