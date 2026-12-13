import { unstable_noStore as noStore } from "next/cache";
import { createServerSupabaseClient, isServerSupabaseConfigured } from "@/lib/supabase/server";
import {
  DEFAULT_CMS_SECTIONS,
  DEFAULT_GALLERY_IMAGES,
  DEFAULT_PIPELINE_NODES,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
} from "@/lib/default-data";
import type {
  CmsSection,
  GalleryImage,
  PipelineNodeRecord,
  ProjectRecord,
  SiteSettings,
} from "@/types/database";

export type PortfolioBundle = {
  settings: SiteSettings;
  sections: Record<string, CmsSection>;
  sectionList: CmsSection[];
  pipelineNodes: PipelineNodeRecord[];
  projects: ProjectRecord[];
  galleryImages: GalleryImage[];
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
    ] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("cms_sections").select("*").order("sort_order", { ascending: true }),
      supabase.from("pipeline_nodes").select("*").order("sort_order", { ascending: true }),
      supabase.from("projects").select("*").order("sort_order", { ascending: true }),
      supabase.from("gallery_images").select("*").order("sort_order", { ascending: true }),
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
        ? projectsRes.data
        : DEFAULT_PROJECTS;

    const galleryImages: GalleryImage[] =
      galleryRes.data && galleryRes.data.length > 0
        ? galleryRes.data
        : DEFAULT_GALLERY_IMAGES;

    return {
      settings,
      sections,
      sectionList,
      pipelineNodes,
      projects,
      galleryImages,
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
      supabaseConnected: false,
    };
  }
}
