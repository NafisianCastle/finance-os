# finance-os: Current App UX Audit (as of repo HEAD, 2026-12-02)

NOTE: Plan mode was active, so this could not be saved to the requested path
`/home/user/finance-os/research_notes/Expense tracker UX redesign/current_app_audit.md`.
Copy this file there once plan mode is off. All sources are repo files cited as `path:line`
(relative to /home/user/finance-os). No web sources were used.

## 1. Routes / screens and what each does

### Takeaway
21 page files: 4 auth/entry pages outside the shell, 17 screens under `(main)` that all use one mobile-style `AppShell`. Most feature screens follow the same layout: an inline "create" form that is always shown at the top, then a list of cards with Edit/Delete/action buttons on each card.

### Cited Findings
- Route list: `/` redirects to `/dashboard` (`src/app/page.tsx:4`); `/login`, `/signup`, `/reset-password`, `/onboarding` sit outside `(main)`. Under `(main)`: dashboard, transactions, transactions/new, transactions/[id], budgets, goals, reports, investments, debt, liabilities, loans-given, planned-payments, smart-buy, shopping-lists, shopping-lists/new, shopping-lists/[id], more, settings, join (from `find src/app`).
- Auth gate: `(main)/layout.tsx` sends any user with no userId, or with an unfinished profile, to `/onboarding` (`src/app/(main)/layout.tsx:15,73-77,103-106`). A guest is a local user (`LOCAL_USER_ID`, `onboarding/page.tsx:39`), so the app works fully without an account.
- **Dashboard** (`dashboard/page.tsx:186-396`), a single vertical stack of up to 11 blocks: low-cash warning banner (189-194); overdue/due alerts capped at 2 plus a "+N more" line (196-226); "Upcoming payments" card with the next 3 planned payments, a "Confirm paid/received" button when one is due, and "View all" (228-272); Net worth + Spendable tiles (274-281); "Held for others" tile when held money > 0 (283-290); Financial maturity score 0-100 with level badge and progress bar (292-325); Month-end forecast plus daily burn (327-337); Income / Expenses tiles (339-342); 6-month Income vs Expense bar chart (344-357); Top spending as a horizontal bar chart of the top 4 categories plus Other (359-368); Maturity breakdown with 6 progress bars (370-389); Smart Buy button (391-394). It has no recent-transactions list, no per-account balances and no budget summary.
- **Transactions list** (`transactions/page.tsx:108-182`): a full-width "Add transaction" button (111-114), then cards sorted by date desc, 50 per page (25, 59), each showing category name (or "From → To" for transfers), date · merchant, and the amount (+ in primary color for income, "-" for expense, muted for transfer) (129-166). "Load older" pulls history from the cloud (170-179). Empty state at 121-126.
- **New / Edit transaction** (`transactions/new/page.tsx`, `transactions/[id]/page.tsx`) share `TransactionForm` (`src/components/transactions/transaction-form.tsx`). Edit adds a Delete button with a confirm dialog (`[id]/page.tsx:36-52,67-78`).
- **Budgets** (`budgets/page.tsx:332-575`): Budget health score card (335-356); "Apply suggested budgets" (358-365); "Set budget" toggles an inline form with Category (native select), Amount and a shared toggle (367-376, 392-433 / 440-494). Each budget card shows category, spent / allocated, a progress bar, an overspend message, and Edit (inline amount) / Delete (498-569). Current month only (`ymKey()` at 89).
- **Goals** (`goals/page.tsx:182-312`): an always-visible form at the top with Name, Target, Deadline and Shared, used for both add and edit (183-209). Goal cards show % complete, a progress bar, saved/target, deadline and a monthly saving hint ("save X/month", 224-240). Actions: Add progress (account select + amount, 261-285), Edit, Delete (290-302).
- **Reports** (`reports/page.tsx:319-580`): month switcher (prev/next, next disabled on the current month, 321-339); 4 tiles: Income, Expenses, Savings rate, Net (349-369); Spend by category chart (380-383); Income vs expense trend (391-394); Wins and Mistakes & opportunities as rule-generated bullet lists (185-207, 405-421); Spending patterns: lifestyle creep, money leaks, micro-spend (429-500); Export CSV with scope month/year/custom/all (510-520, 255-310).
- **Investments** (`investments/page.tsx`, the largest page at 753 lines): Portfolio value and Total return tiles (312-316); Portfolio analytics with 3 tabs: Allocation pie, Best/worst performers, Passive income bar chart over 6 months (328-430). The "New investment" form is always shown, with fields that change by type: name, investor, type, quantity/price per unit (stocks/MF), weight/purity (gold), interest rate (DPS/FDR), capital invested, declared profit (amount or %), start and end dates (440-557). Investment cards show invested, declared profit, capital returned, profit received, remaining capital (603-619), plus an event log with add/delete for Declared profit, Profit received, Capital return and Loss (659-734). Types: DPS, FDR, Stocks, Mutual fund, Gold, Business, Crypto, Other (`src/lib/investment-constants.ts:1-10`).
- **Debt** (`debt/page.tsx`): Debt pressure card with a debt-to-income % label, total owed, estimated monthly burden and overdue count (211-244); always-visible add/edit form with Lender, Amount, Interest rate, Due date (248-288); cards with Active/Paid/Overdue badges and Record repayment (amount + "pay from" account), Edit, Delete (291-364).
- **Loans given** (`loans-given/page.tsx`): always-visible form with Borrower, Amount, Due date (179-205); cards with an Overdue badge and Record repayment (amount received + "deposit into" account), Edit, Delete (208-276).
- **Held money / Liabilities** (`liabilities/page.tsx`): an explanation line (143-145); always-visible form with Owner, Amount, Purpose (147-172); cards with Mark returned / Edit / Delete (176-219).
- **Planned payments** (`planned-payments/page.tsx`): always-visible form with an "I pay / I receive" toggle, Counterparty, Amount, Due date, Account, Category, Recurring checkbox with Weekly/Monthly/Yearly, and Note (197-300). Cards with an Overdue badge, Mark paid/received, Edit, Cancel plan (306-349).
- **Smart Buy** (`smart-buy/page.tsx`): description (181); Product, Category, Price, and Priority as a 2x2 button grid (Need/Useful/Luxury/Impulse) (183-222). The result re-evaluates live on every input change (110-134). The result card shows a tier badge, affordability score /100, a recommendation, a reasoning list and a suggested safe price range (229-275). Past evaluations are listed below (277-296).
- **Shopping lists**: index with item counts (checked/total), Active/Completed badge, delete icon, and a "New list" button (`shopping-lists/page.tsx`). The new-list page has Name, item entry with suggestion chips, and a shared toggle (`shopping-lists/new/page.tsx`). The detail page supports rename, add items, default category/account, per-item price/qty/category/account, check-off, and "Finish", which creates one transaction per (account, category) group (`shopping-lists/[id]/page.tsx:403,555-575`; `schema.ts:75-76`).
- **Settings** (`settings/page.tsx:439-712`), one long scroll: Monthly income + Save (442-456); Account balances, with each account's balance editable and removable (459-505); Add account with Name, Type (Cash/Bank/Wallet/Credit card), Balance, Shared (507-541); Currency + Language + Save (548-585); Cloud sync with Sign up / Sync now (587-606); Fix duplicates (613-624); Household group card with create/join, invite code, copy link, regenerate, members and leave (631; `src/components/group-settings-card.tsx:202-283`); Diagnostics with JSON export, force resync and repair DB (635-665); Manage account with email and change password (673-684); Theme toggle (690-705); Logout (708-710).
- **Join** (`join/page.tsx`): an invite-code form that redirects to `/settings` on success.
- **Login / Signup**: Google button plus email + password, with cross-links (`login/page.tsx:117-167`, `signup/page.tsx:87-126`).

