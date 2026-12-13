import { unstable_noStore as noStore } from "next/cache";
import { createServerSupabaseClient, isServerSupabaseConfigured } from "@/lib/supabase/server";
import {
  DEFAULT_CMS_SECTIONS,
  DEFAULT_CREDENTIALS,
  DEFAULT_GALLERY_IMAGES,
  DEFAULT_PIPELINE_NODES,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SKILL_CATEGORIES,
  DEFAULT_SOCIAL_LINKS,
} from "@/lib/default-data";
import type {
  CmsSection,
  CredentialRecord,
  GalleryImage,
  PipelineNodeRecord,
  ProjectRecord,
  SiteSettings,
  SkillCategoryRecord,
  SocialLinkRecord,
} from "@/types/database";

export type PortfolioBundle = {
  settings: SiteSettings;
  sections: Record<string, CmsSection>;
  sectionList: CmsSection[];
  pipelineNodes: PipelineNodeRecord[];
  projects: ProjectRecord[];
  galleryImages: GalleryImage[];
  socialLinks: SocialLinkRecord[];
  skillCategories: SkillCategoryRecord[];
  credentials: CredentialRecord[];
  supabaseConnected: boolean;
};

export async function getPortfolioData(): Promise<PortfolioBundle> {
  noStore();

  const defaultMap = Object.fromEntries(
    DEFAULT_CMS_SECTIONS.map((s) => [s.section_key, s])
  );

  if (!isServerSupabaseConfigured()) {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      sections: defaultMap,
      sectionList: DEFAULT_CMS_SECTIONS,
      pipelineNodes: DEFAULT_PIPELINE_NODES,
      projects: DEFAULT_PROJECTS,
      galleryImages: DEFAULT_GALLERY_IMAGES,
      socialLinks: DEFAULT_SOCIAL_LINKS,
      skillCategories: DEFAULT_SKILL_CATEGORIES,
      credentials: DEFAULT_CREDENTIALS,
      supabaseConnected: false,
    };
  }

  try {
    const supabase = await createServerSupabaseClient();

    const [
      settingsRes,
      sectionsRes,
      nodesRes,
      projectsRes,
      galleryRes,
      socialRes,
      skillsRes,
      credentialsRes,
    ] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("cms_sections").select("*").order("sort_order", { ascending: true }),
      supabase.from("pipeline_nodes").select("*").order("sort_order", { ascending: true }),
      supabase.from("projects").select("*").order("sort_order", { ascending: true }),
      supabase.from("gallery_images").select("*").order("sort_order", { ascending: true }),
      supabase.from("social_links").select("*").order("display_order", { ascending: true }),
      supabase.from("skill_categories").select("*").order("sort_order", { ascending: true }),
      supabase.from("credentials").select("*").order("sort_order", { ascending: true }),
    ]);

    const settings: SiteSettings = settingsRes.data
      ? {
          ...DEFAULT_SITE_SETTINGS,
          ...settingsRes.data,
          social_links: {
            ...DEFAULT_SITE_SETTINGS.social_links,
            ...(settingsRes.data.social_links || {}),
          },
          theme_config: {
            ...DEFAULT_SITE_SETTINGS.theme_config,
            ...(settingsRes.data.theme_config || {}),
          },
        }
      : DEFAULT_SITE_SETTINGS;

    const sectionList: CmsSection[] =
      sectionsRes.data && sectionsRes.data.length > 0
        ? sectionsRes.data
        : DEFAULT_CMS_SECTIONS;

    const sections = Object.fromEntries(
      sectionList.map((sec) => [sec.section_key, sec])
    );

    const pipelineNodes: PipelineNodeRecord[] =
      nodesRes.data && nodesRes.data.length > 0
        ? nodesRes.data
        : DEFAULT_PIPELINE_NODES;

    const projects: ProjectRecord[] =
      projectsRes.data && projectsRes.data.length > 0
        ? projectsRes.data.map((p) => ({
            ...p,
            cover_image_url: p.cover_image_url || "",
            images: Array.isArray(p.images) ? p.images : [],
          }))
        : DEFAULT_PROJECTS;

    const galleryImages: GalleryImage[] =
      galleryRes.data && galleryRes.data.length > 0
        ? galleryRes.data
        : DEFAULT_GALLERY_IMAGES;

    const socialLinks: SocialLinkRecord[] =
      socialRes.data && socialRes.data.length > 0
        ? socialRes.data
        : DEFAULT_SOCIAL_LINKS;

    const skillCategories: SkillCategoryRecord[] =
      skillsRes.data && skillsRes.data.length > 0
        ? skillsRes.data.map((cat) => ({
            ...cat,
            skills: Array.isArray(cat.skills) ? cat.skills : [],
          }))
        : DEFAULT_SKILL_CATEGORIES;

    const credentials: CredentialRecord[] =
      credentialsRes.data && credentialsRes.data.length > 0
        ? credentialsRes.data
        : DEFAULT_CREDENTIALS;

    return {
      settings,
      sections,
      sectionList,
      pipelineNodes,
      projects,
      galleryImages,
      socialLinks,
      skillCategories,
      credentials,
      supabaseConnected: true,
    };
  } catch {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      sections: defaultMap,
      sectionList: DEFAULT_CMS_SECTIONS,
      pipelineNodes: DEFAULT_PIPELINE_NODES,
      projects: DEFAULT_PROJECTS,
      galleryImages: DEFAULT_GALLERY_IMAGES,
      socialLinks: DEFAULT_SOCIAL_LINKS,
      skillCategories: DEFAULT_SKILL_CATEGORIES,
      credentials: DEFAULT_CREDENTIALS,
      supabaseConnected: false,
    };
  }
}
