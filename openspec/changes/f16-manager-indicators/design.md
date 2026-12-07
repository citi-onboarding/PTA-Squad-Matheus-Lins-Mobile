## Context

`f16-manager-access` (archived 2026-12-07) delivered sign-in, the session guard,
and the tabs with empty cards, in Midnight Radiance v1. The portal API on
backend `main` now serves the three reads this change needs, and `DESIGN.md`
is the Midnight Radiance 2 mobile edition (pull request #6), whose v2 roles
already exist as additive keys in `src/styles/tokens.json` (pull request #7,
MW-07). Nothing in `src/` uses the v2 roles, Reanimated, or the v2 fonts yet.

Constraints that shape the approach:

- Only `src/services/http` calls `fetch` (R5); the client already sends the
  Bearer token and ends the session on a 401 that carried it (MA-07).
- The session provider (`src/providers`) ends the session, and providers sit
  below features in the dependency order, so it cannot import a feature.
- The app has no AsyncStorage or NetInfo, and the task forbids a new library
  when Expo already covers the need.
- Reduced motion follows the operating system (`DESIGN.md` review record).

## Goals / Non-Goals

**Goals:**

- The home numbers, the at-risk list, refresh, and the offline snapshot, as
  specified in `manager-home` MH-02, MH-03, and MH-05 to MH-08.
- Every existing screen in Midnight Radiance 2 mobile, with motion that
  degrades to the same information under reduced motion (MH-09, MA-11).
- The dark native configuration in `app.json`.

**Non-Goals:**

- A data cache library or a query library; offline storage of the risk list.
- Changing any existing token value, or adding blur, gradient, or haptics.
- Redesigning the F04 `manager-workspace` demo feature beyond what the shared
  components it uses inherit.

## Decisions

### D1. Indicator reads live in the feature service

`src/features/manager-home/services/indicators-service.ts` calls
`httpClient.get` for `/dashboard/weekly-revenue`,
`/dashboard/overdue-customers`, and `/churn-risks`, and translates them into
the feature's types: `WeeklyIndicators` (revenue total, variation in cents and
percent, overdue count, high and medium counts) and `AtRiskCustomer[]`. The
overdue count is the length of the array; the risk counts come from the
`band` of each item of the default request (high and medium only).

_Rejected:_ a new `src/services/indicators` module. The reads belong to one
feature, and AGENTS.md places feature services inside the feature.

### D2. The snapshot is a storage service the session provider can clear

`src/services/storage/indicator-snapshot.ts` stores one JSON value under a new
key in Expo SecureStore; `indicator-snapshot.web.ts` uses `sessionStorage`,
tolerating its absence during static rendering, like the session token. The
value holds the four numbers and `fetchedAt` (ISO time) with a `version: 1`
field; a value that does not parse or has another version reads as empty.

The session provider deletes the snapshot together with the token in its
single end-of-session path, which already runs on Sair, on a 401 during use,
and on a 401 at start (MH-08).

_Why SecureStore:_ it is installed and native, the value is a few hundred
bytes, under the 2048-byte limit, and it holds no personal data, so no new
dependency, ADR, or native build is needed for storage.
_Rejected:_ `expo-sqlite/kv-store` or `expo-file-system` (a new native
dependency for four numbers); storing in the feature (the provider could not
clear it without importing a feature).

### D3. Two feature hooks, all-or-nothing home fetch

`useWeeklyIndicators` reads the snapshot on mount, shows it while fetching,
and runs the three reads with `Promise.all`. On success it stores the snapshot
and shows the new numbers. On failure it keeps the snapshot and sets the
banner kind from the error: `HttpError.status === 0` is offline, any other
status except 401 is a failure. A 401 needs nothing here: the client already
ends the session, which deletes the snapshot and opens sign-in.

`useAtRiskCustomers` fetches the list with loading, empty, offline, and error
states and keeps nothing on the device.

Each hook exposes `refresh`; Início refreshes its three reads, Risco its list.

_Rejected:_ one shared provider for both tabs. It would save one request but
couple the two screens' loading and refresh states for no visible benefit.

### D4. Formatting in `src/shared/utils`

