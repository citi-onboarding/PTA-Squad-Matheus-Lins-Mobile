## 1. SDD

- [x] 1.1 Archive `f16-manager-access` after the gates passed, so `manager-home` and `manager-auth` exist in `openspec/specs/` (confirmed by the task owner on 2026-12-07).
- [x] 1.2 Write the task in `docs/tasks/f16-manager-indicators/task.md` with the decisions of 2026-12-07.
- [x] 1.3 Write proposal, `manager-home` and `manager-auth` deltas, and design; run `pnpm exec openspec validate f16-manager-indicators --strict`.
- [x] 1.4 Write ADR 0002 for the Bricolage Grotesque font dependency.
- [x] 1.5 Obtain explicit approval of the specification before starting Red.

## 2. Red

- [x] 2.1 Add test infrastructure: indicator fixtures and a URL-routed `fetch` helper in `test/mocks/indicators.ts`; Reanimated test setup in `test/setup.ts` if needed.
- [x] 2.2 Write the formatting tests in `src/shared/utils` (BRL, signed amount and percent, time, date and time) (D4).
- [x] 2.3 Write the snapshot storage tests, native and web, including corrupt and unknown-version values (MH-07, D2).
- [x] 2.4 Write the session provider tests: the snapshot is deleted on Sair, on a 401 during use, and on a 401 at start (MH-08).
- [x] 2.5 Write the indicators service tests: the three URLs and the translation into counts (MH-02, MH-05).
- [x] 2.6 Write the home tests: numbers, fall, no previous revenue, empty cards, loading, large values, fetch time, refresh, offline and error with and without a snapshot, one failing request, stored data holds no name (MH-02, MH-06, MH-07).
- [x] 2.7 Write the Risco tests: list, seller without a name, empty, loading, offline, error, refresh; the at-risk card opens Risco (MH-03, MH-05, MH-06).
- [x] 2.8 Write the presentation tests: same texts with reduced motion on and off for home, Risco, sign-in, and refusal; offline banner exposed as an alert; no text disables font scaling (MH-09, MA-11).
- [x] 2.9 Write the tooling test that `app.json` uses the dark interface style and `canvas` for the splash and the adaptive icon (MA-11).
- [x] 2.10 Run the narrowest commands (`pnpm test -- <path> -t "<name>"`, `pnpm test:tooling`), confirm each fails on its assertion, and record the evidence.
      Red evidence (2026-12-07), specification approved by the task owner the same day:

- Infrastructure: `test/mocks/indicators.ts` answers `fetch` by path with the backend `main` contract; `test/mocks/reduced-motion.ts` fakes the device setting behind Reanimated's `useReducedMotion` in `test/setup.ts`; `test/tree.ts` gains `visibleTexts` and `textsWithoutFontScaling`.
- `pnpm test:tooling`: the 4 MA-11 native-config tests fail on the assertion (`automatic` is not `dark`, `#F5F5F5` and `#FFFFFF` are not `#15072B`, no `barStyle`); the 25 existing tests pass.
- Fail on the assertion against the existing code: `home-screen.test.tsx` 19 of 22 ("Unable to find … R$ 12.345,67", "Atualizado às 14:32", the banners), `risk-screen.test.tsx` 11 of 13, `home-navigation.test.tsx` 5 of 9 (the at-risk card, the list, MH-08 flows), `manager-home/presentation.test.tsx` 4 of 6 (Início and Risco never show their data).
- Fail on a missing prerequisite, as in the F16 and F04 Red runs: `format.test.ts`, `motion.test.ts`, `indicator-snapshot.test.ts`, `indicator-snapshot.web.test.ts`, `indicators-service.test.ts`, and the 4 MH-08 cases of `session-provider.test.tsx` (`formatBRL is not a function`, `Cannot find module`, `indicatorSnapshot` undefined). The first Green run must turn them into assertion results before any pass is counted.
- Guard tests that pass before Green, because nothing animates yet: `manager-auth/presentation.test.tsx` 3 of 3 and the Avisos cases of `manager-home/presentation.test.tsx`. They keep Green from hiding information behind motion or disabling font scaling.
- A harness defect found and fixed in the new tests: Testing Library 14 `unmount()` is asynchronous; un-awaited, it overlapped `act` scopes and emptied the next render.
- Full run: 10 suites and 69 tests fail, 14 suites and 115 tests pass; every existing suite stays green. `eslint` reports only the unresolved `@/shared/motion`.

