import { toLatinDigits } from "@/lib/digits";

export type RegistryGroup = "actions" | "features" | "settings";

export type RegistryAction =
  | "add-expense"
  | "add-income"
  | "add-transfer"
  | "replay-tour"
  | "hide-amounts"
  | "toggle-dark";

export interface RegistryEntry {
  id: string;
  group: RegistryGroup;
  /** Route to open (features, settings). */
  route?: string;
  /** Command to run instead of navigating. */
  action?: RegistryAction;
  /** Words people may type, in English and Bangla, besides the translated label. */
  synonymsEn: string[];
  synonymsBn: string[];
}

/**
 * Every place or command reachable from search. The label is the translation
 * `Search.l_<id>`; synonyms are matched in addition to it.
 */
export const REGISTRY: RegistryEntry[] = [
  // actions
  { id: "add-expense", group: "actions", action: "add-expense", synonymsEn: ["spend", "expense", "add", "pay", "cost"], synonymsBn: ["খরচ", "যোগ", "ব্যয়"] },
  { id: "add-income", group: "actions", action: "add-income", synonymsEn: ["income", "salary", "earn", "received"], synonymsBn: ["আয়", "বেতন", "আয় যোগ"] },
  { id: "add-transfer", group: "actions", action: "add-transfer", synonymsEn: ["transfer", "move money", "cash out", "atm"], synonymsBn: ["ট্রান্সফার", "টাকা সরানো"] },
  { id: "export-csv", group: "actions", route: "/reports", synonymsEn: ["export", "csv", "download", "backup data"], synonymsBn: ["এক্সপোর্ট", "রপ্তানি", "ডাউনলোড"] },
  { id: "repay-debt", group: "actions", route: "/debt", synonymsEn: ["repay", "repayment", "installment", "pay back loan"], synonymsBn: ["পরিশোধ", "কিস্তি"] },
  { id: "replay-tour", group: "actions", action: "replay-tour", synonymsEn: ["tour", "tutorial", "intro", "guide", "walkthrough"], synonymsBn: ["ট্যুর", "গাইড", "পরিচিতি"] },
  { id: "hide-amounts", group: "actions", action: "hide-amounts", synonymsEn: ["hide", "privacy", "mask", "show amounts"], synonymsBn: ["লুকান", "গোপন"] },
  // features
  { id: "home", group: "features", route: "/dashboard", synonymsEn: ["dashboard", "overview", "pace"], synonymsBn: ["ড্যাশবোর্ড", "হোম"] },
  { id: "transactions", group: "features", route: "/transactions", synonymsEn: ["activity", "history", "expenses", "list"], synonymsBn: ["লেনদেন", "খরচের তালিকা"] },
  { id: "accounts", group: "features", route: "/accounts", synonymsEn: ["bkash", "nagad", "rocket", "upay", "bank", "cash", "wallet", "balance", "net worth"], synonymsBn: ["বিকাশ", "নগদ", "রকেট", "ব্যাংক", "ক্যাশ", "ব্যালান্স", "ওয়ালেট"] },
  { id: "budgets", group: "features", route: "/plan/budgets", synonymsEn: ["budget", "limit", "plan"], synonymsBn: ["বাজেট"] },
  { id: "goals", group: "features", route: "/plan/goals", synonymsEn: ["goal", "saving", "savings", "eid", "target"], synonymsBn: ["লক্ষ্য", "সঞ্চয়", "ঈদ"] },
  { id: "upcoming", group: "features", route: "/plan/upcoming", synonymsEn: ["bills", "rent", "planned payments", "recurring", "emi", "reminder"], synonymsBn: ["বিল", "ভাড়া", "কিস্তি", "পরিকল্পিত পেমেন্ট"] },
  { id: "reports", group: "features", route: "/reports", synonymsEn: ["report", "analytics", "chart", "summary"], synonymsBn: ["রিপোর্ট", "চার্ট", "বিশ্লেষণ"] },
  { id: "debts", group: "features", route: "/debt", synonymsEn: ["debt", "loan", "borrowed", "owe", "lender"], synonymsBn: ["ঋণ", "দেনা", "ধার"] },
  { id: "loans", group: "features", route: "/loans-given", synonymsEn: ["lent", "lend", "owed to me", "borrower"], synonymsBn: ["পাওনা", "ধার দেওয়া", "দেওয়া ধার"] },
  { id: "held", group: "features", route: "/liabilities", synonymsEn: ["liabilities", "held money", "keeping money", "amanat"], synonymsBn: ["আমানত", "গচ্ছিত", "রক্ষিত"] },
  { id: "investments", group: "features", route: "/investments", synonymsEn: ["dps", "fdr", "stocks", "gold", "sanchayapatra", "mutual fund", "invest"], synonymsBn: ["ডিপিএস", "এফডিআর", "শেয়ার", "সোনা", "সঞ্চয়পত্র", "বিনিয়োগ"] },
  { id: "smart-buy", group: "features", route: "/smart-buy", synonymsEn: ["afford", "purchase", "buy", "can i buy"], synonymsBn: ["কেনা", "সামর্থ্য", "স্মার্ট"] },
  { id: "shopping", group: "features", route: "/shopping-lists", synonymsEn: ["grocery", "bazar", "market", "list"], synonymsBn: ["বাজার", "কেনাকাটা", "তালিকা"] },
  { id: "help", group: "features", route: "/help", synonymsEn: ["faq", "support", "shortcuts", "whats new"], synonymsBn: ["সাহায্য", "প্রশ্ন"] },
  // settings
  { id: "language", group: "settings", route: "/settings/language", synonymsEn: ["bangla", "bengali", "english", "digits", "currency", "region"], synonymsBn: ["ভাষা", "বাংলা", "ইংরেজি", "সংখ্যা", "মুদ্রা"] },
  { id: "appearance", group: "settings", route: "/settings/appearance", synonymsEn: ["dark mode", "theme", "light", "night"], synonymsBn: ["ডার্ক", "থিম", "লাইট"] },
  { id: "toggle-dark", group: "settings", action: "toggle-dark", synonymsEn: ["dark", "night mode"], synonymsBn: ["ডার্ক মোড"] },
  { id: "profile", group: "settings", route: "/settings/profile", synonymsEn: ["income", "salary", "monthly income"], synonymsBn: ["মাসিক আয়", "প্রোফাইল"] },
  { id: "sync", group: "settings", route: "/settings/sync", synonymsEn: ["backup", "sync", "offline", "cloud"], synonymsBn: ["সিঙ্ক", "ব্যাকআপ", "অফলাইন"] },
  { id: "household", group: "settings", route: "/settings/household", synonymsEn: ["group", "family", "invite", "share", "household"], synonymsBn: ["পরিবার", "গ্রুপ", "আমন্ত্রণ", "শেয়ার"] },
  { id: "advanced", group: "settings", route: "/settings/advanced", synonymsEn: ["diagnostics", "repair", "resync", "duplicates", "export json"], synonymsBn: ["মেরামত", "ডুপ্লিকেট"] },
  { id: "security", group: "settings", route: "/settings/security", synonymsEn: ["password", "account", "logout", "log out", "sign out"], synonymsBn: ["পাসওয়ার্ড", "লগ আউট", "অ্যাকাউন্ট"] },
  { id: "sms", group: "settings", route: "/settings/sms", synonymsEn: ["sms", "paste message", "import", "bkash message"], synonymsBn: ["এসএমএস", "মেসেজ", "ইমপোর্ট"] },
  { id: "categories", group: "settings", route: "/settings/categories", synonymsEn: ["category", "custom category", "icons"], synonymsBn: ["ক্যাটাগরি", "বিভাগ"] },
];

