# Rebuild finance-os around fast, findable features

finance-os should be redesigned around one priority, **logging a taka in three taps**, and one fix, **making its twelve feature domains visible instead of buried**. The research gives a clear order of work. Entry friction is the documented reason people abandon budgeting apps. finance-os is a manual-entry ledger in the mould of Cashew and Money Manager, not a bank-sync aggregator, so entry speed is the metric that decides whether it survives. Today the app has a capable rules engine, debts, investments, shopping lists and household sharing, but seven of those features sit in an unlabeled nine-item "More" list. Accounts, the core object, live halfway down a 270-line Settings page. A new user's dashboard shows ৳0 net worth because onboarding never asks for starting balances. The fix is to restructure the information architecture first: a five-slot bottom nav (Home, Transactions, Add, Plan, More), a grouped and searchable More hub, a first-class Accounts screen and a desktop sidebar. Then replace the full-page add form with an amount-first quick-add sheet, and teach through empty states and a five-item setup checklist before adding an optional, replayable four-step tour. Users should never be forced through a tour. Bangla support also needs work: a Bengali webfont (the current font is Latin-only), lakh grouping through `Intl`, and digit input that accepts both ০–৯ and 0–9. Every change below maps to existing routes and files, and almost none of it needs a schema change. The few that do can follow the additive rules in CLAUDE.md. An interactive clickable mockup, built separately, accompanies this report and shows the proposed navigation, quick-add, checklist, tour and search flows.

## Manual trackers live or die on entry speed, and finance-os takes too many taps

