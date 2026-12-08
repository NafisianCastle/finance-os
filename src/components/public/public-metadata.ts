import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";
import { localizedPath } from "@/content/paths";

/**
 * Link preview image for social apps and chat, per language. Static files
 * rendered from design/og-image.html: next/og can't shape Bangla text.
 */
export function ogImage(locale: Locale) {
  return {
    url: `/og/${locale}.png`,
    width: 1200,
    height: 630,
    type: "image/png",
    alt:
      locale === "bn"
        ? "Finance OS: টাকার হিসাব রাখুন, অফলাইনেও"
        : "Finance OS: track your money in taka, even offline",
  };
}

/**
 * Metadata for an indexable public page that exists at an English path and
 * the same path under /bn: canonical, hreflang, share preview.
 */
export function publicMetadata({
  locale,
  enPath,
  title,
  description,
  type = "website",
}: {
  locale: Locale;
  enPath: string;
  title: string;
  description: string;
  type?: "website" | "article";
}): Metadata {
  const path = localizedPath(locale, enPath);
  return {
    title,
    description,
    robots: { index: true, follow: true },
    alternates: {
      canonical: path,
      languages: { en: enPath, bn: localizedPath("bn", enPath), "x-default": enPath },
    },
    openGraph: {
      type,
      url: path,
      siteName: "Finance OS",
      title,
      description,
      locale: locale === "bn" ? "bn_BD" : "en_US",
      alternateLocale: locale === "bn" ? "en_US" : "bn_BD",
      // Set explicitly: a page's own openGraph replaces the root layout's.
      images: ogImage(locale),
    },
    twitter: { card: "summary_large_image", title, description, images: ogImage(locale) },
  };
}
