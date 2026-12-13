import { ArrowUpRight, FolderGit2, Gauge } from "lucide-react";
import type { ProjectRecord } from "@/types/database";

export function ProjectsGrid({ projects }: { projects: ProjectRecord[] }) {
  return (
    <section id="projects" className="py-10">
      <div className="mb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          // 03. Production Workloads &amp; Case Studies
        </p>
        <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Deployed Cloud &amp; Big Data Architectures
        </h2>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <article
            key={project.id}
            id={`project-${project.slug}`}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/90 p-6 shadow-sm hover:border-primary/60 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/30 px-2.5 py-0.5 font-mono text-[11px] text-primary">
                  <Gauge className="h-3 w-3" />
                  {project.metrics_badge || "Production"}
                </span>
                <FolderGit2 className="h-4 w-4 text-slate-400" />
              </div>

              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {project.title}
              </h3>

              <div
                className="cms-prose mt-3 text-sm text-slate-600 dark:text-slate-300"
                dangerouslySetInnerHTML={{ __html: project.summary_html }}
              />
            </div>

            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap gap-1.5 mb-4">
                {project.architecture_stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:text-slate-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-4 font-mono text-xs">
                {project.repo_url && (
                  <a
                    href={project.repo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    Repository <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                {project.live_url && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-accent hover:underline"
                  >
                    Live Telemetry <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
