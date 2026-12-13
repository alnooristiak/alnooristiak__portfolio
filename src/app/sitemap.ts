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
      url: `${siteUrl}/#architecture`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/#projects`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/#gallery`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
      images: imageUrls,
    },
  ];

  for (const project of projects) {
    entries.push({
      url: `${siteUrl}/#project-${project.slug}`,
      lastModified: project.updated_at ? new Date(project.updated_at) : now,
      changeFrequency: "monthly",
      priority: 0.75,
    });
  }

  return entries;
}