### Inferences
- The app has many features (about 12 domains), but every screen uses the same "form card + list of cards" template and has no detail screens. Only transactions and shopping lists have a dedicated detail or edit route.

### Gaps
- I did not render the app, so no screenshots or measured pixel sizes. Component internals of `notification-center.tsx` and the shopping-list detail page were skimmed, not read fully.

## 2. Navigation structure and tap depth

### Takeaway
The app uses a bottom tab bar (Home, Activity, Budgets, Goals, More), a global "+" floating button and a sticky header. Seven features plus Settings sit in a flat 9-item list under "More". There is no sidebar or desktop layout.

### Cited Findings
- Bottom nav: Home → /dashboard, Activity → /transactions, Budgets, Goals, More (`src/components/bottom-nav.tsx:9-15`). The active tab is shown by color only (24-31).
- The FAB "+" links to /transactions/new and appears on every shell page except the new-transaction page itself (`src/components/floating-action-button.tsx:11,15-17`).
- Header (`src/components/app-shell.tsx:17-29`): Back button (hidden on the 5 root tabs, `back-button.tsx:7,14`), page title, group badge, then on the right Hide-amounts eye, notification bell and sync badge. An unsynced-data warning banner appears under the header when the oldest queued item is older than 24 h (`unsynced-warning-banner.tsx:14,37-46`).
- The layout is always single-column, `max-w-md` (`md:max-w-2xl`) (`app-shell.tsx:16`, `bottom-nav.tsx:22`). Nothing is adapted for desktop.
- More page: 9 flat cards with icon and label only, no grouping and no descriptions, in this order: Shopping lists, Planned payments, Smart Buy, Debt manager, Loans given, Held money, Investments, Reports, Settings (`more/page.tsx:22-32`).
- Notifications bell with unread count (`notification-center.tsx:66-74`). Notification types: overdue_debt, overdue_loan, planned_payment_due, budget_overspend (`src/application/notifications.ts:35,52,77,107,125`).
- Tap depth from Dashboard:
  - 1 tap: Transactions, Budgets, Goals, More, Add transaction (FAB).
  - 2 taps: Shopping lists, Planned payments (also 1 tap via the dashboard "View all", which only shows when there are upcoming payments, `dashboard/page.tsx:228,235`), Smart Buy (also 1 tap via the dashboard button at the bottom, 391), Debt, Loans given, Held money, Investments, Reports, Settings.
  - 2 taps plus a long scroll: account management (add accounts, set balances), currency/language, household groups, theme, export. All of these live in Settings.
