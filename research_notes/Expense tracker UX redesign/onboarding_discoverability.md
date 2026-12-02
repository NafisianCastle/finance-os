# Onboarding, Introduction Tours & Feature Discoverability (applied to a personal finance PWA)

> Status: research done in plan mode (read-only). These notes are meant for
> `/home/user/finance-os/research_notes/Expense tracker UX redesign/onboarding_discoverability.md`
> and should be copied there once edits are allowed. Research date: 2026-12-02.
> Caveat: Chameleon, Appcues, Userpilot and Pendo figures are vendor-reported marketing data, not peer-reviewed research.

## 1. Tours vs. contextual tooltips vs. checklists vs. empty states (length, completion, skipping, deck-of-cards)

### Takeaway
NN/g's position is "skip onboarding where you can": fix the UI first, prefer contextual just-in-time help and teaching empty states, and never use deck-of-cards tutorials to promote features. Vendor data agrees on one thing. Short (3 to 4 step), user-triggered tours with progress indicators finish far more often than long or auto-launched ones, and completion drops off sharply from step 5.

### Cited Findings
**NN/g (qualitative research)**
- Onboarding adds interaction cost and strains memory. NN/g research found deck-of-cards tutorials did not improve task performance. Most mobile apps don't need onboarding. It is justified only when the app needs user info to start, when functionality depends heavily on context, or when key features are unique or unfamiliar. — [NN/g, Mobile-App Onboarding, Jun 21 2020](https://www.nngroup.com/articles/mobile-app-onboarding/)
- Do: test the app without onboarding first, then try design fixes, then prototype onboarding and confirm it helps. Don't promote features at first launch; show help in context once the feature is usable. Don't highlight old or rarely used features, because it trains users to ignore onboarding. Don't put visual customization (themes) in onboarding. Do allow brief, skippable content customization and explain why the data is needed. — [NN/g 2020](https://www.nngroup.com/articles/mobile-app-onboarding/)
- If you use a deck-of-cards tutorial anyway: make Skip highly visible, limit the number of cards, and cover one concept per card. Explaining standard icons wastes users' time. Always offer skip. — [NN/g 2020](https://www.nngroup.com/articles/mobile-app-onboarding/)
- Show feature highlights when they become actionable. Example: a habit tracker surfaces statistics after the user has logged 7 days of data. Treat error messages as teachable moments. Popup tips are less intrusive than full overlays. Use interactive walkthroughs (learn by doing) only for complex or unfamiliar workflows, and keep them brief and skippable. — [NN/g 2020](https://www.nngroup.com/articles/mobile-app-onboarding/)
- Instructional overlays and coach marks: users dismiss them quickly and rarely read them. Showing many hints at once overloads short-term memory because users can't read the overlay and use the app at the same time. Chained tips get dismissed faster and make the app look complicated. Do: one hint per primary or unusual action, shown at the moment it's relevant, with ultra-short text and a visual, styled distinctly from the real UI (users have tried to tap polished overlay icons). Don't: annotate self-explanatory controls. — [NN/g, Instructional Overlays and Coach Marks for Mobile Apps, Feb 16 2014 (older, still the canonical NN/g piece)](https://www.nngroup.com/articles/mobile-instructional-overlay/)
- Empty states: (1) communicate system status, and don't show "no records" while content is still loading; (2) teach in context what will appear there and how to fill it, which is often more effective than forced first-use tutorials; (3) provide a direct pathway such as a Create button, a Learn more link, or a demo-data option. Never leave the area blank. — [NN/g, Designing Empty States, Sep 19 2021](https://www.nngroup.com/articles/empty-state-interface-design/)
- Coach marks obstruct interaction with the very elements they explain. Fix underlying UI issues before adding them. — [UI-Patterns: Coachmarks](https://ui-patterns.com/patterns/coachmarks)

**Chameleon benchmark data (vendor; 550M+ interactions across tours, checklists, launchers, modals, microsurveys)**
- 2025 report: 4-step tours have the highest completion. Completion drops sharply at 5+ steps, and tours longer than 5 steps lose more than half of users. User-triggered or "smart-delay" tours beat fixed-delay tours 2 to 3x. Self-triggered tours double engagement. Progress indicators improve completion by 12%. All of the top 1% of 2024 tours stayed at 5 steps or fewer and were user-initiated or smart-triggered. Average time on tour rose from 132 to 154 s. — [Chameleon Benchmark Report 2025](https://www.chameleon.io/benchmark-report)
- Step-count figures quoted by Chameleon's materials (via search summary; the 2025 page shows them only as a chart): 3 steps = 72%, 4 steps = 74%, 7+ steps = 16%. 2024 report: 5-step tours drop to 21.6%. Average completion of all tours was 33.5% (2024) and 30% (2023 report, 2022 data); the 2019 report said 61%. Definitions and datasets changed between years, so don't compare years directly. Click-triggered tours reached 67% completion. Progress indicators also cut dismissal by 20%. — [Chameleon 2024 report](https://www.chameleon.io/benchmark-report-24); [Chameleon 2023 report](https://www.chameleon.io/benchmark-report-2023); [Chameleon 2019 PDF](https://www.chameleon.io/assets/chameleon-product-tour-benchmarks-report-2019.pdf); [Chameleon blog: 550M data points](https://www.chameleon.io/blog/mastering-product-tours)
- Tours launched from a Launcher (a user-opened help menu) completed at 67%, against 31% for those not launched that way. About 23% of users click within a Launcher, rising to 27% with a Welcome State. Checklist users complete about 5 items per session on average. Embedded (inline) experiences get up to 1.5x more action than pop-ups; recommended copy is 26 words or fewer. — [Chameleon 2025](https://www.chameleon.io/benchmark-report)
- Modals: average dismiss rate 37.5%. Completion by trigger: hover or custom 51%, click 47%, immediately on page load 39%. Text-only modals completed at 44%, text plus image 29%, text plus video 21%. 38% of dismissed modals were closed in under 4 s. — [Chameleon 2025](https://www.chameleon.io/benchmark-report)

**Checklists (Userpilot / Appcues, vendor)**
- Userpilot 2024: average onboarding-checklist completion 19.2%, median 10.1% (188 Userpilot customer companies). FinTech/Insurance was highest at 24.5% and MarTech lowest at 12.5%. — via search summary of [Userpilot checklist benchmark 2024](https://userpilot.com/blog/?p=197841). The direct page returned 404 when fetched, so the numbers are unverified.
- Appcues suggests 60 to 70% checklist completion as a target, says below 50% points to a structural problem, and warns that completion alone doesn't equal successful onboarding: tie it to activation and retention. — [Appcues, onboarding metrics](https://www.appcues.com/blog/app-onboarding-statistics). Note the conflict: the Appcues target sits far above Userpilot's observed average.
- Checklist practices: track engagement per task, run funnel analysis to find drop-off items, watch start and dismiss rates, personalize via a welcome survey, show a progress bar. — [Userpilot](https://userpilot.com/blog/onboarding-checklist-completion-rate-benchmarks/)

### Inferences
- For a BDT expense tracker, a sensible default is no forced tour at first launch. Use (a) a short setup step (currency is already BDT; starting balance or accounts), (b) an empty-state-driven home ("Add your first expense" CTA, optional sample data), (c) a 3 to 5 item "Get started" checklist (add first transaction, set a budget, add an account, enable backup/sync, install the PWA), (d) one-at-a-time contextual hints triggered by the user's state (e.g. show "see your spending breakdown" only after about 5 to 10 transactions exist, mirroring NN/g's 7-days example).
- If there is a tour, cap it at 3 to 4 steps, show a progress indicator ("2 of 4"), keep Skip always visible, and make it replayable from Help or Settings. Self-launched tours outperform auto-launched ones.
- Use inline or embedded hints over modals, and text over video in modals.

### Gaps
- No independent (non-vendor) quantitative benchmark for tour completion was found. All numbers are from tool vendors' own customers, who skew SaaS/B2B.
- Couldn't verify Chameleon's exact 2025 per-step percentages (chart image only). The 3/4/7-step numbers come from a search summary of Chameleon material.
- No Baymard findings specific to app onboarding tours were collected (Baymard focuses on e-commerce).
- No finance-app-specific A/B data on tours vs. no tours was found.

## 2. Progressive disclosure, just-in-time hints, coachmarks, spotlight overlays, "what's new" badges, replayable tours, help entry points

### Takeaway
Show core features first and reveal advanced ones on demand, with at most about 2 levels and strongly labeled paths. Deliver hints one at a time, in context, when the feature becomes actionable. Use announcements and "what's new" only for genuinely new features, and make tours replayable from a persistent help or launcher entry point.

### Cited Findings
- Progressive disclosure: show the core options first and reveal specialized ones on request. It improves learnability, efficiency and error rate. Getting it right means splitting primary from secondary features correctly (using task analysis, field studies and frequency-of-use data, plus usability testing, since analytics hits can reflect mistakes) and making the path to the next level visible and well labeled ("information scent"). More than 2 levels usually gives low usability. Staged disclosure (wizards) works only when steps have little interdependence. — [NN/g, Progressive Disclosure, Jakob Nielsen, Dec 3 2006 (old, still canonical)](https://www.nngroup.com/articles/progressive-disclosure/)
- Hints: one at a time, at the moment of relevance, visually distinct from the UI, never chained. — [NN/g 2014](https://www.nngroup.com/articles/mobile-instructional-overlay/)
- Feature onboarding is appropriate for existing users when truly new features launch. Don't highlight old or rarely used features. — [NN/g 2020](https://www.nngroup.com/articles/mobile-app-onboarding/)
- Release announcements are the leading modal use case (nearly 40%). Modals triggered on hover or click outperform those triggered on page load (51% and 47% vs. 39%). — [Chameleon 2025](https://www.chameleon.io/benchmark-report)
- A persistent help "Launcher" lifts tour completion to 67%, against 31% without it. — [Chameleon 2025](https://www.chameleon.io/benchmark-report)

### Inferences
- "What's new" pattern: a small dot badge on the relevant nav item or feature, cleared on first visit, plus an optional changelog sheet in Settings or Help. No blocking modal on app open.
- Replayable tours: a "Help & tips" entry (in Settings or a "?" icon) listing short per-feature tours ("How budgets work", "Import transactions"). Persist "seen" flags locally (e.g. in Dexie or localStorage). If they sync, CLAUDE.md schema rules apply: new fields must be nullable or defaulted on the Supabase side, and additive on the Dexie side.
- Spotlight overlays: reserve them for a single step in an interactive walkthrough. Allow click-through to the highlighted element so users learn by doing.

### Gaps
- No rigorous study was found on "what's new" badge effectiveness or badge fatigue. Recommendations here are inference.

## 3. Feature discoverability: search/command palette, FAB/speed dial, home widgets, "All features" hub vs. "More" drawer, bottom nav, information scent, card sorting/tree testing

### Takeaway
Visible navigation beats hidden navigation on mobile. Use a labeled bottom bar of 3 to 5 destinations and push the rest into a well-labeled, organized hub rather than an unlabeled junk drawer. Validate the grouping with card sorting and tree testing.

### Cited Findings
- NN/g hidden-navigation study (179 users, 6 sites, desktop and phone). On mobile, the combo-navigation site's navigation was used by 89% of participants, against 44% for a hidden-hamburger site (significant). Time to first navigation use was 24 s vs. 33 s. Recommendations: if there are only 4 to 5 top-level options, make them visible (or use combo navigation that exposes some and collapses the rest); if you must hide navigation, make the menu icon prominent and add a text label. — [NN/g, Jul 24 2016](https://www.nngroup.com/articles/find-navigation-mobile-even-hamburger/)
- With more than 5 options it is hard to fit them in a tab bar at good touch-target sizes. Tab bars are persistent, at the bottom on iOS and mostly the bottom or top on Android. — [NN/g, Mobile Navigation Patterns](https://www.nngroup.com/articles/mobile-navigation-patterns/)
- Material Design: bottom navigation should have 3 to 5 destinations, not more (use a drawer or tabs otherwise). Pair icons with text labels, especially when the icon's meaning isn't obvious. Avoid long labels, because they don't truncate or wrap. — [Material: Bottom navigation](https://m1.material.io/components/bottom-navigation.html)
- A hamburger's main downside is low discoverability, so it's not recommended as primary navigation. — [Smashing Magazine 2017](https://smashingmagazine.com/2017/05/basic-patterns-mobile-navigation)
- Use card sorting to group advanced features. Supplement analytics with observational testing. — [NN/g Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/)
- Pendo 2019 Feature Adoption Report (615 subscriptions): about 80% of features in the average software product are rarely or never used, and 12% of features generate 80% of daily usage volume. — [Pendo press release](https://www.pendo.io/pendo-blog/pendo-data-suggests-29-5-billion-global-cloud-rd-investment-squandered-software-features-go-unused/) (2019, older than the preferred window)

### Inferences
- Finance-app bottom nav (4 or 5 labeled tabs), for example: Home, Transactions, [center Add button], Budgets, More/"All features". Put "Add transaction" as the primary action, as a center tab or FAB. A speed dial (expense / income / transfer) fits the 3 main entry types. Note: the FAB/speed-dial guidance here is inference; no fetched source.
- Replace a junk-drawer "More" with an "All features" hub: grouped, labeled tiles (Planning: budgets, goals; Accounts: accounts, investments; Data: import/export, backup/sync; Settings) plus search at the top.
- A global search / command palette (Cmd/Ctrl+K on desktop, a search field on mobile) that indexes both data (transactions, categories) and features/settings ("export CSV", "change currency") gives users a fallback path to everything.
- Customizable home widgets (cards for balance, budget progress, recent transactions, upcoming bills) put the top 12%-of-features-style high-use items front and center. Keep a sensible default and an "Edit home" entry.
- Validate the nav and hub taxonomy with an open/closed card sort, then a tree test on core tasks ("Find where to set a monthly food budget").

### Gaps
- Couldn't retrieve NN/g's specific stance on "More" tabs; search didn't return it.
- No fetched research on command-palette discoverability or usage rates on mobile.
- No fetched source on FAB/speed-dial best practice (Material 3 FAB pages not fetched), and no sources on customizable-widget adoption rates.
- Tree-testing and card-sorting method guides were not fetched. Standard NN/g method articles exist but weren't retrieved this session.

## 4. Accessibility requirements for tours/overlays

### Takeaway
A tour step that blocks the page is a modal dialog and must follow the WAI-ARIA APG dialog pattern: role="dialog" with aria-modal, an accessible name, focus moved in and trapped, Esc to close, and focus returned to the trigger on close. Non-blocking tooltips should not steal focus or trap it.

### Cited Findings
- WAI-ARIA APG Dialog (Modal): Tab and Shift+Tab cycle within the dialog (wrapping); Escape closes it. On open, focus moves inside the dialog, to the first focusable element or to a static heading with tabindex="-1" for longer content. On close, focus returns to the invoking element. Include a visible close button in the tab order. Use `role="dialog"`, `aria-modal="true"` (only when outside content is truly inert and visually obscured), `aria-labelledby` pointing to the visible title (or `aria-label`), and optionally `aria-describedby` for simple text. — [W3C WAI-ARIA APG, Dialog (Modal) pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- react-joyride documentation says it follows WAI-ARIA guidelines and uses a focus trap for keyboard accessibility. v3 adds touch-device interaction (no double-tap on mobile) and spotlight click-through in scroll containers. — [react-joyride docs: accessibility](https://docs.react-joyride.com/accessibility); [react-joyride README](https://cdn.jsdelivr.net/npm/react-joyride@3.1.0/README.md)
- focus-trap-react's README says it is not officially tested on mobile browsers. — [focus-trap-react](https://libraries.io/npm/focus-trap-react)

### Inferences
- Requirements checklist for any tour implementation: Esc closes and marks the step skipped; "Skip tour" is a real button; focus returns to the trigger; step content is announced (dialog name plus description, or an aria-live polite region for non-modal hints); the "Step 2 of 4" text is read out; spotlight overlays must not hide the focused element; targets at least 44x44 CSS px on touch; respect `prefers-reduced-motion` (turn off spotlight transitions and auto-scroll animation); don't rely on color alone for highlights.
- Reduced motion maps to WCAG 2.3.3 Animation from Interactions (AAA) and general WCAG 2.2 guidance (not fetched this session; verify before citing in the final report).

### Gaps
- No fetched audit comparing the actual a11y quality of driver.js, Shepherd, Intro.js, NextStep or Onborda. Library claims are self-reported.
- WCAG Understanding pages (2.3.3, 2.4.11 Focus Not Obscured, 2.5.8 Target Size) were not fetched.

## 5. React/Next.js tour libraries (license, size, maintenance, mobile)

### Takeaway
For a commercial or closed-source Next.js PWA, the MIT options are react-joyride (React-native API, most used React tour library, v3 adds mobile touch fixes) and driver.js (framework-agnostic, the most-downloaded overall, actively released). Shepherd.js and Intro.js are AGPL-3.0, which needs a commercial license for closed-source use. NextStep is a maintained, Next.js-specific MIT option. Onborda's last publish was December 2024.

### Cited Findings (npm registry and npm downloads API, queried 2026-12-02)
| Library | Latest | License | Last npm publish/modify | Unpacked size | Weekly downloads | React/Next notes |
|---|---|---|---|---|---|---|
| react-joyride | 3.2.0 | MIT | 2026-07-09 | 720 KB | ~2.06M | peer React 16.8 to 19 |
| driver.js | 1.14.0 | MIT | 2026-11-13 | 356 KB | ~3.73M | vanilla JS, no framework dep (repo now under `nilbuild/driver.js`) |
| shepherd.js | 16.0.0 | AGPL-3.0 | 2026-11-11 | 368 KB | ~390K | React wrapper `react-shepherd` 8.0.0 (AGPL, React 18/19) |
| intro.js | 8.7.0 | AGPL-3.0 | 2026-11-20 | 1.06 MB | ~230K | `intro.js-react` wrapper (MIT) last published 2023-05-09, so stale |
| nextstepjs | 2.3.0 | MIT | 2026-07-20 | 108 KB | ~73K | peers: next>=13, react>=18, `motion`>=11 (also supports react-router/Remix) |
| onborda | 1.2.5 | MIT | 2024-12-22 | 479 KB | ~41K | peers: next>=13, framer-motion>=11, @radix-ui/react-portal |
| @reactour/tour | 3.8.0 | MIT | 2025-05-07 | 98 KB | ~273K | React 16 to 19 |

Sources: [npm react-joyride](https://www.npmjs.com/package/react-joyride), [npm driver.js](https://www.npmjs.com/package/driver.js), [npm shepherd.js](https://www.npmjs.com/package/shepherd.js), [npm react-shepherd](https://www.npmjs.com/package/react-shepherd), [npm intro.js](https://www.npmjs.com/package/intro.js), [npm intro.js-react](https://www.npmjs.com/package/intro.js-react), [npm nextstepjs](https://www.npmjs.com/package/nextstepjs), [npm onborda](https://www.npmjs.com/package/onborda), [npm @reactour/tour](https://www.npmjs.com/package/@reactour/tour), [npm downloads API](https://api.npmjs.org/downloads/point/last-week/react-joyride). "Unpacked size" is package size on disk, not the gzipped bundle cost.
- react-joyride v3: touch-device interaction with no double-tap on mobile, and spotlight click-through in scroll containers. — [react-joyride "New in V3"](https://react-joyride.com/docs/new-in-v3)

### Inferences
- Recommendation for finance-os (Next.js, local-first PWA): driver.js (MIT, small, framework-agnostic; call it from a client component with `"use client"` and dynamic import) or react-joyride v3 (declarative React steps, controlled mode for state-driven hints). Avoid Shepherd and Intro.js unless an AGPL-compatible license or a paid commercial license is acceptable. NextStep is fine if you're already on `motion`, but it adds that peer dependency.
- Because hints should be state-triggered (e.g. after the 1st transaction), a small custom "hint registry" (feature id, trigger condition, seen flag) plus a library just for spotlight positioning is more maintainable than one big scripted tour.
- Load the tour library lazily (`next/dynamic`, `ssr:false`) so it doesn't hurt first load of the PWA.

### Gaps
- GitHub stars, open-issue counts and last-commit dates could not be retrieved (GitHub API access is blocked in this session). Maintenance is inferred from npm publish dates only.
- Gzipped bundle sizes (bundlephobia) were not retrieved.
- Intro.js and Shepherd commercial license pricing was not checked.

## 6. Metrics for onboarding success

### Takeaway
Define one activation event tied to retention (for an expense tracker, likely "logged N transactions within the first D days", or first transaction plus first budget) and measure time to value, activation rate, checklist and tour funnel completion, and feature adoption. Treat tour completion as a diagnostic, not a goal.

### Cited Findings
- TTV = time from signup to first value or "aha". Activation = the point a user first experiences core value. Completion metrics measure completion, while activation metrics should predict retention. — [Amplitude, Time to Value](https://amplitude.com/blog/time-to-value-drives-user-retention); [Userpilot, Time to value](https://userpilot.com/blog/time-to-value)
- Userpilot 2024/2025 TTV benchmark (547 SaaS companies): median TTV about 1 day 12 h 23 min. Activation figures conflict across Userpilot articles (19.2% vs. 37.5% average). By vertical, AI/ML reached 54.8% activation and FinTech about 5%, attributed to onboarding complexity and TTV (vendor data, via search summary). — [Userpilot TTV benchmark 2024](https://userpilot.com/blog/time-to-value-benchmark-report-2024); [Userpilot SaaS onboarding benchmarks](https://userpilot.com/blog/saas-onboarding-benchmarks/)
- Amplitude 2025 Product Benchmark: Day-1 activation for top (90th percentile) performers starts around 21% (via search summary). — [Amplitude](https://amplitude.com/blog/time-to-value-drives-user-retention)
- High checklist completion doesn't automatically mean successful onboarding; tie it to downstream activation and retention. — [Appcues](https://www.appcues.com/blog/app-onboarding-statistics)
- Feature adoption: Pendo defines features as tagged UI elements. About 80% are rarely or never used (2019). — [Pendo](https://www.pendo.io/pendo-blog/pendo-data-suggests-29-5-billion-global-cloud-rd-investment-squandered-software-features-go-unused/)

### Inferences
- Suggested metric set for finance-os: (1) Activation: at least 3 transactions logged within 7 days of first open (pick N/D from cohort retention analysis). (2) Time to first transaction (median, from first app open). (3) D1/D7/D30 retention by activated vs. not activated. (4) Checklist: start rate, per-item completion funnel, dismiss rate. (5) Tour/hint: shown, completed, skipped, step of drop-off, replays. (6) Feature adoption: % of active users who used budgets, search, import, etc. within 30 days, and how they discovered it (nav vs. search vs. hint). (7) Search: zero-result queries, which reveal missing features or bad labels.
- Local-first caveat: event logging must work offline and queue for sync, or use a privacy-respecting analytics tool. Avoid capturing amounts or merchant names in analytics.

### Gaps
- The FinTech 5% activation figure is unverified (search summary only) and its definition is unknown.
- No personal-finance-app-specific (consumer, not SaaS) onboarding benchmark was found.
