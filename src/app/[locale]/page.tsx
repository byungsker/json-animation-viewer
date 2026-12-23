import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import HomePage from "./HomePage";
import { routing } from "@/i18n/routing";

type SeoMetadataOverride = {
  title: string | null;
  description: string | null;
  canonical: string | null;
  robots: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
};

type HomePageProps = { params: Promise<{ locale: string }> };

// Both localized home pages are public and share SEO metadata across visitors.
export const revalidate = 300;

async function readSeoOverride(path: string): Promise<SeoMetadataOverride | null> {
  const endpoint = new URL("https://lab.byungsker.com/api/public/seo/");
  endpoint.searchParams.set("site", "json-animation-viewer");
  endpoint.searchParams.set("path", path);

  try {
    const response = await fetch(endpoint, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(2_000),
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { override?: SeoMetadataOverride | null };
    return body.override ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const t = await getTranslations({ locale, namespace: "metadata.home" });
  const pathname = locale === "ko" ? "/ko" : "/";
  const override = await readSeoOverride(pathname);
  const title = override?.title ?? t("title");
  const description = override?.description ?? t("description");
  const canonical = override?.canonical ?? pathname;
  const openGraphTitle = override?.ogTitle ?? title;
  const openGraphDescription = override?.ogDescription ?? description;
  const canonicalUrl = canonical.startsWith("https://")
    ? canonical
    : `https://json-animation-viewer.com${canonical}`;
  const ogLocale = locale === "ko" ? "ko_KR" : "en_US";
  const alternateLocale = locale === "ko" ? "en_US" : "ko_KR";

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: { en: "/", ko: "/ko" },
    },
    robots: override?.robots ?? {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-video-preview": -1,
        "max-snippet": -1,
      },
    },
    openGraph: {
      title: openGraphTitle,
      description: openGraphDescription,
      type: "website",
      url: canonicalUrl,
      siteName: "JSON Animation Viewer",
      locale: ogLocale,
      alternateLocale,
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: "JSON Animation Viewer",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: openGraphTitle,
      description: openGraphDescription,
      images: ["/og-image.png"],
    },
    other: { "byungsker-seo-runtime": "central-v1" },
  };
}

export default async function Page({ params }: HomePageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return <HomePage />;
}
