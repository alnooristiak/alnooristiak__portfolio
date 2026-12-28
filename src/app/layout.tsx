import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Script from "next/script";
import "./globals.css";
import { getPortfolioData } from "@/lib/data";
import { getAllFontVariablesClassName } from "@/lib/fonts";
import {
  buildStructuredData,
  getSiteUrl,
  stripHtml,
  toAbsoluteUrl,
} from "@/lib/seo";
import { buildThemeCssVariables } from "@/lib/theme";
import { JsonLd } from "@/components/JsonLd";
import { ThemeProvider } from "@/components/ThemeProvider";
import { TrafficTracker } from "@/components/TrafficTracker";

export async function generateMetadata(): Promise<Metadata> {
  const { settings, sections } = await getPortfolioData();
  const siteUrl = getSiteUrl();
  const bioDescription =
    stripHtml(sections.hero_bio?.content_html || "") || settings.tagline;
  const ogImage = `${siteUrl}/opengraph-image`;
  const title = `${settings.full_name} — ${settings.role_title}`;
  const googleVerification =
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${settings.full_name}`,
    },
    description: bioDescription,
    keywords: [
      "Al Noor Istiak",
      "Al Noor Istiak Mahmud",
      "Azure Data Engineer Bangladesh",
      "Junior Data Engineer",
      "PySpark",
      "Databricks",
      "Delta Lake",
      "ADF",
      "Azure Big Data Engineer",
      "ADLS Gen2",
      "Workflow Automation",
      "MLOps Engineer",
    ],
    authors: [{ name: settings.full_name, url: siteUrl }],
    creator: settings.full_name,
    alternates: {
      canonical: "/",
    },
    ...(googleVerification
      ? {
          verification: {
            google: googleVerification,
          },
        }
      : {}),
    openGraph: {
      type: "profile",
      url: siteUrl,
      title,
      description: bioDescription,
      siteName: settings.full_name,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${settings.full_name} — ${settings.role_title}`,
        },
        ...(settings.profile_image_url
          ? [
              {
                url: toAbsoluteUrl(settings.profile_image_url),
                alt: settings.profile_image_alt || settings.full_name,
              },
            ]
          : []),
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: bioDescription,
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const {
    settings,
    sections,
    galleryImages,
    socialLinks,
    skillCategories,
  } = await getPortfolioData();
  const fontClasses = getAllFontVariablesClassName();
  const cssVars = buildThemeCssVariables(settings.theme_config);
  const structuredData = buildStructuredData(
    settings,
    sections.hero_bio?.content_html || settings.tagline,
    galleryImages,
    socialLinks,
    skillCategories
  );
  const defaultDark = settings.theme_config.defaultMode !== "light";
  const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim();

  return (
    <html
      lang="en"
      className={`${fontClasses} ${defaultDark ? "dark" : ""} overflow-x-hidden`}
      style={cssVars as CSSProperties}
      suppressHydrationWarning
    >
      <head>
        <JsonLd data={structuredData} />
      </head>
      <body className="min-h-screen overflow-x-hidden antialiased selection:bg-primary/30 selection:text-white">
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${gaId}', { page_path: window.location.pathname });`}
            </Script>
          </>
        )}
        <ThemeProvider initialTheme={settings.theme_config}>
          <TrafficTracker />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
