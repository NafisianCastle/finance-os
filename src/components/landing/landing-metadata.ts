import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

/** Title, description and hreflang links shared by the English (/) and Bangla (/bn) landing pages. */
export async function landingMetadata(path: "/" | "/bn"): Promise<Metadata> {
  const t = await getTranslations("Landing");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: {
      canonical: path,
      languages: { en: "/", bn: "/bn", "x-default": "/" },
    },
  };
}