- Naming does not match across the app: the nav says "Activity" but the page title is "Transactions" (`bottom-nav.tsx:11`); the More item "Held money" opens route `/liabilities`, and the dashboard calls it "Held for others" (`more/page.tsx:28`, `dashboard/page.tsx:285`); "Debt manager" opens `/debt`.

### Inferences
- Reports, Investments and Debt are analysis or wealth features that sit two taps deep with no preview on the dashboard. Accounts, the core object, have no screen of their own and live inside Settings.

### Gaps
- No analytics data on real navigation usage is available in the repo.

## 3. Onboarding, tours, empty states

### Takeaway
Onboarding is one card with 3 fields: currency, language, and monthly income (pre-filled with 20000). There is no tour, no tooltips and no setup checklist. The two seeded accounts start at 0 balance, and the only hint about setting real balances is a line of text inside Settings.

### Cited Findings
- Onboarding card: title "Welcome to Finance OS" with intro text; Currency select (16 currencies); Language (English / বাংলা); Monthly income with default "20000"; a "Get started" button; an "Works offline. Connect Supabase in Settings…" note; and a Login link when Supabase is configured (`onboarding/page.tsx:31,50-116`; `src/lib/constants.ts:4-26`).
- "Get started" seeds a profile with emergencyMonths=3, accounts "Cash" (type 1) and "Bank" (type 2) both with balance 0, and the 13 system categories, then sets the NEXT_LOCALE cookie (`src/application/seed.ts:32-79`; `onboarding/page.tsx:41-43`).
- Account balances are not collected during onboarding. The Settings copy says: "Set these to what you actually have — they start at 0 and aren't filled in from your income automatically." (messages/en.json `Settings.accountBalancesDescription`; rendered at `settings/page.tsx:461-464`).
- The user-facing copy refers to developer setup: "Connect Supabase in Settings for cloud sync" (en.json `Onboarding.worksOffline`).
- No tour or tooltip code exists. A grep for tour/coach/walkthrough/getting-started matched nothing; "Tooltip" only appears as the Recharts chart component (`src/components/charts/*.tsx`).
- The `EmptyState` component (dashed box, icon, title, description, optional action) is at `src/components/ui/empty-state.tsx:4-29`. It is used on Transactions, Goals, Debt, Loans, Held money, Investments, Planned payments and Shopping lists. None of these pass an `action` button (e.g. `transactions/page.tsx:122-126`). Budgets uses plain text instead (`budgets/page.tsx:388-390`). The Goals empty text says "Add a savings goal **above**" (en.json `Goals.emptyDescription`).
- On a fresh dashboard the maturity card shows "Not enough data yet" (`dashboard/page.tsx:305-306`) and the breakdown rows show "No data yet" (381). There is no first-run guidance.

