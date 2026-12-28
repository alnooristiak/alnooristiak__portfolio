"use client";

import { useMemo, useState } from "react";
import { Award, GraduationCap, Users } from "lucide-react";
import type { CredentialKind, CredentialRecord } from "@/types/database";

type FilterValue = "all" | CredentialKind;

const CREDENTIAL_FILTERS: { label: string; value: FilterValue }[] = [
  { label: "All", value: "all" },
  { label: "Education", value: "education" },
  { label: "Certifications", value: "certification" },
  { label: "Leadership", value: "leadership" },
];

function KindIcon({ kind }: { kind: CredentialKind }) {
  if (kind === "certification") {
    return <Award className="h-4 w-4 text-accent" />;
  }
  if (kind === "leadership") {
    return <Users className="h-4 w-4 text-sky-400" />;
  }
  return <GraduationCap className="h-4 w-4 text-primary" />;
}

export function CredentialsSection({
  credentials,
}: {
  credentials: CredentialRecord[];
}) {
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");

  const sorted = useMemo(
    () => [...credentials].sort((a, b) => a.sort_order - b.sort_order),
    [credentials]
  );

  const visible = useMemo(() => {
    if (activeFilter === "all") return sorted;
    return sorted.filter((item) => item.kind === activeFilter);
  }, [sorted, activeFilter]);

  return (
    <section id="credentials" className="py-10">
      <div className="mb-6 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            // 04. Credentials, Education &amp; Leadership
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Academic Background, Certifications &amp; Leadership
          </h2>
        </div>

        <div
          className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto pb-1 max-w-full"
          role="tablist"
          aria-label="Filter credentials by category"
        >
          {CREDENTIAL_FILTERS.map((filter) => {
            const active = activeFilter === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(filter.value)}
                className={`shrink-0 rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
                  active
                    ? "border-primary bg-primary text-white font-semibold"
                    : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-primary/60"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/90 p-6 font-mono text-xs text-slate-500">
          No entries found in this category.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/90 p-5 shadow-sm flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <KindIcon kind={item.kind} />
                    {item.kind}
                  </span>
                  {item.highlight && (
                    <span className="rounded-md bg-accent/15 border border-accent/30 px-2 py-0.5 font-mono text-[11px] font-semibold text-accent">
                      {item.highlight}
                    </span>
                  )}
                </div>

                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {item.organization}
                </p>
              </div>

              {item.period && (
                <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 font-mono text-[11px] text-primary">
                  {item.period}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
