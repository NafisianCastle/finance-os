export const DEFAULT_CURRENCY = "BDT";
export const DEFAULT_LOCALE = "bn-BD";

/** Production origin; absolute URLs in metadata (canonical, hreflang) resolve against it. */
export const SITE_URL = "https://finance-operating-system.vercel.app";

/** The company that makes Finance OS; linked from the public footer and named as publisher in JSON-LD. */
export const COMPANY = {
  "@type": "Organization",
  "@id": "https://nafisiancastle.com/#organization",
  name: "Nafisian Castle",
  url: "https://nafisiancastle.com",
} as const;

export const SUPPORTED_CURRENCIES = [
  { code: "BDT", label: "Bangladeshi Taka (৳)" },
  { code: "USD", label: "US Dollar ($)" },
  { code: "EUR", label: "Euro (€)" },
  { code: "GBP", label: "British Pound (£)" },
  { code: "INR", label: "Indian Rupee (₹)" },
  { code: "JPY", label: "Japanese Yen (¥)" },
  { code: "AUD", label: "Australian Dollar" },
  { code: "CAD", label: "Canadian Dollar" },
  { code: "SGD", label: "Singapore Dollar" },
  { code: "AED", label: "UAE Dirham" },
  { code: "SAR", label: "Saudi Riyal" },
  { code: "MYR", label: "Malaysian Ringgit" },
  { code: "PKR", label: "Pakistani Rupee" },
  { code: "LKR", label: "Sri Lankan Rupee" },
  { code: "NPR", label: "Nepalese Rupee" },
  { code: "CNY", label: "Chinese Yuan" },
] as const;

export const SUPPORTED_UI_LOCALES = [
  { code: "en", label: "English" },
  { code: "bn", label: "বাংলা" },
] as const;

export const ACCOUNT_TYPES = {
  CASH: 1,
  BANK: 2,
  WALLET: 3,
  CREDIT_CARD: 4,
} as const;

export const TX_TYPES = {
  INCOME: 1,
  EXPENSE: 2,
  TRANSFER: 3,
} as const;

export const PRIORITY = {
  NEED: 1,
  USEFUL: 2,
  LUXURY: 3,
  IMPULSE: 4,
} as const;

export const BUY_TIER = {
  CHEAP: 1,
  REASONABLE: 2,
  STRETCH: 3,
  EXPENSIVE: 4,
  FINANCIALLY_UNSAFE: 5,
} as const;

export const BUY_RECO = {
  BUY_NOW: 1,
  WAIT_SALARY: 2,
  SAVE_MONTHS: 3,
  AVOID: 4,
} as const;

export const PLANNED_PAYMENT_DIRECTION = { PAY: 1, RECEIVE: 2 } as const;
export const RECURRENCE_INTERVAL = { WEEKLY: 1, MONTHLY: 2, YEARLY: 3 } as const;
export const PLANNED_PAYMENT_STATUS = { ACTIVE: 1, CANCELLED: 2 } as const;

export const HELD_STATUS = { ACTIVE: 1, RETURNED: 2 } as const;
export const DEBT_STATUS = { ACTIVE: 1, PAID: 2 } as const;
export const LOAN_STATUS = { ACTIVE: 1, OVERDUE: 2, RECOVERED: 3 } as const;

export const SYNC_BATCH_SIZE = 100;
export const MAX_SYNC_BUY_EVALS = 20;
// Initial hydration on a new device only pulls transactions from this many
// days back, so first sync stays fast; older months are pulled on demand
// via pullHistoricalTransactions.
export const SYNC_WINDOW_DAYS = 180;
export const HISTORICAL_PULL_BATCH_SIZE = 500;

export const SYSTEM_CATEGORIES = [
  { id: "food", name: "Food", icon: "utensils" },
  { id: "transport", name: "Transport", icon: "car" },
  { id: "shopping", name: "Shopping", icon: "shopping-bag" },
  { id: "gadgets", name: "Gadgets", icon: "smartphone" },
  { id: "entertainment", name: "Entertainment", icon: "gamepad-2" },
  { id: "bills", name: "Bills", icon: "receipt" },
  { id: "family", name: "Family", icon: "users" },
  { id: "education", name: "Education", icon: "graduation-cap" },
  { id: "health", name: "Health", icon: "heart-pulse" },
  { id: "savings", name: "Savings", icon: "piggy-bank" },
  { id: "investment", name: "Investment", icon: "trending-up" },
  { id: "income", name: "Income", icon: "wallet" },
  { id: "other", name: "Other", icon: "circle" },
] as const;

/** Categories offered when recording an expense (income/savings/investment are system-only). */
export const EXPENSE_CATEGORY_IDS = [
  "food",
  "transport",
  "shopping",
  "gadgets",
  "entertainment",
  "bills",
  "family",
  "education",
  "health",
  "other",
] as const;

/** Mobile-wallet presets offered when adding an account (names only; no brand logos). */
export const WALLET_PRESETS = ["bKash", "Nagad", "Rocket", "Upay"] as const;
