---
title: F16 Manager Sign-in and Home Structure
date: 2026-12-01
owners: []
tags: [f16, us-016, us-001, rn-08, rn-14, auth, manager-home]
related_specs:
  - openspec/changes/archive/2026-12-07-f16-manager-access/specs/manager-auth/spec.md
  - openspec/changes/archive/2026-12-07-f16-manager-access/specs/manager-home/spec.md
related_adrs: [Backend ADR-0005, ADR-0001]
---

# F16 Manager Sign-in and Home Structure

## Objective

The manager signs in to the app with the same email and password as the portal
and reaches a home screen that shows the structure of the weekly indicators.
Users without the manager role are told that the app is for management only.
This starts US-016; real indicator data arrives in Sprint 3.

## Scope

### Included

- Sign-in with `POST /auth/login` and session restore with `GET /auth/me`,
  following the session format of backend ADR 0005.
- Session guard: protected routes require a valid manager session; any 401
  discards the token and returns to sign-in.
- Sign-out with `POST /auth/logout`.
- Refusal of every role other than `MANAGER`.
- Token storage in Expo SecureStore on Android and iOS, and in `sessionStorage`
  on web. `expo-secure-store` is added with `pnpm exec expo install`.
- Home screen with "Olá, [first name]" and "Esta semana", and the following
  cards in an empty state: weekly revenue with comparison, overdue customers,
  at-risk customers, by seller, and alerts.
- Tab bar with Início, Risco, Avisos, and Sair. Risco and Avisos open empty
  screens.
- Removal of the boilerplate reference feature `src/features/example` and its
  references.
- `src/config/env.ts` no longer falls back to the demo API; `.env.example`
  documents the backend base URL without a path prefix.

### Out of scope / Non-goals

- Real indicator data, pull to refresh, and the offline view of the last loaded
  numbers (Sprint 3).
- At-risk customers content (Sprint 3) and alerts content (US-017).
- Password recovery, password change, account creation, and "remember me".
- Biometric unlock.
- Any backend change, including CORS configuration for the Expo Web origin.
- Changes to the F04 components beyond what the home screen needs to consume
  them; F04 visual work stays in its own change.
- Archiving the F04 `manager-workspace` change.

## Rules and contract

| Item                        | Definition                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fields                      | Sign-in form: `email` (required, trimmed) and `password` (required). Login response: `{ token, user: { id, name, email, role } }`. `GET /auth/me` returns `{ id, name, email, role }`. The greeting uses the first word of `name` ("Olá, Fernanda").                                                                                                                                                                                                                       |
| Uniqueness                  | Not applicable. The app creates no records.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Listing                     | Not applicable. Home cards show no data in this delivery.                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Update                      | Not applicable.                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Deletion                    | Not applicable. Sign-out ends a session; it deletes no record.                                                                                                                                                                                                                                                                                                                                                                                                             |
| Errors                      | 401 on sign-in: "E-mail ou senha incorretos". Non-manager role: "O acesso ao app é só para a gerência". Network failure on sign-in: "Sem conexão. Verifique sua internet e tente novamente." 429: the server `detail` ("Muitas tentativas de login. Tente novamente em um minuto."). Missing `detail`, 5xx, or unexpected error: "Não foi possível entrar agora. Tente novamente em instantes." 401 on any authenticated request: discard the token and return to sign-in. |
| Navigation                  | Without a session, the app opens sign-in. With a valid manager session, it opens the Início tab. Tabs: Início, Risco, Avisos, Sair. Sair returns to sign-in, and system back does not reopen protected screens.                                                                                                                                                                                                                                                            |
| Offline and network failure | Sign-in offline shows the network message above and keeps the typed email. App start offline with a stored token shows a screen titled "Sem conexão" with "Verifique sua internet e tente novamente." and a "Tentar novamente" action, without signing out. Sign-out offline still deletes the local token and returns to sign-in. Requests use the existing 15 s client timeout.                                                                                          |
| Permissions                 | No device permission. Role: only `MANAGER` enters (RN-08, US-016). A non-manager sign-in calls `POST /auth/logout`, never stores the token, and shows the refusal message even if logout fails.                                                                                                                                                                                                                                                                            |
| Platform differences        | Android and iOS store the token in Expo SecureStore; web stores it in `sessionStorage`, so a web session lasts while the tab is open. Web static rendering has no `sessionStorage` at build time. Web sign-in needs the Expo Web origin allowed by backend CORS, which is out of scope; acceptance is verified on the Android emulator. iOS cannot be verified on Windows.                                                                                                 |
| Persistence                 | Only the session token is stored on the device. It is removed on sign-out, on any 401, and on refusal. The user profile is not persisted; it is fetched with `GET /auth/me`. The server ends the session after 8 hours without use.                                                                                                                                                                                                                                        |

### Empty-state copy

Each home card shows its title and "Os dados aparecerão aqui em breve." It never
shows zero or a placeholder amount, so an empty card cannot be read as a real
result.

