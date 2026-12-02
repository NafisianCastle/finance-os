const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** ০-৯ -> 0-9 (anything else is left untouched). */
export function toLatinDigits(s: string): string {
  return s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/** 0-9 -> ০-৯. */
export function toBanglaDigits(s: string | number): string {
  return String(s).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

/**
 * Cleans what a user typed or pasted into an amount field: maps Bangla digits
 * to Latin, strips grouping commas, spaces and currency marks, and turns the
 * Bangla/Arabic decimal separators into ".". Returns "" when nothing numeric
 * is left. Validation (max, two decimals) happens after this mapping because
 * `inputmode` does not validate anything.
 */
export function normalizeAmountText(raw: string): string {
  const s = toLatinDigits(raw)
    .replace(/[,٬\s৳]/g, "")
    .replace(/[٫।]/g, ".")
    .replace(/BDT|Tk|tk/g, "");
  // keep digits and the first dot only
  const first = s.indexOf(".");
  const cleaned =
    first === -1
      ? s.replace(/\D/g, "")
      : s.slice(0, first).replace(/\D/g, "") + "." + s.slice(first + 1).replace(/\D/g, "");
  return cleaned;
}

/** True for "", "12", "12.", "12.5", "12.50" (at most two decimals). */
export function isPartialAmount(s: string): boolean {
  return /^\d*\.?\d{0,2}$/.test(s);
}

/** Locale tag for Intl date/number formatting with an explicit digit system, e.g. "bn-u-nu-latn". */
export function localeWithDigits(locale: string, digits: "latn" | "beng"): string {
  return `${locale.split("-u-")[0]}-u-nu-${digits}`;
}
