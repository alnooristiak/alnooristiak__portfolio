"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Cpu,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LogOut,
  Palette,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { CmsTab } from "@/components/admin/CmsTab";
import { GalleryManagerTab } from "@/components/admin/GalleryManagerTab";
import { ThemeCustomizerTab } from "@/components/admin/ThemeCustomizerTab";
import { AnalyticsTab } from "@/components/admin/AnalyticsTab";
import { SecurityTab } from "@/components/admin/SecurityTab";
import { SocialLinksTab } from "@/components/admin/SocialLinksTab";
import { SkillsManagerTab } from "@/components/admin/SkillsManagerTab";
import type {
  AdminRole,
  AdminUserRecord,
  CmsSection,
  ContactMessage,
  CredentialRecord,
  GalleryImage,
  NewsletterSubscriber,
  PipelineNodeRecord,
  ProjectRecord,
  SiteSettings,
  SkillCategoryRecord,
  SocialLinkRecord,
  VisitorLog,
} from "@/types/database";

type TabId =
  | "cms"
  | "skills"
  | "socials"
  | "gallery"
  | "theme"
  | "analytics"
  | "security";

export function AdminDashboardClient({
  userEmail,
  currentAdminRole,
  supabaseConnected,
  initialSettings,
  initialSections,
  initialPipelineNodes,
  initialProjects,
  initialGallery,
  initialSocialLinks,
  initialSkillCategories,
  initialCredentials,
  initialAdminUsers,
  initialSubscribers,
  initialContactMessages,
  initialVisitorLogs,
}: {
  userEmail: string;
  currentAdminRole: AdminRole;
  supabaseConnected: boolean;
  initialSettings: SiteSettings;
  initialSections: CmsSection[];
  initialPipelineNodes: PipelineNodeRecord[];
  initialProjects: ProjectRecord[];
  initialGallery: GalleryImage[];
  initialSocialLinks: SocialLinkRecord[];
  initialSkillCategories: SkillCategoryRecord[];
  initialCredentials: CredentialRecord[];
  initialAdminUsers: AdminUserRecord[];
  initialSubscribers: NewsletterSubscriber[];
  initialContactMessages: ContactMessage[];
  initialVisitorLogs: VisitorLog[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("cms");
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [sections, setSections] = useState<CmsSection[]>(initialSections);
  const [pipelineNodes, setPipelineNodes] =
    useState<PipelineNodeRecord[]>(initialPipelineNodes);
  const [projects, setProjects] = useState<ProjectRecord[]>(initialProjects);
  const [gallery, setGallery] = useState<GalleryImage[]>(initialGallery);
  const [socialLinks, setSocialLinks] =
    useState<SocialLinkRecord[]>(initialSocialLinks);
  const [skillCategories, setSkillCategories] = useState<SkillCategoryRecord[]>(
    initialSkillCategories
  );
  const [credentials, setCredentials] =
    useState<CredentialRecord[]>(initialCredentials);
  const [adminUsers, setAdminUsers] =
    useState<AdminUserRecord[]>(initialAdminUsers);
  const [subscribers, setSubscribers] =
    useState<NewsletterSubscriber[]>(initialSubscribers);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(
    initialContactMessages
  );
  const [visitorLogs] = useState<VisitorLog[]>(initialVisitorLogs);
  const unreadMessages = contactMessages.filter((m) => !m.is_read).length;
  const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(
    null
  );

  const notify = (msg: string, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  const tabs: {
    id: TabId;
    label: string;
    icon: typeof FileText;
    badge?: number;
  }[] = [
    { id: "cms", label: "Rich Text CMS & Identity", icon: FileText },
    { id: "skills", label: "Skills & Tech Stack", icon: Cpu },
    { id: "socials", label: "Social Links", icon: Share2 },
    { id: "gallery", label: "Image & Gallery Manager", icon: ImageIcon },
    { id: "theme", label: "Theme & Font Customizer", icon: Palette },
    {
      id: "analytics",
      label: "Inbox, Audience & Analytics",
      icon: BarChart3,
      badge: unreadMessages,
    },
    { id: "security", label: "Security & 2FA", icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-grid-pattern bg-grid-24 pb-16">
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-3 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 border border-primary/40 text-primary font-mono text-xs font-bold">
              CMS
            </span>
            <div className="min-w-0">
              <div className="truncate text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                Control Plane Admin Dashboard
              </div>
              <div className="font-mono text-[10px] sm:text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5">
                <span className="truncate max-w-[160px] sm:max-w-none">
                  {userEmail || "Preview Mode"}
                </span>
                <span className="rounded bg-primary/15 border border-primary/30 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-primary">
                  {currentAdminRole === "root"
                    ? "ROOT OWNER"
                    : currentAdminRole.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 font-mono text-xs hover:border-primary"
            >
              View Live Portfolio <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            {supabaseConnected && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 px-3 py-1.5 font-mono text-xs text-rose-400 hover:bg-rose-500/10"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-3 sm:px-6 pt-5 sm:pt-6 space-y-5 sm:space-y-6 min-w-0">
        {!supabaseConnected && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 font-mono text-xs text-amber-300">
            Supabase is not connected yet. Add{" "}
            <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code>{" "}
            and run <code>supabase/schema.sql</code> to persist changes.
          </div>
        )}

        {toast && (
          <div
            className={`fixed bottom-5 right-5 z-50 rounded-xl border px-4 py-3 font-mono text-xs shadow-lg ${
              toast.isError
                ? "border-rose-500/50 bg-rose-950 text-rose-200"
                : "border-accent/50 bg-slate-900 text-emerald-300"
            }`}
          >
            {toast.msg}
          </div>
        )}

        <div className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto pb-2 -mx-1 px-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-xl border px-3 py-2 font-mono text-xs transition-colors ${
                  active
                    ? "border-primary bg-primary text-white font-semibold"
                    : "border-slate-300 dark:border-slate-700 bg-white dark:bg-surface text-slate-700 dark:text-slate-300 hover:border-primary/60"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
                {typeof tab.badge === "number" && tab.badge > 0 && (
                  <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {activeTab === "cms" && (
          <CmsTab
            settings={settings}
            onSettingsChange={setSettings}
            sections={sections}
            onSectionsChange={setSections}
            pipelineNodes={pipelineNodes}
            onPipelineNodesChange={setPipelineNodes}
            projects={projects}
            onProjectsChange={setProjects}
            credentials={credentials}
            onCredentialsChange={setCredentials}
            onNotify={notify}
          />
        )}

        {activeTab === "skills" && (
          <SkillsManagerTab
            categories={skillCategories}
            onCategoriesChange={setSkillCategories}
            onNotify={notify}
          />
        )}

        {activeTab === "socials" && (
          <SocialLinksTab
            socialLinks={socialLinks}
            onSocialLinksChange={setSocialLinks}
            onNotify={notify}
          />
        )}

        {activeTab === "gallery" && (
          <GalleryManagerTab
            images={gallery}
            onImagesChange={setGallery}
            galleryMode={settings.gallery_mode}
            onGalleryModeChange={(mode) =>
              setSettings({ ...settings, gallery_mode: mode })
            }
            onNotify={notify}
          />
        )}

        {activeTab === "theme" && (
          <ThemeCustomizerTab
            settings={settings}
            onSettingsChange={setSettings}
            onNotify={notify}
          />
        )}

        {activeTab === "analytics" && (
          <AnalyticsTab
            subscribers={subscribers}
            onSubscribersChange={setSubscribers}
            contactMessages={contactMessages}
            onContactMessagesChange={setContactMessages}
            visitorLogs={visitorLogs}
            onNotify={notify}
          />
        )}

        {activeTab === "security" && (
          <SecurityTab
            settings={settings}
            onSettingsChange={setSettings}
            currentAdminRole={currentAdminRole}
            currentUserEmail={userEmail}
            adminUsers={adminUsers}
            onAdminUsersChange={setAdminUsers}
            onNotify={notify}
          />
        )}
      </div>
    </div>
  );
}
