## 1. SDD

- [x] 1.1 Write the task in `docs/tasks/f16-manager-access/task.md` with the resolved decisions.
- [x] 1.2 Write proposal, `manager-auth` and `manager-home` specs, and design; run `pnpm spec:validate`.
- [x] 1.3 Record the decision owner for web storage in the task (the task owner took it on 2026-12-01). F04 is already merged into `develop`.
- [ ] 1.4 Prepare the local backend: database, `pnpm sync:erp`, seed with `SEED_DEFAULT_PASSWORD`, API on port 3001; Android emulator with `adb` on the PATH.
- [x] 1.5 Confirm readiness with the reviewer and obtain explicit approval before starting Red (approved on 2026-12-01; 1.4 is needed only for the manual check in 5.3).

## 2. Red

- [x] 2.1 Add test infrastructure: in-memory SecureStore fake and `EXPO_PUBLIC_API_URL` test value in `test/setup.ts`; a router render helper under `test/` that mounts the app providers.
- [x] 2.2 Write the developer tests for the HTTP client auth injection (MA-07): Bearer header, 401 callback only when a token was sent.
- [x] 2.3 Write tests for native and web token storage (MA-09), including web without `sessionStorage`.
- [x] 2.4 Write session provider tests for sign-in, role refusal, start, offline, retry, 401, and sign-out (MA-01, MA-04 to MA-08).
- [x] 2.5 Write sign-in screen tests for validation, busy state, error messages, and accessible names (MA-02, MA-03, MA-10).
- [x] 2.6 Write home and tab tests for greeting, empty cards, Risco, Avisos, Sair, guard, and back (MH-01 to MH-04, MA-08).
- [x] 2.7 Run the narrowest commands (`pnpm test -- <path> -t "<name>"`), confirm each fails on its assertion, and record the evidence.

Red evidence (2026-12-01):

- `pnpm test -- src/config/__tests__/env.test.ts` failed on the assertion: "fails when the API base URL is missing" received a function that did not throw.
- `pnpm test -- src/services/http/__tests__/client-auth.test.ts` failed all 5 cases with `configureAuth is not a function`: the injection API does not exist yet.
- Storage, session provider, sign-in, home, and both navigation suites stopped at the missing-module prerequisite: `Could not locate module @/services/storage` (also `../session-token.web`). No production module exists for them yet.
- Full run: 9 suites failed, 9 passed; 6 failed and 56 passed among the tests that loaded. Existing suites stayed green after pointing two URL expectations at the test API.
- The new modules fail on prerequisites, not assertions, as in the F04 Red. The first Green run must turn them into assertion results before any passes are counted.
- [x] 2.8 Explain Green in Brazilian Portuguese and obtain explicit approval before proceeding.

## 3. Green

- [x] 3.1 Install `expo-secure-store` with `pnpm exec expo install`, pinned exactly; confirm no config plugin or permission is needed.
- [x] 3.2 Implement `configureAuth` in `src/services/http` (D3).
- [x] 3.3 Implement the platform token storage in `src/services/storage` (D2).
- [x] 3.4 Implement the auth API calls in `src/services/session` (D1).
- [x] 3.5 Implement the session provider and `useSession`, and mount it in the app providers (D1, D4, D5).
- [x] 3.6 Implement `src/features/manager-auth`: sign-in screen, form hook, checking and offline gate screens (D4, D7).
- [x] 3.7 Implement `src/features/manager-home`: home, Risco, and Avisos screens with F04 components (D7).
- [x] 3.8 Declare routes: protected `(auth)` and `(app)` groups, tabs with the Sair listener; remove the F04 demo from `index.tsx` (D6).
- [x] 3.9 Make `EXPO_PUBLIC_API_URL` required and update `.env.example` (D9).
- [x] 3.10 Remove `src/features/example` and point the guides that used it (`docs/conventions/testing.md`, `CONTRIBUTING.md`, `docs/architecture/overview.md`) at the F16 tests.
- [x] 3.11 Run the narrow tests, record passes, explain Refactor in Brazilian Portuguese, and obtain explicit approval before proceeding.

Green evidence (2026-12-01):

