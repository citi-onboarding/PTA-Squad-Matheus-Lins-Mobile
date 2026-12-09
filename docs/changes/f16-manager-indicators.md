---
change_id: f16-manager-indicators
date: 2026-12-08
status: in-progress
owners: []
tags:
  [
    f16,
    us-016,
    rn-13,
    rn-14,
    rn-17,
    manager-home,
    manager-auth,
    offline,
    midnight-radiance-2,
  ]
related_adrs: [ADR-0002]
openspec_change: openspec/changes/f16-manager-indicators/
---

# F16 weekly indicators, at-risk list, offline numbers, and Midnight Radiance 2

## Objective

The manager follows the week's sales from her phone, including without a
connection, which completes US-016 (F16, task #27). Every screen F16 already
shipped moves to Midnight Radiance 2 mobile before the Sprint 3 delivery on
2026-12-11.

## Change made

- **Indicator reads.** `src/features/manager-home/services/indicators-service.ts`
  reads `GET /dashboard/weekly-revenue`, `GET /dashboard/overdue-customers`, and
  `GET /churn-risks` through `httpClient` (R5). It translates them into the
  feature's types: the overdue count is the length of the array, and the risk
  counts come from each item's band.
- **Hooks.** `useWeeklyIndicators` shows the stored numbers while it fetches,
  runs the three reads together, and stores the result only when all three
  succeed. `useAtRiskCustomers` fetches the list and keeps nothing on the
  device. Both expose `refresh` and share `FetchPhase` and `FetchProblem` from
  `hooks/fetch-state.ts`.
- **Offline snapshot.** `src/services/storage/indicator-snapshot.ts` keeps the
  four numbers and their fetch time in Expo SecureStore. On web,
  `indicator-snapshot.web.ts` uses `sessionStorage`.
  - The value carries `version: 1`; a value that does not parse or has another
    version reads as empty.
  - The session provider deletes it together with the token in its single
    end-of-session path.
- **Formatting.** `src/shared/utils/format.ts` builds `R$ 1.234,56` with integer
  arithmetic and no `Intl`, so Hermes, web, and Jest print the same characters.
  Signed values use the minus sign `−` (U+2212).
- **Midnight Radiance 2.**
  - `src/shared/motion.ts` holds the entrance keyframes and the press scale.
    Every animation follows the system reduced-motion setting.
  - `src/shared/components` gains `HeroCard`, `GlassCard`, `ScreenHeader`,
    `KpiValue`, `CardTitle`, and `StatusText`, and moves `Button`, `Input`,
    `Card`, and `Alert` to the v2 contracts.
  - `Alert` gained an explicit `announce` prop. Only the MH-05 and MH-07
    banners announce themselves, because F04 forbids the alert role on its
    warning banner.
  - Sign-in, the refusal, the start gates, the tab bar, Início, Risco, and
    Avisos use the new components. `tailwind.config.js` reads
    `text-display-mobile` and `text-kpi` from `tokens.json` (R6).
- **Fonts.** `@expo-google-fonts/bricolage-grotesque` 0.4.1 is installed with
  `pnpm exec expo install` and pinned exactly. Bricolage 700/800 and Inter
  700/800 load in `AppProviders` (ADR 0002).
- **Native configuration.** `app.json` sets `userInterfaceStyle: "dark"`, the
  splash and Android adaptive-icon background `#15072B`, and a light status
  bar. A tooling test compares these colours with `tokens.colors.canvas`.
- **Test infrastructure.**
  - `test/resolver.js` uses Reanimated's Jest resolver and gives Gesture
    Handler its web no-op.
  - `test/setup.ts` replaces the preset's `RefreshControl` mock, which dropped
    every prop.
  - `test/mocks/indicators.ts` answers `fetch` by path with the backend `main`
    contract, and `test/mocks/reduced-motion.ts` fakes the device setting.
- **Fix from the manual check.** On Risco the band moved under long customer
  names at narrow widths. The name row no longer wraps: the name takes the
  remaining width and wraps its own text, and the band keeps its size at the
  top (MH-05, tasks.md §6).
- **Fixes from the branch review** (tasks.md §7; the specifications were
  updated first):
  - **Session end.** The session provider exposes `sessionGeneration()`, raised
    at the start of `endLocally` before anything is deleted. The home hook
    stores numbers only if the generation has not changed since its fetch
    began, so a fetch answered during Sair can no longer store them again
    (MH-08). It replaces a guard that depended on the view being mounted.
  - **Unreadable snapshot.** A read that the keystore or the browser refuses
    returns no snapshot, so Início fetches instead of loading forever (MH-07).
  - **At-risk card name.** `GlassCard` gained `label`; screen readers name the
    card "Clientes em risco", without its numbers (MH-03).
  - **Web page.** `src/app/+html.tsx` puts `bg-canvas` on `<html>`, joined with
    any class the server sends, so the browser's white never shows (MA-11).
  - **Entrance on refresh.** MH-09 now matches design D6: items already shown
    never replay their entrance, and an item that first appears after a
    refresh may enter with it. No code change.
- **Fixes from the second branch review** (tasks.md §8; the specifications
  were updated first):
  - **Dark navigation.** `AppProviders` gives navigation a dark theme with
    `canvas` as background and card, so the translucent tab bar no longer
    blends with React Navigation's light default (MH-09).
  - **Header roles.** Início is titled "Esta semana"; the caption line above
    it reads "Olá, Fernanda · Atualizado às 14:32" and ends with
    " (sem conexão)" while offline. `ScreenHeader` gained `caption` and lost
    `meta` (MH-06). This also removes the mid-word break of the greeting at
    the largest font size.
  - **Storage failure.** The home hook shows the fetched numbers before
    storing them and ignores a storage failure, because the three reads decide
    success (MH-07).
  - **Tappable boundaries.** A shared `PressableCard` bounds tappable cards
    with `control-border` and shrinks them to 0.98 while pressed; the secondary
    `Button` uses `control-border` too (MH-09).
  - **Hero, refresh, input.** The revenue card is glass with a yellow 30 %
    border and a yellow amount; pull to refresh draws on `surface` on Android;
    sign-in fields are `canvas-secondary` with a yellow ring on focus (MH-09,
    MA-11).
  - Left out by agreement with the task owner: the 55 ms cascade step stays
    without a token (`DESIGN.md` defers it to the token adoption task), and
    the Jest exit notice stays as recorded in tasks.md §4.

## Resulting behavior

- **Início:**
  - It shows the weekly revenue in reais (RN-13, RN-17), its comparison with
    the previous week in reais and percent, the overdue customer count, and the
    at-risk count with its high and medium split.
  - "Por vendedor" and "Avisos" keep the empty-state text.
  - With no receivable in the current week, the revenue is `R$ 0,00` and the
    comparison shows the full fall, for example
    `−R$ 150.191,82 (−100,0%) em relação à semana anterior`.
- **At-risk card:** it opens the Risco tab, and screen readers announce it as
  the "Clientes em risco" button.
- **Risco:**
  - Each high- or medium-risk customer shows its name, "Vendedor: " with the
    seller name or code, the band in text ("Risco alto" or "Risco médio"), and
    the main reason, in the API order.
  - The band stays at the top right at every width, and a long name wraps
    beside it.
  - It has its own loading, empty, offline, and error states.
- **Refresh:** pull to refresh and "Atualizar" fetch the data again from the
  portal API (RN-14). While they run, "Buscando no servidor do portal…" shows.
- **Without a connection:**
  - Início shows the last numbers with "Sem conexão. Mostrando os últimos
    números, buscados em dd/MM/yyyy HH:mm." Without stored numbers it asks to
    try again.
  - Risco asks to try again and lists nobody.
  - A server error shows its own message instead of the offline one.
  - If the stored numbers cannot be read on the device, Início fetches the
    numbers as if none were stored.
- **Session end:** Sair, a 401 during use, and a 401 at start delete the stored
  numbers together with the token. A fetch that the portal answers after the
  session began to end stores nothing.
- **Presentation:**
  - Every screen is dark Midnight Radiance 2, and on web the page is dark from
    the first paint.
  - Entrances play once per screen. A refresh never replays them for items
    already shown. With reduced motion on, the same texts and numbers show
    without animation.
  - Text follows the system font size, and the offline banner is announced as
    an alert.

## Impact

- **Native build:** required. This change cannot ship as a JavaScript-only
  update, because `app.json` changes and a font package with bundled assets is
  added. Expo Go picks both up; a development build must be rebuilt.
- **Permissions:** none added.
- **Navigation and deep links:** the at-risk card navigates to the existing
  `/risk` tab. No new route or deep link.
- **API:** reads the three backend `main` endpoints unchanged. No API change.
- **Environment:** no new `EXPO_PUBLIC_*` value.
- **Security and privacy:** the device stores only four aggregate numbers and a
  timestamp. It stores no customer name or personal data, and a test asserts
  that. The numbers are deleted at session end.
- **Platforms:**
  - On web the snapshot lives as long as the tab, like the session, so offline
    web shows no numbers after the tab is closed.
  - Web sign-in still needs `http://localhost:8081` in the backend
    `CORS_ORIGINS` in development.
- **Compatibility:**
  - The shared components changed their look for every consumer, including the
    unrouted F04 `manager-workspace` demonstration feature.
  - No token value changed; the v2 roles were already additive keys.
- **Data consistency:** Início and Risco each fetch `/churn-risks`, so the
  counts and the list can differ for a moment after one tab refreshes
  (design.md, Risks).
- **Rollback:** revert the pull request together with its native build. No
  server data or migration is involved.

## Validations executed

Rerun on 2026-12-09 after the second review fixes (tasks.md §8):
`pnpm verify` exit 0 with 24 suites and 224 tests; `pnpm test:coverage
--maxWorkers=1` exit 0 with 96.57% statements and 92.73% branches; `pnpm
build` exit 0. `pnpm run doctor` reports 19 of 20: newer SDK 58 patch versions
were published after 2026-12-08 (`react-native-screens`, `expo`,
`react-native`, and four Expo modules); no dependency changed, and the
alignment is left to a separate `chore`. The run of 2026-12-08 follows.

Run on 2026-12-08 on branch `feat/f16-manager-indicators` at `e704389`, after
the review fixes. The TDD evidence for each phase is in `tasks.md` §2 to §4, §6,
and §7.

- **`pnpm format:check`:** every tracked file is formatted. The only warning is
  the untracked local `.vscode/settings.json`.
- **`pnpm verify`** exited 0:
  - `tsc --noEmit` and `eslint . --max-warnings=0` passed.
  - `jest`: 24 suites and 211 tests passed. Jest still prints "A worker process
    has failed to exit gracefully", which predates this change (tasks.md §4).
  - `pnpm test:tooling`: 29 tests, 29 passed, 0 failed.
  - `openspec validate --all --strict`: 6 passed, 0 failed.
  - Skills check: 7 `citi-*` and 6 `openspec-*` skills.
- **`pnpm exec openspec validate f16-manager-indicators --strict`:** "Change
  'f16-manager-indicators' is valid".
- **`pnpm test:coverage`:**
  - An earlier default run died with "FATAL ERROR: Zone Allocation failed -
    process out of memory" on the development machine, which had under 1 GB of
    free RAM.
  - `pnpm test:coverage --maxWorkers=1` exited 0: 24 suites and 211 tests;
    95.76% statements, 92.12% branches, 94.03% functions, and 96.93% lines.
- **`pnpm build`** exited 0: Android (4026 modules), iOS (4030 modules), and
  web (3617 modules) bundled and exported to `dist`.
  - `dist/index.html` opens with `<html class="bg-canvas" lang="pt-BR">`, and
    the exported CSS paints `.bg-canvas` as `rgb(21 7 43)`, which is `#15072B`.
- **`pnpm run doctor`:** "20/20 checks passed. No issues detected!"
- **Manual check on iOS:** run by the task owner on their iPhone in Expo Go
  against the local backend with seeded users, at the team lead's request
  instead of the Android emulator. It is the first iOS check of this app.
  - Sign-in ([ios-01](assets/f16-manager-indicators/ios-01-sign-in.jpeg)).
  - Início with the week's numbers
    ([ios-02](assets/f16-manager-indicators/ios-02-home.jpeg)).
  - Risco, high and medium bands
    ([ios-03](assets/f16-manager-indicators/ios-03-risk-high.jpeg),
    [ios-04](assets/f16-manager-indicators/ios-04-risk-medium.jpeg)).
  - Avisos ([ios-05](assets/f16-manager-indicators/ios-05-alerts.jpeg)).
  - Airplane mode with stored numbers
    ([ios-06](assets/f16-manager-indicators/ios-06-home-offline-snapshot.jpeg))
    and on Risco ([ios-07](assets/f16-manager-indicators/ios-07-risk-offline.jpeg)),
    then recovery after reconnecting.
  - Seller refused
    ([ios-08](assets/f16-manager-indicators/ios-08-seller-refused.jpeg)).
  - The at-risk card, Atualizar, pull to refresh, Sair, reduced motion, and
    VoiceOver passed without a screenshot.
  - Largest font size: nothing is clipped, but the greeting breaks "Fernanda"
    mid-word ([ios-09](assets/f16-manager-indicators/ios-09-largest-font-defect.jpeg)).
    Accepted as a known limitation, see Implementation notes.
- **Manual check on web:** run by the task owner in Chrome from
  `pnpm exec expo export --platform web` and `pnpm exec expo serve`.
  - Desktop (1366 px): sign-in, seller refused, Início, Risco, and Avisos
    ([web-01](assets/f16-manager-indicators/web-01-desktop-sign-in.png) to
    [web-05](assets/f16-manager-indicators/web-05-desktop-alerts.png)).
  - Device mode at 393 and 440: Início, Risco, and Avisos
    ([web-06](assets/f16-manager-indicators/web-06-393-home.png),
    [web-08](assets/f16-manager-indicators/web-08-393-alerts.png),
    [web-10](assets/f16-manager-indicators/web-10-440-risk.png)).
  - **Defect found and fixed** with a Red, Green, and Refactor cycle
    (tasks.md §6): the Risco band moved under long names at 393 and 360
    ([web-07](assets/f16-manager-indicators/web-07-393-risk-band-defect.png),
    [web-09](assets/f16-manager-indicators/web-09-360-risk-band-defect.png)).
    After the fix it stays at the top right at 393, 440, and 360
    ([web-11](assets/f16-manager-indicators/web-11-393-risk-fixed.png) to
    [web-13](assets/f16-manager-indicators/web-13-360-risk-fixed.png)).
- **Manual check of the second review fixes on web** (2026-12-09): run by the
  task owner in Chrome device mode from a static export against the local
  backend, with screenshots at 393 px; the task owner reports the same checks
  passed at the other widths.
  - Dark tab bar, "Esta semana" title with "Olá, Fernanda · Atualizado às
    14:54" above it, the yellow revenue card, and the control border on the
    at-risk card and Atualizar ([web-14](assets/f16-manager-indicators/web-14-393-home-second-review.png)).
  - Risco with the control border on Atualizar
    ([web-15](assets/f16-manager-indicators/web-15-393-risk-second-review.png)).
  - Sign-in fields on `canvas-secondary` with the control border
    ([web-16](assets/f16-manager-indicators/web-16-393-sign-in-fields.png)), and the offline sign-in
    banner ([web-17](assets/f16-manager-indicators/web-17-393-sign-in-offline.png)).
  - Offline in DevTools: "Olá, Fernanda · Atualizado às 15:06 (sem conexão)"
    with the stored numbers and the banner
    ([web-18](assets/f16-manager-indicators/web-18-393-home-offline-header.png)), and Risco asking to
    retry ([web-19](assets/f16-manager-indicators/web-19-393-risk-offline.png)).
  - The focus ring, the press scale, and the largest browser zoom were checked
    without a screenshot.
- **Not tested by hand, a point of attention for review.** `tasks.md` 5.3
  stays open because `AGENTS.md` asks for Android and web:
  - Android and TalkBack, because the team lead moved the check to the iPhone.
  - The dark splash and adaptive icon, which Expo Go cannot show without a
    native build.
  - The dark web page before the first view, which is checked in the exported
    markup and CSS above but was not watched in a browser.
  - The review fixes on a device: they are covered by automated tests, and the
    second review fixes were checked by hand on web only.
  - Names and values longer or larger than the seed data. Large values are
    covered by an automated test.

## Related artifacts

- Task: [docs/tasks/f16-manager-indicators/task.md](../tasks/f16-manager-indicators/task.md)
- Proposal: [proposal.md](../../openspec/changes/f16-manager-indicators/proposal.md)
- Specifications:
  [manager-home](../../openspec/changes/f16-manager-indicators/specs/manager-home/spec.md)
  and
  [manager-auth](../../openspec/changes/f16-manager-indicators/specs/manager-auth/spec.md)
- Design: [design.md](../../openspec/changes/f16-manager-indicators/design.md)
- Tasks and TDD evidence:
  [tasks.md](../../openspec/changes/f16-manager-indicators/tasks.md)
- Related ADRs:
  - [ADR 0002](../adr/0002-bricolage-grotesque-font.md) (Bricolage Grotesque
    through Expo Google Fonts), written during planning.
  - [ADR 0001](../adr/0001-midnight-radiance.md) (Midnight Radiance).
- **ADR decision.**
  - The one decision that reached a trigger, the new font dependency, is
    already recorded in ADR 0002, because it introduces a dependency with
    bundled assets and a licence.
  - No further ADR is needed. The change consumes the three backend endpoints
    unchanged, so no data contract moves.
  - The offline snapshot reuses `expo-secure-store` and the token-storage
    pattern that backend ADR 0005 already establishes. It holds no personal
    data and ends with the session, so it adds no new privacy invariant.
  - The remaining choices are local and reversible, and the design records
    them with their alternatives: feature-level service and hooks, two
    independent fetches, hand-built BRL formatting, and the motion module.
  - The section 6 fix is a layout correction on one element.
  - The section 7 fixes stay local and reversible. The session generation
    enforces the existing MH-08 rule inside one provider and one hook, without
    a new boundary or contract.

## Usage

1. Run the backend with seeded users and a churn result. Set
   `EXPO_PUBLIC_API_URL` in `.env` to an address the device can reach, for
   example the computer's LAN address.
2. Run `pnpm exec expo start` and open the app in Expo Go. Sign in with a
   `MANAGER` account.
3. For web on a machine with little memory, prefer
   `pnpm exec expo export --platform web` followed by `pnpm exec expo serve`
   over `expo start --web`.

## Implementation notes

- **Largest font size.** The first iOS check found the greeting, then the
  display title, breaking "Fernand" / "a". The second review moved the
  greeting into the caption line and made "Esta semana" the title, which
  removes that break; a long single word in a display title could still wrap
  mid-word, and capping display titles with `maxFontSizeMultiplier` stays the
  likely follow-up.
- **Press scale in Jest.** Reanimated's Jest runtime keeps the live animated
  style on `jestAnimatedStyle`; `test/tree.ts` `animatedScaleOf` reads it, so
  the 0.98 press scale is asserted without a layout engine.
- **Expo Go on the home Wi-Fi.** The iPhone reached Metro but not the API, and
  the bundle failed to load. The computer's firewall allowed Node. Joining the
  computer to the iPhone's hotspot solved it, which points at the router.
- **Development machine memory.** `expo start --web` stalled, and the default
  coverage run ran out of memory, with under 1 GB of free RAM. The static web
  export and `--maxWorkers=1` worked. CI is not affected.
- **Testing structure, not pixels.** Jest does not lay out the screen, so the
  band-position test pins the row structure that produces the behavior; the
  manual web check is its visual proof.
- **Open items carried from `f16-manager-access`:**
  - The F04 `manager-workspace` demonstration feature is still unrouted.
  - CI still sets the old demo `EXPO_PUBLIC_API_URL`.
