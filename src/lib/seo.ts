import type {
  GalleryImage,
  SiteSettings,
  SkillCategoryRecord,
  SocialLinkRecord,
} from "@/types/database";

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    "https://alnooristiak.vercel.app"
  );
}

export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function toAbsoluteUrl(urlOrPath: string): string {
  if (!urlOrPath) return "";
  if (urlOrPath.startsWith("http://") || urlOrPath.startsWith("https://")) {
    return urlOrPath;
  }
  const base = getSiteUrl();
  const normalized = urlOrPath.startsWith("/") ? urlOrPath : `/${urlOrPath}`;
  return `${base}${normalized}`;
}

export function buildStructuredData(
  settings: SiteSettings,
  heroBioHtml: string,
  galleryImages: GalleryImage[],
  socialLinks: SocialLinkRecord[] = [],
  skillCategories: SkillCategoryRecord[] = []
) {
  const siteUrl = getSiteUrl();
  const activeDynamicUrls = socialLinks
    .filter(
      (item) =>
        item.is_active &&
        typeof item.url === "string" &&
        item.url.trim().length > 0
    )
    .sort((a, b) => a.display_order - b.display_order)
    .map((item) => item.url.trim());

  const sameAs =
    socialLinks.length > 0
      ? activeDynamicUrls
      : Object.values(settings.social_links || {}).filter(
          (url) => typeof url === "string" && url.trim().length > 0
        );

  const profileImages = galleryImages
    .filter(
      (img) =>
        img.is_profile_featured || img.category.toLowerCase() === "profile"
    )
    .map((img) => ({
      "@type": "ImageObject",
      url: toAbsoluteUrl(img.image_url),
      contentUrl: toAbsoluteUrl(img.image_url),
      name: img.title,
      caption: img.caption,
      alternateName: img.alt_text,
      width: img.width || 1200,
      height: img.height || 800,
    }));

  const primaryProfileImage = settings.profile_image_url
    ? toAbsoluteUrl(settings.profile_image_url)
    : profileImages[0]?.url || `${siteUrl}/opengraph-image`;

  const dynamicSkills = skillCategories.flatMap((c) =>
    c.skills.map((s) => s.name)
  );
  const knowsAbout = Array.from(
    new Set([
      "Microsoft Azure",
      "Azure Data Factory",
      "Azure Data Lake Storage Gen2",
      "Azure Databricks",
      "Delta Lake",
      "PySpark",
      "Unity Catalog",
      "Big Data Engineering",
      "DevOps",
      "MLOps",
      "Workflow Automation",
      ...dynamicSkills,
    ])
  );

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: settings.full_name,
    alternateName: [
      "Al Noor Istiak",
      "Al-Noor Istiak",
      "Al Noor Istiak Mahmud",
    ],
    jobTitle: settings.role_title,
    description: stripHtml(heroBioHtml) || settings.tagline,
    url: siteUrl,
    email: `mailto:${settings.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dhaka",
      addressCountry: "BD",
    },
    image: [
      {
        "@type": "ImageObject",
        url: primaryProfileImage,
        contentUrl: primaryProfileImage,
        caption: settings.profile_image_alt || settings.full_name,
      },
      ...profileImages,
    ],
    sameAs,
    knowsAbout,
  };

  const profilePageSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${siteUrl}/#profilepage`,
    url: siteUrl,
    name: `${settings.full_name} — ${settings.role_title}`,
    description: stripHtml(heroBioHtml) || settings.tagline,
    dateModified: settings.updated_at || new Date().toISOString(),
    mainEntity: {
      "@id": `${siteUrl}/#person`,
    },
    isPartOf: {
      "@id": `${siteUrl}/#website`,
    },
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: siteUrl,
    name: `${settings.full_name} — ${settings.role_title}`,
    description: settings.tagline,
    publisher: {
      "@id": `${siteUrl}/#person`,
    },
  };

  const imageGallerySchema = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    "@id": `${siteUrl}/#gallery`,
    name: `${settings.full_name} — Photo & Cloud Engineering Lab Gallery`,
    description:
      "Curated engineering photography, Azure architecture blueprints, and cloud lab setups by Al Noor Istiak Mahmud.",
    url: `${siteUrl}/gallery`,
    author: {
      "@id": `${siteUrl}/#person`,
    },
    associatedMedia: galleryImages.map((img) => ({
      "@type": "ImageObject",
      "@id": `${siteUrl}/#image-${img.slug}`,
      url: toAbsoluteUrl(img.image_url),
      contentUrl: toAbsoluteUrl(img.image_url),
      name: img.title,
      caption: img.caption,
      description: img.alt_text,
      genre: img.category,
      width: img.width || 1200,
      height: img.height || 800,
      creator: {
        "@id": `${siteUrl}/#person`,
      },
    })),
  };

  return [personSchema, profilePageSchema, websiteSchema, imageGallerySchema];
}
