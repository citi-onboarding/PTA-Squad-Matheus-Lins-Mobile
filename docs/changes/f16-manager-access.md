---
change_id: f16-manager-access
date: 2026-12-01
status: shipped
owners: []
tags: [f16, us-016, us-001, rn-08, rn-14, auth, manager-home]
related_adrs: []
openspec_change: openspec/changes/archive/2026-12-07-f16-manager-access/
---

# F16 manager sign-in, session guard, and home tabs

## Objective

The manager signs in to the app with her portal email and password and reaches
a home screen that holds the structure of the weekly indicators; every other
role is refused (F16, US-016, US-001, RN-08). This is the first F16 delivery;
Sprint 3 fills the indicators with data.

## Change made

- **Session.** Sign-in uses `POST /auth/login`, the stored session is restored
  with `GET /auth/me`, and sign-out uses `POST /auth/logout`, following the
  opaque Bearer session of backend ADR 0005.
  - The session state lives in `src/providers/session-provider.tsx` and the auth
    calls in `src/services/session`. The sign-in feature, the home feature, and
    the route guard all read it without importing each other (R2).
- **Token storage.** `src/services/storage` keeps the token in Expo SecureStore
  on Android and iOS (`session-token.ts`) and in `sessionStorage` on web
  (`session-token.web.ts`).
  - The web store treats a missing `sessionStorage` (static rendering) as "no
    token".
- **HTTP client.** It receives the token and the 401 handling by injection
  (`configureAuth`). A 401 ends the session only for a request that carried the
  stored token, so a wrong password on sign-in is not treated as an expired
  session.
- **Features.**
  - `src/features/manager-auth`: the sign-in screen and its form hook
    (validation and fixed messages), plus a session gate with the loading and
    "Sem conexão" screens.
  - `src/features/manager-home`: the home screen and the empty Risco and Avisos
    screens. Its copy is centralized in `copy.ts`.
  - Both reuse the F04 components, now exported from `@/shared/components`.
- **Routes.** `src/app` declares protected groups with `Stack.Protected`:
  `(auth)/sign-in` without a session and `(app)` with the Início, Risco, Avisos,
  and Sair tabs. The Sair tab signs out from its `tabPress` listener. The F04
  demonstration screen no longer opens at `/`.
- **Environment.** `EXPO_PUBLIC_API_URL` is now required; `.env.example`
  documents the backend root URL.
- **Removed.** The boilerplate feature `src/features/example`. The testing,
  contributing, and architecture guides now point at the F16 tests.
- **Shared component.** The F04 `Input` gained controlled-field props
  (`value`, `onChangeText`, `secureTextEntry`, and keyboard options).

## Resulting behavior

- **Manager signs in:** with portal credentials she sees "Olá, [first name]",
  "Esta semana", and five cards. Each card shows "Os dados aparecerão aqui em
  breve." and no number.
- **Sign-in errors:**
  - Wrong credentials: "E-mail ou senha incorretos".
  - No connection: "Sem conexão. Verifique sua internet e tente novamente."
  - 429: the backend `detail`.
  - Any other failure: "Não foi possível entrar agora. Tente novamente em
    instantes."
  - On every failure the email is kept, the password is cleared, and no token
    is stored.
- **Form validation:** an empty or invalid field sends nothing and shows
  "Informe o e-mail.", "Informe um e-mail válido.", or "Informe a senha.". While
  signing in, "Entrar" reports busy and ignores further presses.
- **Other roles:** Seller, finance, and admin users see "O acesso ao app é só
  para a gerência". Their session is ended on the backend and their token is
  never stored.
- **App start:**
  - With a stored manager session, the home opens without credentials.
  - When the backend rejects the session with 401, the token is deleted and
    sign-in opens.
  - While the session is being checked, a labelled loading state shows.
- **Start offline:** the app shows "Sem conexão" with "Tentar novamente" and
  keeps the session. Retrying restores it once the backend answers.
- **Tabs:**
  - Risco and Avisos open their empty screens.
  - Tabs expose their name and selected state, with the button role on iOS and
    the tab role on Android and web.
- **Sign-out:** Sair deletes the token and returns to sign-in, even offline.
  System back then leaves the app instead of reopening protected content.
- **Any 401 during use** deletes the token and returns to sign-in.

## Impact

- **Native build:** required. `expo-secure-store` 58.0.3 (Expo SDK 58) is a native module, and
  its config plugin is registered in `app.json` with `faceIDPermission: false`.
  This change cannot ship as a JavaScript-only update. The plugin's Android
  backup rules keep SecureStore data out of Auto Backup.
- **Permissions:** none added.
- **Navigation:**
  - New routes: `/sign-in`, `/` (Início), `/risk`, and `/alerts`, plus a
    `/sign-out` route that never renders.
  - `/` now requires a manager session.
  - No deep link is added.
