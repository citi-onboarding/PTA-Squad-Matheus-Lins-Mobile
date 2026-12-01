## 1. SDD

- [x] 1.1 Write the task in `docs/tasks/f16-manager-access/task.md` with the resolved decisions.
- [x] 1.2 Write proposal, `manager-auth` and `manager-home` specs, and design; run `pnpm spec:validate`.
- [ ] 1.3 Record the tech lead's confirmation of web storage in the task. F04 is already merged into `develop`.
- [ ] 1.4 Prepare the local backend: database, `pnpm sync:erp`, seed with `SEED_DEFAULT_PASSWORD`, API on port 3001; Android emulator with `adb` on the PATH.
- [ ] 1.5 Confirm readiness with the reviewer and obtain explicit approval before starting Red.

## 2. Red

- [ ] 2.1 Add test infrastructure: in-memory SecureStore fake and `EXPO_PUBLIC_API_URL` test value in `test/setup.ts`; a router render helper under `test/` that mounts the app providers.
- [ ] 2.2 Write the developer tests for the HTTP client auth injection (MA-07): Bearer header, 401 callback only when a token was sent.
- [ ] 2.3 Write tests for native and web token storage (MA-09), including web without `sessionStorage`.
- [ ] 2.4 Write session provider tests for sign-in, role refusal, start, offline, retry, 401, and sign-out (MA-01, MA-04 to MA-08).
- [ ] 2.5 Write sign-in screen tests for validation, busy state, error messages, and accessible names (MA-02, MA-03, MA-10).
- [ ] 2.6 Write home and tab tests for greeting, empty cards, Risco, Avisos, Sair, guard, and back (MH-01 to MH-04, MA-08).
- [ ] 2.7 Run the narrowest commands (`pnpm test -- <path> -t "<name>"`), confirm each fails on its assertion, and record the evidence.
- [ ] 2.8 Explain Green in Brazilian Portuguese and obtain explicit approval before proceeding.

## 3. Green

- [ ] 3.1 Install `expo-secure-store` with `pnpm exec expo install`, pinned exactly; confirm no config plugin or permission is needed.
- [ ] 3.2 Implement `configureAuth` in `src/services/http` (D3).
- [ ] 3.3 Implement the platform token storage in `src/services/storage` (D2).
- [ ] 3.4 Implement the auth API calls in `src/services/session` (D1).
- [ ] 3.5 Implement the session provider and `useSession`, and mount it in the app providers (D1, D4, D5).
- [ ] 3.6 Implement `src/features/manager-auth`: sign-in screen, form hook, checking and offline gate screens (D4, D7).
- [ ] 3.7 Implement `src/features/manager-home`: home, Risco, and Avisos screens with F04 components (D7).
- [ ] 3.8 Declare routes: protected `(auth)` and `(app)` groups, tabs with the Sair listener; remove the F04 demo from `index.tsx` (D6).
- [ ] 3.9 Make `EXPO_PUBLIC_API_URL` required and update `.env.example` (D9).
- [ ] 3.10 Remove `src/features/example` and its references in `eslint.config.js` and `docs/architecture/overview.md`.
- [ ] 3.11 Run the narrow tests, record passes, explain Refactor in Brazilian Portuguese, and obtain explicit approval before proceeding.

## 4. Refactor

- [ ] 4.1 Improve structure without changing behavior: naming, duplication, accessibility props, safe areas, tokens (R6).
- [ ] 4.2 Rerun the affected tests and keep them green.

## 5. Consolidation

- [ ] 5.1 Run `pnpm format:check`, `pnpm verify` (typecheck, lint, tests, tooling, strict OpenSpec, skills), and `pnpm test:coverage`.
- [ ] 5.2 Run `pnpm build` and `pnpm run doctor`, because routes and dependencies changed.
- [ ] 5.3 Verify by hand on the Android emulator with the manager, a seller, wrong credentials, airplane mode, tabs, and Sair, on two screen sizes; check web rendering at two widths.
- [ ] 5.4 Write `docs/changes/f16-manager-access.md` from the template, with the ADR evaluation and evidence.
- [ ] 5.5 Review the branch against the repository rules and open the pull request to `develop`, declaring the new native build.
- [ ] 5.6 Obtain one approval and green CI.
- [ ] 5.7 After merge: sync the specs, mark the change summary as shipped, update the change and ADR indexes, and archive only after explicit confirmation immediately before moving the change.
