## Why

The manager app has no sign-in yet: it shows an F04 demonstration screen with
synthetic data and never talks to the API. US-016 needs the manager to enter
with her portal credentials and reach a home screen that will hold the weekly
indicators, while every other role is refused (RN-08). This is the first F16
delivery; Sprint 3 fills the indicators with real data.

## What Changes

- Sign-in with email and password through `POST /auth/login`, session restore
  through `GET /auth/me`, and sign-out through `POST /auth/logout`, using the
  opaque Bearer session of backend ADR 0005 (8-hour idle expiry).
- A session guard: protected routes require a manager session, and any 401
  discards the token and returns to sign-in.
- Refusal of every role other than `MANAGER` with "O acesso ao app é só para a
  gerência"; the refused session is ended on the server and its token is never
  stored.
- Token storage in Expo SecureStore on Android and iOS and in `sessionStorage`
  on web. New native dependency `expo-secure-store`.
- Fixed Brazilian Portuguese messages for wrong credentials, no connection,
  too many attempts (429), and unexpected failures.
- A no-connection screen with "Tentar novamente" when the app starts offline
  with a stored session, without signing out.
- Home screen with "Olá, [first name]", "Esta semana", and five indicator cards
  in an empty state: weekly revenue with comparison, overdue customers,
  at-risk customers, by seller, and alerts.
- A tab bar with Início, Risco, Avisos, and Sair; Risco and Avisos show empty
  screens.
- The HTTP client sends the Bearer token and reports 401 responses to the
  session layer.
- `src/config/env.ts` stops falling back to the demo API, and `.env.example`
  documents the backend base URL without a path prefix.
- **BREAKING** (template only): the boilerplate reference feature
  `src/features/example` is removed, and `src/app/index.tsx` no longer renders
  the F04 demonstration screen.

### Out of scope

- Real indicator data, pull to refresh, and the offline view of the last loaded
  numbers (Sprint 3).
- At-risk customers content (Sprint 3) and alerts content (US-017).
- Password recovery or change, account creation, "remember me", and biometric
  unlock.
- Backend changes, including CORS for the Expo Web origin.
- F04 visual changes and archiving the F04 `manager-workspace` change.

## Capabilities

### New Capabilities

- `manager-auth`: manager sign-in, session storage and restore, role refusal,
  session expiry handling, sign-out, and sign-in error messages (US-016,
  US-001, RN-08, RN-14).
- `manager-home`: the signed-in home screen structure, its empty indicator
  cards, and the Início, Risco, Avisos, and Sair tabs (US-016).

### Modified Capabilities

None. No consolidated spec exists under `openspec/specs/`.

## Impact

- **Code:** new features `src/features/manager-auth` and
  `src/features/manager-home`; routes and layouts in `src/app` for sign-in and
  the tab group; Bearer header and 401 notification in `src/services/http`;
  `src/config/env.ts`; removal of `src/features/example`; references to it in
  `eslint.config.js` and `docs/architecture/overview.md`.
- **Navigation:** the app opens sign-in without a session and the Início tab
  with a manager session. System back after sign-out does not reopen protected
  screens. No deep link is added.
- **API contract:** consumes `POST /auth/login`, `GET /auth/me`, and
  `POST /auth/logout` of the backend F01 change without changes. Routes are
  mounted at the API root.
- **Environment:** `EXPO_PUBLIC_API_URL` becomes required and points at the
  backend (for example `http://10.0.2.2:3001` on the Android emulator).
- **Security and privacy:** the token lives only in platform secure storage on
  native and `sessionStorage` on web, never in `localStorage` or logs. No
  secret ships in the bundle (RN-14).
- **Native build:** `expo-secure-store` is a native module, and its config
  plugin is registered in `app.json` with `faceIDPermission: false`, so no new
  permission is declared. This change needs a new native build; it cannot ship
  as a JavaScript-only update.
- **Accessibility:** form fields, buttons, and tabs carry roles and labels;
  error messages are announced; screens respect safe areas.
- **Platform:** web sign-in needs the Expo Web origin allowed by backend CORS,
  which is out of scope; acceptance is verified on the Android emulator. iOS
  cannot be verified on Windows.
- **Documentation:** task in `docs/tasks/f16-manager-access/task.md`; change
  summary in `docs/changes/f16-manager-access.md` before archiving. No mobile
  ADR is expected, because backend ADR 0005 already decides the session format.