- **API:** consumes the backend F01 auth contract unchanged, at the API root
  (no `/api/v1` prefix).
- **Environment:** `EXPO_PUBLIC_API_URL` must be set. The app throws at start
  without it. The Android emulator uses `http://10.0.2.2:3001`.
- **Platforms:**
  - Web stores the session per tab.
  - Web sign-in needs the Expo Web origin (`http://localhost:8081` in
    development) in the backend `CORS_ORIGINS`. This is a browser rule,
    unrelated to `sessionStorage`; native apps are not subject to it. Locally it
    is a backend `.env` value, so no backend code changes.
  - When CORS blocks the request, the browser reports a network failure, so the
    web app shows "Sem conexão…" even though the internet works.
  - iOS was not verified (Windows).
- **Compatibility:** the removal of `src/features/example` and of the demo API
  fallback is breaking only for code that depended on them. The F04
  `manager-workspace` demonstration feature is no longer routed.
- **Tests:** Jest now maps `.css` imports to an empty module, so route tests can
  load the real root layout.
- **Rollback:** revert the pull request together with its native build. No
  server data or migration is involved.

## Validations executed

Run on 2026-12-01 on branch `feat/f16-manager-login`, after Refactor and after
raising the route-test timeout described in Implementation notes. The web-fix
cycle that followed (tasks.md §6) reran `pnpm verify`: exit 0 with 15 suites and
109 tests.

- **`pnpm format:check`:** all tracked files formatted. The only warning is the
  untracked local `.vscode/settings.json`.
- **`pnpm verify`** exited 0:
  - `tsc --noEmit` passed.
  - `eslint . --max-warnings=0` passed.
  - `jest`: 15 suites and 106 tests passed.
  - Tooling: 21 tests, 21 passed.
  - `openspec validate --all --strict`: 2 passed, 0 failed.
  - Skills check: 7 `citi-*` and 6 `openspec-*` skills.
- **`pnpm test:coverage`** exited 0: 95.91% statements, 90.24% branches, 92.5%
  functions, and 97.7% lines, above the 70/60/70/70 floor.
- **`pnpm exec openspec validate f16-manager-access --strict`:** "Change
  'f16-manager-access' is valid".
- **`pnpm build`:** exported Android, iOS, and web bundles and 12 static web
  routes. The static routes rendered without `sessionStorage`.
- **`pnpm run doctor`:** 20 of 21 checks passed. The failing check lists the same
  six SDK patch mismatches as the F04 baseline. `expo-secure-store` matches the
  SDK.
- **Manual check on Android:** run by the task owner on the `distrilux_pixel6`
  AVD (Pixel 6, Android 15) in Expo Go, against the local backend (`main`
  b19a9f3) with seeded users. Screenshots are cropped to the app area.
  - Airplane mode on sign-in shows the no-connection message
    ([01](assets/f16/01-sign-in-offline.png)).
  - A wrong password shows "E-mail ou senha incorretos"
    ([02](assets/f16/02-sign-in-wrong-credentials.png)).
  - The seller is refused ([03](assets/f16/03-seller-refused.png)).
  - The manager reaches the home ([04](assets/f16/04-manager-home.png)).
  - Risco and Avisos open their empty screens
    ([05](assets/f16/05-risk-tab.png), [06](assets/f16/06-alerts-tab.png)).
  - Sair returns to sign-in, and system back leaves the app.
- **Manual check on web:** run by the task owner in Chrome against the same
  backend, with `CORS_ORIGINS` allowing `http://localhost:8081`.
  - **Mobile width** (iPhone 16, 393 × 852), taken before the web fix:
    - wrong credentials ([07](assets/f16/07-web-mobile-wrong-credentials.png));
    - seller refused ([08](assets/f16/08-web-mobile-seller-refused.png));
    - manager home ([09](assets/f16/09-web-mobile-manager-home.png)).
    - The red toast in 07 comes from the F04 `Alert` icon; the one in 09 is the
      tab-icon defect fixed afterwards.
  - **Desktop width** (1366 px), taken after the fix:
    - wrong credentials
      ([10](assets/f16/10-web-desktop-wrong-credentials.png));
    - seller refused ([11](assets/f16/11-web-desktop-seller-refused.png));
    - manager home ([12](assets/f16/12-web-desktop-manager-home.png));
    - Risco ([13](assets/f16/13-web-desktop-risk-tab.png)) and Avisos
      ([14](assets/f16/14-web-desktop-alerts-tab.png)).
    - No warning toast shows, and Risco and Avisos keep their side margin.
  - **Defects found and fixed** with a Red, Green, and Refactor cycle
    (tasks.md §6):
    - Risco and Avisos lost their side margin on web, because the safe-area
      view's inline padding overrode the classes.
    - The tab icons received `focused`, an invalid DOM attribute.

## Related artifacts

