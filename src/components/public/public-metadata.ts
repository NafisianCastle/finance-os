import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";
import { localizedPath } from "@/content/paths";

const OG_IMAGE = "/opengraph-image";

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
      // Set explicitly: a page's own openGraph would otherwise drop the image
      // that src/app/opengraph-image.tsx gives the root segment.
      images: OG_IMAGE,
    },
    twitter: { card: "summary_large_image", title, description, images: OG_IMAGE },
  };
}
