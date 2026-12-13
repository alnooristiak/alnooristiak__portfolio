import type { Metadata } from "next";
import { getPortfolioData } from "@/lib/data";
import { getSiteUrl } from "@/lib/seo";
import { PureGalleryView } from "@/components/PureGalleryView";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getPortfolioData();
  const siteUrl = getSiteUrl();

  return {
    title: "Visual Gallery",
    description: `Curated cloud engineering labs, architecture blueprints, and visual moments by ${settings.full_name}.`,
    alternates: {
      canonical: `${siteUrl}/gallery`,
    },
    openGraph: {
      title: `Visual Gallery | ${settings.full_name}`,
      description: `Curated visual moments and cloud engineering setups by ${settings.full_name}.`,
      url: `${siteUrl}/gallery`,
      images: [`${siteUrl}/opengraph-image`],
    },
  };
}

export default async function GalleryPage() {
  const { settings, galleryImages } = await getPortfolioData();
  return <PureGalleryView settings={settings} images={galleryImages} />;
}