- Task: [docs/tasks/f16-manager-access/task.md](../tasks/f16-manager-access/task.md)
- Proposal: [proposal.md](../../openspec/changes/archive/2026-12-07-f16-manager-access/proposal.md)
- Specifications:
  [manager-auth](../../openspec/changes/archive/2026-12-07-f16-manager-access/specs/manager-auth/spec.md)
  and
  [manager-home](../../openspec/changes/archive/2026-12-07-f16-manager-access/specs/manager-home/spec.md)
- Design: [design.md](../../openspec/changes/archive/2026-12-07-f16-manager-access/design.md)
- Tasks and TDD evidence:
  [tasks.md](../../openspec/changes/archive/2026-12-07-f16-manager-access/tasks.md)
- Related ADRs:
  - Backend ADR 0005 (session authentication) in
    `PTA-Squad-Matheus-Lins-Backend`.
  - [ADR 0001](../adr/0001-midnight-radiance.md) (Midnight Radiance).
- **ADR decision: Not applicable.**
  - The change consumes the backend F01 session contract unchanged.
  - It adds `expo-secure-store`, a first-party Expo SDK module that backend
    ADR 0005 already prescribes for mobile.
  - It keeps the token-storage invariant that ADR 0005 already establishes:
    secure storage on native, `sessionStorage` on web, discard on 401.
  - Its own choices are local and reversible: session state in a provider,
    auth injected into the HTTP client, and `Stack.Protected` for the guard.
    They are recorded in the design with their alternatives.
  - It changes no durable boundary or data contract, introduces no new provider
    or invariant, and settles no recurring disagreement.

## Usage

1. Set `EXPO_PUBLIC_API_URL` in `.env` (for example `http://10.0.2.2:3001` on
   the Android emulator) and run the backend with seeded users.
2. Run `pnpm android`. If the emulator cannot reach Metro on the LAN address,
   run `adb reverse tcp:8081 tcp:8081` and then:

   ```bash
   pnpm exec expo start --localhost --android
   ```

3. Sign in with a `MANAGER` account. Other roles are refused.

## Implementation notes

- **Pending manual checks, a point of attention for review.** These checks
  were not run:
  - a second Android screen size, because only the Pixel 6 profile was tested;
  - Risco and Avisos at web mobile width after the web fix, which was seen only
    at desktop width.
- **F04 `Alert` icon on web.** It passes `accessible={false}` to an SVG, which
  shows a development-only "non-boolean attribute" warning when a sign-in
  error appears. It is left to F04.
- **Sprint 3 risk.** The client ends the session on any 401 for a request that
  carried the stored token. Once several authenticated requests exist, a stale
  request answered after a new sign-in could delete the new token. MA-07 should
  be clarified before Sprint 3.
- **F04 demonstration feature without a route.**
  `src/features/manager-workspace/` is no longer routed. It holds fixture data,
  has no `__tests__`, and shows 0% coverage. Whether to remove it is left to the
  F04 change.
- **Stale references.** `AGENTS.md` and `SETUP.md` no longer describe
  `src/features/example` as present (review follow-up, 2026-12-07).
- **CI configuration, for a separate change:** CI still sets `EXPO_PUBLIC_API_URL` to the old demo URL. This is harmless
  because tests use their own value.
- **Testing Library is asynchronous.** `render`, `fireEvent`, `act`, and
  `renderRouter` must be awaited. Under Expo SDK 58, `renderRouter` returns a
  typed `Promise`, so `renderApp` awaits it directly. Route tests use `renderApp` and
  `renderAppSignedIn` from `test/router.tsx`.
- **Route-test timeout.** The first route test of each file loads every route
  cold: about 8 s alone, and more than 20 s with the whole suite in parallel on
  a memory-starved machine. `ROUTE_TEST_TIMEOUT_MS` is 60 s.
  - While the emulator, Docker, and Metro were running, one run also timed out
    a default 5 s test.
  - Full runs without that load pass consistently.
- **Seed password.** The backend seed sets every initial user's password from
  `SEED_DEFAULT_PASSWORD`; it is never committed.
- **Review follow-up (2026-12-07).**
  - The branch merged `develop` after the Expo SDK 58 upgrade (`expo-sdk-58`);
    `expo-secure-store` moved to 58.0.3 with `pnpm exec expo install`, pinned
    exactly.
  - Route tests now assert in full three scenarios that were only partly
    asserted: MA-04 "Seller is refused" (the home view does not open), MA-07
    "Session ends during use" (sign-in opens), and MH-03 "Início after
    sign-in" (Início is selected). Each was checked against a deliberate
    regression: removing the 401 handler or accepting every role makes the
    matching test fail.
  - iPhone is the reference platform for the manager app (squad decision,
    2026-12-02); acceptance on a physical iPhone through Expo Go is recorded in
    `tasks.md` §7.