### Inferences
- A new user's Net worth and Spendable show ৳0 until they find Settings → Account balances, which makes the first dashboard look empty or wrong.

### Gaps
- No usability-test data on whether onboarding is completed.

## 4. Adding a transaction; categories, accounts, rules engine

### Takeaway
Entry is the FAB (1 tap) or the button on Transactions, then a full-page form with 6 to 9 fields. Only the amount is required, because account and category have defaults. Categories are a fixed list of 13 with no custom categories. The "rules engine" is a set of deterministic finance scoring rules (smart buy, budget suggestions, cashflow, maturity, net worth); it does not auto-categorize.

### Cited Findings
- Form fields, in order: type segmented buttons Expense/Income/Transfer (default Expense) (`transaction-form.tsx:58,166-186`); Amount (autofocus, `inputMode=decimal`) (188-191); Date (native date, default today) (193-196); Account / From account (native `<select>`, defaults to the first account) (198-212, 80-81); To account (transfer only) (214-233); Category (expense only, native select, default "food") (60, 235-248); Merchant (expense only, autocomplete with the top 5 merchants previously used in that category) (89-105, 250-275); Note (277-280); "Share with group" checkbox (new transactions only, when in a group) (282).
- Income always gets category "income" and transfers get "other" (`transaction-form.tsx:38,151-152`), so there are no income sub-categories.
- Validation errors appear as toasts, not inline next to the field (125-141).
- After saving, the app navigates to /transactions (`transactions/new/page.tsx:20-22`). There is no "save & add another" and no success toast.
- Saving changes the account balance (`src/application/transactions.ts:57`).
- System categories: food, transport, shopping, gadgets, entertainment, bills, family, education, health, savings, investment, income, other, each with a lucide icon key (`src/lib/constants.ts:79-93`). The expense picker hides income, savings and investment, so 10 choices remain (`transaction-form.tsx:243`). The only writes to the categories table are in seeding (`seed.ts:78`), so users cannot add categories. The `iconKey` is stored but never shown in the transaction list (`transactions/page.tsx:139-166`).
- The `tags` and `recurringId` fields exist on Transaction (`schema.ts:63,65`) but no form sets them. Analytics treats a tag of "impulse" as impulse spend (`src/application/analytics.ts:91`, `src/application/context-builder.ts:53`), so the "impulse control" maturity component (weight 0.10, `src/domain/rules-engine/maturity.rules.ts:13-20`) cannot be fed from the UI.
- Account types: Cash=1, Bank=2, Wallet=3, Credit card=4 (`constants.ts:28-33`). Accounts can only be created or edited in Settings (`settings/page.tsx:159-221,459-541`).
- Rules engine files: `budget-suggest.rules.ts`, `cashflow.rules.ts`, `maturity.rules.ts`, `net-worth.rules.ts`, `smart-buy.rules.ts`, `evaluate.ts`, `reason-templates.ts`, `rules.config.ts` (`src/domain/rules-engine/`). Income bands are low < ৳25k and mid < ৳60k (`rules.config.ts:3-6`). Budget ratio tables per band include savings 15/20/25% and investment 5/8/10% (`rules.config.ts:34-77`). Budget health scoring: 100 if 95-105% used, 90 if under, 60 if ≤115%, otherwise 20 (`budget-suggest.rules.ts:29-44`). Maturity weights: budget .25, savings .20, debt .20, smartBuy .15, goals .10, impulse .10 (`maturity.rules.ts:13-20`). Smart Buy priority multipliers are Need 0.5, Useful 0.85, Luxury 1, Impulse 1.15 (`rules.config.ts:21-26`), and scores map to tiers at 80/65/50/30 (`rules.config.ts:79-85`).