- [x] 2.11 Explain Green in Brazilian Portuguese and obtain explicit approval before proceeding.

## 3. Green

- [x] 3.1 Install `@expo-google-fonts/bricolage-grotesque` with `pnpm exec expo install`, pin it exactly; load the fonts and extend `tailwind.config.js` (D5).
- [x] 3.2 Update `app.json` and render the light status bar (D8).
- [x] 3.3 Add `src/shared/motion.ts` and the formatting utilities (D4, D6).
- [x] 3.4 Add the snapshot storage and clear it in the session provider (D2).
- [x] 3.5 Implement the indicators service and the two hooks (D1, D3).
- [x] 3.6 Apply the v2 contracts to the shared components and add `HeroCard` and `ScreenHeader` (D7).
- [x] 3.7 Implement Início and Risco with refresh, banners, and navigation; restyle the tab bar (D7).
- [x] 3.8 Migrate sign-in, the refusal, and the start gates to v2 (MA-11).
- [x] 3.9 Run the narrow tests until green, then `pnpm test`, `pnpm typecheck`, and `pnpm lint`; record the evidence.
      Green evidence (2026-12-07), approved by the task owner the same day:

- `@expo-google-fonts/bricolage-grotesque` installed with `pnpm exec expo install` and pinned to `0.4.1`; Bricolage 700/800 and Inter 700/800 load in `AppProviders`, which also renders `<StatusBar style="light" />`; `app.json` is dark with `#15072B` splash and adaptive icon (`pnpm test:tooling`: 29 of 29 pass).
- The first run turned the prerequisite failures into results: `format`, `motion`, both snapshot stores, the service, and the 4 MH-08 provider cases pass.
- Test infrastructure the screens needed, at the device boundary only: `test/resolver.js` uses Reanimated's Jest resolver (the JavaScript worklet runtime) and gives Gesture Handler its web no-op for the UI-runtime bindings; `test/setup.ts` keeps `__esModule` on the Reanimated mock and replaces the React Native preset's `RefreshControl` mock, which dropped every prop, with one that keeps `onRefresh`.
- One existing contract caught a regression on the way: F04 requires a warning banner without the alert role, so `Alert` gained an explicit `announce` prop, used only by the MH-07 and MH-05 banners, instead of announcing every warning.
- Two React Compiler lint findings fixed: `scale.set()` instead of assigning `.value`, and the Risco hook sets state only in the request callbacks.
- Full run: `pnpm exec jest` 24 suites and 206 tests pass; `pnpm test:tooling` 29 pass; `pnpm typecheck` and `pnpm lint` (`--max-warnings=0`) clean. Jest still prints one "worker process has failed to exit gracefully" notice, left for Refactor to investigate.

- [x] 3.10 Explain Refactor in Brazilian Portuguese and obtain explicit approval before proceeding.

## 4. Refactor

- [x] 4.1 Improve structure without changing behavior: copy constants, shared fixtures, component names, tokens only (R6), accessibility props.
- [x] 4.2 Rerun the affected tests and keep them green.
      Refactor evidence (2026-12-07), approved by the task owner the same day; behaviour unchanged:

- `tailwind.config.js` reads `text-display-mobile` and `text-kpi` from `tokens.typography`, replacing four arbitrary `text-[26px] leading-8` classes (R6).
- `GLASS_SURFACE` is shared by `Card`, `GlassCard`, and the sign-in form; `StatusText` replaces the progress text repeated in Início and Risco; `FetchPhase` lives with `FetchProblem` in `hooks/fetch-state.ts` for both hooks.
- The Jest notice "a worker process has failed to exit gracefully" predates this change: the suite at `ea38e48` prints it too, and `pnpm exec jest --detectOpenHandles` finds no open handle in this branch. Left as is.
- `pnpm exec jest` 24 suites and 206 tests pass; `pnpm test:tooling`, `pnpm typecheck`, and `pnpm lint` clean.

## 5. Consolidation

- [x] 5.1 Run `pnpm format:check`, `pnpm verify` (typecheck, lint, tests, tooling, strict OpenSpec, skills), and `pnpm test:coverage`.
- [x] 5.2 Run `pnpm build` and `pnpm run doctor`, because `app.json` and dependencies changed.

