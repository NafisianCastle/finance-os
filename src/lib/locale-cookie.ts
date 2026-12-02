/** Persists the UI language the next-intl request config reads (see src/i18n/request.ts). */
export function setLocaleCookie(locale: string): void {
  document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000`;
}