### Inferences
- "Apply suggested budgets" creates savings and investment budgets (`rules.config.ts:45-46`), but the transaction form cannot assign expenses to those categories (`transaction-form.tsx:243`). Those budgets will therefore always show 0 spent and score as healthy.
- No quick-add exists (amount-first sheet, recent templates, repeat last), even though `PlannedPayment` already models recurring items.

### Gaps
- `evaluate.ts` and `smart-buy.rules.ts` internals were not read line by line.

## 5. Design system, theming, i18n

### Takeaway
shadcn ("radix-nova" style) on Tailwind v4 with OKLCH tokens and a teal/green primary (hue 162), light and dark themes through next-themes, and the Geist font with the Latin subset only. There is a small hand-rolled UI kit of 12 components. English and Bangla both have 728 keys at full parity.

### Cited Findings
- shadcn config: style "radix-nova", baseColor neutral, lucide icons (`components.json`). UI components: amount-input, badge, button, card, confirm-dialog, empty-state, input, label, progress, select (Radix), skeleton, toast (`src/components/ui/`). There is no dialog/sheet, tabs, switch, checkbox, dropdown-menu or date picker.
- Tokens (`src/app/globals.css:7-78`): primary `oklch(0.5 0.15 162)` light / `0.75 0.16 162` dark; destructive `0.577 0.245 27`; chart-1..5 at hues 162/200/260/90/25; radius 0.625rem. success and warning are defined in **HSL** (`--success: 160 84% 32%`, `--warning: 38 92% 50%`, 25-27), while every other token is OKLCH (`tailwind.config.ts:110-164`). Theme color is `#0d9488` (`src/app/layout.tsx:25`).
- Font: `Geist({subsets:['latin']})` (`layout.tsx:12,15`). It has no Bengali glyphs, so Bangla text falls back to the system font.
- Dark mode: next-themes, `attribute="class"`, default "system" (`layout.tsx:40`). The Settings toggle only flips light/dark and offers no way back to "system" (`settings/page.tsx:693-704`).
- i18n: next-intl, locales `en`, `bn`, default `en`, chosen by the `NEXT_LOCALE` cookie (`src/i18n/config.ts:1-3`; `src/i18n/request.ts:6-9`). Both message files have 728 keys in 25 namespaces with none missing (computed from `messages/en.json` and `messages/bn.json`). `constants.ts:2` sets `DEFAULT_LOCALE = "bn-BD"`, which is used as the money-format fallback (`src/hooks/use-currency-formatter.ts:27`), while the UI default is `en`.
- Money is formatted with `Intl.NumberFormat(locale, {style:"currency"})` (`src/lib/money.ts:7`). Amounts are stored as integer minor units ("Poisha") (`schema.ts`).
- Charts: Recharts. Dashboard has a vertical income/expense bar chart and a horizontal top-spending bar chart (`dashboard-charts.tsx:22-91`); Reports has a category bar chart and an income/expense trend (`reports-charts.tsx:22,58`); Investments has an allocation pie and a passive-income bar chart (`investments-charts.tsx:10,40`).

### Inferences
- The token set is shadcn's default with a green primary. The design has no distinct brand identity beyond that color.

### Gaps
- `src/styles/shadcn-tailwind.css` was not inspected.

## 6. Concrete UX pain points / inconsistencies

### Takeaway
The main problems are: features buried under More, core account setup hidden in Settings, a long dashboard with no recent activity, create forms permanently taking the top of screens, a mix of native and Radix controls, hardcoded colors that bypass tokens or dark mode, and a few i18n and accessibility bugs.