`formatBRL(cents)` builds `R$ 1.234,56` with grouping by hand (integer
arithmetic, no `Intl`, so Hermes, web, and Jest print the same characters).
`formatSignedBRL` and `formatSignedPercent` prefix `+` or the minus sign
`−` (U+2212); percent keeps one decimal with a comma. `formatTime` and
`formatDateTime` give `HH:mm` and `dd/MM/yyyy HH:mm` in the device local time.

### D5. Fonts

Add `@expo-google-fonts/bricolage-grotesque` (700, 800) with
`pnpm exec expo install`, pinned exactly, and load `Inter_700Bold` and
`Inter_800ExtraBold` from the installed Inter package. `tailwind.config.js`
gains `display` (Bricolage 800), `display-bold` (Bricolage 700), `numeric`
(Inter 800), and `bold` (Inter 700). Manrope stays as a fallback. The new
dependency is recorded in ADR 0002 (licence OFL 1.1, runtime loading through
`expo-font`, native build because the bundled assets change).

### D6. Motion module

`src/shared/motion.ts` converts `tokens.motion` durations once and builds the
`easing.standard` curve. It exports `titleIn` and `rise(index)` (Reanimated
`Keyframe` entrances, index capped at 10, 55 ms step), each with
`.reduceMotion(ReduceMotion.System)`, and `usePressScale(scale)`, which
returns an animated style and press handlers and keeps the scale at 1 when
`useReducedMotion()` is true. Layout animations play on mount only, so a
refetch that keeps the same keys does not replay them.

### D7. Components and screens

The v2 contracts in `DESIGN.md` are applied in `src/shared/components`:
`Button` (pill, press scale), `Input` (`control-v2`, focus ring), `Card`
(`card-compact`, `glass-top`, interactive variant), a new `HeroCard`, `Alert`
as a banner (`banner` radius, `accessibilityRole="alert"`), and a new
`ScreenHeader` (greeting and fetch time, `display-mobile` title, hairline).
Screens: `HomeScreen` and `RiskScreen` with a `ScrollView`,
`RefreshControl` (`tintColor` and `colors` from `primary`), and an
"Atualizar" button. The tab bar uses `glass-bottom`, 48 px targets, and an
active `primary-tint` fill. Amounts and counts use `fontVariant:
["tabular-nums"]`; no `allowFontScaling={false}`, and KPI values set
`maxFontSizeMultiplier={1.6}`.

The at-risk card navigates with `router.navigate("/risk")` from the feature.

### D8. Native configuration

`app.json`: `userInterfaceStyle: "dark"`, `android.adaptiveIcon.backgroundColor`
and the `expo-splash-screen` plugin `backgroundColor` set to `#15072B`.
`AppProviders` renders `<StatusBar style="light" />`. A tooling test reads
`app.json` and compares the colours with `tokens.colors.canvas` (MA-11).

### D9. Tests

- Services and hooks through `@test/mocks/http`, routed by URL with a helper
  that answers the three indicator paths (`test/mocks/indicators.ts`).
- Screens and tabs through `renderAppSignedIn`.
- Reduced motion: Reanimated's `useReducedMotion` is the device boundary; the
  suites spy on it and assert the same texts with it on and off.
- Font scaling and screen readers are checked by hand on the emulator and on
  web (task §6), and recorded with what was not tested.

## Risks / Trade-offs

- **Reanimated under Jest:** layout animations may need the Reanimated test
  setup; if entrances break rendering in Jest, the fix goes into
  `test/setup.ts`, not into the screens.
- **Two requests for the risk data:** Início and Risco each fetch
  `/churn-risks`; the counts and the list can differ for a moment after a
  refresh on one tab. Accepted for independent states (D3).
- **SecureStore size limit:** guarded by storing only numbers; a test asserts
  the stored value holds no customer name.
- **Web storage:** the snapshot lives only as long as the tab, like the
  session; offline web shows no numbers after the tab is closed.
- **Native build:** `app.json` and the font package require a new build; Expo
  Go picks them up, a development build must be rebuilt.
- **Time pressure:** the work fits one day only with one Red, one Green, and
  one Refactor across the change; if it slips, the migration of the existing
  sign-in screens is the part that can move to a follow-up without breaking
  the indicators.
