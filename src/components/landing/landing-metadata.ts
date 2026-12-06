import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

const OG_IMAGE = "/opengraph-image";

/** Title, description, share preview and hreflang links shared by the English (/) and Bangla (/bn) landing pages. */
export async function landingMetadata(path: "/" | "/bn"): Promise<Metadata> {
  const t = await getTranslations("Landing");
  const title = t("metaTitle");
  const description = t("metaDescription");
  return {
    title,
    description,
    robots: { index: true, follow: true },
    alternates: {
      canonical: path,
      languages: { en: "/", bn: "/bn", "x-default": "/" },
    },
    openGraph: {
      type: "website",
      url: path,
      siteName: "Finance OS",
      title,
      description,
      locale: path === "/bn" ? "bn_BD" : "en_US",
      alternateLocale: path === "/bn" ? "en_US" : "bn_BD",
      // Set explicitly: /bn's own openGraph would otherwise drop the image
      // that src/app/opengraph-image.tsx gives the root segment.
      images: OG_IMAGE,
    },
    twitter: { card: "summary_large_image", title, description, images: OG_IMAGE },
  };
}