### Cited Findings
- **Always-visible create forms push content below the fold** on Goals (`goals/page.tsx:183-209`), Debt (`debt/page.tsx:248-288`), Loans given (`loans-given/page.tsx:179-205`), Held money (`liabilities/page.tsx:147-172`), Planned payments (`planned-payments/page.tsx:197-300`, about 100 lines of form) and Investments (`investments/page.tsx:440-557`). Editing reuses the same top form, so on a long list the user has to scroll back up.
- **Budgets duplicates the add-form markup**: the same form appears twice, once for the empty state and once for the list (`budgets/page.tsx:392-433` vs `440-494`). The empty-state version lists all categories, including "income" (`budgets/page.tsx:396-408`).
- **Budgets has no month navigation** and always uses the current month (`budgets/page.tsx:89`), while Reports does have a month switcher (`reports/page.tsx:321-339`).
- **Dashboard order**: alert banners and planned payments come before the net-worth tiles. Income/expense tiles appear after maturity and forecast. There are no recent transactions or account list, and the Smart Buy button is at the very bottom (`dashboard/page.tsx:189-394`).
- **Two add buttons on Transactions**: the full-width "Add transaction" button (`transactions/page.tsx:111-114`) and the FAB (`floating-action-button.tsx`). The FAB also appears on Settings, Reports, etc.
- **Transaction list has no search, filters, date grouping, daily totals or category icons.** Expenses are not colored red; only income gets a color (`transactions/page.tsx:153-162`).
- **Mixed form controls**: native `<select>` in the transaction form (`transaction-form.tsx:202,217,238`), Budgets (396, 445), Investments (453, 482), Debt (330), Loans (242), Planned payments (237, 251, 271) and Smart Buy (192), versus Radix `Select` in Onboarding, Settings and the shopping-list detail. The shared toggle is an unstyled native checkbox (`shared-toggle.tsx:18-21`).
- **Color system leaks**:
  - The dashboard maturity color mixes `hsl(var(--success))`, `hsl(var(--warning))` and `oklch(var(--destructive))` (`dashboard/page.tsx:39-43`; same in `budgets/page.tsx:53-56`).
  - Chart bars use hardcoded `hsl(160 84% 32%)` and `hsl(0 72% 51%)`, which do not adapt to dark mode (`dashboard-charts.tsx:41-42`; `reports-charts.tsx:76-77`).
  - Hardcoded `yellow-500/600` is used instead of the warning token (`dashboard/page.tsx:190-191`; `notification-center.tsx:12,18`; `debt/page.tsx:35`).
  - `globals.css` has two duplicate `@layer base` blocks (6-92 and 94-101).
- **Accessibility**:
  - `maximumScale: 1` disables pinch-zoom (`layout.tsx:28`).
  - The hide-amounts button is a 16px icon with `p-1`, about a 24px tap target (`hide-amounts-toggle.tsx:17-19`).
  - The active bottom tab is shown by color only (`bottom-nav.tsx:29-31`).
- **i18n bugs**: Bangla `Dashboard.maturityNoData` is "আয়ের জন্য যথেষ্ট তথ্য নেই" ("not enough data *for income*"), while the English is "Not enough data yet" (messages/bn.json vs en.json). The Latin-only font causes Bangla to fall back to a system font (`layout.tsx:15`).
- **Inconsistent naming**: Activity vs Transactions; Held money vs Liabilities vs Held for others; Debt manager vs Debt (see §2).
- **Smart Buy**: "Save evaluation" sits above the result it saves (`smart-buy/page.tsx:224-226` vs `229-275`). The page calls itself a "Deterministic rules engine — no AI" (en.json `SmartBuy.description`), which is developer framing.
- **Settings is about 270 lines of JSX in one scroll** that mixes profile, accounts, localization, sync, groups, diagnostics (repair DB, force resync), account security and logout, with no sections or sub-pages (`settings/page.tsx:439-712`).
- **Single-column phone layout on all screen sizes** (`app-shell.tsx:16`).

### Inferences
- Opportunities for the redesign: an accounts/wallets screen; a grouped More page or a "Plan / Wealth" hub; a bottom-sheet quick-add; create flows in sheets or dialogs instead of permanent top forms; a desktop sidebar.

