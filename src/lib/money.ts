const formatterCache = new Map<string, Intl.NumberFormat>();

function getCurrencyFormatter(
  locale: string,
  currencyCode: string,
  extra: Intl.NumberFormatOptions = {},
): Intl.NumberFormat {
  const key = `${locale}|${currencyCode}|${JSON.stringify(extra)}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { style: "currency", currency: currencyCode, ...extra });
    formatterCache.set(key, formatter);
  }
  return formatter;
}

/** Currencies written with lakh/crore grouping (1,00,000) in South Asia. */
const LAKH_CURRENCIES = new Set(["BDT", "INR", "PKR", "NPR", "LKR"]);

export type DigitStyle = "latn" | "beng";

export interface MoneyOptions {
  /** Digit system. Defaults to Bangla digits for a Bangla UI locale, Latin otherwise. */
  digits?: DigitStyle;
  /** "auto" (default) hides ".00" on whole amounts; "always" keeps the minor-unit digits. */
  fraction?: "auto" | "always";
}

function resolveDigits(locale: string, options?: MoneyOptions): DigitStyle {
  return options?.digits ?? (locale.toLowerCase().startsWith("bn") ? "beng" : "latn");
}

/**
 * Locale string used for number formatting: South Asian currencies use en-IN
 * (lakh grouping, symbol first) with the requested digit system; other
 * currencies keep the UI locale.
 */
function numberLocale(locale: string, currencyCode: string, digits: DigitStyle): string {
  const base = LAKH_CURRENCIES.has(currencyCode) ? "en-IN" : locale.split("-u-")[0];
  return `${base}-u-nu-${digits}`;
}

/** Number of minor-unit digits for a currency, e.g. 2 for USD/BDT, 0 for JPY, 3 for BHD */
export function getCurrencyDigits(currencyCode: string): number {
  try {
    return getCurrencyFormatter("en-US", currencyCode).resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    return 2;
  }
}

/** Convert a major-unit amount (e.g. dollars) to integer minor units (e.g. cents) */
export function majorToMinorUnits(amount: number, currencyCode: string): number {
  return Math.round(amount * 10 ** getCurrencyDigits(currencyCode));
}

/** Convert integer minor units back to a major-unit amount */
export function minorUnitsToMajor(minorUnits: number, currencyCode: string): number {
  return minorUnits / 10 ** getCurrencyDigits(currencyCode);
}

export function formatMoney(
  minorUnits: number,
  currencyCode: string,
  locale: string,
  options?: MoneyOptions
): string {
  const amount = minorUnitsToMajor(minorUnits, currencyCode);
  const digits = resolveDigits(locale, options);
  const places = getCurrencyDigits(currencyCode);
  const fractionDigits =
    options?.fraction === "always" || !Number.isInteger(amount) ? places : 0;
  return getCurrencyFormatter(numberLocale(locale, currencyCode, digits), currencyCode, {
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount);
}

const COMPACT_SUFFIX: Record<DigitStyle, { cr: string; lakh: string; thousand: string; million: string }> = {
  latn: { cr: "Cr", lakh: "L", thousand: "k", million: "M" },
  beng: { cr: "কো", lakh: "লা", thousand: "হা", million: "M" },
};

/** Compact amount for chart axes and small cards: ৳1.2Cr, ৳3.5L, ৳4.2k (millions for non-South-Asian currencies). */
export function formatCompact(
  minorUnits: number,
  currencyCode: string,
  locale: string,
  options?: MoneyOptions
): string {
  const amount = minorUnitsToMajor(minorUnits, currencyCode);
  const abs = Math.abs(amount);
  const digits = resolveDigits(locale, options);
  const lakh = LAKH_CURRENCIES.has(currencyCode);
  const suffix = COMPACT_SUFFIX[digits];
  let scaled: number | null = null;
  let unit = "";
  if (lakh && abs >= 10_000_000) [scaled, unit] = [abs / 10_000_000, suffix.cr];
  else if (lakh && abs >= 100_000) [scaled, unit] = [abs / 100_000, suffix.lakh];
  else if (!lakh && abs >= 1_000_000) [scaled, unit] = [abs / 1_000_000, suffix.million];
  else if (abs >= 1_000) [scaled, unit] = [abs / 1_000, suffix.thousand];
  if (scaled === null) return formatMoney(minorUnits, currencyCode, locale, options);

  const symbol =
    getCurrencyFormatter(numberLocale(locale, currencyCode, digits), currencyCode, {
      currencyDisplay: "narrowSymbol",
    })
      .formatToParts(0)
      .find((p) => p.type === "currency")?.value ?? currencyCode;
  const number = new Intl.NumberFormat(numberLocale(locale, currencyCode, digits), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(scaled);
  return `${amount < 0 ? "-" : ""}${symbol}${number}${unit}`;
}
