## Why

The manager app signs the manager in but shows only empty indicator cards; US-016
is complete only when she can follow sales from her phone, including when she
has no connection. The portal API now serves the indicators and the churn risks
(backend #22 and #24), and Midnight Radiance 2 became the visual standard on
2026-12-05 (web ADR 0003), so the screens F16 already shipped must move to it
before the Sprint 3 delivery on 2026-12-11 (task #27).

## What Changes

- Início shows the weekly revenue, its comparison with the previous week in
  reais and percent, the overdue customer count, and the at-risk count with the
  high and medium split (US-016, RN-13, RN-17). "Por vendedor" and "Avisos"
  stay in their empty state.
- The at-risk card opens the Risco tab, which lists the customers at high and
  medium risk with customer, seller, band, and main reason.
- Pull to refresh on Início and Risco fetches the data again from the portal
  API (RN-14).
- The four home numbers and their fetch time are stored on the device; without
  a connection, Início shows them with the no-connection banner. The stored
  numbers are deleted whenever the session ends.
- Every screen (sign-in, refusal, start gates, tab bar, Início, Risco, Avisos)
  moves to Midnight Radiance 2 mobile, with Bricolage Grotesque and Inter 800,
  the shared motion module, and reduced motion following the operating system.
- `app.json` moves to the dark theme: splash and Android adaptive icon
  background `#15072B`, `userInterfaceStyle` `"dark"`, light status bar.

**Non-goals:** Avisos content (F17); the "Por vendedor" data; registering a
contact (F27); any API change; storing the risk list on the device; new screens;
changing an existing token value; blur, gradient, or haptics libraries; the F04
`manager-workspace` demo feature.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `manager-home`: the indicator cards show real numbers (MH-02), Risco shows the
  at-risk list (MH-03), and new requirements cover refresh, the offline
  snapshot, its deletion at session end, and the Midnight Radiance 2
  presentation with reduced motion.
- `manager-auth`: sign-in and the start gates follow Midnight Radiance 2 and
  reduced motion, and the app starts on a dark splash.

## Impact

- **User outcome:** the manager sees the week's numbers and the customers at
  risk, refreshes them, and still sees the last numbers offline (US-016).
- **Navigation and deep links:** the at-risk card links to the existing Risco
  tab; no new route or deep link.
- **API contract:** reads `GET /dashboard/weekly-revenue`,
  `GET /dashboard/overdue-customers`, and `GET /churn-risks` as served by the
  backend `main`; no change to them.
- **Environment:** none; no new `EXPO_PUBLIC_*` value.
- **Security and privacy:** the device stores only aggregate numbers and a
  timestamp, in SecureStore on Android and iOS and in `sessionStorage` on web;
  no customer name or personal data. They are deleted at session end.
- **Accessibility:** the numbers, the fetch time, the offline banner, the band,
  and the selected tab are read by TalkBack and VoiceOver; text scales to the
  largest system size; reduced motion shows the same information without
  animation.
- **Native build:** required. `app.json` changes and a font package
  (`@expo-google-fonts/bricolage-grotesque`) is added with
  `pnpm exec expo install`; the pull request declares it.
- **Documentation:** `docs/tasks/f16-manager-indicators/task.md`,
  `docs/changes/f16-manager-indicators.md`, and an ADR for the font dependency.
- **Code:** `src/features/manager-home`, `src/features/manager-auth`,
  `src/shared/components`, a new `src/shared/motion.ts`, `src/services`
  (indicator calls and snapshot storage), `src/providers`, `src/app/(app)`,
  `tailwind.config.js`, `app.json`.