### Gaps
- No user feedback, issue tracker data or analytics were consulted. Pain points come from reading the code.

## 7. Data model (for mockup data)

### Takeaway
There are 15 synced entity tables plus a local sync queue. Every record carries id, userId, an optional groupId (household sharing), timestamps and a soft-delete field. Money is stored as integer poisha (1 BDT = 100 poisha).

### Cited Findings (all `src/infrastructure/db/dexie/schema.ts`)
- BaseRecord: id, userId, groupId?, createdAt, updatedAt, deletedAt?, syncStatus? (1-10).
- UserProfile: monthlyIncomePoisha, currencyCode, locale, emergencyMonths (default 3), onboardingComplete (28-34).
- Account: type (1 Cash / 2 Bank / 3 Wallet / 4 Credit card), name, balancePoisha (36-40). Seeded with "Cash" and "Bank" (`seed.ts:44-63`).
- Category: name, parentId?, iconKey, isSystem (42-47). There are 13 system slugs (see §4).
- Transaction: type (1 income / 2 expense / 3 transfer), amountPoisha, accountId, toAccountId?, categoryId, date (YYYY-MM-DD), note?, tags?, merchant?, recurringId?, lineItems? [{name, amountPoisha, categoryId?}] (49-68).
- Budget: ym ("YYYY-MM"), categoryId, allocatedPoisha, carryPoisha (106-111).
- Goal: name, targetPoisha, savedPoisha, deadline? (143-148).
- Debt: lender, principalPoisha, interestRate?, remainingPoisha, borrowDate, dueDate?, status (1 active / 2 paid), note? (113-122).
- LoanGiven: borrower, amountPoisha, remainingPoisha, borrowDate, dueDate?, status (1 active / 2 overdue / 3 recovered), note? (124-132).
- HeldLiability: owner, amountPoisha, holdDate, returnDate?, purpose?, status (1 active / 2 returned) (134-141).
- Investment: type (DPS, FDR, Stocks, MF, Gold, Business, Crypto, Other), name, investorName?, investedPoisha, projectStartDate, projectEndDate?, declaredProfitPoisha?, quantity?, pricePerUnitPoisha?, interestRatePct?, purity? (e.g. "22k"), status (1 active / 2 completed / 3 loss), note? (150-172). InvestmentEvent: investmentId, type (1 profit declared / 2 profit received / 3 capital return / 4 loss), amountPoisha, eventDate (174-180).
- PlannedPayment: direction (1 pay / 2 receive), amountPoisha, accountId, categoryId, counterparty?, nextDueDate, isRecurring, recurrenceInterval (1 weekly / 2 monthly / 3 yearly), status (1 active / 2 cancelled), note? (93-104).
- ShoppingList: name, status active|completed, linkedTransactionIds[] (70-77). ShoppingListItem: listId, name, categoryId?, accountId?, quantity?, unit?, estimatedPricePoisha?, actualPricePoisha?, checked, sortOrder (79-91).
- BuyEvaluation: productName, categoryId, pricePoisha, priority (1 need … 4 impulse), score, tier (1 cheap … 5 financially unsafe), recommendation (1 buy now / 2 wait for salary / 3 save N months / 4 avoid), reasonCodes[], saveMonths? (182-192; enums in `constants.ts:35-50`).
- Group: name, inviteCode, createdBy. GroupMember: role owner|member (12-26).
- Dexie schema is at version 4 or higher, with additive migrations (`database.ts:47-120`), per CLAUDE.md.

### Inferences
- Realistic mockup seed (BDT): income ৳45,000/mo (the "mid" band); accounts Cash ৳3,200, Bank (e.g. a DBBL-style savings account) ৳62,000, bKash wallet ৳4,500; budgets from the mid-band ratios (food 15% = ৳6,750, bills 10% = ৳4,500, transport 10% = ৳4,500); an FDR investment at 9% interest; a DPS; a debt to a relative; a loan given to a friend; held money for a family member; a monthly rent planned payment.

### Gaps
- Supabase column names and constraints were not cross-checked (see `supabase/migrations/`).