- `expo-secure-store` 57.0.4 installed with `pnpm exec expo install`, then pinned exactly. The install registered its config plugin; it is configured with `faceIDPermission: false` (design D2).
- MH-03 was updated before Green, with approval, to name the iOS button role; a role test was added for it.
- Test-harness fixes found while turning Red into Green, with no assertion weakened: Testing Library 14 `fireEvent` and `renderRouter` are asynchronous and are now awaited; route tests read the pathname from `renderApp` and get a 20 s timeout for the cold route load; CSS imports resolve to an empty module in Jest; the busy-button test releases its pending response inside `act`.
- `pnpm test`: 15 suites and 106 tests passed, with no console warnings. `pnpm typecheck` and `pnpm lint` passed. `pnpm spec:validate`: 2 passed.

## 4. Refactor

- [x] 4.1 Improve structure without changing behavior: naming, duplication, accessibility props, safe areas, tokens (R6).
- [x] 4.2 Rerun the affected tests and keep them green.

Refactor evidence (2026-12-01), approved after the Green handoff; behavior unchanged:

- `Input`, `Alert`, `LoadingIndicator`, and `Card` are exported from the `@/shared/components` barrel, and the F16 features import them from it (D18).
- One `SESSION_TOKEN_KEY` serves the native and web token stores.
- The provider reuses `check` for start and retry.
- The `manager-home` copy lives in one `HOME_COPY` constant; tests keep their literal strings.
- Route tests share `renderAppSignedIn` from `@test/router`.
- `pnpm test`: 15 suites and 106 tests passed. `pnpm typecheck`, `pnpm lint`, and `pnpm spec:validate` passed. `pnpm test:coverage`: 95.91% statements, 90.24% branches, 92.5% functions, 97.7% lines.
- The F04 `manager-workspace` screen is no longer routed and shows 0% coverage; it is left for the F04 change to decide.

## 5. Consolidation

- [x] 5.1 Run `pnpm format:check`, `pnpm verify` (typecheck, lint, tests, tooling, strict OpenSpec, skills), and `pnpm test:coverage`.

  Consolidation run (2026-12-01): `pnpm verify` exited 0 (typecheck, lint, 15 suites and 106 tests, 21 tooling tests, strict OpenSpec 2 passed, skills); `pnpm test:coverage` exited 0 at 95.91% statements and 90.24% branches; `pnpm format:check` warns only on the untracked `.vscode/settings.json`. Earlier runs while the emulator, Docker, and Metro were up timed out the cold first route test of each file, so `ROUTE_TEST_TIMEOUT_MS` went from 20 s to 60 s; no assertion changed.

- [x] 5.2 Run `pnpm build` and `pnpm run doctor`, because routes and dependencies changed.

  `pnpm build` exported Android, iOS, and web, including 12 static web routes rendered without `sessionStorage`. `pnpm run doctor`: 20/21; the failing check lists the same six SDK patch mismatches as the F04 baseline, and `expo-secure-store` matches the SDK.

- [ ] 5.3 Verify by hand on the Android emulator with the manager, a seller, wrong credentials, airplane mode, tabs, and Sair, on two screen sizes; check web rendering at two widths.

  Manual evidence (2026-12-01), by the task owner, on the `distrilux_pixel6` AVD (Pixel 6, Android 15) in Expo Go, against the local backend (`main` b19a9f3) with seeded users. Screenshots, cropped to the app area: `docs/changes/assets/f16/`.
  - Airplane mode on sign-in: "Sem conexão. Verifique sua internet e tente novamente." (`01-sign-in-offline.png`).
  - Wrong password for the manager: "E-mail ou senha incorretos" (`02-sign-in-wrong-credentials.png`).
  - Seller `patricia.lins@distrilux.test`: "O acesso ao app é só para a gerência" (`03-seller-refused.png`).
  - Manager `fernanda.cavalcanti@distrilux.test`: "Olá, Fernanda", "Esta semana", the five empty cards, Início selected (`04-manager-home.png`).
  - Risco and Avisos open their empty screens with the tab selected (`05-risk-tab.png`, `06-alerts-tab.png`).
  - Sair returned to sign-in; system back then left the app for the Android home screen instead of reopening protected content (MA-08).
  - Still open: a second Android screen size and web rendering at two widths.

- [x] 5.4 Write `docs/changes/f16-manager-access.md` from the template, with the ADR evaluation and evidence.
- [ ] 5.5 Review the branch against the repository rules and open the pull request to `develop`, declaring the new native build.
- [ ] 5.6 Obtain one approval and green CI.
- [ ] 5.7 After merge: sync the specs, mark the change summary as shipped, update the change and ADR indexes, and archive only after explicit confirmation immediately before moving the change.
