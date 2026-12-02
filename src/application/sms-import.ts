import { toLatinDigits } from "@/lib/digits";

/**
 * Turns a pasted mobile-wallet or bank SMS into a pre-filled entry. It never
 * saves anything: the result only fills the quick-add sheet for the user to check.
 * SMS wording changes without notice, so templates are versioned data that the
 * user can edit or switch off in Settings; a generic fallback catches the rest.
 */
export interface SmsTemplate {
  id: string;
  provider: string;
  type: "expense" | "income";
  /** Regex source with a named group `amount` and optional `counterparty`. Matched case-insensitively. */
  pattern: string;
  /** Bump when the default pattern changes so stored overrides can be reset. */
  version: number;
}

const AMOUNT = String.raw`(?<amount>\d[\d,]*(?:\.\d{1,2})?)`;
const WHO = String.raw`(?<counterparty>[A-Za-z0-9 .&'-]{2,30}?)`;

export const DEFAULT_SMS_TEMPLATES: SmsTemplate[] = [
  { id: "bkash-received", provider: "bKash", type: "income", version: 1, pattern: String.raw`received\s+(?:Tk|BDT|৳)\s*${AMOUNT}\s+from\s+${WHO}(?:[.\s]|$)` },
  { id: "bkash-sent", provider: "bKash", type: "expense", version: 1, pattern: String.raw`(?:sent|send money|cash out|payment)\s+(?:Tk|BDT|৳)\s*${AMOUNT}(?:\s+to\s+${WHO}(?:\s+(?:successful|is|has)|[.\s]|$))?` },
  { id: "nagad-received", provider: "Nagad", type: "income", version: 1, pattern: String.raw`(?:money received|received)[^\n]*?amount:?\s*(?:Tk|BDT|৳)\s*${AMOUNT}(?:[^\n]*?sender:?\s*${WHO}(?:\s|$))?` },
  { id: "nagad-spent", provider: "Nagad", type: "expense", version: 1, pattern: String.raw`(?:cash out|send money|payment|bill pay)[^\n]*?amount:?\s*(?:Tk|BDT|৳)\s*${AMOUNT}` },
  { id: "bank-credit", provider: "Bank", type: "income", version: 1, pattern: String.raw`(?:BDT|Tk\.?|৳)\s*${AMOUNT}\s+(?:has been\s+)?(?:credited|deposited)` },
  { id: "bank-debit", provider: "Bank", type: "expense", version: 1, pattern: String.raw`(?:BDT|Tk\.?|৳)\s*${AMOUNT}\s+(?:has been\s+)?(?:debited|withdrawn|spent|purchased)` },
  { id: "rocket-received", provider: "Rocket", type: "income", version: 1, pattern: String.raw`(?:Tk|BDT|৳)\s*${AMOUNT}\s+(?:received|credited)(?:\s+from\s+${WHO}(?:[.\s]|$))?` },
  { id: "rocket-spent", provider: "Rocket", type: "expense", version: 1, pattern: String.raw`(?:Tk|BDT|৳)\s*${AMOUNT}\s+(?:sent|debited|paid|transferred)(?:\s+to\s+${WHO}(?:[.\s]|$))?` },
];

export interface SmsParseResult {
  type: "expense" | "income";
  /** Amount in major units (taka). */
  amount: number;
  counterparty?: string;
  provider: string;
  /** Template id, or "generic" for the fallback. */
  templateId: string;
}

/** Per-template user override: edited pattern and/or switched off. */
export type SmsTemplateOverrides = Record<string, { pattern?: string; disabled?: boolean } | undefined>;

export function effectiveTemplates(overrides: SmsTemplateOverrides = {}): SmsTemplate[] {
  return DEFAULT_SMS_TEMPLATES.filter((t) => !overrides[t.id]?.disabled).map((t) => ({
    ...t,
    pattern: overrides[t.id]?.pattern?.trim() ? (overrides[t.id]?.pattern as string) : t.pattern,
  }));
}

const toNumber = (s: string) => Number(toLatinDigits(s).replace(/,/g, ""));

/** Returns the first matching template's result, else a generic amount match, else null. */
export function parseSms(raw: string, templates: SmsTemplate[] = DEFAULT_SMS_TEMPLATES): SmsParseResult | null {
  const text = toLatinDigits(raw).replace(/\s+/g, " ").trim();
  if (!text) return null;

  for (const t of templates) {
    let re: RegExp;
    try {
      re = new RegExp(t.pattern, "i");
    } catch {
      continue; // an invalid user-edited pattern must not break the others
    }
    const m = re.exec(text);
    const amount = m?.groups?.amount ? toNumber(m.groups.amount) : NaN;
    if (m && Number.isFinite(amount) && amount > 0) {
      const who = m.groups?.counterparty?.trim();
      return { type: t.type, amount, counterparty: who || undefined, provider: t.provider, templateId: t.id };
    }
  }

  const generic = /(?:Tk\.?|BDT|৳)\s*(\d[\d,]*(?:\.\d{1,2})?)/i.exec(text);
  if (!generic) return null;
  const amount = toNumber(generic[1]);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const income = /\b(received|credited|deposit(?:ed)?|cash in|refund)\b/i.test(text);
  return { type: income ? "income" : "expense", amount, provider: "SMS", templateId: "generic" };
}
