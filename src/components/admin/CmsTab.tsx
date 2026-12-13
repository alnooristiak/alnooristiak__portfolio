"use client";

import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { TiptapEditor } from "@/components/admin/TiptapEditor";
import type {
  CmsSection,
  PipelineNodeRecord,
  ProjectRecord,
  SiteSettings,
} from "@/types/database";

export function CmsTab({
  settings,
  onSettingsChange,
  sections,
  onSectionsChange,
  pipelineNodes,
  onPipelineNodesChange,
  projects,
  onProjectsChange,
  onNotify,
}: {
  settings: SiteSettings;
  onSettingsChange: (next: SiteSettings) => void;
  sections: CmsSection[];
  onSectionsChange: (next: CmsSection[]) => void;
  pipelineNodes: PipelineNodeRecord[];
  onPipelineNodesChange: (next: PipelineNodeRecord[]) => void;
  projects: ProjectRecord[];
  onProjectsChange: (next: ProjectRecord[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [saving, setSaving] = useState(false);

  const saveProfile = async () => {
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.from("site_settings").upsert({
      id: 1,
      full_name: settings.full_name,
      role_title: settings.role_title,
      tagline: settings.tagline,
      email: settings.email,
      location: settings.location,
      profile_image_url: settings.profile_image_url,
      profile_image_alt: settings.profile_image_alt,
      social_links: settings.social_links,
    });
    setSaving(false);
    if (error) onNotify(error.message, true);
    else onNotify("Identity, SEO bio & social links saved to Supabase.");
  };

  const saveSection = async (sec: CmsSection) => {
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("cms_sections")
      .upsert(
        {
          section_key: sec.section_key,
          title: sec.title,
          content_html: sec.content_html,
          content_json: sec.content_json || null,
          sort_order: sec.sort_order,
        },
        { onConflict: "section_key" }
      );
    setSaving(false);
    if (error) onNotify(error.message, true);
    else onNotify(`Saved CMS section "${sec.section_key}".`);
  };

  const saveNode = async (node: PipelineNodeRecord) => {
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.from("pipeline_nodes").upsert(node);
    setSaving(false);
    if (error) onNotify(error.message, true);
    else onNotify(`Updated React Flow node "${node.label}".`);
  };

  const saveProject = async (proj: ProjectRecord) => {
    setSaving(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("projects")
      .upsert({
        ...(proj.id.startsWith("new-") ? {} : { id: proj.id }),
        slug: proj.slug,
        title: proj.title,
        summary_html: proj.summary_html,
        architecture_stack: proj.architecture_stack,
        metrics_badge: proj.metrics_badge,
        repo_url: proj.repo_url,
        live_url: proj.live_url,
        featured: proj.featured,
        sort_order: proj.sort_order,
      })
      .select()
      .single();
    setSaving(false);
    if (error) {
      onNotify(error.message, true);
      return;
    }
    if (data) {
      onProjectsChange(
        projects.map((p) => (p.id === proj.id ? data : p))
      );
    }
    onNotify(`Saved project "${proj.title}".`);
  };

  const deleteProject = async (proj: ProjectRecord) => {
    if (proj.id.startsWith("new-")) {
      onProjectsChange(projects.filter((p) => p.id !== proj.id));
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.from("projects").delete().eq("id", proj.id);
    if (error) onNotify(error.message, true);
    else {
      onProjectsChange(projects.filter((p) => p.id !== proj.id));
      onNotify(`Deleted project "${proj.title}".`);
    }
  };

  const addEmptyProject = () => {
    const idx = projects.length + 1;
    onProjectsChange([
      ...projects,
      {
        id: `new-${Date.now()}`,
        slug: `new-cloud-workload-${idx}`,
        title: "New Azure Cloud Workload",
        summary_html: "<p>Describe the architecture and measurable SLA impact.</p>",
        architecture_stack: ["Azure", "Terraform", "Databricks"],
        metrics_badge: "99.95% SLA",
        repo_url: "https://github.com/al-noor-istiak",
        live_url: "",
        featured: true,
        sort_order: idx,
      },
    ]);
  };

  return (
    <div className="space-y-8">
      {/* 1. Identity & Schema.org sameAs Links */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Identity, Profile Image &amp; Schema.org Socials (sameAs)
            </h2>
            <p className="font-mono text-xs text-slate-500">
              Updates both the header/hero and Schema.org Person JSON-LD graph.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={saveProfile}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 font-mono text-xs font-semibold text-white hover:opacity-90"
          >
            <Save className="h-3.5 w-3.5" /> Save Identity
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-xs mb-1">Full Name</label>
            <input
              value={settings.full_name}
              onChange={(e) =>
                onSettingsChange({ ...settings, full_name: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">Role Title</label>
            <input
              value={settings.role_title}
              onChange={(e) =>
                onSettingsChange({ ...settings, role_title: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-mono text-xs mb-1">Tagline</label>
            <input
              value={settings.tagline}
              onChange={(e) =>
                onSettingsChange({ ...settings, tagline: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">Contact Email</label>
            <input
              value={settings.email}
              onChange={(e) =>
                onSettingsChange({ ...settings, email: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">Location</label>
            <input
              value={settings.location}
              onChange={(e) =>
                onSettingsChange({ ...settings, location: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">
              Profile Image URL
            </label>
            <input
              value={settings.profile_image_url}
              onChange={(e) =>
                onSettingsChange({
                  ...settings,
                  profile_image_url: e.target.value,
                })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">
              Profile Image SEO Alt Text
            </label>
            <input
              value={settings.profile_image_alt}
              onChange={(e) =>
                onSettingsChange({
                  ...settings,
                  profile_image_alt: e.target.value,
                })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 grid gap-3 sm:grid-cols-3">
          {(
            [
              ["linkedin", "LinkedIn URL"],
              ["github", "GitHub URL"],
              ["figma", "Figma URL"],
              ["facebook", "Facebook URL"],
              ["instagram", "Instagram URL"],
              ["x", "X (Twitter) URL"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block font-mono text-[11px] mb-1">{label}</label>
              <input
                value={settings.social_links[key] || ""}
                onChange={(e) =>
                  onSettingsChange({
                    ...settings,
                    social_links: {
                      ...settings.social_links,
                      [key]: e.target.value,
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 font-mono text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 2. Tiptap Rich Text CMS Sections */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Rich Text CMS Sections (Tiptap)
        </h2>
        {sections.map((sec) => (
          <div
            key={sec.section_key}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex-1 min-w-[220px]">
                <span className="font-mono text-[11px] text-primary">
                  key: {sec.section_key}
                </span>
                <input
                  value={sec.title}
                  onChange={(e) =>
                    onSectionsChange(
                      sections.map((s) =>
                        s.section_key === sec.section_key
                          ? { ...s, title: e.target.value }
                          : s
                      )
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-sm font-semibold"
                />
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveSection(sec)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 font-mono text-xs font-semibold text-white hover:opacity-90"
              >
                <Save className="h-3.5 w-3.5" /> Save Section
              </button>
            </div>

            <TiptapEditor
              value={sec.content_html}
              onChange={(html, json) =>
                onSectionsChange(
                  sections.map((s) =>
                    s.section_key === sec.section_key
                      ? { ...s, content_html: html, content_json: json }
                      : s
                  )
                )
              }
            />
          </div>
        ))}
      </div>

      {/* 3. Interactive Pipeline Nodes */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          React Flow Pipeline Nodes
        </h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {pipelineNodes.map((node) => (
            <div
              key={node.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-accent">
                  node: {node.id}
                </span>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveNode(node)}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 font-mono text-xs text-white"
                >
                  <Save className="h-3 w-3" /> Save
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  value={node.label}
                  onChange={(e) =>
                    onPipelineNodesChange(
                      pipelineNodes.map((n) =>
                        n.id === node.id ? { ...n, label: e.target.value } : n
                      )
                    )
                  }
                  placeholder="Node Label"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold"
                />
                <input
                  value={node.service_name}
                  onChange={(e) =>
                    onPipelineNodesChange(
                      pipelineNodes.map((n) =>
                        n.id === node.id
                          ? { ...n, service_name: e.target.value }
                          : n
                      )
                    )
                  }
                  placeholder="Azure Service"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 font-mono text-xs"
                />
              </div>
              <TiptapEditor
                value={node.description_html}
                onChange={(html) =>
                  onPipelineNodesChange(
                    pipelineNodes.map((n) =>
                      n.id === node.id ? { ...n, description_html: html } : n
                    )
                  )
                }
              />
              <textarea
                rows={4}
                value={node.code_snippet}
                onChange={(e) =>
                  onPipelineNodesChange(
                    pipelineNodes.map((n) =>
                      n.id === node.id
                        ? { ...n, code_snippet: e.target.value }
                        : n
                    )
                  )
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-950 p-2.5 font-mono text-xs text-sky-200"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 4. Projects CMS */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Projects &amp; Case Studies
          </h2>
          <button
            type="button"
            onClick={addEmptyProject}
            className="inline-flex items-center gap-1.5 rounded-xl border border-primary/50 bg-primary/10 px-3.5 py-2 font-mono text-xs text-primary hover:bg-primary/20"
          >
            <Plus className="h-3.5 w-3.5" /> Add Project
          </button>
        </div>

        {projects.map((proj) => (
          <div
            key={proj.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                value={proj.title}
                onChange={(e) =>
                  onProjectsChange(
                    projects.map((p) =>
                      p.id === proj.id ? { ...p, title: e.target.value } : p
                    )
                  )
                }
                className="flex-1 min-w-[240px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-sm font-semibold"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => saveProject(proj)}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 font-mono text-xs text-white"
                >
                  <Save className="h-3 w-3" /> Save
                </button>
                <button
                  type="button"
                  onClick={() => deleteProject(proj)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 px-2.5 py-1.5 font-mono text-xs text-rose-400 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              <input
                value={proj.slug}
                onChange={(e) =>
                  onProjectsChange(
                    projects.map((p) =>
                      p.id === proj.id ? { ...p, slug: e.target.value } : p
                    )
                  )
                }
                placeholder="slug"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 font-mono text-xs"
              />
              <input
                value={proj.metrics_badge}
                onChange={(e) =>
                  onProjectsChange(
                    projects.map((p) =>
                      p.id === proj.id
                        ? { ...p, metrics_badge: e.target.value }
                        : p
                    )
                  )
                }
                placeholder="Metrics badge (e.g. 99.98% SLA)"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 font-mono text-xs"
              />
              <input
                value={proj.architecture_stack.join(", ")}
                onChange={(e) =>
                  onProjectsChange(
                    projects.map((p) =>
                      p.id === proj.id
                        ? {
                            ...p,
                            architecture_stack: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }
                        : p
                    )
                  )
                }
                placeholder="Comma-separated stack"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 font-mono text-xs"
              />
            </div>

            <TiptapEditor
              value={proj.summary_html}
              onChange={(html) =>
                onProjectsChange(
                  projects.map((p) =>
                    p.id === proj.id ? { ...p, summary_html: html } : p
                  )
                )
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
}
