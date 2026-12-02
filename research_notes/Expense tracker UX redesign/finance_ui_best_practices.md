# Finance PWA UI/UX Best Practices (Mobile-first, Bangladesh / BDT / Bangla)

> NOTE: Plan mode was active, so these notes could not be written to the requested path
> `/home/user/finance-os/research_notes/Expense tracker UX redesign/finance_ui_best_practices.md`.
> Copy this file there verbatim once edits are permitted.
> Research date: 2026-12-02. 15 tool calls. Source dates noted where known.

## 1. Fast transaction entry (keypads, amount-first, defaults, SMS parsing, voice, undo)

### Takeaway
Entry friction is the main documented reason people abandon budgeting apps, so logging must be as quick as possible. Use an amount-first screen with a `type="text" inputmode="decimal"` field (or an in-app keypad) and smart defaults. In a PWA, bKash/Nagad SMS auto-parsing is not practical, so "paste SMS text" is the realistic fallback.

### Cited Findings
- People tend to stop using budgeting apps because entering expenses is hard. — [Lancaster Univ., "Creating and Managing Transactions and Budgets"](https://eprints.lancs.ac.uk/222780/3/Creating_and_Managing_Transactions_and_Budgets-PURE.pdf); related: [Lancaster, "Evaluating Budgeting Apps: Limited Support for Budgeting Compared to Tracking"](https://eprints.lancs.ac.uk/200745/1/Evaluating_Budgeting_Apps_Limited_Support_for_Budgeting_Compared_to_Tracking_.pdf)
- For most numeric inputs, use `<input type="text" inputmode="decimal">` rather than `type="number"`. — [CSS-Tricks](https://css-tricks.com/?p=306387)
- `inputmode="decimal"` is needed for amounts with a decimal point, because the iOS `numeric` keypad has no decimal key. — [codeshack inputmode reference](https://codeshack.io/references/html/inputmode/)
- Sources disagree on Android. CSS-Tricks says both `numeric` and `decimal` bring up the numeric keyboard on Android. Baymard says reliably invoking the numeric keyboard on all Android devices needs `type=number`, which has leading-zero problems in some browsers. — [CSS-Tricks](https://css-tricks.com/?p=306387); contradicted by [Baymard Labs touch keyboard types](https://baymard.com/labs/touch-keyboard-types). Test on real devices.
- `inputmode` changes only the keyboard and does no validation, so still validate (users can paste letters). — [codeshack](https://codeshack.io/references/html/inputmode/); see also [Filament Group, "I Wanted To Type a Number"](https://filamentgroup.com/lab/type-number)
- SMS parsing in BD:
  - Open-source Flutter app Finenzo lists bKash/Nagad SMS parsing as a feature, but its README says parsing "is currently not working as expected" because SMS formats are inconsistent. — [Finenzo (GitHub mirror)](https://gh.r-mj.com/shafisma/Finenzo)
  - Pockito and Exp Tracker (Google Play) read SMS from senders the user picks, and Pockito also has voice entry. — [Pockito](https://play.google.com/store/apps/details?id=com.pockito); [Exp Tracker](https://play.google.com/store/apps/details?id=com.ak.exptracker)
  - finbrain takes pasted SMS or receipt text, with a Bangla example in its listing. — [finbrain](https://play.google.com/store/apps/details?id=com.finbrain.app)
- A BD tracker vendor (Pocket Clear) markets offline use and *manual* logging of bKash/Nagad spending, not SMS reading. — [Pocket Clear blog](https://pocketclear.app/blog/expense-tracker-bangladesh.html) (vendor content)
- Queued offline actions should support **undo** until sent, then switch to "revert". — [Cursa, "Resilient UX: Stale Indicators, Queued Actions…"](https://cursa.app/en/page/resilient-ux-stale-indicators-queued-actions-and-graceful-degradation) (practitioner source)

### Inferences
- A PWA cannot read the SMS inbox. The realistic options are (a) a "Paste SMS" box with regex templates per provider (bKash/Nagad/Rocket/bank), with every parsed field editable, and (b) possibly Android share-target (unverified here). Finenzo's failure suggests the templates must be versioned and fault-tolerant, with fallback to amount-only extraction.
- Amount-first: open the add screen with the amount field focused and a decimal keypad. Default the date to today, the account to the last used, and the category to the most frequent for this time or payee. Show recent categories as one-tap chips.
- Prefer an "Undo" snackbar after saving or deleting over confirmation dialogs. This fits the local-first queue model, since nothing has synced yet.

### Gaps
- No usability data comparing a custom in-app keypad with the native keyboard in finance apps.
- Did not verify Web Share Target API support or bKash's actual SMS formats (Bangla vs English templates).
- No data on Bangla voice entry accuracy (Web Speech API `bn-BD`) for amounts.

## 2. Dashboard design (KPIs, glanceability, chart choice, color for +/−)

### Takeaway
Use bars rather than donuts for comparing categories, and a donut only for part-to-whole with about 5 or fewer slices. Never encode income/expense with red/green alone: add a sign, arrow or icon, or use a blue/orange or pink/green palette. Showing a precise "money left" can *increase* spending, so frame safe-to-spend carefully.

### Cited Findings
- A 2024 *Information Visualization* study: bar charts were more precise than pie or donut charts for **ranking** items, but all chart types were equally accurate for part-to-whole. — [SAGE, Information Visualization 2024](https://journals.sagepub.com/doi/10.1177/14738716241259432)
- Pie or donut only when the point is part-to-whole, with about 5 slices at most. Similar-sized slices are hard to compare. — [Atlassian, "How to choose between a bar chart and pie chart"](https://www.atlassian.com/data/charts/how-to-choose-pie-chart-vs-bar-chart)
- Bars are more precise for comparing parts with each other, and pies are better for judging fractions of the total. — [Nightingale, "Have I resolved the pie chart debate?"](https://nightingaledvs.com/have-i-resolved-the-pie-chart-debate/)
- A 2024 crowdsourced study (300+ participants) found no significant difference in *decisions* made with pie vs bar charts. — [arXiv 2410.04686](https://arxiv.org/html/2410.04686v1)
- **Budget-remaining displays can backfire.** A Think Forward Initiative project (Anastasiya Pocheptsova Ghosh & Liang Huang, Eller College, Univ. of Arizona, ~2021) found that budget-app users regularly checking their remaining budget spent significantly more than budgeted. Memory-only trackers did not overspend. Coverage puts the increase at 26–33%, especially late in the month. Suggested fixes: less precise budget info (ranges), mid-period budget updates, and reminders that leftovers roll over. — [BehavioralEconomics.com, "The budgeting app trap"](https://behavioraleconomics.com/the-budgeting-app-trap-when-spending-information-backfires); [CEPR working paper PDF](https://cepr.org/system/files/2022-08/Dynamic%20Budget%20Monitoring%20-%20When%20Access%20to%20Budget%20Feedback%20Leads%20to%20Increase%20in%20Spending%20-%20Anastasiya%20Pocheptsova%20Ghosh%20&%20Liang%20Huang.pdf); [The Fintech Times](https://thefintechtimes.com/research-finds-budgeting-apps-increase-spending-by-up-to-a-third/). Sample reported as ~350 US consumers in coverage (not verified in paper).
- Color for gains and losses:
  - Futubull added a pink-green scheme tuned for protanopia and deuteranopia. — [Android Developers story: Futubull](https://developer.android.com/stories/apps/futu)
  - Robinhood offers contrast themes and points users to OS color filters. — [Robinhood support](https://robinhood.com/support/articles/accessibility-options)
  - ZipBooks offers a blue/orange mode. — [ZipBooks](https://zipbooks.com/blog/color-accessibility-mode/)
  - Apple's App Store criteria: "differentiate without color alone", using shape and icons. — [Apple App Store Connect Help](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/differentiate-without-color-alone-evaluation-criteria)
- Copilot Money has written on accessible charting. — [Copilot Money, "Accessible charting"](https://www.copilot.money/dispatch/accessible-charting) (not fetched; title only)

### Inferences
- Card hierarchy: (1) a hero card with this month's cash flow (in − out) or safe-to-spend, (2) budget progress bars for the top 3–5 categories, (3) recent transactions, (4) net worth and trends further down.
- Given the TFI finding, show safe-to-spend as a per-day pace ("~৳850/day for 9 days"), a range, or a pace indicator ("on track / ahead") rather than a large exact remaining number. Mention rollover.
- Category spend: a horizontal bar list sorted descending, with Bangla category labels and amounts, handles long Bangla labels better than donut legends. Use a donut only for a few top-level groups.
- Money sign convention: a "−" or "+" sign and an arrow or icon in addition to color. Use a neutral color for expenses (they are normal, not "bad") and color only for anomalies or overspend.

### Gaps
- No NN/g article on dashboards or pie charts surfaced. No primary research on calendar heatmaps or treemaps in consumer finance apps.
- No published evidence comparing "safe-to-spend" with "remaining budget" framing specifically.

## 3. Behavioural design (nudges, streaks, insights, avoiding shame, goals)

### Takeaway
The evidence is thin. The strongest finding is that budget feedback can *backfire* (see §2), and entry friction drives churn. Shame-free, forward-looking framing and low-effort logging are the safe defaults. Streak and gamification claims in vendor blogs are unverified.

### Cited Findings
- Financial Health Network behavioral design guide (Dec 2023) on spending tools: integrating behavioral science into product design can be effective and low-cost. Covers spending aids, balance tracking and budgeting. — [FHN BE Guide: Tools to Manage Spending 2023](https://finhealthnetwork.org/wp-content/uploads/2023/12/BE-Guide-Tools-to-Manage-Spending-2023.pdf)
- Filene research: shoddy-looking or poorly functioning fintech apps erode trust in the institution. — via [Univ. of Illinois blog, "Making Cents of Money"](https://blogs.illinois.edu/view/7550/1699717670) (secondary)
- Vendor claims like "small reinforcements increase habit retention by up to 80%" are **unsourced**. — [dev.to post](https://dev.to/jamespatterson25/how-to-build-a-budgeting-app-that-actually-changes-behavior-4ko4) (do not use as evidence)
- Remaining-budget nudges can drive overspend; mitigations are ranges, mid-period adjustment and rollover reminders. — [BehavioralEconomics.com](https://behavioraleconomics.com/the-budgeting-app-trap-when-spending-information-backfires)

### Inferences
- Celebrate logging consistency ("logged 5 days this week") rather than spending outcomes. Avoid red "over budget!" alarms. Use neutral wording like "Food is ৳1,200 above plan — adjust plan?" with an action.
- Goal visualization: a progress bar or ring with absolute amounts and an ETA at the current pace. Allow editing goals without penalty.
- If streaks are used, make them forgiving (missed days don't reset everything), since the main risk is abandonment.

### Gaps
- No peer-reviewed study found on shame or guilt framing in personal finance apps, or on streaks' effect on finance-app retention.
- No Bangladesh-specific behavioural research found.

## 4. Trust & privacy cues for local-first/offline (sync status, offline banners, conflicts)

### Takeaway
Show distinct states (offline, syncing, failed, synced) in plain language. Never style "offline" as an error. Reassure users they can keep working, and mark pending items inline with a screen-level "N changes pending" count.

### Cited Findings
- Google Open Health Stack "Design Guidelines for Offline & Sync":
  - Four states: offline, actively syncing, sync failed, sync complete.
  - Show the status bar only on screens whose data is affected.
  - A sync failure caused by being offline should show as "offline", not "error". Don't style connectivity status like an error.
  - Reassure users they can complete tasks offline.
  - [Google OHS offline-sync guideline](https://developers.google.com/open-health-stack/design/offline-sync-guideline)
- web.dev offline UX guidelines: avoid technical jargon in status messages and keep the user informed of state. — [web.dev, Offline UX design guidelines](https://web.dev/articles/offline-ux-design-guidelines)
- Layered model: a global indicator (e.g. "Offline"), an inline pending marker on changed items (e.g. a clock icon), and a screen-level row ("3 changes pending") that expands to details. Undo until sent, then "revert". — [Cursa, Resilient UX](https://cursa.app/en/page/resilient-ux-stale-indicators-queued-actions-and-graceful-degradation) (practitioner)
- Persistent header badge (online/offline/syncing), toasts on state change, non-blocking staleness warnings. — [GeekyAnts CX book ch. 47](https://customer-experience.geekyants.com/book/it_services/chapter_47.md) (consultancy)

### Inferences
- For finance-os (Dexie + Supabase queue): a small cloud icon in the header with states. Each unsynced transaction gets a subtle clock glyph. A sync-failed state names the record and offers "Retry / View details". Show "Last synced 10:42" in Settings and Account.
- Conflicts: for a single-user, multi-device app, prefer automatic last-write-wins per field with an "Edited on another device" note, and a review screen for true conflicts. This links to CLAUDE.md's risk of the sync queue stalling: surface stalled items to the user rather than failing silently.
- Privacy cue: state plainly "Your data is stored on this device and backed up to your account", plus an export option.

### Gaps
- No authoritative source on conflict-resolution UI wording for consumer finance specifically.

## 5. Localization for Bangladesh (৳, lakh/crore, Bangla numerals, fonts, payment methods, categories)

### Takeaway
`Intl.NumberFormat('bn-BD')` (CLDR 48) already gives lakh/crore grouping with Bangla digits, but places ৳ **after** the number (`১,২৩,৪৫,৬৭৮.৫০৳`). Use `bn-BD-u-nu-latn` for Latin digits with lakh grouping. `en-BD` uses Western grouping (12,345,678) and "BDT". Payment methods must include bKash, Nagad, Rocket and cash. Note that Nagad data has been missing from Bangladesh Bank stats since March 2025.

### Cited Findings
- **Local test (reproducible)** with Node 22.23.5 `Intl`, ICU 78.3, CLDR 48.0, formatting 12345678.5:
  - `bn-BD` decimal → `১,২৩,৪৫,৬৭৮.৫`; currency BDT → `১,২৩,৪৫,৬৭৮.৫০৳`; −1500 narrowSymbol → `-১,৫০০.০০৳`; accounting → `(১,৫০০.০০৳)`; compact → `১.২ কো` (কোটি/crore). Default numbering system: `beng`.
  - `bn-BD-u-nu-latn` → `1,23,45,678.5` / `1,23,45,678.50৳` (Latin digits, lakh grouping, suffix ৳).
  - `en-BD` → `12,345,678.5` / `BDT 12,345,678.50` / narrowSymbol `-৳1,500.00` (Western grouping, prefix).
  - `en-IN` → `1,23,45,678.5` / compact `1.2Cr`. `bn-IN` → `৳১,২৩,৪৫,৬৭৮.৫০` (prefix ৳).
  - Date: `bn-BD` dateStyle full → `বুধবার, ২ ডিসেম্বর, ২০২৬`.
  - Source: local `node -e` run in this session (not a URL).
- CLDR Bengali number verification chart shows lakh/crore grouping such as ১,০০,০০,০০০ with Bengali digits. — [Unicode CLDR 48 numbers chart: bn](https://unicode.org/cldr/charts/48/verify/numbers/bn.html)
- CLDR TR35: patterns support primary and secondary grouping sizes (e.g. "12,34,56,789"), the mechanism behind `#,##,##0`. — [UTS #35 Numbers](https://www.unicode.org/reports/tr35/tr35-78/tr35-numbers.html); [CLDR number & currency patterns](https://cldr.unicode.org/translation/number-currency-formats/number-and-currency-patterns)
- bn_BD's parent is `bn`, and it overrides only the currency symbol. — [LocalePlanet ICU bn-BD](https://www.localeplanet.com/icu/bn-BD/index.html)
- Bengali plural rule: `i = 0 or n = 1` → "one"; Mozilla aligned bn-BD/bn-IN. — [Mozilla bug 1433739](https://bugzilla.mozilla.org/show_bug.cgi?id=1433739)
- MFS market:
  - MFS accounts were 239.3M in Jan 2025, up from 219.12M in Jan 2024. These are registered wallets, more than the population because of multiple wallets. — [The Financial Express](https://thefinancialexpress.com.bd/economy/bangladesh-mfs-accounts-surge-by-20-million-in-a-year-transactions-up-32pc); [Future Startup, May 2025](https://futurestartup.com/2025/05/06/the-state-of-mobile-financial-services-mfs-industry-in-bangladesh/)
  - Nagad has not reported data to Bangladesh Bank since March 2025, so national totals are incomplete. — [The Financial Express, Jul 2025](https://thefinancialexpress.com.bd/economy/bangladesh/mfs-growth-slows-amid-data-gaps-dip-in-remittances)
  - MFS transactions were 678.63M in Oct 2025, +5.3% month-on-month. — [The Financial Express, Oct 2025](https://thefinancialexpress.com.bd/economy/bangladesh/mfs-transactions-maintain-rising-trend-in-oct-25)
  - Company-claimed active users: bKash 4.20 crore, Nagad 2.82 crore (company claims, not BB data). — [The Daily Star, "Tk 6,000cr moves daily…"](https://www.thedailystar.net/business/news/tk-6000cr-moves-daily-not-every-wallet-winning-4220811)
  - Market share as of Dec 2022 (dated): bKash 39.9%, Nagad 18.1%, Rocket 11.7%. — via [Future Startup](https://futurestartup.com/2025/05/06/the-state-of-mobile-financial-services-mfs-industry-in-bangladesh/) (secondary)
- Fonts:
  - Hind Siliguri was designed for UI, with Bengali and Latin scaled to match. Publisher claims it is legible (not measured). — [Fontsource: Hind Siliguri](https://fontsource.org/fonts/hind-siliguri/about)
  - Noto Sans Bengali is open-licensed. — [Adobe Fonts: Noto Sans Bengali](https://fonts.adobe.com/fonts/noto-sans-bengali)
  - W3C lists baselines and line height as open Bengali web-layout topics, with no numeric recommendations. — [W3C Bengali Gap Analysis](https://www.w3.org/TR/beng-gap); [W3C Bengali Layout Requirements (2024)](https://www.w3.org/TR/2024/DNOTE-beng-lreq-20240920/)

### Inferences
- Implement one `formatMoney(amount, {locale, digits: 'beng'|'latn'})` built on `Intl.NumberFormat` rather than hand-rolled lakh logic. Expose a user setting for "Bangla digits / English digits".
- ৳ placement: CLDR bn-BD puts ৳ after the number, but many BD apps and receipts put ৳ before it (common practice, unverified here). Decide deliberately. A custom pattern via `formatToParts()` lets you put ৳ first while keeping lakh grouping.
- Amount *input* must accept Bangla digits (০–৯) and Latin digits and normalize them before parsing. Mobile Bangla keyboards may emit Bengali digits.
- Use the compact form (`১.২ কো`, `1.2Cr`) for chart axes and small cards, and full form elsewhere.
- Bangla text has tall conjuncts and matras. Give Bangla line-height more room than Latin (e.g. ≥1.5 for body) and test both fonts. Avoid all-caps or letter-spacing styles carried over from Latin.
- Default accounts and payment methods: Cash (নগদ টাকা), bKash, Nagad, Rocket, Upay, bank account, debit/credit card. Use generic icons or text, not brand logos, unless brand permission is confirmed.
- Candidate local categories (inference, not sourced): বাজার (groceries/bazaar), rickshaw/CNG/Pathao/Uber transport, mobile recharge/flexiload, utility bills (DESCO/DPDC electricity, gas, WASA water), house rent, house help (bua), education/tuition, medical, family support, Eid/festival shopping, zakat/donations, remittance received.

### Gaps
- Could not confirm the most common ৳ position in BD consumer apps (bKash app screenshots not examined).
- No head-to-head readability study of Hind Siliguri vs Noto Sans Bengali.
- No reliable source for a standard list of BD spending categories.
- Upay market share and 2025 market-share figures not found.

## 6. Accessibility (contrast, touch targets, dynamic type, dark mode)

### Takeaway
WCAG 2.2 AA requires a 24×24 CSS px target minimum (or spacing). Platform guidelines recommend larger sizes (44pt iOS / 48dp Android, not verified this session), and finance apps should aim for those. Never rely on color alone.

### Cited Findings
- WCAG 2.2 SC 2.5.8 Target Size (Minimum), AA:
  - Targets must be at least 24×24 CSS px, or pass the spacing test: a 24px-diameter circle centered on each target must not intersect another target or circle.
  - Inline text links are exempt.
  - SC 2.5.5 (AAA) covers larger targets.
  - [W3C Understanding SC 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html); [Smashing Magazine, Jul 2024](https://smashingmagazine.com/2024/07/getting-bottom-minimum-wcag-conformant-interactive-element-size/)
- axe rule: "All touch targets must be 24px large, or leave sufficient space." — [Deque axe target-size](https://dequeuniversity.com/rules/axe/4.8/target-size)
- Differentiate without color alone. — [Apple App Store Connect Help](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/differentiate-without-color-alone-evaluation-criteria)

### Inferences
- Target ≥44–48px for keypad keys, list rows, chips and the nav bar, using 24px only as a hard floor.
- Use `rem`-based type so browser and OS text-size settings scale, and test Bangla at 200% zoom (WCAG 1.4.4).
- Dark mode: test that income and expense colors keep ≥4.5:1 text contrast and ≥3:1 for non-text in both themes.

### Gaps
- Did not fetch WCAG 2.2 contrast criteria text (1.4.3 4.5:1, 1.4.11 3:1). Known standard values, not re-verified this session.
- Apple HIG 44×44pt and Material 48×48dp figures are from prior knowledge and were not re-fetched.
- No dark-mode-in-finance research found.

## 7. Mobile navigation (bottom tabs, FAB, gestures, bottom sheets vs full-screen)

### Takeaway
Use a bottom nav bar with 3–5 labelled destinations. Bottom sheets suit short tasks (quick add, filters) and need a visible Close button and Back support; never stack them. Longer forms (split transactions, editing budgets) should be full screens.

### Cited Findings
- Navigation bar is for 3–5 destinations at the same hierarchy level. — [Android Developers, Layouts & navigation patterns](https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns); [Compose Navigation bar](https://developer.android.com/develop/ui/compose/components/navigation-bar)
- SAP Fiori (M3-based) says 2–5 destinations; labels can be omitted only for a simplified bar with very recognizable icons. — [SAP Fiori Android M3 navigation bar](https://www.sap.com/design-system/fiori-design-android/v26-4/components/m3-standard-components/navigation-bar/usage)
- Material 1 (pre-M3): with 3 destinations, show icons and labels for all. With 4–5, inactive labels may be hidden. Keep labels short and avoid truncation or wrapping. — [Material (v1) bottom navigation](https://m1.material.io/components/bottom-navigation.html)
- M3 Expressive adds `ShortNavigationBar` (shorter bar with icons and labels). — [Android Compose docs](https://developer.android.com/develop/ui/compose/components/navigation-bar)
- NN/g, Page Laubheimer, Jun 11 2023, bottom sheets:
  - Support the Back button and gesture.
  - Include a visible X or Close button; the grab handle alone is easy to miss and inaccessible.
  - Don't stack sheets.
  - Don't replace page flows with sheets.
  - Use them only for short interactions.
  - "Bottom sheets improve reach" is "largely incorrect".
  - Modal (with scrim) vs non-modal (like Google Maps).
  - [NN/g, Bottom Sheets: Definition and UX Guidelines](https://www.nngroup.com/articles/bottom-sheet/)
- Material: don't open tall bottom sheets full-screen by default. — [Material bottom sheets](https://material.io/components/sheets-bottom)
- eBay Playbook: don't launch a bottom sheet from a bottom sheet; use a full-screen overlay. — [eBay Playbook](https://playbook.ebay.com/design-system/components/bottom-sheet)
- NN/g also covers accidental overlay dismissal, relevant to sheets holding unsaved amounts. — [NN/g, Accidental Overlay Dismissal](https://www.nngroup.com/articles/accidental-overlay-dismissal/) (not fetched)

### Inferences
- Suggested tabs (4 plus a center add): Home (হোম), Transactions (লেনদেন), [+ Add], Budgets (বাজেট), More/Accounts. Always show labels, because Bangla labels aid recognition. Check that Bangla labels fit without truncation at 360px width.
- Quick-add as a modal bottom sheet with amount, category chips and an account chip. "More details" expands to a full screen. Guard against accidental swipe dismissal when an amount has been entered (confirm or keep a draft).
- Swipe-to-delete or edit on rows must have a visible alternative (long-press menu or detail screen) plus an Undo snackbar.

### Gaps
- Did not fetch the current M3 navigation-bar page or Apple HIG tab bar page directly.
- No research found on FAB vs center-tab "add" button performance in finance apps.
