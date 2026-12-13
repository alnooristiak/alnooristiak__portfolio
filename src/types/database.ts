export type SocialLinks = {
  linkedin: string;
  github: string;
  figma: string;
  facebook: string;
  instagram: string;
  x: string;
};

export type SocialLinkRecord = {
  id: string;
  platform: string;
  handle: string;
  url: string;
  icon_name: string;
  is_active: boolean;
  display_order: number;
  created_at?: string;
};

export type ThemeConfig = {
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  defaultMode: "dark" | "light";
  sansFont: string;
  monoFont: string;
};

export type SiteSettings = {
  id: number;
  full_name: string;
  role_title: string;
  tagline: string;
  email: string;
  location: string;
  profile_image_url: string;
  profile_image_alt: string;
  social_links: SocialLinks;
  theme_config: ThemeConfig;
  require_2fa: boolean;
  resume_url: string;
  resume_label: string;
  show_resume: boolean;
  gallery_mode: "bento_pure" | "lab_captions";
  updated_at?: string;
};

export type CmsSection = {
  id: string;
  section_key: string;
  title: string;
  content_html: string;
  content_json?: Record<string, unknown> | null;
  sort_order: number;
  updated_at?: string;
};

export type PipelineMetric = {
  label: string;
  value: string;
  status: "healthy" | "warning" | "info";
};

export type PipelineNodeRecord = {
  id: string;
  label: string;
  service_name: string;
  category: string;
  position_x: number;
  position_y: number;
  description_html: string;
  metrics: PipelineMetric[];
  code_snippet: string;
  code_language: string;
  sort_order: number;
  updated_at?: string;
};

export type ProjectImage = {
  url: string;
  alt?: string;
};

export type ProjectRecord = {
  id: string;
  slug: string;
  title: string;
  summary_html: string;
  architecture_stack: string[];
  metrics_badge: string;
  repo_url: string;
  live_url: string;
  cover_image_url: string;
  images: ProjectImage[];
  featured: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
};

export type GalleryImage = {
  id: string;
  slug: string;
  image_url: string;
  storage_path: string;
  provider: "supabase" | "cloudinary" | "external";
  title: string;
  alt_text: string;
  caption: string;
  category: string;
  width: number;
  height: number;
  is_profile_featured: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
};

export type NewsletterSubscriber = {
  id: string;
  email: string;
  name: string;
  source: string;
  subscribed_at: string;
};

export type VisitorLog = {
  id: string;
  path: string;
  country: string;
  city: string;
  region: string;
  device_type: string;
  browser: string;
  os: string;
  referrer: string;
  ip_hash: string;
  visited_at: string;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  traffic_source?: string;
  is_read: boolean;
  created_at: string;
};

export type SkillItem = {
  name: string;
  tag?: string;
};

export type SkillCategoryRecord = {
  id: string;
  category_key: string;
  category_name: string;
  skills: SkillItem[];
  sort_order: number;
  created_at?: string;
  updated_at?: string;
};

export type CredentialKind = "education" | "certification" | "leadership";

export type CredentialRecord = {
  id: string;
  kind: CredentialKind;
  title: string;
  organization: string;
  period: string;
  highlight: string;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
};

export type AdminRole = "root" | "admin" | "editor";

export type AdminUserRecord = {
  id: string;
  email: string;
  role: AdminRole;
  added_by: string;
  created_at: string;
};
