# Competitor Expense-Tracker UX (2025–2026)

> Status note: Plan mode was active during this research run, so these notes could not be saved to the requested path
> `/home/user/finance-os/research_notes/Expense tracker UX redesign/competitor_apps.md`. Copy this file there once plan mode is off.
> Research date: 2026-12-02. 15 tool calls were used. Some fetches failed: the Realbyte help center returned 403, and the mwm.ai YNAB article returned 410.
> Many citations come from search-result summaries rather than full-page fetches. Those claims are marked "(snippet)" and should be checked before being quoted verbatim.

## 1. Primary navigation, home dashboard and quick-add flow per app

### Takeaway
The apps fall into two models:
- **Manual-entry "ledger" apps** (Money Manager by Realbyte, Cashew, Money Lover, Spendee, Wallet) are built around a time-scoped transaction list or calendar, with a fast add button.
- **Sync-first "aggregator" apps** (Monarch, Copilot, PocketGuard, YNAB) are built around a summary dashboard, one hero number (budget left or "Leftover"), and a queue of transactions to review or approve.

finance-os is local-first and BDT, with bKash and Nagad entered by hand, so it sits squarely in the manual-entry model. Entry speed is the make-or-break metric for that model.

### Cited Findings
**YNAB**
- In 2026 the mobile bottom tabs are **Home, Spending, Reflect**. The middle tab was replaced by a new **Spending** tab, and **Help was removed from the bottom nav**. — [YNAB Support: Updates to YNAB](https://support.ynab.com/en_us/updates-to-ynab-S1f4aRLeC.md); [YNAB Support: Spaces in the mobile app](https://support.ynab.com/en_us/spaces-in-the-mobile-app-S1iIZQoqgg.md) (snippet)
- The Spending tab has search with suggested searches, filters, exact-match or phrase search (Android, 18 Feb 2026) and a "Matched" filter (mobile, 16 Sep 2026). Reflect gained an Income vs. Spending report (18 Feb 2026). — [YNAB Support: Updates](https://support.ynab.com/en_us/updates-to-ynab-S1f4aRLeC.md)
- A new transaction-entry screen shipped on iOS (27 May 2026) and Android (8 Jul 2026). It added two options that make credit card payments and transfers easier to enter. Transaction photos were added on 20 Apr 2026. — [YNAB Support: Updates](https://support.ynab.com/en_us/updates-to-ynab-S1f4aRLeC.md)
- **"Card Mode" approvals** (iOS 16 Sep 2026, Android 21 Oct 2026): swipe right to approve and left to skip. The old flow is now called "List Mode". — [YNAB Support: Updates](https://support.ynab.com/en_us/updates-to-ynab-S1f4aRLeC.md)
- A "New Assign Mode" rolled out to new users on iOS and Android on 18 Nov 2026. — [YNAB Support: Updates](https://support.ynab.com/en_us/updates-to-ynab-S1f4aRLeC.md)

**Monarch Money**
- Main sections include **Dashboard, Accounts, Reports**, per screenshot captions. — [Motley Fool review](https://www.fool.com/money/personal-finance/monarch-money-review) (snippet)
- The dashboard is a snapshot of **cash flow, upcoming bills, budget categories, goal progress and net-worth trend**, and each widget is clickable to drill in. — [Monarch reviews via search: Experian](https://www.experian.com/blogs/ask-experian/monarch-money-review); [Penny Hoarder 2026](https://www.thepennyhoarder.com/budgeting/monarch-money-review/) (snippet; exact attribution among these sources is unverified)
- The dashboard is **user-customizable**: a "Customize dashboard" button lets you drag widgets to reorder or remove them. — (snippet from the Monarch review search; source page not individually confirmed) [Rob Berger review](https://robberger.com/monarch-money-review/)

**Copilot Money**
- It is iOS-first and is widely called the best-designed budgeting app for Apple users. It has native widgets, Apple Watch support and Siri Shortcuts. A web version launched in Dec 2025 but lacks the iOS goals tab, cash-flow tab and month/year-in-review. — [Penny Hoarder: Copilot review 2026](https://www.thepennyhoarder.com/budgeting/budgeting-copilot-money-review/); [envelopebudgeting.com review](https://envelopebudgeting.com/articles/copilot-money-review) (snippet)
- There is a **"To Review" section of cards**. The AI categorizer "learns every time you review a transaction", and a correction is applied going forward. — [GOBankingRates review](https://www.gobankingrates.com/reviews/copilot-app/); [App Store release notes](https://apps.apple.com/us/app/id1447330651) (snippet)
- Price: $13/mo or $95/yr. — [Penny Hoarder](https://www.thepennyhoarder.com/budgeting/budgeting-copilot-money-review/) (snippet)

**Money Manager (Realbyte)**
- The home or transactions tab has **swipeable sub-tabs: Daily, Calendar, Weekly, Monthly, Summary**. Tapping a calendar date opens that day's transactions, where you can add a record or memo. — [Realbyte Help: Home tab](https://help.realbyteapps.com/hc/en-us/articles/360043325533-Home-tab) (snippet; the page returned 403 on fetch); [mwm.ai listing](https://mwm.ai/apps/money-manager-expense-budget/560481810) (snippet)
- The calendar uses color-coded indicators, and users praise it for showing daily, weekly and monthly spend. — [App Store listing](https://apps.apple.com/us/app/id560481810) (snippet)
- The free version has ads. Sync is a subscription: US$2.49/mo or $19.99/yr for Data Sync. — [App Store](https://apps.apple.com/us/app/id564730202) (snippet)

**Cashew (open source, Flutter)**
- It has a **customizable home screen layout and widgets**, and you can switch account and currency from the homepage. — [Cashew GitHub README](https://github.com/jameskokoska/Cashew)
- Quick-add flow:
  - A user setting picks whether new transactions default to **expense or income**.
  - **"Custom Titles"**: when you type a title similar to an earlier one, it pops up and auto-assigns the category (title→category memory).
  - **App-link automation**: `/addTransaction` creates a transaction with no UI unless the category is missing, and `/addTransactionRoute` opens the add screen pre-filled.

  — [Cashew GitHub README](https://github.com/jameskokoska/Cashew); [Cashew FAQ](https://cashewapp.web.app/faq.html)
- Transaction types: **upcoming, subscription, repeating, debts (borrowed), credit (lent)**. "Long term loans create a goal", and repayments are recorded as opposite-polarity transactions. You can pay upcoming items when ready, or mark lent money as collected. — [Cashew GitHub README](https://github.com/jameskokoska/Cashew)
- Budgets can use custom periods (daily, weekly, monthly or custom). "Added" budgets let you pick which transactions count toward them. Categories have limits within a budget, and budget history can be viewed. — [Cashew GitHub README](https://github.com/jameskokoska/Cashew)
- Users describe adding transactions as "very simple and quick", and say it isn't a hassle to log right after a purchase. — [r/FlutterDev launch thread, Sep 2023 (via mirror)](https://red.127.pp.ua/r/FlutterDev/comments/16rujs7/a_fully_fledged_budget_and_expense_tracker_built); [Google Play reviews aggregator](https://grand-screen.com/apps/cashew-expense-budget-tracker/reviews/) (snippet)

**Money Lover (Vietnam; strong in SE/South Asia)**
- Features: debts, loans and collections with payment tracking, events, bill reminders, multi-currency, a built-in calculator, and a home-screen widget for logging. Events and recurring items are Premium. — [App Store listing](https://apps.apple.com/us/app/id486312413?l=en-us); [Freedom251 review](https://freedom251.com/apps/money-lover/) (snippet)
- Sources conflict on bank connection. One review says it uses an aggregator API; user reviews say every transaction must be entered manually. This is probably regional. — [Freedom251](https://freedom251.com/apps/money-lover/) vs [App Store reviews](https://apps.apple.com/us/app/id486312413?l=en-us) (snippet)
- A user complaint says the app "has just stopped developing". — [App Store reviews](https://apps.apple.com/us/app/id486312413?l=en-us) (snippet)

**PocketGuard**
- The UI is built around **one number, "Leftover" (safe to spend)**: income minus upcoming bills, recurring expenses and savings goals. — [Penny Hoarder: PocketGuard Review 2026, "A Budgeting App Built Around One Number"](https://www.thepennyhoarder.com/budgeting/pocketguard-review/) (snippet)

**Spendee / Wallet by BudgetBakers**
- Spendee is known for visuals: color-coded categories and wallets, pie charts and trend lines. The free tier is manual entry; Premium (about $2–4/mo) adds bank sync and multiple wallets. — [Guiding Tech: best Android budgeting apps 2026](https://www.guidingtech.com/best-android-apps-for-budgeting-in-2026/) (snippet)
- Wallet is positioned around a deep free tier with full category control for manual-entry users. Premium starts around $5.99/mo or a lifetime fee, and bank sync in some regions, exports and advanced reports need Premium. — [Guiding Tech 2026](https://www.guidingtech.com/best-android-apps-for-budgeting-in-2026/) (snippet)

**Bangladesh / South Asia**
- bKash is a payments super-app, not a tracker. It reports 80M+ verified users, and the press frames it as a personal-finance tool. Its "savings" product is DPS/FDR-style deposits. — [Financial Express BD](https://thefinancialexpress.com.bd/trade/bkash-app-a-nifty-solution-to-manage-personal-finance?amp=true); [TBS News](https://www.tbsnews.net/supplement/how-bkash-app-becomes-part-everyday-lifestyle-millions-1178881); [bKash Savings](https://www.bkash.com/en/products-services/savings) (snippet)
- Local trackers pitch **manual logging of bKash, Nagad and cash in one place** with no auto-sync. Examples: CashMate ("manually log every bKash or Nagad send, receive, and cash-out in seconds"), Pocket Clear, HishabRakhi (3 Product Hunt followers) and "Amar Hishab" (offline-first, voice entry, no ads; a personal project). — [CashMate BD page](https://cashmate-landing-new.pages.dev/bangladesh); [Pocket Clear blog](https://pocketclear.app/blog/expense-tracker-bangladesh.html); [HishabRakhi on Product Hunt](https://www.producthunt.com/products/hishabrakhi) (snippet; all vendor or self-reported)

### Inferences
- The common bottom-nav shape is 4–5 tabs with a center or floating "+" button (Realbyte, Cashew, Money Lover, Spendee all use some form of it). This comes from prior familiarity, not from sources fetched in this run, so verify with screenshots before relying on it. YNAB's 2026 move to **three tabs (Home / Spending / Reflect)**, with Help pushed out of the nav, is a sourced data point showing a trend toward fewer, intent-based tabs.
- **Proposed nav for finance-os** (based on the above): Home · Transactions (list + calendar toggle, like Realbyte's Daily/Calendar/Monthly swipe) · center "+" · Plan (budgets, goals, planned payments) · More (investments, debts/loans, shopping lists, reports, settings). Debts, investments and shopping lists are lower-frequency, which argues for a hub or "More" grid rather than their own tabs.
- Cashew's model of treating **debt/lent, upcoming, subscription and repeating as transaction types** rather than separate modules maps closely onto finance-os's scope of debts/loans and planned payments. It keeps one entry flow for everything.
- **Title→category memory** (Cashew) and **default transaction type** (Cashew) are low-cost entry accelerators that work fully offline. Neither needs bank sync or AI.

### Gaps
- No sources fetched for **Toshl, Goodbudget, Walnut** (India). Their nav and entry flows are uncovered.
- **Tap counts** for quick-add (keypad first vs. category first) were not found in any source, for any app. An app-by-app teardown, for example on screensdesign.com or Mobbin, would be needed.
- Spendee and Wallet nav tab names, and Monarch's mobile bottom tabs, were not confirmed from primary sources.
- PocketGuard's nav structure was not confirmed.

## 2. Onboarding and first-run

### Takeaway
Little detail was found. The clearest signal is YNAB's repeated rework of first-run in 2025–2026: self-paced setup, "First impressions reimagined", and a new Assign Mode for new users only. Its June 2026 mobile redesign reportedly drew a strong backlash from existing users, which points to a real tension between simplifying for newcomers and keeping power users happy.

### Cited Findings
- YNAB published "Set up YNAB at your own pace" and "First impressions reimagined" posts about rebuilding the first-run experience. One release note called it "just the beginning of a better beginning". — [YNAB: Set up at your own pace](https://www.ynab.com/whats-new/set-up-ynab-at-your-own-pace); [YNAB: First impressions reimagined](https://www.ynab.com/whats-new/first-impressions-reimagined) (snippet; pages not fetched, specifics unknown)
- YNAB's new Assign Mode shipped to **new users first** on iOS and Android (18 Nov 2026), and the company states that features roll out in stages. — [YNAB Support: Updates](https://support.ynab.com/en_us/updates-to-ynab-S1f4aRLeC.md)
- A secondary source says YNAB v26.20 (3 Jun 2026) brought a redesigned transaction interface plus in-app promotional pop-ups, and that the iOS rating fell from 2.92 to 1.96. It framed the redesign as simplifying for new users at the expense of power users. — [mwm.ai market-intelligence article](https://mwm.ai/articles/ynab-v26-20-adds-ceo-book-ads-sparks-user-outrage-over-ui-changes-in-june-2026) (snippet only; the page returned **410 Gone** on fetch, so treat as unverified)

### Inferences
- For finance-os, apply YNAB's split between new and existing users: **ship onboarding changes to new installs first**, and never change existing users' entry flow without an opt-out. This matches CLAUDE.md's "old clients must keep working" principle on the data side.
- A self-paced setup (start logging immediately and add accounts later) suits manual-entry users, because there is no bank-link step to anchor a wizard.

### Gaps
- No sourced detail on **sample data, intro tours or setup checklists** for any app. Copilot, Monarch, Cashew and Money Lover onboarding was not researched successfully.
- The specifics of YNAB's 2025 first-run redesign were not obtained (pages not fetched).

## 3. Surfacing secondary features (debts, goals, recurring/subscriptions, reports)

### Takeaway
Aggregator apps put secondary features on the **dashboard as widgets that drill in** (Monarch: upcoming bills, goals, net worth). Manual apps fold them **into the transaction model** (Cashew: debt, lent, upcoming, subscription types; loans create a goal). Reports live in a dedicated tab (YNAB Reflect, Monarch Reports).

### Cited Findings
- Monarch's dashboard surfaces upcoming bills, goal progress and net worth as clickable widgets, and Reports is its own section. — [Motley Fool](https://www.fool.com/money/personal-finance/monarch-money-review); [Experian](https://www.experian.com/blogs/ask-experian/monarch-money-review) (snippet)
- Monarch's Cash Flow report reportedly includes a **Sankey diagram** from income to expenses and savings. This comes only from a third-party video caption and is unverified. — (snippet from the Monarch review search; no primary source fetched)
- YNAB groups reporting under the **Reflect** tab (Income vs. Spending, Feb 2026). Net Worth sharing came to web on 23 Mar 2026. — [YNAB Support: Updates](https://support.ynab.com/en_us/updates-to-ynab-S1f4aRLeC.md)
- Cashew: long-term loans create a goal. Upcoming and lent items get "pay" or "mark collected" actions, and notifications give reminders. — [Cashew GitHub](https://github.com/jameskokoska/Cashew)
- Money Lover puts debts and loans (with payment tracking), events, recurring items and bill reminders in its feature set, with several of them paywalled. — [App Store](https://apps.apple.com/us/app/id486312413?l=en-us); [Freedom251](https://freedom251.com/apps/money-lover/) (snippet)
- Copilot's web app shipped without the goals tab, cash-flow tab and year-in-review. This shows those were separate tabs or surfaces on iOS. — [Penny Hoarder](https://www.thepennyhoarder.com/budgeting/budgeting-copilot-money-review/) (snippet)

### Inferences
- **Pattern to adopt:** an "Upcoming" strip on Home that merges planned payments, debt instalments and subscriptions, each with one-tap "Pay" (which creates the transaction) and "Snooze/Skip" actions. This blends Cashew's "pay when ready" with Monarch's upcoming-bills widget.
- **Pattern to adopt:** link a loan to a goal. Cashew turns a long-term loan into a goal so payoff shows progress; finance-os could render debt payoff with the same progress-ring component as savings goals.
- **Shopping lists** were not found in any researched app, so this is a differentiator. A natural link is converting a checked list into a single split transaction.

### Gaps
- No sources on how **investments** are surfaced in the manual apps.
- Monarch's Sankey report and its recurring/subscriptions screen were not confirmed from primary sources.

## 4. User praise and complaints about usability

### Takeaway
**Praised:**
- Speed of manual entry (Cashew)
- Visual polish (Copilot, Spendee)
- Calendar views of daily spend (Realbyte)
- Customizable dashboards (Monarch)

**Complained about:**
- Paywalled basics (PocketGuard, Money Lover)
- Unintuitive learning curves and backup/restore (Realbyte)
- Lack of device sync (Realbyte free tier)
- Stagnation (Money Lover)
- Disruptive redesigns and ads (YNAB 2026)

### Cited Findings
- Cashew praise: "simple and quick" entry; notes and edits are easier than in other apps. Complaint: no bank sync. — [Google Play reviews aggregator](https://grand-screen.com/apps/cashew-expense-budget-tracker/reviews/); [r/FlutterDev thread](https://red.127.pp.ua/r/FlutterDev/comments/16rujs7/a_fully_fledged_budget_and_expense_tracker_built) (snippet)
- Realbyte: "isn't intuitive and it takes a bit to get used to"; backup restore was confusing; users want cross-device sync. Others praised the calendar and called the UI "clean and modern". — [App Store](https://apps.apple.com/us/app/id560481810) (snippet)
- PocketGuard: the free version is "too limited to be useful", which pushes users to upgrade (Experian, NerdWallet 2025). — [Experian](https://experian.com/blogs/ask-experian/pocketguard-budgeting-app-review/); [NerdWallet](https://www.nerdwallet.com/finance/learn/pocketguard-app-review) (snippet)
- Copilot: "beautiful design, but limited features". — [envelopebudgeting.com](https://envelopebudgeting.com/articles/copilot-money-review) (snippet)
- Money Lover: "stopped developing". User reviews also conflict on whether bank connection works. — [App Store](https://apps.apple.com/us/app/id486312413?l=en-us) (snippet)
- YNAB June 2026: transaction-screen redesign and ads, and a reported iOS rating drop from 2.92 to 1.96. — [mwm.ai](https://mwm.ai/articles/ynab-v26-20-adds-ceo-book-ads-sparks-user-outrage-over-ui-changes-in-june-2026) (unverified; 410 on fetch)
- Monarch: "clean, colorful, thoughtfully designed" and "fairly straightforward to navigate". — [Experian](https://www.experian.com/blogs/ask-experian/monarch-money-review); [NerdWallet](https://www.nerdwallet.com/finance/learn/monarch-money-app-review) (snippet)

### Inferences
Anti-patterns to avoid in finance-os:
1. Changing the core add-transaction screen for existing users without an opt-out (YNAB).
2. Confusing backup and restore (Realbyte). finance-os should make sync status and "last synced" plainly visible.
3. Paywalling core loops.
4. Ads or upsell modals in core flows.

### Gaps
- No Reddit-sourced complaint analysis (r/ynab, r/personalfinance) was fetched.
- No formal UX case studies (Medium or Behance) were retrieved.

## 5. Distinctive, widely praised UI features

### Takeaway
The standout features, all with direct source support except where marked:
- Copilot's **review queue**, which trains categorization
- YNAB's **swipe Card Mode** approvals (2026)
- PocketGuard's single **"Leftover"/safe-to-spend number**
- Realbyte's **calendar view** of spend
- Monarch's **customizable widget dashboard**
- Cashew's **title→category autofill** and **deep-link quick add**

Monarch's Sankey is plausible but **unverified** here.

### Cited Findings
- Copilot To Review cards plus learning categorization. — [GOBankingRates](https://www.gobankingrates.com/reviews/copilot-app/)
- YNAB Card Mode: swipe right to approve, left to skip. — [YNAB Support](https://support.ynab.com/en_us/updates-to-ynab-S1f4aRLeC.md)
- PocketGuard Leftover = income − bills − recurring − savings goals. — [Penny Hoarder](https://www.thepennyhoarder.com/budgeting/pocketguard-review/)
- Realbyte calendar tab with daily totals. — [Realbyte Help](https://help.realbyteapps.com/hc/en-us/articles/360043325533-Home-tab) (snippet)
- Monarch drag-to-customize dashboard. — [Rob Berger](https://robberger.com/monarch-money-review/) (snippet; attribution uncertain)
- Cashew Custom Titles and /addTransaction links. — [Cashew GitHub](https://github.com/jameskokoska/Cashew)

### Inferences
Concrete patterns for a local-first, BDT, manual-entry PWA:
1. **Safe-to-spend hero on Home**: month income (or budgeted amount) − spent − upcoming planned payments − goal contributions. This is PocketGuard's idea computed offline from Dexie data.
2. **Calendar heatmap toggle** on the Transactions tab (Realbyte-style), with tap-a-day to see and add.
3. **Review queue for imported or recurring-generated entries**: planned payments that came due show as swipe cards (approve, skip, edit), borrowing YNAB Card Mode and Copilot To Review. This fits PWA offline use because the queue lives locally.
4. **Entry accelerators**: default type, title→category memory, last-used account, and amount-first keypad. finance-os could also add Web Share Target or URL params (`/add?amount=&cat=`) mirroring Cashew's deep links, so Android shortcuts or SMS-forwarding automations can pre-fill. This is relevant for bKash and Nagad SMS, but it is an idea and has not been validated in any source.
5. **Customizable Home widgets** (Monarch, Cashew), with a sensible default order. Let users hide modules they don't use, such as investments or shopping lists.
6. **Wallet types for bKash, Nagad, cash and bank** as first-class accounts, which is how local BD trackers pitch themselves.

### Gaps
- A spending calendar *heatmap* (color intensity by amount), as opposed to Realbyte's color indicators, was not confirmed in any app.
- No source quantified the impact of any of these features, for example on retention or entry time.
