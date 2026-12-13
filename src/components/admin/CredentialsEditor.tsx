"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, GraduationCap, Plus, Save, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { CredentialKind, CredentialRecord } from "@/types/database";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function CredentialsEditor({
  credentials,
  onCredentialsChange,
  onNotify,
}: {
  credentials: CredentialRecord[];
  onCredentialsChange: (next: CredentialRecord[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);
  const sorted = [...credentials].sort((a, b) => a.sort_order - b.sort_order);

  const addEmptyCredential = () => {
    const idx = sorted.length + 1;
    onCredentialsChange([
      ...sorted,
      {
        id: `new-cred-${Date.now()}`,
        kind: "certification",
        title: "New Certification or Degree",
        organization: "Institution / Organization",
        period: "2026",
        highlight: "Verified",
        sort_order: idx,
      },
    ]);
  };

  const saveCredential = async (item: CredentialRecord) => {
    if (!item.title.trim() || !item.organization.trim()) {
      onNotify("Title and Organization are required.", true);
      return;
    }
    setBusy(true);
    const supabase = createClient();
    const isRealUuid = UUID_REGEX.test(item.id);
    const { data, error } = await supabase
      .from("credentials")
      .upsert({
        ...(isRealUuid ? { id: item.id } : {}),
        kind: item.kind,
        title: item.title.trim(),
        organization: item.organization.trim(),
        period: item.period.trim(),
        highlight: item.highlight.trim(),
        sort_order: item.sort_order,
      })
      .select()
      .single();
    setBusy(false);

    if (error) {
      onNotify(error.message, true);
      return;
    }
    if (data) {
      onCredentialsChange(
        sorted.map((c) => (c.id === item.id ? (data as CredentialRecord) : c))
      );
    }
    onNotify(`Saved credential "${item.title}".`);
  };

  const deleteCredential = async (item: CredentialRecord) => {
    if (!UUID_REGEX.test(item.id)) {
      onCredentialsChange(sorted.filter((c) => c.id !== item.id));
      onNotify(`Removed fallback credential "${item.title}".`);
      return;
    }
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("credentials")
      .delete()
      .eq("id", item.id);
    setBusy(false);
    if (error) onNotify(error.message, true);
    else {
      onCredentialsChange(sorted.filter((c) => c.id !== item.id));
      onNotify(`Deleted credential "${item.title}".`);
    }
  };

  const moveCredential = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    const copy = [...sorted];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    const reordered = copy.map((c, i) => ({ ...c, sort_order: i + 1 }));
    onCredentialsChange(reordered);

    const uuidRows = reordered.filter((c) => UUID_REGEX.test(c.id));
    if (uuidRows.length === 0) return;
    const supabase = createClient();
    await Promise.all(
      uuidRows.map((row) =>
        supabase
          .from("credentials")
          .update({ sort_order: row.sort_order })
          .eq("id", row.id)
      )
    );
    onNotify("Credential display order updated.");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-primary" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Credentials, Education &amp; Leadership
            </h2>
          </div>
          <span className="inline-block rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary">
            Appears in: Section 04 Credentials Block (between Featured Projects &amp; Direct Uplink)
          </span>
        </div>

        <button
          type="button"
          onClick={addEmptyCredential}
          className="inline-flex items-center gap-1.5 rounded-xl border border-primary/50 bg-primary/10 px-3.5 py-2 font-mono text-xs text-primary hover:bg-primary/20"
        >
          <Plus className="h-3.5 w-3.5" /> Add Credential
        </button>
      </div>

      <div className="space-y-3">
        {sorted.map((item, idx) => (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveCredential(idx, -1)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 p-1.5 text-slate-500 disabled:opacity-30"
                  title="Move up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === sorted.length - 1}
                  onClick={() => moveCredential(idx, 1)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 p-1.5 text-slate-500 disabled:opacity-30"
                  title="Move down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <select
                  value={item.kind}
                  onChange={(e) =>
                    onCredentialsChange(
                      sorted.map((c) =>
                        c.id === item.id
                          ? { ...c, kind: e.target.value as CredentialKind }
                          : c
                      )
                    )
                  }
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 font-mono text-xs"
                >
                  <option value="education">Education</option>
                  <option value="certification">Certification</option>
                  <option value="leadership">Leadership</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => saveCredential(item)}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 font-mono text-xs text-white"
                >
                  <Save className="h-3 w-3" /> Save
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => deleteCredential(item)}
                  className="rounded-lg border border-rose-500/40 p-1.5 text-rose-400 hover:bg-rose-500/10"
                  title="Delete credential"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={item.title}
                onChange={(e) =>
                  onCredentialsChange(
                    sorted.map((c) =>
                      c.id === item.id ? { ...c, title: e.target.value } : c
                    )
                  )
                }
                placeholder="Degree / Certification / Role Title"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold"
              />
              <input
                value={item.organization}
                onChange={(e) =>
                  onCredentialsChange(
                    sorted.map((c) =>
                      c.id === item.id
                        ? { ...c, organization: e.target.value }
                        : c
                    )
                  )
                }
                placeholder="University / Academy / Organization"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs"
              />
              <input
                value={item.period}
                onChange={(e) =>
                  onCredentialsChange(
                    sorted.map((c) =>
                      c.id === item.id ? { ...c, period: e.target.value } : c
                    )
                  )
                }
                placeholder="Period (e.g. 2019–2023)"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 font-mono text-xs"
              />
              <input
                value={item.highlight}
                onChange={(e) =>
                  onCredentialsChange(
                    sorted.map((c) =>
                      c.id === item.id
                        ? { ...c, highlight: e.target.value }
                        : c
                    )
                  )
                }
                placeholder="Badge / Highlight (e.g. CGPA: 3.67/4.00)"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 font-mono text-xs"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
