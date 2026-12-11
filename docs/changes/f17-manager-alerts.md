---
change_id: f17-manager-alerts
date: 2026-12-10
status: in-progress
owners: []
tags: [f17, us-017, sprint-3]
related_adrs: []
openspec_change: openspec/changes/f17-manager-alerts/
---

# F17 manager alerts

## Objective

Give the commercial manager one view for contract notice deadlines and orders
awaiting a finance decision (task #43, F17, US-017).

## Change made

The Avisos tab from task #27 now loads the two feeds through the existing
authenticated HTTP client. The screen and its tab badge share one snapshot.
The screen reuses the Midnight Radiance 2 header, cards, buttons, status
messages, and spacing above the floating tab bar.

## Resulting behavior

- Contratos shows the customer, contract reference, notice deadline, and
  written status. Pedidos shows the customer, seller, amount in reais, and
  waiting time in business days reported by the API.
- The tab badge counts both lists. A contract leaves the list after a
  successful handling response. An unsuccessful action keeps it available
  for retry when connected.
- Native pull-to-refresh and the Atualizar button reload both feeds.
  Loading, retrieval failure, and an empty result have visible states.
- A connectivity failure retains the last snapshot and fetch time and
  disables handling. An offline restart can show the snapshot from the same
  verified stored session. Ending the session clears its snapshot.

## Impact

- The existing Avisos tab and `/alerts` deep link serve Android, iOS, and web.
  An offline restart stays in the session gate and can show read-only Avisos.
- The UI depends on GET `/contract-notices`, GET `/alerts/awaiting-finance`,
  and POST `/contract-notices/{contractId}/handled`. The mobile verification
  uses simulated responses for the backend PR #42 contract.
- This is a JavaScript-only change using the existing Expo configuration.
  No environment variable, device permission, or native module was added.
  A rollback restores the previous Avisos route content.
- The cache includes customer and seller names. Native stores the data in
  SecureStore and web uses per-tab session storage. Reads check ownership
  against the verified session, and sign-out removes the stored copy.

## Validations executed

Local commands used Node 24.24.0 and pnpm 10.24.0 through Corepack.

| Command                                                                                                                                     | Observed result                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`                                                                                                                         | All matched files use Prettier code style.                                                                                                                                                                                                                                                   |
| `pnpm verify`                                                                                                                               | Typecheck and lint completed. Jest reported 28 suites and 241 tests passed. Node tooling reported 29 passed. Strict OpenSpec validation reported 8 passed and 0 failed. Skills validation completed.                                                                                         |
| `pnpm test:coverage --runInBand`                                                                                                            | 28 suites and 241 tests passed. Coverage was 92.92% statements, 88.96% branches, 91.82% functions, and 95.97% lines.                                                                                                                                                                         |
| `pnpm build --max-workers 2`                                                                                                                | Expo exported Android and iOS bundles and the web routes including `/alerts`. Final output: `Exported: dist`.                                                                                                                                                                                |
| `pnpm test --runInBand --preset jest-expo/android src/features/manager-alerts/__tests__ src/services/storage/__tests__/alert-cache.test.ts` | 3 suites and 14 tests passed, including offline refresh and restart, session isolation, and the native storage boundary.                                                                                                                                                                     |
| Android runtime                                                                                                                             | Done on 2026-12-11 on a physical phone through Expo Go; see Review fixes below.                                                                                                                                                                                                              |
| Chromium with a fixture API                                                                                                                 | Both feeds and timestamp were visible at 390 × 844 and 1440 × 1000 without horizontal overflow. Blocking API requests retained both lists and timestamp and disabled handling. A 390 px page reload restored the cached snapshot. Retrying after reconnection restored signed-in navigation. |

### Web evidence

- 390 × 844 [online](assets/f17-manager-alerts/web-390-online.png), [offline](assets/f17-manager-alerts/web-390-offline.png), and [offline reload](assets/f17-manager-alerts/web-390-offline-reload.png).
- 1440 × 1000 [online](assets/f17-manager-alerts/web-1440-online.png) and [offline](assets/f17-manager-alerts/web-1440-offline.png).

### Review fixes (2026-12-11)

Two defects found in review, each fixed spec-first with a Red, Green, and Refactor cycle (tasks §6):

1. **The Avisos count appeared only after Avisos was opened.** The alerts loaded when the Avisos screen mounted, so on Início the tab had no count. The provider now loads the cached and then the fetched alerts on sign-in; opening Avisos still refreshes. Red: `pnpm test -- src/features/manager-alerts/__tests__/alerts-navigation.test.tsx` → `Unable to find an element with accessibility label: Avisos (2)`, `Tests: 1 failed, 19 passed, 20 total`. Green: `pnpm test` → `Tests: 242 passed, 242 total`.
2. **The tab headers were framed on Android.** `ScreenHeader` used `border-b border-hairline`; on Android it drew a rectangle around the heading area of Início, Risco, and Avisos instead of one divider. NativeWind classes produce no style under Jest, so no test caught it. The divider is now an explicit `StyleSheet` style: a hairline below the header in the `hairline` color and zero width on the other sides, as `DESIGN.md` defines the app header. Red: `pnpm test -- src/shared/components/__tests__/screen-header.test.tsx` → `expect(received).toBeDefined()`, `Received: undefined`. Green: `Tests: 243 passed, 243 total`. This shared component belongs to F16; it is fixed here because Avisos shows the same frame.

Gates after both fixes (Windows, Node 26.13.1):

| Command              | Observed result                                                                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm format:check`  | All matched files use Prettier code style.                                                                                                                                                             |
| `pnpm verify`        | `Test Suites: 29 passed`, `Tests: 243 passed`; OpenSpec `Totals: 8 passed, 0 failed`. One earlier full run reported one suite failed without output; two reruns passed, consistent with load timeouts. |
| `pnpm test:coverage` | `Tests: 243 passed`; `All files` 92.97 \| 89.18 \| 91.86 \| 96.                                                                                                                                        |
| `pnpm build`         | `Exported: dist` (needs `EXPO_PUBLIC_API_URL`, as `.env.example` states).                                                                                                                              |

Manual checks against a local F17 API with demo data (two contracts, one order awaiting finance since 2026-12-08, one forwarded the same night):

- **Android** (physical phone, Expo Go, SDK 58): Início shows the Avisos tab with count 3 before Avisos is opened ([screenshot](assets/f17-manager-alerts/android-inicio-count.jpg)); after the header fix the frame is gone; both contracts were marked as handled from the phone and disappeared.
- **Web** (exported build, Chromium, 390 × 844): Início shows `Avisos (1)` and the header divider is `bottom 1px`, `top/left/right 0px` ([Início](assets/f17-manager-alerts/web-390-inicio-count.png)); Avisos lists the order with customer, seller, R$ 15.345,92, and 2 business days ([Avisos](assets/f17-manager-alerts/web-390-avisos-divider.png)); no horizontal scrolling and no page error. The order forwarded the same night is correctly absent.
- The Expo web dev server shows an `Uncaught Error: Cannot manually set color scheme, as dark mode is type 'media'` overlay from `react-native-css-interop`; the exported build does not. It is outside F17.

## Related artifacts

- [OpenSpec proposal](../../openspec/changes/f17-manager-alerts/proposal.md)
- [Manager alerts specification](../../openspec/changes/f17-manager-alerts/specs/manager-alerts/spec.md)
- [Design](../../openspec/changes/f17-manager-alerts/design.md) and [tasks](../../openspec/changes/f17-manager-alerts/tasks.md)
- TDD evidence for [Red](../../openspec/changes/f17-manager-alerts/red-evidence.md), [Green](../../openspec/changes/f17-manager-alerts/green-evidence.md), and [Refactor](../../openspec/changes/f17-manager-alerts/refactor-evidence.md)
- ADR is not applicable. This feature uses the existing authenticated API and storage boundaries. The chunking format is a local, replaceable detail of its cache.

## Usage

Sign in as a manager and select Avisos. On Android, pull down to update
the lists. On web, use Atualizar. Confirm handling of a simulated notice
and check that the entry and count change. Then disconnect and verify that
the cached entries and timestamp remain available with handling disabled.

For manual verification, start an Android emulator or enable USB debugging
on a physical device, confirm it appears in `adb devices`, and run
`pnpm start` with `EXPO_PUBLIC_API_URL` pointing to a reachable mock API.
Press `a` in Expo CLI and test two logical widths. On web, open the exported
app at 390 and 1440 CSS pixels and verify the same scenarios, focus, and
horizontal reflow.

## Implementation notes

Native publishes the snapshot only after all SecureStore chunks have been
written. A write failure or oversized payload leaves the previous committed
snapshot readable. The current API data and actions stay available in memory.
