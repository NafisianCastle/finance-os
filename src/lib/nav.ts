export type TabId = "home" | "tx" | "plan" | "more";

/** Paths where the header shows no back button (the four tab roots + plan tabs). */
export const ROOT_PATHS = [
  "/dashboard",
  "/transactions",
  "/plan/budgets",
  "/plan/goals",
  "/plan/upcoming",
  "/more",
];

export const PLAN_TABS = [
  { href: "/plan/budgets", key: "budgets" },
  { href: "/plan/goals", key: "goals" },
  { href: "/plan/upcoming", key: "upcoming" },
] as const;

const startsWith = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(base + "/");

/** Which bottom tab (or sidebar group) a pathname belongs to. */
export function activeTab(pathname: string): TabId {
  if (startsWith(pathname, "/dashboard")) return "home";
  if (startsWith(pathname, "/transactions") || startsWith(pathname, "/accounts")) return "tx";
  if (startsWith(pathname, "/plan")) return "plan";
  return "more";
}