Evidence for 5.1 and 5.2 (2026-12-08, after the section 6 fix):

- `pnpm format:check`: only `.vscode/settings.json` is reported, the developer's untracked editor settings, outside the change.
- `pnpm verify`: exit 0; 24 suites and 207 tests pass, strict OpenSpec 6 of 6, skills check clean. The pre-existing Jest notice "a worker process has failed to exit gracefully" still prints (see section 4).
- `pnpm test:coverage`: the default run died with "process out of memory" on this machine (under 1 GB of free RAM); `pnpm test:coverage --maxWorkers=1` passes 207 of 207 with 95.68 % statements, 91.78 % branches, 93.95 % functions, 97.16 % lines.
- `pnpm build`: exit 0; Android (4026 modules), iOS (4030), and web (3617) bundled and exported to `dist`.
- `pnpm run doctor`: 20 of 20 checks pass.
- [ ] 5.3 Verify by hand on the Android emulator and on web at two widths: manager numbers, Risco, the at-risk card, refresh, airplane mode with and without a snapshot, Sair, seller refused; default and largest font size; reduced motion on; TalkBack; dark splash; long names and large values. Record what was not tested.

Evidence for 5.3, iOS (2026-12-07):

- Device: the developer's iPhone with Expo Go, replacing the Android emulator at the team lead's request; first iOS check of this app. The home Wi-Fi blocked the phone from the API and the bundle, so the computer joined the iPhone's hotspot (`EXPO_PUBLIC_API_URL` pointed at the computer's hotspot address) against the local backend.
- Passed: sign-in, weekly numbers (`R$ 0,00` this week, which is correct because the ERP has no receivable issued since 2026-12-03, and `−R$ 150.191,82 (−100,0%)` against the previous week), 45 overdue, 70 at risk (35 high · 35 medium), Risco list with high and medium bands, the at-risk card, Atualizar and pull to refresh, airplane mode with a snapshot (banner with the fetch time) and without one (Risco asks to retry), recovery after reconnecting, Sair, seller refused, reduced motion, and VoiceOver.
- Known limitation, accepted by the developer: at the largest accessibility font size, the `ScreenHeader` title wraps "Fernanda" mid-word ("Fernand" / "a"). Nothing is clipped, so MH-09 holds; capping display titles was left for later.
- Screenshots: `docs/changes/assets/f16-manager-indicators/ios-01` to `ios-09`.
- Not tested: dark splash and adaptive icon (Expo Go cannot show them; they need a native build), Android, long names and large values beyond the seed data.
  Evidence for 5.3, web (2026-12-08):

- Run with `pnpm exec expo export --platform web` and `pnpm exec expo serve` against the local backend; the dev server (`expo start --web`) stalled on this low-memory machine. Checked at desktop width (1366) and in Chrome's device mode at 360, 393, and 440: sign-in, seller refused, home numbers, Risco, and Avisos.
- Defect found: on Risco the band moves under the customer name whenever the name and the band do not fit on one line (`web-07` at 393, `web-09` at 360), so its position changes from item to item. Fixed through the cycle in section 6.
- Screenshots: `docs/changes/assets/f16-manager-indicators/web-01` to `web-10`.

- [x] 5.4 Write `docs/changes/f16-manager-indicators.md` with the ADR evaluation and evidence; update the ADR index.
- [ ] 5.5 Review the branch against the repository rules and open the pull request to `develop`, declaring the new native build.
- [ ] 5.6 Obtain one approval and green CI.
- [ ] 5.7 After merge: archive the change after explicit confirmation, mark the change summary as shipped, and update the change and ADR indexes.

## 6. Manual-check fix: band position on Risco

- [x] 6.1 Update MH-05: the band sits at the top right at every width, and a long name wraps beside it (scenario "Band position with a long name").
- [x] 6.2 Red: `risk-screen.test.tsx` "keeps the band at the top right while a long name wraps beside it".
- [x] 6.3 Green: the name row never wraps, the name takes the remaining width, the band keeps its size at the top.
- [x] 6.4 Refactor, then check by hand on web at 360 and 393.

Red evidence (2026-12-08):

