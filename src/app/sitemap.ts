import type { MetadataRoute } from "next";
import { getPortfolioData } from "@/lib/data";
import { getSiteUrl, toAbsoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const { galleryImages, projects } = await getPortfolioData();
  const now = new Date();

  const imageUrls = galleryImages.map((img) => toAbsoluteUrl(img.image_url));

  const entries: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
      images: imageUrls,
    },
    {
      url: `${siteUrl}/gallery`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
      images: imageUrls,
    },
  ];

  for (const project of projects) {
    const projectImages = [
      ...(project.cover_image_url ? [toAbsoluteUrl(project.cover_image_url)] : []),
      ...(Array.isArray(project.images)
        ? project.images.map((img) => toAbsoluteUrl(img.url))
        : []),
    ].filter(Boolean);

    entries.push({
      url: `${siteUrl}/projects/${project.slug}`,
      lastModified: project.updated_at ? new Date(project.updated_at) : now,
      changeFrequency: "monthly",
      priority: 0.8,
      ...(projectImages.length > 0
        ? { images: Array.from(new Set(projectImages)) }
        : {}),
    });
  }

  return entries;
}