const norm = (s: string) => toLatinDigits(s).trim().toLowerCase();

export interface SearchHit {
  entry: RegistryEntry;
  label: string;
  score: number;
}

function scoreText(query: string, text: string, exact: number, prefix: number, contains: number): number {
  const t = norm(text);
  if (t === query) return exact;
  if (t.startsWith(query)) return prefix;
  if (t.split(/\s+/).some((w) => w.startsWith(query))) return prefix - 5;
  if (t.includes(query)) return contains;
  return 0;
}

/**
 * Ranks registry entries for a query: exact label first, then label prefix,
 * synonyms (English and Bangla), then looser matches. An empty query returns
 * the first `limit` actions and features.
 */
export function searchRegistry(
  query: string,
  label: (id: string) => string,
  limit = 12,
): SearchHit[] {
  const q = norm(query);
  const hits: SearchHit[] = [];
  for (const entry of REGISTRY) {
    const l = label(entry.id);
    if (!q) {
      if (entry.group !== "settings") hits.push({ entry, label: l, score: 0 });
      continue;
    }
    let score = scoreText(q, l, 100, 80, 60);
    for (const syn of [...entry.synonymsEn, ...entry.synonymsBn]) {
      score = Math.max(score, scoreText(q, syn, 70, 50, 40));
    }
    if (score > 0) hits.push({ entry, label: l, score });
  }
  if (q) hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, limit);
}