- `pnpm test -- src/features/manager-home/__tests__/risk-screen.test.tsx -t "keeps the band at the top right"`: 1 failed, 13 skipped. It fails on the assertion `expect(classesOf(row)).not.toContain("flex-wrap")`, received `["flex-row", "flex-wrap", "items-start", "justify-between", "gap-2"]`.
- Jest does not lay out the screen, so the test pins the structure that produces the behavior; the visual check is the manual run in 6.4.

Green evidence (2026-12-08):

- `risk-screen.tsx`: the name row drops `flex-wrap`; the name takes `flex-1` instead of `shrink`; the band gains `shrink-0 self-start`. No text, colour, or data changes.
- `pnpm test -- src/features/manager-home/__tests__/risk-screen.test.tsx`: 1 suite, 14 of 14 pass.

Refactor and manual check (2026-12-08):

- Refactor not needed: three class changes in one element, no duplication, same pattern as the rest of the screen. Agreed with the developer.
- Web rebuilt with `pnpm exec expo export --platform web` and served: at 360, 393, and 440 the band stays at the top right of every item and long names ("Serviços Elétricos Gravatá Ltda", "Materiais Guararapes Ltda" at 360) wrap beside it (`web-11` to `web-13`).

## 7. Review fixes (2026-12-08)

The branch review found six issues. 5.3 stays open: Android, TalkBack, and the dark splash were not checked by hand (iPhone and web only); the pull request declares them as pending.

- [x] 7.1 Update the specifications: MH-03 names the at-risk card "Clientes em risco"; MH-07 treats unreadable stored numbers as absent; MH-08 forbids storing numbers from a fetch that ends after the session; MH-09 lets items that first appear after a refresh enter with the animation (design D6); MA-11 adds the dark page on web.
- [x] 7.2 Red: tests for "Sair during a fetch", "Stored numbers cannot be read", "At-risk card name for screen readers", and "Dark page on web".

Red evidence (2026-12-08):

- `home-navigation.test.tsx` "stores nothing from a fetch the portal answers after Sair": the fake keystore finishes the deletion, the portal answers, and only then the view closes. It fails on `expect(indicatorSnapshot.get()).resolves.toBeNull()`, received the full snapshot (`overdueCount: 7`, `risk: { high: 3, medium: 9 }`), which reproduces the review's finding 1. A first version pressed Atualizar and Sair together and failed on overlapping `act` scopes instead; it now uses the initial fetch as the running one.
- `home-screen.test.tsx` "fetches the numbers when the stored ones cannot be read": the fake keystore rejects the snapshot read. It fails on `findByText("R$ 12.345,67")`; the view stays on "Buscando os números…" and the rejection goes unhandled.
- `home-screen.test.tsx` "is a button named Clientes em risco, without its numbers": fails on `getByRole("button", { name: "Clientes em risco" })`; the card's name is its whole content.
- `manager-auth/__tests__/web-document.test.tsx` "paints the page in canvas before the first view" (moved in Refactor, see 7.4): renders `src/app/+html.tsx` (the server document context is empty outside the server) and fails on `expect(paintsCanvas(html) || paintsCanvas(body)).toBe(true)`.
- The three files together: 4 failed, 31 passed; `eslint` on them is clean.
- [x] 7.3 Green.

Green evidence (2026-12-08):

- `session-provider.tsx`: a session generation, raised at the start of `endLocally` before anything is deleted and exposed as `sessionGeneration()`. `use-weekly-indicators.ts` reads it when a fetch starts and stores the numbers only if it has not changed; the `mounted` guard is gone, since the session, not the view, decides.
- `indicator-snapshot.ts` and `.web.ts`: a read the keystore or the browser refuses returns no snapshot, as a corrupt value already did.
- `GlassCard` gains `label`, used as `accessibilityLabel`; Início passes "Clientes em risco".
- `+html.tsx`: `bg-canvas` on `<html>`, joined with any class the server sends. A first version set it on `<body>` and replaced the server's body class, which `test/__tests__/root-document.test.tsx` caught ("applies server attributes").
- The four Red tests pass; `pnpm exec jest --maxWorkers=1`: 25 suites and 211 tests pass; `pnpm typecheck` and `pnpm lint` clean.
- [x] 7.4 Refactor, rerun the gates, and update the change summary.

