"use client";

import { useState } from "react";
import { FileText, FileUp, Plus, Save, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { TiptapEditor } from "@/components/admin/TiptapEditor";
import { ProjectImagesEditor } from "@/components/admin/ProjectImagesEditor";
import { CredentialsEditor } from "@/components/admin/CredentialsEditor";
import type {
  CmsSection,
  CredentialRecord,
  PipelineNodeRecord,
  ProjectRecord,
  SiteSettings,
} from "@/types/database";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const SECTION_LOCATION_HINTS: Record<string, string> = {
  hero_bio: "Appears in: Section 01 Hero Card (Terminal Bio Box)",
  about_narrative: "Appears in: Section 01 Engineering Philosophy Card",
  pipeline_summary: "Appears in: Section 02 Interactive Pipeline Header",
  contact_note: "Appears in: Section 05 Contact Uplink Card",
};

function LocationBadge({ text }: { text: string }) {
  return (
    <span className="inline-block rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary">
      {text}
    </span>
  );
}

export function CmsTab({
  settings,
  onSettingsChange,
  sections,
  onSectionsChange,
  pipelineNodes,
  onPipelineNodesChange,
  projects,
  onProjectsChange,
  credentials,
  onCredentialsChange,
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
  credentials: CredentialRecord[];
  onCredentialsChange: (next: CredentialRecord[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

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
    });
    setSaving(false);
    if (error) onNotify(error.message, true);
    else onNotify("Identity & SEO profile image settings saved to Supabase.");
  };

  const saveResumeSettings = async (override?: Partial<SiteSettings>) => {
    const merged = { ...settings, ...override };
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.from("site_settings").upsert({
      id: 1,
      resume_url: merged.resume_url,
      resume_label: merged.resume_label || "Download Resume (PDF)",
      show_resume: merged.show_resume,
    });
    setSaving(false);
    if (error) onNotify(error.message, true);
    else onNotify("Resume / CV settings saved to Supabase.");
  };

  const handleUploadResumePdf = async (file: File) => {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      onNotify("Please upload a valid PDF (.pdf) file.", true);
      return;
    }
    setUploadingResume(true);
    try {
      const supabase = createClient();
      const safeName = file.name
        .toLowerCase()
        .replace(/[^a-z0-9.-]+/g, "-");
      const path = `resumes/${Date.now()}-${safeName}`;
      const { error } = await supabase.storage
        .from("portfolio-media")
        .upload(path, file, {
          upsert: true,
          contentType: "application/pdf",
        });

      if (error) throw new Error(error.message);

      const { data: pub } = supabase.storage
        .from("portfolio-media")
        .getPublicUrl(path);

      const nextSettings: SiteSettings = {
        ...settings,
        resume_url: pub.publicUrl,
      };
      onSettingsChange(nextSettings);
      await saveResumeSettings({ resume_url: pub.publicUrl });
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "Failed to upload resume PDF.",
        true
      );
    } finally {
      setUploadingResume(false);
    }
  };

  const saveSection = async (sec: CmsSection) => {
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.from("cms_sections").upsert(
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
    const isRealUuid = UUID_REGEX.test(proj.id);
    const { data, error } = await supabase
      .from("projects")
      .upsert(
        {
          ...(isRealUuid ? { id: proj.id } : {}),
          slug: proj.slug,
          title: proj.title,
          summary_html: proj.summary_html,
          architecture_stack: proj.architecture_stack,
          metrics_badge: proj.metrics_badge,
          repo_url: proj.repo_url,
          live_url: proj.live_url,
          cover_image_url: proj.cover_image_url || "",
          images: Array.isArray(proj.images) ? proj.images : [],
          featured: proj.featured,
          sort_order: proj.sort_order,
        },
        { onConflict: "slug" }
      )
      .select()
      .single();
    setSaving(false);
    if (error) {
      onNotify(error.message, true);
      return;
    }
    if (data) {
      onProjectsChange(projects.map((p) => (p.id === proj.id ? data : p)));
    }
    onNotify(`Saved project "${proj.title}".`);
  };

  const deleteProject = async (proj: ProjectRecord) => {
    if (!UUID_REGEX.test(proj.id)) {
      onProjectsChange(projects.filter((p) => p.id !== proj.id));
      onNotify(`Removed fallback project "${proj.title}".`);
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
        summary_html:
          "<p>Describe the architecture and measurable SLA impact.</p>",
        architecture_stack: ["Azure", "Terraform", "Databricks"],
        metrics_badge: "99.95% SLA",
        repo_url: "https://github.com/al-noor-istiak",
        live_url: "",
        cover_image_url: "",
        images: [],
        featured: true,
        sort_order: idx,
      },
    ]);
  };

  return (
    <div className="space-y-8">
      {/* 1. Identity & Profile Image Settings */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Engineer Identity &amp; Profile Image
            </h2>
            <LocationBadge text="Appears in: Top Hero Card, Site Header, Contact Uplink & Google Search Person Schema" />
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
            <label className="block font-mono text-xs mb-1">
              Full Name{" "}
              <span className="text-slate-400">(Header, Hero &amp; SEO)</span>
            </label>
            <input
              value={settings.full_name}
              onChange={(e) =>
                onSettingsChange({ ...settings, full_name: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">
              Role Title{" "}
              <span className="text-slate-400">(Hero Subtitle &amp; OG Image)</span>
            </label>
            <input
              value={settings.role_title}
              onChange={(e) =>
                onSettingsChange({ ...settings, role_title: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-mono text-xs mb-1">
              Tagline{" "}
              <span className="text-slate-400">(Hero Lead &amp; Meta Description)</span>
            </label>
            <input
              value={settings.tagline}
              onChange={(e) =>
                onSettingsChange({ ...settings, tagline: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">
              Contact Email{" "}
              <span className="text-slate-400">(Section 05 Direct Uplink)</span>
            </label>
            <input
              value={settings.email}
              onChange={(e) =>
                onSettingsChange({ ...settings, email: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1">
              Location{" "}
              <span className="text-slate-400">(Hero Badge &amp; Contact Card)</span>
            </label>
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
              Profile Image URL{" "}
              <span className="text-slate-400">(Hero Avatar &amp; JSON-LD)</span>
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
              Profile Image SEO Alt Text{" "}
              <span className="text-slate-400">(Google Image Ranking)</span>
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
      </div>

      {/* 2. Resume / CV Management */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-accent" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Resume / CV Management (PDF)
              </h2>
            </div>
            <LocationBadge text="Appears in: Top Control Plane Header & Section 01 Hero Action Bar (next to Launch CLI)" />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                saveResumeSettings({ show_resume: !settings.show_resume })
              }
              className={`rounded-xl px-3.5 py-2 font-mono text-xs font-semibold transition-colors ${
                settings.show_resume
                  ? "bg-accent/15 border border-accent/40 text-accent"
                  : "border border-slate-300 dark:border-slate-700 text-slate-500"
              }`}
            >
              Show Button: {settings.show_resume ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => saveResumeSettings()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 font-mono text-xs font-semibold text-white hover:opacity-90"
            >
              <Save className="h-3.5 w-3.5" /> Save Resume
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-xs mb-1">
              Button Label{" "}
              <span className="text-slate-400">(Hero CTA Text)</span>
            </label>
            <input
              value={settings.resume_label}
              onChange={(e) =>
                onSettingsChange({ ...settings, resume_label: e.target.value })
              }
              placeholder="Download Resume (PDF)"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block font-mono text-xs mb-1">
              Upload Resume PDF to Supabase Storage (`portfolio-media`)
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs cursor-pointer hover:border-primary">
              <FileUp className="h-4 w-4 text-primary" />
              <span>
                {uploadingResume ? "Uploading PDF..." : "Choose PDF file to upload"}
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                disabled={uploadingResume}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUploadResumePdf(f);
                }}
              />
            </label>
          </div>

          <div className="sm:col-span-2">
            <label className="block font-mono text-xs mb-1">
              Resume PDF URL{" "}
              <span className="text-slate-400">
                (Auto-filled on upload, or paste Google Drive / Cloud PDF link)
              </span>
            </label>
            <input
              value={settings.resume_url}
              onChange={(e) =>
                onSettingsChange({ ...settings, resume_url: e.target.value })
              }
              placeholder="https://.../resume.pdf"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs"
            />
          </div>
        </div>
      </div>

      {/* 3. Tiptap Rich Text CMS Sections */}
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Rich Text CMS Sections (Tiptap Editor)
          </h2>
          <p className="font-mono text-xs text-slate-500">
            Supports Bold, Italic, Underline, Strikethrough (Cut), Highlight (Mark), Lists &amp; Links.
          </p>
        </div>

        {sections.map((sec) => (
          <div
            key={sec.section_key}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex-1 min-w-0 sm:min-w-[220px] space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-500">
                    key: {sec.section_key}
                  </span>
                  <LocationBadge
                    text={
                      SECTION_LOCATION_HINTS[sec.section_key] ||
                      "Appears in: Portfolio Content Section"
                    }
                  />
                </div>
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
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-sm font-semibold"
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

      {/* 4. Interactive Pipeline Nodes */}
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Interactive System Architecture &amp; Pipeline Nodes
          </h2>
          <LocationBadge text="Appears in: Section 02 React Flow Diagram & Node Code Inspector" />
        </div>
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

      {/* 5. Projects CMS */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Deployed Projects &amp; Case Studies
            </h2>
            <LocationBadge text="Appears in: Section 03 Production Workloads Grid & CLI `projects` command" />
          </div>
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
                className="flex-1 min-w-0 sm:min-w-[240px] w-full sm:w-auto rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-sm font-semibold"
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

            <ProjectImagesEditor
              projectSlug={proj.slug}
              images={proj.images || []}
              coverImageUrl={proj.cover_image_url || ""}
              onChange={(nextImages, nextCoverUrl) =>
                onProjectsChange(
                  projects.map((p) =>
                    p.id === proj.id
                      ? {
                          ...p,
                          images: nextImages,
                          cover_image_url: nextCoverUrl,
                        }
                      : p
                  )
                )
              }
              onNotify={onNotify}
            />
          </div>
        ))}
      </div>

      {/* 6. Credentials, Education & Leadership */}
      <CredentialsEditor
        credentials={credentials}
        onCredentialsChange={onCredentialsChange}
        onNotify={onNotify}
      />
    </div>
  );
}