| Location   | Title                 | Empty text                                     |
| ---------- | --------------------- | ---------------------------------------------- |
| Home card  | Faturamento da semana | Os dados aparecerão aqui em breve.             |
| Home card  | Clientes em atraso    | Os dados aparecerão aqui em breve.             |
| Home card  | Clientes em risco     | Os dados aparecerão aqui em breve.             |
| Home card  | Por vendedor          | Os dados aparecerão aqui em breve.             |
| Home card  | Avisos                | Os dados aparecerão aqui em breve.             |
| Risco tab  | Clientes em risco     | Os clientes em risco aparecerão aqui em breve. |
| Avisos tab | Avisos                | Os avisos aparecerão aqui em breve.            |

## Acceptance criteria

- [ ] Given the manager on the Android emulator, when she signs in with her
      portal email and password, then she sees the home screen with "Olá,
      [first name]", "Esta semana", and the five indicator cards with their
      empty text.
- [ ] Given wrong credentials, when the user tries to sign in, then they see
      "E-mail ou senha incorretos" and stay on sign-in.
- [ ] Given a seller, finance, or admin user, when they sign in, then they see
      "O acesso ao app é só para a gerência", the session is ended on the
      server, and no token is stored.
- [ ] Given no connection, when the user tries to sign in, then they see "Sem
      conexão. Verifique sua internet e tente novamente."
- [ ] Given more than 10 attempts in a minute, when the user tries again, then
      they see "Muitas tentativas de login. Tente novamente em um minuto."
- [ ] Given a server error or an unexpected response, when the user tries to
      sign in, then they see "Não foi possível entrar agora. Tente novamente em
      instantes."
- [ ] Given a stored valid manager session, when the app opens, then the home
      screen opens without asking for credentials.
- [ ] Given a stored session that the server rejects with 401, when the app
      opens, then the token is discarded and sign-in opens.
- [ ] Given a stored session and no connection, when the app opens, then the
      "Sem conexão" screen with "Tentar novamente" appears, and the session is
      kept.
- [ ] Given the manager signed in, when she taps Risco or Avisos, then the
      corresponding tab opens with its empty text.
- [ ] Given the manager signed in, when she taps Sair, then the session ends
      and sign-in opens, even if the logout request fails.
- [ ] Given the manager signed out, when she uses system back, then no
      protected screen reopens.

## Technical constraints

- Talk only to the backend API through `EXPO_PUBLIC_API_URL`; never to the ERP
  or the AI model, and hold no secret (RN-14).
- Keep the session format of backend ADR 0005. If it does not serve the app,
  stop and open a new ADR linked to it.
- Only `src/services/http/` calls `fetch` (R5); the Bearer header and the 401
  handling live in the HTTP layer or are injected into it.
- Screens live in `src/features/`; `src/app/` declares routes and layouts only
  (R1). Features expose their API through `index.ts` (R3) and ship tests (R7).
- Reuse the Midnight Radiance components in `src/shared/components`; colors,
  fonts, and radii come from `src/styles/tokens.json` (R6).
- Interactive elements carry `accessibilityRole` and `accessibilityLabel`;
  screens respect safe-area insets (D10).
- `expo-secure-store` is a native dependency, installed with
  `pnpm exec expo install` and pinned exactly. It requires a new native build,
  which the pull request declares.
- Tests render through `@test/render`, simulate the network with
  `@test/mocks/http`, and fake SecureStore in `test/setup.ts`.
- Product copy is in Brazilian Portuguese; repository artifacts are in English.

## Context and references

- PRD: US-016, US-001, RN-08, RN-14.
- Backend ADR 0005 (session authentication) and the `user-authentication` spec
  in `openspec/changes/f01-auth-api/` of `PTA-Squad-Matheus-Lins-Backend`.
- Backend routes: `/auth/login`, `/auth/me`, `/auth/logout`, mounted at the
  API root without a path prefix.
- [Design system](../../../DESIGN.md) and
  [ADR 0001](../../adr/0001-midnight-radiance.md).
- F04 change `openspec/changes/manager-workspace/` and its components in
  `src/shared/components`.
- Depends on: design system and redesigned customer record (F04, merged into
  `develop` through pull request #3), manager app base (Sprint 1), backend
  authentication (F01, Sprint 1).
- Unblocks: Sprint 3 manager indicators and at-risk customers.

## Pending decisions

Decisions on web storage, refused-role sign-out, offline start, F04
sequencing, offline sign-out, error texts, OpenSpec names, and product copy are
resolved and recorded in Rules and contract.

F04 sequencing needs no further confirmation: every F04 branch, including
`feat/f04-customer-record` (pull request #3), is already merged into `develop`,
so F16 starts from it and only reuses its components.

- [x] Web storage (`sessionStorage`): the task owner took ownership of this
      decision on 2026-12-01, so it needs no separate tech lead confirmation.