Refactor evidence (2026-12-08), behaviour unchanged:

- The MA-11 "Dark page on web" test moved from `src/features/manager-auth/__tests__/web-document.test.tsx` into `test/__tests__/root-document.test.tsx`, next to the other `+html.tsx` tests, so no feature imports `src/app`. It now asserts the server-rendered markup (`<html … class="bg-canvas"`), like its neighbours.
- Mutation check: without `bg-canvas` in `+html.tsx` the moved test fails (1 failed, 3 passed); restored, 4 of 4 pass.
- `pnpm exec jest --maxWorkers=1`: 24 suites and 211 tests pass; `pnpm typecheck` and `pnpm lint` clean.
- Gates rerun at `e704389`: `pnpm verify` exit 0 (211 tests, tooling 29, OpenSpec 6 of 6, skills); `pnpm test:coverage --maxWorkers=1` exit 0 (95.76 % statements, 92.12 % branches); `pnpm build` exit 0, with `<html class="bg-canvas">` in `dist/index.html`; `pnpm run doctor` 20 of 20; `pnpm format:check` reports only `.vscode/settings.json`. The change summary records the review fixes.

## 8. Second review fixes (2026-12-09)

The second branch review found four medium and several minor issues. Scope agreed with the task owner: items 1 to 7 below. The 55 ms cascade step stays without a token (`DESIGN.md` defers it to the token adoption task), and the pre-existing Jest exit notice stays as recorded in section 4. 5.3 stays open for Android.

1. Light tab bar: no dark navigation theme, so the translucent bar blends with React Navigation's light default background.
2. Home header roles inverted: the greeting is the title; "Esta semana" must be the title, with the greeting and fetch time in caption plus " (sem conexão)" offline.
3. A failure to store the snapshot discards numbers that arrived correctly.
4. Tappable elements bounded only by the hairline: the at-risk card, the interactive `Card`, and the secondary `Button`.
5. `HeroCard` off-design: glass fill, primary 30 % border, value in primary.
6. Android pull to refresh without `progressBackgroundColor`.
7. `Input` fill and focus ring off-design.

- [x] 8.1 Update the specifications: MH-06 header line and title, MH-07 "Numbers cannot be stored", MH-09 dark navigation background, tappable boundaries, highlighted revenue, and refresh indicator on Android; MA-11 field fill and focus ring.
- [x] 8.2 Red: one failing test per new or changed scenario; record the evidence.

Red evidence (2026-12-09):

- Test helpers in `test/tree.ts`: `classesOf`, `holdPress`, and `animatedScaleOf`, which reads the press scale from `jestAnimatedStyle`, where Reanimated's Jest runtime keeps the live animated style (a probe on the current `Button` read 0.97).
- `pnpm test -- --maxWorkers=1` on `home-screen`, `risk-screen`, `src/shared/components/__tests__`, and `app-providers`: 15 failed, 61 passed. Each fails on its assertion:
  - header: no `header` named "Esta semana"; "Olá, Fernanda · Atualizado às 14:32" and its " (sem conexão)" form not found (four tests, including the existing server-error test, which now also checks the line);
  - "Numbers cannot be stored": `R$ 12.345,67` not found, the view shows the failure state;
  - tappable boundaries: the at-risk card, the interactive `Card`, and the secondary `Button` receive `border-hairline`, not `border-control-border`;
  - press scale: the at-risk card has no scale (`undefined`, expected 0.98);
  - highlighted revenue: the amount has `text-text`, not `text-primary`; the card is not `bg-glass-top` with `border-primary/30`;
  - refresh indicator on Android, home and Risco: `progressBackgroundColor` is `undefined`, expected `#291256`;
  - focused field: no element is `bg-canvas-secondary` with `border-control-border`.
- `app-providers` "gives navigation the dark canvas as its background" fails on a missing prerequisite ("Couldn't find a theme"), because no theme is provided yet. The route test `home-navigation` "paints navigation in the dark canvas, never the light default" carries the assertion: received backgrounds `["rgb(242, 242, 242)", "rgb(242, 242, 242)", "#1D0B3B8F", …]`, the light default under the translucent tab bar.
- One new test passes before Green as a guard: "greets the manager by first name, without a time, before the first numbers".
- `pnpm typecheck` and `eslint` on the changed tests are clean.
- [x] 8.3 Green.