Expense apps split into two models. **Manual-entry ledgers** (Money Manager by Realbyte, Cashew, Money Lover, Spendee, Wallet) are built around a time-scoped list and a fast add button. **Sync-first aggregators** (Monarch, Copilot, PocketGuard, YNAB) are built around a summary dashboard and a review queue of imported transactions. finance-os belongs to the first group. Its users type in bKash, Nagad and cash spending by hand, as Bangladeshi trackers such as CashMate and Pocket Clear do ([Pocket Clear](https://pocketclear.app/blog/expense-tracker-bangladesh.html); [CashMate](https://cashmate-landing-new.pages.dev/bangladesh)). For that model, Lancaster University researchers found that **people stop using budgeting apps because entering expenses is hard** ([Lancaster Univ.](https://eprints.lancs.ac.uk/222780/3/Creating_and_Managing_Transactions_and_Budgets-PURE.pdf)). Cashew is the open-source benchmark: users call entry "simple and quick" ([Play reviews aggregator](https://grand-screen.com/apps/cashew-expense-budget-tracker/reviews/)). Its speed comes from cheap, offline-friendly accelerators: a user-set default transaction type, **"Custom Titles" that auto-assign a category from a remembered title**, and deep links that pre-fill or silently create a transaction ([Cashew GitHub](https://github.com/jameskokoska/Cashew)). None of these need AI or bank sync.

finance-os opens a full page instead. The FAB leads to `transactions/new`, a form of **6 to 9 fields** with native `<select>` controls for account and category (`src/components/transactions/transaction-form.tsx:166-282`). Validation errors appear as toasts, not inline next to the field (125-141). After saving, the user lands on the transactions list with no success confirmation and no "save and add another" (`src/app/(main)/transactions/new/page.tsx:20-22`). The 13 categories are fixed, and the only writes to the categories table happen during seeding (`src/application/seed.ts:78`). The data model also has gaps the UI never fills. `tags` exists on transactions, and analytics reads an "impulse" tag to feed the 10%-weighted impulse-control maturity score (`src/application/analytics.ts:91`; `src/domain/rules-engine/maturity.rules.ts:13-20`), but no form sets tags. As a result, part of the maturity score cannot move. "Apply suggested budgets" creates savings and investment budgets that the expense picker can never charge to (`transaction-form.tsx:243`), so those budgets always read 0 spent and score as healthy.

The fix borrows directly from the competitors. Open a bottom sheet with the amount field focused, using `type="text" inputmode="decimal"`. iOS needs `decimal` for the decimal key ([codeshack](https://codeshack.io/references/html/inputmode/); [CSS-Tricks](https://css-tricks.com/?p=306387)). Sources disagree on whether Android reliably shows the numeric pad without `type=number` ([Baymard](https://baymard.com/labs/touch-keyboard-types)), so test on real low-cost Android devices before shipping. Under the amount, show recent categories as one-tap chips and default to the last-used account and today's date. After saving, show an Undo snackbar rather than a confirmation dialog, which suits a local queue where nothing has synced yet ([Cursa, Resilient UX](https://cursa.app/en/page/resilient-ux-stale-indicators-queued-actions-and-graceful-degradation)). Bottom sheets suit exactly this kind of short task. NN/g's rules apply: the sheet needs a visible close button and Back-gesture support, must never stack, and must not replace longer page flows ([NN/g, Bottom Sheets](https://www.nngroup.com/articles/bottom-sheet/)). "More details" (split line items, notes, a past date) should therefore expand to the existing full-screen form rather than open a second sheet.

One caution comes from the competitive record. A secondary report says YNAB's June 2026 transaction-screen redesign, shipped together with in-app promotions, coincided with its iOS rating falling from 2.92 to 1.96. The source could not be verified because the page returned 410 ([mwm.ai](https://mwm.ai/articles/ynab-v26-20-adds-ceo-book-ads-sparks-user-outrage-over-ui-changes-in-june-2026)). YNAB itself now stages first-run changes to **new users first**, as with its November 2026 Assign Mode ([YNAB Support](https://support.ynab.com/en_us/updates-to-ynab-S1f4aRLeC.md)). finance-os should do the same: keep the full form reachable and let existing users opt back to it. This mirrors on the UI side the "old clients must keep working" rule that CLAUDE.md applies to data.

## Twelve feature domains hide behind five tabs and an unlabeled drawer

The current shell gives Home, Activity, Budgets, Goals and More equal weight in the bottom bar, and it marks the active tab by **color only** (`src/components/bottom-nav.tsx:9-31`). The More page is nine flat cards with icon and label but no grouping or descriptions. It holds Shopping lists, Planned payments, Smart Buy, Debt manager, Loans given, Held money, Investments, Reports and Settings (`src/app/(main)/more/page.tsx:22-32`). Account management, currency, language, household groups, theme and export need **two taps plus a long scroll** inside Settings (`src/app/(main)/settings/page.tsx:439-712`). The names are inconsistent too. The tab says "Activity" but the page title says "Transactions". "Held money" opens `/liabilities`, and the dashboard calls the same thing "Held for others". Every screen is a single `max-w-md` phone column, even on a desktop monitor (`src/components/app-shell.tsx:16`).

This structure works against what the research says about findability. In NN/g's hidden-navigation study, **89% of mobile participants used visible combo navigation versus 44% for a hidden hamburger menu**, and they found it 9 seconds sooner ([NN/g](https://www.nngroup.com/articles/find-navigation-mobile-even-hamburger/)). Material and Android guidance cap a navigation bar at **3 to 5 labelled destinations** and warn against long labels that truncate or wrap ([Android Developers](https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns); [Material](https://m1.material.io/components/bottom-navigation.html)). This matters for Bangla labels at 360px. Usage also concentrates heavily. Pendo's 2019 data across 615 products found **about 80% of features rarely or never used and 12% generating 80% of daily volume** ([Pendo](https://www.pendo.io/pendo-blog/pendo-data-suggests-29-5-billion-global-cloud-rd-investment-squandered-software-features-go-unused/)). The data is older and from SaaS, but it supports a design where a few high-frequency surfaces get tabs and everything else gets a well-labelled hub. YNAB's 2026 move to **three intent-based tabs (Home, Spending, Reflect)**, with Help removed from the bar, follows the same pattern ([YNAB Support](https://support.ynab.com/en_us/updates-to-ynab-S1f4aRLeC.md)).

The proposed structure follows from these findings. Logging and checking recent spending happen every day, so they get Home, Transactions and a center Add button. Budgets, goals and planned payments all look forward, so they share one **Plan** tab that replaces two of today's tabs. Debts, loans given, held money, investments, reports, Smart Buy and shopping lists are used less often. They go into a **grouped More hub with search at the top**: grouped tiles with one-line descriptions instead of a flat list. Accounts get their own route, because they underpin net worth, spendable money and every transaction. Monarch's widget dashboard shows the complementary approach of surfacing secondary features as drill-in cards on Home ([Motley Fool](https://www.fool.com/money/personal-finance/monarch-money-review); [Experian](https://www.experian.com/blogs/ask-experian/monarch-money-review)). finance-os already builds an "Upcoming payments" card. Extending it to show debt instalments and loan collections as well gives Debts and Loans a path to Home without needing tabs. The groupings in this report are a hypothesis. NN/g recommends validating feature grouping with card sorting and observation, because analytics alone can reflect mistakes ([NN/g, Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/)). A closed card sort and a tree test in both English and Bangla should come before the final build.

## Empty states and a checklist should teach before any tour does

finance-os has no tour, tooltip or checklist code. Onboarding is a single card asking for currency (16 options), language and monthly income, and income is **pre-filled with 20,000** (`src/app/onboarding/page.tsx:50-116`). That default does real damage. The rules engine puts incomes under ৳25k in the "low" band (`src/domain/rules-engine/rules.config.ts:3-6`), so anyone who taps through gets budget suggestions for the wrong band. "Get started" then seeds Cash and Bank accounts at **৳0** (`src/application/seed.ts:44-63`). The only hint to set real balances is a sentence inside Settings, so the first dashboard shows zero net worth and zero spendable money. Eight screens use the shared `EmptyState` component, and none of them passes its optional action button (`src/components/ui/empty-state.tsx:4-29`; `src/app/(main)/transactions/page.tsx:122-126`). The Goals empty text tells users to use a form "above", which pins the layout to the always-visible create form.

The onboarding research favours fixing the interface over adding a tour. NN/g advises testing the app without onboarding first, then fixing the design, and adding onboarding only when the app needs information to start or the features are genuinely unfamiliar. It found **deck-of-cards tutorials did not improve task performance** ([NN/g, Mobile-App Onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/)). Starting balances are exactly the kind of information that justifies an onboarding step. Empty states are NN/g's preferred teaching surface. Each one should explain what will appear on the screen and offer a direct action, such as a Create button or demo option ([NN/g, Empty States](https://www.nngroup.com/articles/empty-state-interface-design/)). Hints should appear one at a time, when they become relevant, and never in a chain, because users dismiss chained coach marks quickly and conclude the app is complicated ([NN/g, Coach Marks](https://www.nngroup.com/articles/mobile-instructional-overlay/)). NN/g's model is the habit tracker that reveals its statistics only after the user has logged seven days.

Where a tour exists, vendor benchmarks agree on its shape. Chameleon's data covers 550M+ interactions and is vendor-reported and skewed toward SaaS. It finds **four-step tours complete best, completion drops sharply from five steps, user-triggered tours beat fixed-delay ones 2 to 3x, progress indicators add 12% to completion, and tours opened from a persistent help launcher complete at 67% versus 31%** ([Chameleon 2025](https://www.chameleon.io/benchmark-report)). Search summaries of Chameleon material put completion at 72% for three steps, 74% for four and 16% for seven or more ([Chameleon blog](https://www.chameleon.io/blog/mastering-product-tours)). Modals launched on page load complete less often than click-triggered ones (39% versus 47%), and embedded experiences draw up to 1.5x more action than pop-ups ([Chameleon 2025](https://www.chameleon.io/benchmark-report)). Checklist benchmarks disagree more. Appcues targets 60 to 70% completion and warns that completion means little unless it tracks activation ([Appcues](https://www.appcues.com/blog/app-onboarding-statistics)). Userpilot's reported average of about 19% (FinTech about 24.5%) could not be verified because the source page returned 404 ([Userpilot](https://userpilot.com/blog/onboarding-checklist-completion-rate-benchmarks/)). The practical conclusion is that the checklist works best when its items are things the user wants done anyway, such as real balances, a wallet and a first expense. It should also measure its own completion from the user's data, not from clicks.

Accessibility constrains the tour mechanics. A blocking tour step is a modal dialog under the WAI-ARIA pattern, so it needs `role="dialog"`, an accessible name, focus moved inside and trapped, Escape to close, and focus returned to the trigger afterwards ([W3C APG](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)). For the library, **react-joyride (MIT, v3.2.0, about 2.06M weekly downloads)** and **driver.js (MIT, v1.14.0, about 3.73M)** are both actively published. Shepherd.js and Intro.js are **AGPL-3.0** and need a commercial licence for closed-source use ([npm react-joyride](https://www.npmjs.com/package/react-joyride); [npm driver.js](https://www.npmjs.com/package/driver.js); [npm shepherd.js](https://www.npmjs.com/package/shepherd.js); [npm intro.js](https://www.npmjs.com/package/intro.js)). react-joyride v3 adds mobile touch handling and spotlight click-through ([react-joyride v3](https://react-joyride.com/docs/new-in-v3)), and it documents a focus trap. The caveat is that focus-trap-react says it is not officially tested on mobile browsers ([focus-trap-react](https://libraries.io/npm/focus-trap-react)). Because most hints are triggered by the user's state rather than scripted, a small hint registry, with a library used only for spotlight positioning, will be easier to maintain than one large scripted tour.

## Home should show pace rather than a precise number left, and offline should never look broken

The current dashboard stacks up to 11 blocks. Alerts and planned payments come before net worth, income and expense tiles come after the maturity score, Smart Buy sits at the very bottom, and there are **no recent transactions, per-account balances or budget summary** (`src/app/(main)/dashboard/page.tsx:186-396`). PocketGuard builds its whole UI around one "Leftover" number, which is income minus bills, recurring costs and goals ([Penny Hoarder](https://www.thepennyhoarder.com/budgeting/pocketguard-review/)). That is tempting, but behavioural research is a warning. University of Arizona researchers, in a Think Forward Initiative project, found that budget-app users who regularly checked their remaining budget **spent significantly more than they had budgeted**, with coverage citing increases of 26 to 33% concentrated late in the month. Users who tracked from memory did not overspend. The authors propose less precise feedback, mid-period updates and rollover reminders ([BehavioralEconomics.com](https://behavioraleconomics.com/the-budgeting-app-trap-when-spending-information-backfires); [CEPR paper](https://cepr.org/system/files/2022-08/Dynamic%20Budget%20Monitoring%20-%20When%20Access%20to%20Budget%20Feedback%20Leads%20to%20Increase%20in%20Spending%20-%20Anastasiya%20Pocheptsova%20Ghosh%20&%20Liang%20Huang.pdf)). No study compares "safe-to-spend" framing directly with "remaining budget" framing. The safest design shows a **per-day pace** ("about ৳850 a day for the next 9 days keeps you on plan") together with an on-track or ahead indicator, instead of a large exact number to burn down.

Chart choices should follow the task. Bars beat pies and donuts for ranking categories, while all chart types are equally accurate for part-to-whole judgements ([SAGE, Information Visualization 2024](https://journals.sagepub.com/doi/10.1177/14738716241259432); [Atlassian](https://www.atlassian.com/data/charts/how-to-choose-pie-chart-vs-bar-chart)). The existing horizontal top-spending bars are therefore right, and the investment allocation pie should stay at five slices or fewer. Color fails twice in the current build. Income gets color and expenses do not, and chart bars use hardcoded `hsl(160 84% 32%)` and `hsl(0 72% 51%)` that do not adapt to dark mode (`src/components/charts/dashboard-charts.tsx:41-42`). Apple's guidance is to differentiate without color alone ([Apple](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/differentiate-without-color-alone-evaluation-criteria)), and finance apps such as Futubull and ZipBooks offer colorblind-safe gain/loss palettes ([Android Developers: Futubull](https://developer.android.com/stories/apps/futu); [ZipBooks](https://zipbooks.com/blog/color-accessibility-mode/)). Every amount should carry a sign and a direction icon. Expenses should use neutral ink because spending is normal, and warning color should be reserved for anomalies such as overspend.

Sync status is where a local-first app earns trust, and where finance-os has a concrete risk. CLAUDE.md warns that a rejected record can **stall the sync queue forever**, while the only user-facing signal today is a header badge and a banner after 24 hours of unsynced data (`src/components/unsynced-warning-banner.tsx:14,37-46`). Google's Open Health Stack guidelines define four states (offline, syncing, failed, complete). They say that "offline" must never be styled as an error and that users should be told they can keep working ([Google OHS](https://developers.google.com/open-health-stack/design/offline-sync-guideline)). web.dev adds that status messages should avoid jargon ([web.dev](https://web.dev/articles/offline-ux-design-guidelines)). The onboarding copy "Connect Supabase in Settings for cloud sync" breaks that rule, because it addresses developers rather than users. A layered pattern fits Dexie well: a global header icon, a clock glyph on each unsynced row (records already carry `syncStatus`), and a "3 changes waiting" sheet that names any stalled record and offers Retry ([Cursa](https://cursa.app/en/page/resilient-ux-stale-indicators-queued-actions-and-graceful-degradation)). Realbyte users complain that backup and restore is confusing ([App Store](https://apps.apple.com/us/app/id560481810)). Plainly visible "last synced" information is the direct remedy.

## Bangla support needs a formatter decision, a Bengali font and digit-tolerant input

The localization base is good. English and Bangla each have 728 keys with full parity, but the presentation lets Bangla readers down. The app font is `Geist({subsets:['latin']})`, so **every Bangla glyph falls back to whatever system font the device has** (`src/app/layout.tsx:15`). Pinch-zoom is disabled with `maximumScale: 1` (28), which works against both low-vision users and readers of dense Bangla conjuncts. One Bangla string mistranslates the maturity empty state as "not enough data *for income*". Money formatting passes the UI locale straight to `Intl.NumberFormat` (`src/lib/money.ts:7`), and the fallback `DEFAULT_LOCALE` is `bn-BD` while the UI default is `en` (`src/lib/constants.ts:2`).

`Intl` already does the hard part, but its defaults conflict with local practice. CLDR's Bengali data uses lakh/crore grouping ([Unicode CLDR 48 bn chart](https://unicode.org/cldr/charts/48/verify/numbers/bn.html)). Re-running the notes' test in Node 22.23.5 (ICU 78.3, CLDR 48.0) confirms the following. `bn-BD` gives `১,২৩,৪৫,৬৭৮.৫০৳`, with Bangla digits and **৳ placed after the number**. `bn-BD-u-nu-latn` keeps lakh grouping with Latin digits. `en-BD` falls back to Western grouping and the code "BDT 12,345,678.50". `en-IN` with `currencyDisplay: "narrowSymbol"` gives `-৳1,23,456`, with a prefix symbol and lakh grouping. Compact forms are `১.২ কো`/`৩.৫ লা` in Bangla and `1.2Cr`/`3.5L` in en-IN. The research could not confirm where Bangladeshi consumer apps usually place ৳. Receipts and many apps put it first, but that observation is unverified. The spec below therefore defines one formatter with ৳ first by default, built with `formatToParts()`, and exposes digit style as a separate setting from UI language.

Bangladesh's payment landscape also shapes the account model. Registered MFS accounts reached **239.3M in January 2025** ([The Financial Express](https://thefinancialexpress.com.bd/economy/bangladesh-mfs-accounts-surge-by-20-million-in-a-year-transactions-up-32pc)), and bKash and Nagad claim 4.20 crore and 2.82 crore active users ([The Daily Star](https://www.thedailystar.net/business/news/tk-6000cr-moves-daily-not-every-wallet-winning-4220811)). These are company claims, and Nagad has not reported to Bangladesh Bank since March 2025 ([The Financial Express](https://thefinancialexpress.com.bd/economy/bangladesh/mfs-growth-slows-amid-data-gaps-dip-in-remittances)). Wallets belong in onboarding, not three screens deep. SMS parsing is tempting, but a PWA cannot read the inbox. The one open-source attempt, Finenzo, admits its bKash/Nagad parsing "is currently not working as expected" because message formats vary ([Finenzo](https://gh.r-mj.com/shafisma/Finenzo)). A later "paste SMS" box with editable, versioned templates is the realistic ceiling. For fonts, **Hind Siliguri** was designed for UI with matched Bengali and Latin, and **Noto Sans Bengali** is open-licensed ([Fontsource](https://fontsource.org/fonts/hind-siliguri/about); [Adobe Fonts](https://fonts.adobe.com/fonts/noto-sans-bengali)). The W3C leaves Bengali line-height without numeric guidance ([W3C Bengali gap analysis](https://www.w3.org/TR/beng-gap)), so the larger Bangla line-height in this spec is a starting value to test, not a standard.

## Conclusion

The research changes the redesign's centre of gravity. finance-os does not lack features; it hides them and makes the most frequent action slow. A tour cannot rescue that: NN/g's evidence and the vendor benchmarks agree that teaching works when it is short, user-initiated and attached to a usable interface. The expensive-sounding items, such as a Plan hub, an Accounts screen, a quick-add sheet, a data-driven checklist and global search, turn out to be mostly UI recomposition of data finance-os already stores. That is the main takeaway for planning. Because the checklist reads its progress from existing tables, the impulse toggle writes the existing nullable `tags` column, and custom categories reuse the existing `categories` table, the redesign can ship almost entirely without touching the two-sided schema that CLAUDE.md guards.

Two questions remain open, and both should be tested rather than settled by argument. The first is whether Bangladeshi users expect ৳ before or after the number, in each script. The second is whether the proposed hub groupings match how they think about debts, loans and money held for others. Card sorting, tree testing and a small Android keyboard test answer both cheaply. The behavioural evidence adds one design constraint worth keeping as a principle: show pace and progress, celebrate consistent logging rather than spending outcomes, and never turn the home screen into a countdown that invites spending the remainder.

---

## Redesign spec

The interactive clickable mockup that accompanies this report (built separately) illustrates sections 1 to 6 below. File references are relative to `/home/user/finance-os`. "New" marks a file that does not exist yet.

### 1. Information architecture and navigation

**Mobile bottom nav (below 768px).** Five slots, all with visible labels. The active tab gets an icon fill, a bold label and a top indicator bar, not color alone. Each target is at least 48px tall. WCAG 2.2 sets 24px as the floor ([W3C SC 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)).

| Slot | Label (en / bn) | Route(s) that keep it active | Replaces |
|---|---|---|---|
| 1 | Home / হোম | `/dashboard` | Home |
| 2 | Transactions / লেনদেন | `/transactions`, `/transactions/[id]`, `/accounts` (new) | "Activity" (renamed to match the page title) |
| 3 | **+** Add (raised center button) | opens the quick-add sheet. Long-press opens a speed dial: Expense, Income, Transfer | the FAB in `floating-action-button.tsx` and the duplicate "Add transaction" button on `transactions/page.tsx:111-114` |
| 4 | Plan / পরিকল্পনা | `/plan` (new hub), `/budgets`, `/goals`, `/planned-payments` | the Budgets and Goals tabs |
| 5 | More / আরও | `/more` and every route listed below | the flat 9-item More list |

**Plan hub.** `/plan` is a thin layout with a segmented control: Budgets · Goals · Upcoming. The existing routes stay where they are. "Upcoming" is the user-facing name for planned payments, while the route stays `/planned-payments`. Budgets gains the month switcher already used in Reports (`reports/page.tsx:321-339`).

**More hub (`/more`).** A search field at the top (section 4), then labelled groups of tiles, each with a one-line description:

| Group | Tiles (route) |
|---|---|
| Money | Accounts & wallets (`/accounts`, new), Reports (`/reports`) |
| Borrow & lend | Debts I owe (`/debt`), Loans I gave (`/loans-given`), Held for others (`/liabilities`) |
| Wealth | Investments (`/investments`) |
| Tools | Smart Buy (`/smart-buy`), Shopping lists (`/shopping-lists`) |
| App | Settings (`/settings`), Help & tips (`/help`, new), Household (`/settings#household` → later `/settings/household`) |

**Naming fixes.** Use "Held for others" everywhere (nav, title, dashboard), "Debts I owe" instead of "Debt manager", and "Transactions" instead of "Activity". Remove "Deterministic rules engine — no AI" from Smart Buy copy.

**Desktop sidebar (≥1024px).** A persistent left sidebar, 240px wide, with the same groups in this order: Home · Transactions · Accounts · Plan (Budgets, Goals, Upcoming) · Borrow & lend · Wealth · Tools. Settings and Help sit at the bottom, above a sync status row. A top bar holds global search (Ctrl/Cmd+K, plus "/" when not typing) and a primary "Add transaction" button. Content widens to about 1200px. Home moves to a 2-column grid, and list screens show a detail pane on the right instead of navigating away. **Tablet (768–1023px)** gets a 72px icon rail with labels under the icons. Changes land in `src/components/app-shell.tsx` (add a `Sidebar` and responsive switch), `bottom-nav.tsx` (hidden at `lg`) and `back-button.tsx` (root-tab list updated).

**Dashboard order (`dashboard/page.tsx`).**

| # | Block | Notes |
|---|---|---|
| 1 | Get-started checklist | Shown until complete or dismissed (section 3) |
| 2 | This month hero | In / out / net, plus a pace line ("~৳850/day for 9 days") and an on-track chip. Exact "left" amounts move to Budgets |
| 3 | Accounts strip | Horizontal chips with balances, tapping one opens `/accounts`. Includes the "Held for others" chip when > 0 |
| 4 | Upcoming | Merges planned payments, debt due dates and loan collections. One-tap Pay / Received, View all → Plan › Upcoming. Replaces the separate alert banners (189-226) |
| 5 | Recent transactions | Last 5 entries, "See all" |
| 6 | Budgets | Top 3 by percentage used, with neutral wording when over ("Food is ৳1,200 above plan — adjust?") |
| 7 | Spending insights | Existing top-spending bars and 6-month chart |
| 8 | Financial health | Maturity score and forecast, collapsed by default |

Smart Buy moves to More › Tools and the "Add" speed dial. "Customize home" (hide or reorder blocks, following Monarch and Cashew) comes in phase 3.

**Create and edit flows.** Remove the always-visible top forms from Goals, Debt, Loans given, Held for others, Planned payments and Investments. Each screen shows its list first, with a "+ New" button in the header. Short forms (Goal, Debt, Loan, Held) open in a **modal sheet** on mobile and a dialog on desktop. Long forms (Planned payment, Investment) open **full-screen**, following NN/g's rule that sheets must not replace page flows. Edit opens the same component pre-filled, in place, so the user never scrolls back to the top. Deduplicate the two Budgets forms (`budgets/page.tsx:392-433` / `440-494`) and remove "income" from the budget category picker.

**Settings (`settings/page.tsx`)** becomes a sectioned index with sub-pages: Profile & income · Language & region · Appearance (Light / Dark / **System**) · Sync & backup · Household · Help & tips · Advanced (diagnostics, force resync, repair DB, fix duplicates) · Account & security · Log out. Account balances move to `/accounts`.

### 2. Intro tour script

**Principle:** the tour is optional and never auto-launched over the UI. After onboarding, Home shows an inline card: "New here? Take a 4-step tour (about 40 seconds)" with [Start tour] [Not now]. The card is an embedded prompt, not a page-load modal, and "Not now" hides it for good, leaving the tour in Help & tips.

| Step | Anchor (element) | Title / body (≤26 words) | Action that advances |
|---|---|---|---|
| 1 of 4 | Center **+** button | "Log spending in 3 taps" / "Tap +, type the amount, pick a category. We remember your last account." | Next, or tapping + (opens quick-add with a ghost hint) |
| 2 of 4 | Accounts strip on Home | "Your money, by wallet" / "Set real balances for Cash, bKash and Bank so your net worth is right." | Next / "Set balances now" |
| 3 of 4 | Plan tab | "Plan ahead" / "Budgets, savings goals and upcoming bills like rent live here." | Next |
| 4 of 4 | More tab / search field | "Find anything" / "Debts, investments, reports, settings: search here in English or বাংলা." | Done |

**Triggers.** Manual start: the Home card, Help & tips › "Replay intro tour", and search ("tour", "help", "সাহায্য"). The tour never starts on page load and never runs in the middle of quick-add.

**Contextual hints.** These come from a hint registry (`src/application/hints.ts`, new), with one hint at most per session. Each is an inline callout or non-modal popover and is never chained.

| Hint id | Trigger condition (local data) | Message |
|---|---|---|
| `undo` | First transaction saved | "Saved. Tap Undo if that was a mistake." |
| `impulse` | 5th expense | "Mark impulse buys to see their effect on your financial health." |
| `reports` | 10 or more transactions, or 7 days since the first | "Your spending breakdown is ready" → Reports |
| `budget-pace` | First budget created | "We show a daily pace, not a countdown." |
| `upcoming-due` | First planned payment reaches its due date | "Confirm with one tap; it records the transaction." |
| `offline` | First time the app goes offline | "You're offline. Everything still saves on this device." |
| `digits` | First switch to বাংলা | "Prefer English digits? Change it in Language & region." |

**Skip and replay.** Every step has a visible "Skip tour" button. Escape counts as Skip. A progress label ("2 of 4") shows on every step, and Back is available from step 2 on. State keys `tour.intro = never|skipped@step|completed` and `hints.<id> = seen` are stored **per device** (see the schema notes in section 8). Help & tips (`/help`, new) lists "Replay intro tour", per-feature mini tours (Budgets, Upcoming, Household sharing, Investments), "What's new" and an FAQ.

**Accessibility.** Each spotlight step renders as `role="dialog"` with `aria-labelledby` pointing to the step title and `aria-describedby` pointing to the body. Use `aria-modal="true"` only when the page behind the step is inert. On open, focus moves to the step heading (`tabindex="-1"`). Tab cycles through Back, Next and Skip, and Escape skips. When the tour ends, focus returns to the control that started it. Non-modal hints use an `aria-live="polite"` region and never take focus. The spotlight must never cover the focused element. Buttons are at least 44×44px. Under `prefers-reduced-motion`, spotlight transitions and auto-scroll turn off. The highlight uses an outline and offset, not color alone. Bangla copy is checked at 360px width and 200% zoom.

**Implementation.** Use react-joyride v3 (MIT, controlled mode) or driver.js (MIT). Load it lazily with `next/dynamic({ ssr: false })`. Do not use Shepherd.js or Intro.js (AGPL). Anchor with `data-tour="add|accounts|plan|search"` attributes in `bottom-nav.tsx` and `dashboard/page.tsx`. Copy goes in the `Tour` and `Hints` namespaces of `messages/en.json` and `messages/bn.json`.

### 3. Setup checklist

A "Get started · 2 of 5" card at the top of Home. Every item reads its completion from existing data, so progress follows the user across devices with **no new synced fields**.

| # | Item (en) | Done when (existing data) | Tap goes to |
|---|---|---|---|
| 1 | Set your real balances | Any account has `balancePoisha ≠ 0`, or the user taps "My balances are 0" | `/accounts` |
| 2 | Add bKash, Nagad or another wallet | An account with `type = 3` (Wallet) exists | Add-account sheet, with wallet presets |
| 3 | Log your first expense | 1 or more transactions with `type = 2` | Quick-add sheet |
| 4 | Set a monthly budget | 1 or more `budgets` rows for the current `ym` | `/budgets` ("Apply suggested" highlighted) |
| 5 | Back up & sync across devices | Signed in (non-`LOCAL_USER_ID`) | `/signup` |

The card can be dismissed through an overflow menu ("Hide checklist"), which stores a local flag, and it can be restored from Help & tips. When all five items are done it shows a brief "You're set up" state and then disappears. "Install the app" is a separate, one-time inline prompt shown only when the browser fires `beforeinstallprompt`. It is not a checklist item. New component: `src/components/get-started-card.tsx`.

**Onboarding changes (`src/app/onboarding/page.tsx`, `src/application/seed.ts`).** Screen 1 asks for language (English / বাংলা) first, so the rest of onboarding renders in the chosen language. Currency defaults to BDT, and the 16-option picker moves behind a "Change" link. Screen 2, "Where do you keep money?", offers toggle chips for Cash, bKash, Nagad, Rocket and Bank account, each with an optional balance field. Only selected accounts are seeded, with Cash as the default. Monthly income becomes **optional with no 20,000 pre-fill** (placeholder "e.g. 45,000"), with the explanation "Used to suggest budgets". Replace "Connect Supabase…" with "Works offline. Create a free account any time to back up and sync."

### 4. Global search and feature finder

**Entry points.** On mobile: a search icon in the header on every root screen, the field at the top of More, and a "Search" tile in the speed dial. On desktop: the top-bar field, Ctrl/Cmd+K, and "/" outside text inputs. On desktop the finder is a command palette dialog. On mobile it is a full-screen search page with recent queries.

**Index.** Everything runs locally against Dexie and a static registry, so search works offline.

| Result group | Source | Examples (en / bn synonyms) |
|---|---|---|
| Actions | Static registry `src/lib/feature-registry.ts` (new) | "Add expense", "Transfer between accounts", "Record debt repayment", "Export CSV" (export, csv, রপ্তানি) |
| Features | Same registry, one entry per route | "Held for others" (liabilities, আমানত, held money); "Upcoming" (bills, rent, planned, ভাড়া) |
| Settings | Registry entries linked to sub-page anchors | "Currency", "Language / ভাষা", "Dark mode", "Household invite code" |
| Transactions | Dexie `transactions` (merchant, note, category name, amount) | "rickshaw", "৳500", "500" (both digit sets normalized) |
| People | Counterparty, lender, borrower and owner names from debts, loans, held money and planned payments | "Rahim" → his debt, loan and transactions |
| Goals & budgets | Dexie | "Eid", "food budget" |

Each registry entry holds `{id, route, anchor?, labelKey, synonyms_en[], synonyms_bn[], group}`. Ranking puts exact label matches first, then synonyms, then fuzzy matches. Within each group, recent use breaks ties. Zero-result queries are counted locally, as text only and never amounts, to show missing features and bad labels. Build the palette with shadcn's `command` (cmdk) component, which is added to `src/components/ui/`.

### 5. Quick-add transaction flow

**Sheet layout (mobile modal sheet; desktop dialog).** From top to bottom:

| Row | Control | Default / behaviour |
|---|---|---|
| Header | Expense · Income · Transfer segmented control, plus a visible ✕ | Remembers the last type, or the user's chosen default (Cashew) |
| Amount | Large `type="text" inputmode="decimal"` field, autofocused | Accepts ০–৯ and 0–9, normalized before parsing. Shows a ৳ prefix and live lakh grouping. Errors appear inline |
| Category | 6 recent or frequent category chips plus "All" | The "All" grid shows icons (`iconKey` is finally displayed). Transfer swaps this row for "To account" |
| Account | Chip "From: bKash ▾" | Last-used account |
| Date | Chips: Today · Yesterday · 📅 | Today |
| Optional | Merchant/title field with memory, "Impulse buy" toggle | Typing a remembered title auto-selects its last category. The impulse toggle writes `tags: ["impulse"]` |
| Footer | **Save** (primary), "Save & add another", "More details ↗" | Save closes the sheet and shows a "Saved · Undo" snackbar for 6 s. "More details" moves the draft into `/transactions/new` full-screen (split line items, note, share with group) |

**Tap budget.** A typical expense takes three taps plus typing (+, a category chip, Save), because account and date already have defaults. If the user swipes the sheet down or taps outside after entering an amount, the app keeps a draft and shows "Discard ৳450?" instead of losing the entry silently. Deep links `/transactions/new?type=expense&amount=450&category=transport&account=…` pre-fill the sheet (the Cashew pattern), ready for Android shortcuts. Opt-out: Settings › Transactions › "Use full form for new transactions".

**Files.** New `src/components/transactions/quick-add-sheet.tsx`. Add shadcn `sheet` (or `drawer`), `dialog`, `tabs`, `switch` and `checkbox` to `src/components/ui/`. Update `floating-action-button.tsx` → center nav button, `transaction-form.tsx` (switch native selects to Radix, move errors inline, accept the draft as props), `src/components/ui/amount-input.tsx` (digit normalization) and `src/application/transactions.ts` (no API change).

**Transactions list (`transactions/page.tsx`).** Add a search field and filter chips (type, account, category, month), grouping by date with a daily total, category icons, and a sign plus direction icon on every amount in neutral ink. Unsynced rows get a clock glyph. A calendar toggle with daily totals (the Realbyte pattern) comes in phase 3. A row tap opens the detail page. Swipe actions also exist through a visible overflow menu.

### 6. Empty states

All of these use `EmptyState` **with its `action` prop**. Copy should be ≤26 words, say what will appear and offer one primary action. Never show an empty state while data is still loading; use `skeleton.tsx` instead.

| Screen (file) | Title | Body | Primary action |
|---|---|---|---|
| Transactions (`transactions/page.tsx:121-126`) | No transactions yet | Your spending and income will appear here, newest first. | Add first expense (opens quick-add) |
| Budgets (`budgets/page.tsx:388-390`, currently plain text) | No budget for {month} | We can suggest one from your income. | Apply suggested budgets · Set one myself |
| Goals (`goals/page.tsx`) | No savings goals | Saving for Eid, a phone or an emergency fund? Track it here. | New goal (replaces "Add a savings goal above") |
| Upcoming (`planned-payments/page.tsx`) | Nothing upcoming | Add rent, bills or salary so we remind you and you can confirm with one tap. | Add rent or bill |
| Debts / Loans / Held (`debt`, `loans-given`, `liabilities`) | Nothing owed / lent / held | One line explaining the concept | New debt / New loan / Record held money |
| Investments (`investments/page.tsx`) | No investments yet | Track DPS, FDR, stocks, mutual funds, gold and more. | Add investment |
| Shopping lists | No lists yet | Check items off in the shop; finishing creates the transactions for you. | New list |
| Home maturity card (`dashboard/page.tsx:305-306,381`) | Financial health unlocks soon | Log 10 transactions and set a budget to see your score. | Shows checklist progress, not "No data yet" |
| Search, no results | No match for "{q}" | Try another word, or search in English/বাংলা. | Add "{q}" as a transaction (when q is a number) |

Instead of seeding sample records, which would enter the sync queue, Transactions and Home can show **non-interactive ghost previews** of what filled-in data looks like.

### 7. Sync and offline status

The header badge (`src/components/sync-badge.tsx`) opens a **Sync sheet**. Status states:

| State | Icon / tone | Header text (en) | Sync sheet content |
|---|---|---|---|
| Local only (guest) | Device icon, neutral | "On this device" | "Your data is stored on this phone only." [Back up & sync] |
| Synced | Cloud ✓, neutral | none (icon only) | "All changes saved · Last synced 10:42" |
| Syncing | Cloud with spinner | "Syncing…" | Progress count |
| Pending | Cloud with clock, neutral | "3 waiting" | List of waiting changes. Undo is available for unsent items, and "revert" once they have been sent |
| Offline | Cloud-off, **neutral grey, not red** | "Offline" | "You can keep adding; we'll sync when you're back online." |
| Failed / stalled | Warning triangle, warning token | "1 not synced" | Names the record ("Expense ৳450, 2 Dec") with the reason in plain words, plus [Retry] [Edit] [Export JSON]. Shown as soon as an item fails, not only after 24 h |

Unsynced list rows carry a small clock glyph driven by `syncStatus`. The banner in `unsynced-warning-banner.tsx` stays as the escalation for items older than 24 h. A state-change toast appears only on transitions (offline ↔ online, failure), and the status shows only where it affects the data on screen. Settings › Sync & backup shows last-synced time, the device's record counts, "Sync now", and Advanced tools (force resync, repair DB). `resetLocalDatabase()` stays a manual escape hatch behind a confirmation, as CLAUDE.md requires.

### 8. Localization: ৳, lakh grouping and the Bangla toggle

**One formatter.** Replace `getCurrencyFormatter` in `src/lib/money.ts` with `formatMoney(poisha, { uiLocale, digits: 'latn'|'beng', symbolPosition: 'prefix'|'suffix', fraction: 'auto'|'always', compact?: boolean })`.

| Setting | Implementation | Output for −123,456 |
|---|---|---|
| English UI, Latin digits (default for en) | `Intl.NumberFormat('en-IN', {style:'currency', currency:'BDT', currencyDisplay:'narrowSymbol'})` | `-৳1,23,456` |
| Bangla UI, Bangla digits (default for bn) | `bn-BD` parts, with the currency part moved first via `formatToParts()` | `-৳১,২৩,৪৫৬` |
| Bangla UI, English digits | `bn-BD-u-nu-latn` parts, symbol moved first | `-৳1,23,456` |
| Symbol after (CLDR default), opt-in | Leave the `bn-BD` parts unchanged | `-১,২৩,৪৫৬৳` |
| Chart axes and small cards | `notation:'compact'`: `en-IN` → `1.2Cr`, `3.5L`; `bn-BD` → `১.২ কো`, `৩.৫ লা` | none |

With `fraction: 'auto'`, poisha appear only when they are non-zero. Align `DEFAULT_LOCALE` in `src/lib/constants.ts:2` and `src/hooks/use-currency-formatter.ts:27` with the UI locale. Dates use `Intl.DateTimeFormat` with the same digit setting (`বুধবার, ২ ডিসেম্বর, ২০২৬`).

**Input.** `amount-input.tsx` maps `০-৯` to `0-9`, strips grouping commas and ৳, and validates after the mapping, because `inputmode` does not validate input.

**Bangla toggle.** Language is the first onboarding choice. In Settings › Language & region it applies instantly with no Save button, sets `NEXT_LOCALE` and updates the profile `locale`. It is also reachable from search ("language", "ভাষা", "বাংলা"). Digit style (Bangla ০১২ / English 012) is a separate local preference, defaulting to the language's digits.

**Typography.** Load `Hind_Siliguri` or `Noto_Sans_Bengali` through `next/font/google` with `subsets: ['bengali','latin']`, as a CSS variable stacked after Geist in `src/app/layout.tsx`. Under `:lang(bn)`, set body line-height to at least 1.5 (a starting value to test) and turn off letter-spacing and all-caps styles. Bangla labels on the nav and buttons must fit without truncation at 360px.

**Fixes.** Remove `maximumScale: 1` (`layout.tsx:28`). Correct the bn `Dashboard.maturityNoData` string. Enlarge the hide-amounts toggle to 44px (`hide-amounts-toggle.tsx:17-19`). Move `--success` and `--warning` to OKLCH and replace hardcoded chart and `yellow-*` colors with tokens (`globals.css:25-27`, `dashboard-charts.tsx:41-42`, `reports-charts.tsx:76-77`, `notification-center.tsx:12,18`). Merge the duplicate `@layer base` blocks.

**Local wallet and category presets.** Wallet presets are bKash, Nagad, Rocket and Upay. They are stored as `type = 3` accounts with the preset as the name, use generic icons and no brand logos. The categories table already accepts per-user rows (`categories.name`, `icon_key`), so custom categories, such as bazaar, rickshaw/CNG, mobile recharge, rent, house help and Eid shopping, are a UI addition. The local preset list itself is an unsourced suggestion to validate with users.

**Schema notes (per CLAUDE.md).**

| Need | Change | Server (Supabase) | Client (Dexie) |
|---|---|---|---|
| Checklist progress | None (derived from data) | none | none |
| Tour, hint and checklist-dismissed flags, last type and account, digit style | Per-device UI state | none | `localStorage`, or a **new local-only store** in `.version(6).stores({ uiState: 'key' })`, kept out of `syncQueue` (additive, no `.upgrade()` needed) |
| Impulse toggle | Write the existing `tags` field | `tags text[]` is already nullable (`001_mvp_schema.sql:48`) | none |
| Custom categories | Insert user rows with `isSystem: false` | existing table, no new column | none (non-indexed fields need no version bump) |
| Snooze on Upcoming items (phase 3) | `snoozed_until date` **nullable** in a new `013_…sql` | nullable column | optional field on `PlannedPayment`, no index |
| Cross-device "tour seen" (optional, later) | `ui_prefs jsonb` **nullable** on `user_profiles` | nullable column | optional field |

### 9. Prioritized roadmap

| Phase | Item | Primary files / routes | Why now |
|---|---|---|---|
| **P0: fixes (days)** | Re-enable pinch-zoom; 44px hide-amounts target; active-tab indicator beyond color | `src/app/layout.tsx:28`, `hide-amounts-toggle.tsx`, `bottom-nav.tsx` | Accessibility blockers |
| P0 | Consistent naming (Transactions, Held for others, Debts I owe); bn string fix; remove developer copy | `bottom-nav.tsx:11`, `more/page.tsx`, `messages/*.json` | Cheap; information scent |
| P0 | Empty-state actions everywhere; Budgets uses `EmptyState`; remove "income" from budget picker | `empty-state.tsx` callers, `budgets/page.tsx:388-408` | Teaching surfaces cost almost nothing |
| P0 | Drop the 20,000 income pre-fill; theme gets a "System" option; tokenize colors | `onboarding/page.tsx`, `settings/page.tsx:690-705`, `globals.css`, chart files | Wrong-band budgets; dark-mode bugs |
| **P1: core loop (2–4 wks)** | Quick-add sheet, Undo snackbar, title→category memory, impulse toggle, digit-tolerant amount input | new `quick-add-sheet.tsx`, `transaction-form.tsx`, `amount-input.tsx`, `floating-action-button.tsx` | Entry speed is the retention lever |
| P1 | Accounts screen with wallet presets; onboarding "Where do you keep money?" | new `src/app/(main)/accounts/page.tsx`, `settings/page.tsx:159-221,459-541`, `seed.ts`, `onboarding/page.tsx` | Fixes the ৳0 first dashboard |
| P1 | New nav (Home · Transactions · + · Plan · More), Plan hub, grouped More hub | `bottom-nav.tsx`, new `src/app/(main)/plan/layout.tsx`, `more/page.tsx`, `back-button.tsx` | Findability of 7 buried features |
| P1 | Dashboard reorder with Accounts strip, Recent, merged Upcoming, pace hero | `dashboard/page.tsx` | Home answers "where am I this month?" |
| P1 | Get-started checklist | new `get-started-card.tsx` | Guides setup without a tour |
| P1 | Sync sheet with named failed items, offline styled neutral, row pending glyphs | `sync-badge.tsx`, `unsynced-warning-banner.tsx`, `transactions/page.tsx` | Surfaces the queue-stall risk in CLAUDE.md |
| **P2: discoverability (4–6 wks)** | Global search and command palette with feature registry (en/bn synonyms) | new `feature-registry.ts`, `ui/command.tsx`, `app-shell.tsx` | Fallback path to every feature |
| P2 | Intro tour (4 steps), hint registry, Help & tips page | new `hints.ts`, `src/app/(main)/help/page.tsx`, `data-tour` anchors | Only after P1 fixes the UI underneath |
| P2 | Forms into sheets or full-screen; Settings split into sub-pages | `goals`, `debt`, `loans-given`, `liabilities`, `planned-payments`, `investments`, `settings` pages | Lists become visible; editing happens in place |
| P2 | Transactions search, filters, date grouping, icons, signs | `transactions/page.tsx` | Core list usability |
| P2 | Desktop sidebar and tablet rail; 2-column Home | `app-shell.tsx`, new `sidebar.tsx` | Single phone column on desktop today |
| P2 | `formatMoney` with prefix ৳, lakh grouping, digit setting; Bengali webfont; Budgets month switcher | `src/lib/money.ts`, `use-currency-formatter.ts`, `layout.tsx`, `budgets/page.tsx:89` | Bangla readers currently get fallback fonts |
| **P3: depth (later)** | Calendar view with daily totals; custom categories | `transactions/page.tsx`, category management in Settings | Praised in Realbyte; local relevance |
| P3 | Review queue for due Upcoming items (swipe Pay/Skip, YNAB Card Mode style); snooze field via migration 013 | `planned-payments`, new migration | Turns reminders into one-tap entries |
| P3 | Customize Home; "What's new" dot badges; Paste-SMS parser with editable, versioned templates | `dashboard/page.tsx`, `/help` | Power users; SMS formats are unreliable |

**Measuring success.** Measure activation as **3 or more transactions within 7 days of first open**, and tune N/D against retention cohorts ([Amplitude](https://amplitude.com/blog/time-to-value-drives-user-retention)). Also track median time to first transaction, the checklist start rate, the per-item completion funnel, tour shown, completed and skipped with the step where users drop off, how users discover each feature (nav, search or hint), and zero-result searches. Events must queue offline and never capture amounts, merchants or names. Before P1 ships, run a closed card sort and tree test in English and Bangla ("Where would you record money you're keeping for your brother?") and test the amount keyboard on two or three low-cost Android devices.
