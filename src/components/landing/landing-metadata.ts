import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { publicMetadata } from "@/components/public/public-metadata";

/** Metadata for the English (/) and Bangla (/bn) landing pages. */
export async function landingMetadata(): Promise<Metadata> {
  const t = await getTranslations("Landing");
  const locale = (await getLocale()) as Locale;
  return publicMetadata({ locale, enPath: "/", title: t("metaTitle"), description: t("metaDescription") });
}