Green evidence (2026-12-09):

- Dark navigation: `AppProviders` wraps the session in expo-router's `ThemeProvider` with `DarkTheme`, `background` and `card` in `canvas`, `text`, `hairline` borders, and `primary`. `src/app` is unchanged (R1).
- Header: `ScreenHeader` gains `caption` above the title and drops `meta`, used only by Início. Início is titled "Esta semana"; `HOME_COPY.headerLine` builds "Olá, {first name}", " · Atualizado às HH:mm" once numbers exist, and " (sem conexão)" while the problem is offline. `text-caption` reads the `caption` typography token (R6).
- Storage: `useWeeklyIndicators` shows the numbers, then stores them with the failure ignored; the session-generation guard still runs first (MH-08).
- Tappable surfaces: a new `PressableCard` (control border, 0.98 press scale, `active:bg-surface-interactive`) backs the interactive `GlassCard` and `Card`; the secondary `Button` uses `border-control-border`.
- `HeroCard` is `bg-glass-top` with `border-primary/30`; `KpiValue highlighted` draws the revenue in `text-primary`.
- `RefreshControl` on Início and Risco gets `progressBackgroundColor={colors.surface}`.
- `Input`: `bg-canvas-secondary` with `border-control-border`; on focus, a `border-focus` edge and an outer `border-primary-ring` ring, transparent otherwise so the layout does not move.
- Test infrastructure: `renderAppSignedIn` waits for a header line that starts with the greeting, since the fetch time now follows it.
- `pnpm exec jest --maxWorkers=1`: 24 suites and 224 tests pass; `pnpm typecheck`, `pnpm lint`, and `pnpm test:tooling` (29) clean.
- [x] 8.4 Refactor, rerun the gates, and update the change summary, `DESIGN.md` (native configuration and review record), ADR 0002 status, and the pull request text.

Refactor evidence (2026-12-09), behaviour unchanged:

- `midnight.tsx`: `GLASS_SURFACE` and the tappable surface share one `GLASS_BASE`; the tappable surface stays private to the module.
- `session-navigation.test.tsx`: the three waits for "Olá, Fernanda" match the start of the header line, so they no longer depend on the indicator reads failing.
- Documentation: `DESIGN.md` § Native configuration records the applied dark `app.json`, the navigation theme, and the web page; the review record points the fonts at ADR 0002. ADR 0002 stays `proposed`: no dependency approval has been recorded. The change summary lists the second review fixes.
- Gates: `pnpm verify` exit 0 (224 tests, tooling 29, OpenSpec 6 of 6, skills); `pnpm test:coverage --maxWorkers=1` exit 0 (96.57 % statements, 92.73 % branches, 95.45 % functions, 97.81 % lines); `pnpm build` exit 0 (Android 4026, iOS 4030, web 3617 modules); `pnpm format:check` reports only `.vscode/settings.json`. The Jest exit notice still prints in the parallel run only.
- `pnpm run doctor`: 19 of 20. "Check that packages match versions required by installed Expo SDK" now fails on newer SDK 58 patches published after 2026-12-08 (`react-native-screens` ~4.31.0 against 4.30.1, `expo` ~58.1.2 against 58.1.1, `react-native` 0.88.2 against 0.88.1, and four Expo modules). No dependency changed in this section; aligning them is a separate `chore` with its own native build.
- [x] 8.5 Check by hand on web at two widths and, if a native build runs on this machine, on the Android emulator.

Manual check (2026-12-09), web only; Android stays open under 5.3:

- Static export built with `EXPO_PUBLIC_API_URL=http://localhost:3001` (the `.env` still holds an old network address) and served with `pnpm exec expo serve --port 8081`, against the local backend; the task owner checked it in Chrome device mode.
- Passed, with screenshots at 393 (`web-14` to `web-19`): dark tab bar; "Esta semana" title with the greeting and fetch time above it; yellow revenue card; control border on the at-risk card, Atualizar, and the sign-in fields; offline header "(sem conexão)" with the stored numbers and banner; Risco offline. The task owner reports the other width, the focus ring, the press scale, and the largest browser zoom also passed, without screenshots.
- No defect found. Not run: the Android emulator (no native build attempted on this machine).
