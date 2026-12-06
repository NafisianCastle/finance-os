export const locales = ["en", "bn"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/**
 * Set by src/proxy.ts on the public landing pages (/ and /bn) so the URL,
 * not the NEXT_LOCALE cookie, decides the language there. Search engines need
 * each language at its own URL.
 */
export const PATH_LOCALE_HEADER = "x-path-locale";

function isLocale(value: string | null | undefined): value is Locale {
  return locales.includes(value as Locale);
}

/** URL locale wins over the cookie; fall back to the default. */
export function resolveLocale(pathLocale: string | null | undefined, cookieLocale: string | null | undefined): Locale {
  if (isLocale(pathLocale)) return pathLocale;
  if (isLocale(cookieLocale)) return cookieLocale;
  return defaultLocale;
}
