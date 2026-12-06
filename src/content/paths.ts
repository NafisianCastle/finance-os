import type { Locale } from "@/i18n/config";

/** Public pages live at an English path and the same path under /bn. */
export function localizedPath(locale: Locale, enPath: string): string {
  if (locale === "en") return enPath;
  return enPath === "/" ? "/bn" : `/bn${enPath}`;
}
