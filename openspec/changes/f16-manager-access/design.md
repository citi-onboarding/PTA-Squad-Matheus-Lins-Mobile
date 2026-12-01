## Context

See [proposal](proposal.md) for motivation and the
[task](../../../docs/tasks/f16-manager-access/task.md) for the resolved
decisions. Current state that shapes the approach:

- `src/services/http/client.ts` owns `fetch` (R5) with a 15 s timeout and maps
  every failure to `HttpError` (`status` 0 for network failure or timeout). It
  sends no credentials today.
- `src/app/index.tsx` renders the F04 demonstration screen; there is no
  navigation group, guard, or session.
- The backend F01 contract (backend ADR 0005): `POST /auth/login` returns
  `{ token, user }`, `GET /auth/me` returns the user, `POST /auth/logout`
  returns 204; errors are Problem Details with a `detail` string. Routes sit at
  the API root.
- F04 is fully merged into `develop`, including the customer record (pull
  request #3), so this change depends on no open branch. It already ships
  `Button`, `Input`, `Alert`, `LoadingIndicator`, and `Card` in
  `src/shared/components`, styled from `src/styles/tokens.json`.
- `app.json` sets `web.output` to `static`, so web pages are rendered at build
  time without browser globals.

## Goals / Non-Goals

**Goals:**

- One session source of truth that both features and the route guard read,
  without a feature importing another feature (R2).
- Keep `fetch`, token storage, and platform differences behind
  `src/services/` so features stay testable with `@test/mocks/http`.
- Navigation that cannot show protected content without a manager session,
  including after system back.

**Non-Goals:**

- A generic authorization framework for several roles or permissions.
- Token refresh, retry queues, or request deduplication.
- Caching indicator data or the user profile.

## Decisions

### D1. Session lives in services and providers, not in a feature

- `src/services/session/` holds the auth API calls (`login`, `me`, `logout`)
  through `httpClient`, and the token storage.
- `src/providers/session-provider.tsx` holds the session state and exposes
  `useSession()`.
- Both features and the route layouts consume `useSession()`.
- The status machine is `checking` → `signedIn(user)` | `signedOut` |
  `offline`, plus the actions `signIn`, `signOut`, and `retry`.

**Why:** The sign-in feature, the home feature (greeting and Sair), and the
route guard all need the session. A session inside `src/features/manager-auth`
would force `manager-home` to import it, which R2 forbids. `docs/architecture/overview.md`
already places storage in `src/services` and contexts in `src/providers`.

**Alternatives:**

- Session inside the `manager-auth` feature: rejected by R2.
- A state library: rejected, because it adds a dependency for one small piece
  of state.

### D2. Token storage behind a platform-split module

- `src/services/storage/session-token.ts` uses `expo-secure-store` on Android
  and iOS.
- `session-token.web.ts` uses `sessionStorage`. It treats a missing
  `sessionStorage` (static rendering) as "no token" and never touches
  `localStorage`.
- Both expose `getToken`, `setToken`, and `deleteToken`.

**Why:** Metro resolves `.web.ts` per platform, so callers never branch on
`Platform.OS`. This matches backend ADR 0005 and the task decision on web
storage.

**Alternatives:**

- AsyncStorage: forbidden by ADR 0005.
- Memory only on web: rejected by the task decision.

**Native dependency:** `expo-secure-store` 57.0.4 is added with
`pnpm exec expo install` and pinned exactly. The install registers its config
plugin in `app.json`, configured as `{ "faceIDPermission": false }`:

- **Android:** the plugin's default backup rules stay on. They exclude
  SecureStore data from Auto Backup, so a restored device never receives a
  token it cannot decrypt.
- **iOS:** no Face ID usage text is added. The app does not use biometric
  unlock, so it declares no permission.

The change needs a new native build.

### D3. The HTTP client receives auth by injection

- `httpClient` gains a small `configureAuth({ getToken, onUnauthorized })`.
- When a token exists, it adds `Authorization: Bearer <token>`.
- On a 401 for a request that carried a token, it calls `onUnauthorized` and
  then throws the `HttpError` as before.
- The session provider registers both callbacks.

**Why:**

- R5 keeps `fetch` in the client.
- Injection keeps `src/services/http` free of storage and React.
- Firing only for requests that carried a token keeps a wrong password on
  sign-in (401, no token yet) from being treated as an expired session.

**Alternative:** each service adding the header by hand. Rejected, because it
is easy to forget and spreads the 401 rule across features.

### D4. Sign-in sequence and role check

1. `signIn` calls `login`.
2. If `user.role !== "MANAGER"`, it calls `logout` with the returned token,
   ignores any failure, and returns `refused`. The token stays in a local
   variable only.
3. Otherwise it writes the token, then sets `signedIn(user)`.

**Why:** the token is never written before the role is known, as the task
requires. `logout` takes an explicit token so it works before storage holds
one.

**Error mapping:** the sign-in hook in `manager-auth` translates `HttpError`
into the fixed messages of spec MA-03:

| Error                      | Message                          |
| -------------------------- | -------------------------------- |
| `status` 0                 | "Sem conexão…"                   |
| 401                        | "E-mail ou senha incorretos"     |
| 429 with a string `detail` | that `detail`                    |
| Anything else              | "Não foi possível entrar agora…" |

Client-side validation (MA-02) runs before any request.

### D5. Start and retry

- On mount, the provider reads the token.
- Without a token, it sets `signedOut` without a request.
- With a token, it calls `me`. The outcome decides the next status:

| `me` result                         | Status      | Token   |
| ----------------------------------- | ----------- | ------- |
| 200 with `MANAGER`                  | `signedIn`  | kept    |
| 401, or a role other than `MANAGER` | `signedOut` | deleted |
| `status` 0                          | `offline`   | kept    |
| 5xx                                 | `offline`   | kept    |

- `retry` repeats the check.

**Why 5xx maps to `offline`:** the server being unavailable is, for the
manager, the same "cannot reach" situation. It keeps the session as MA-06
requires, and no extra screen is specified.

### D6. Navigation with protected route groups

The root layout declares:

- `(auth)/sign-in` under `Stack.Protected guard={status === "signedOut"}`;
- `(app)` under `Stack.Protected guard={status === "signedIn"}`.

While `checking` or `offline`, the root layout renders the session gate (the
loading state or the offline screen from `manager-auth`) instead of the stack.

`(app)/_layout.tsx` declares `Tabs` with `index` (Início), `risk` (Risco),
`alerts` (Avisos), and `sign-out` (Sair). The Sair tab's `tabPress` listener
prevents navigation and calls `signOut`. The `sign-out` route renders nothing.

**Why:**

- Expo Router removes protected screens from history when the guard flips, so
  system back after sign-out cannot reopen them (MA-08).
- The layouts keep only navigation declarations and read status from
  `useSession()` (R1).

**Alternative:** imperative `router.replace` calls after each transition.
Rejected, because it is easy to leave a protected screen in the back stack.

### D7. Feature layout

- `src/features/manager-auth/`: sign-in screen, sign-in form hook (validation
  and error mapping), session gate screens (checking and offline), and tests.
- `src/features/manager-home/`: home screen with the greeting and five empty
  cards, the Risco and Avisos empty screens, and tests.
- Both reuse the F04 components (`Button`, `Input`, `Alert`,
  `LoadingIndicator`, `Card`) and tokens (R6).
- The F04 `manager-workspace` feature stays untouched but leaves `index.tsx`.
- `src/features/example` is deleted. The guides that used it as a reference
  (`docs/conventions/testing.md`, `CONTRIBUTING.md`, and
  `docs/architecture/overview.md`) point at the F16 tests instead. The
  `example/**` ESLint ignore stays, because it targets a root-level folder
  (D15), not this feature.
- The shared `Input` gains `value`, `onChangeText`, `secureTextEntry`,
  `keyboardType`, `autoCapitalize`, and `autoComplete`. It was presentational
  in F04, and sign-in needs a controlled field.

### D8. Testing approach

- SecureStore is faked in `test/setup.ts` with an in-memory map, reset between
  tests.
- The network goes through `@test/mocks/http`. The web storage module is
  tested directly against a fake `sessionStorage`.
- Route-level scenarios (guard, tabs, Sair, back) use Expo Router's
  `renderRouter` from `expo-router/testing-library`, wrapped in a helper under
  `test/` that mounts the same providers as `@test/render`.

**Why:** the spec scenarios cross the provider, the client, and navigation, so
each test fakes only the external boundaries: `fetch` and the native store.

### D9. Environment

- `env.apiBaseUrl` uses `required("EXPO_PUBLIC_API_URL", …)` instead of the
  demo fallback.
- `.env.example` documents the root base URL (`http://10.0.2.2:3001` for the
  Android emulator) and drops the `/api/v1` note.
- Jest sets a test value in `test/setup.ts`, so suites do not depend on a
  local `.env`.

## Risks / Trade-offs

- **[Web sign-in blocked by backend CORS]** → Out of scope. Acceptance is
  verified on the Android emulator; web is checked for rendering and the
  sign-in form only. This is recorded in the change summary.
- **[A token in `sessionStorage` is readable by injected scripts]** → It is
  accepted by ADR 0005 for web. The app renders no HTML from the API, and web
  is not the product target.
- **[`Stack.Protected` behavior differs across Expo Router versions]** → It is
  available in the pinned `expo-router` 57; route tests cover the guard and
  back behavior.
- **[An unrevoked session after an offline sign-out or a failed refusal
  logout]** → It expires after 8 idle hours on the server (ADR 0005).
- **[Removing `src/features/example` and the demo fallback breaks derived
  projects that relied on them]** → This repository is the DistriLux app, not
  the shared template, so no derived project consumes it. Recorded as
  **BREAKING** in the proposal.
- **[New native build]** → The pull request declares it. A JavaScript-only
  update would crash on the missing native module.

## Migration Plan

1. Merge to `develop` and produce a new native build for testers. Over-the-air
   updates to older builds are not allowed for this change.
2. Rollback means reverting the pull request together with its native build.
   No server data or migration is involved.

## Open Questions

None. The tech lead's confirmation of web storage is tracked in the task and
does not change this design.

## Requirement traceability

| Requirement | Source                       | Evidence target                                 |
| ----------- | ---------------------------- | ----------------------------------------------- |
| MA-01       | US-016, US-001, RN-14        | Sign-in hook and session provider tests         |
| MA-02       | Task, DESIGN.md states       | Sign-in screen validation and busy-button tests |
| MA-03       | Task errors, backend F01     | Error mapping tests through `@test/mocks/http`  |
| MA-04       | RN-08, US-016                | Refusal tests: logout sent, storage empty       |
| MA-05       | ADR 0005                     | Session provider start tests                    |
| MA-06       | US-016 offline, task         | Offline gate and retry tests                    |
| MA-07       | ADR 0005                     | HTTP client auth injection tests                |
| MA-08       | Task, ADR 0005               | Sign-out and back route tests                   |
| MA-09       | ADR 0005, task               | Native and web token storage tests              |
| MA-10       | AGENTS.md review rules       | Accessible names and roles in sign-in tests     |
| MH-01       | US-016                       | Greeting tests                                  |
| MH-02       | Task, DESIGN.md empty states | Empty card tests                                |
| MH-03       | Task, US-016                 | Tab route tests                                 |
| MH-04       | RN-08                        | Guard route tests                               |
