import { Cpu } from "lucide-react";
import type { SkillCategoryRecord } from "@/types/database";

export function SkillsMatrix({
  categories,
}: {
  categories: SkillCategoryRecord[];
}) {
  const sorted = [...categories].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <section id="skills" className="py-10">
      <div className="mb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          // 02b. Categorized Tech Stack Matrix
        </p>
        <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Engineering Stack &amp; Operational Tooling
        </h2>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {sorted.map((cat) => (
          <div
            key={cat.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/90 p-5 shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
              <h3 className="font-mono text-xs uppercase tracking-wider font-bold text-primary flex items-center gap-2">
                <Cpu className="h-4 w-4 text-accent" />
                {cat.category_name}
              </h3>
              <span className="font-mono text-[11px] text-slate-500">
                {cat.skills.length} tools
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {cat.skills.map((skill, idx) => (
                <span
                  key={`${skill.name}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 px-2.5 py-1.5 font-mono text-xs text-slate-800 dark:text-slate-200"
                >
                  <span>{skill.name}</span>
                  {skill.tag && (
                    <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] text-primary">
                      {skill.tag}
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
