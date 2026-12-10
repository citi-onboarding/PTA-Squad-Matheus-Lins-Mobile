---
change_id: f16-floating-tab-bar
date: 2026-12-10
status: in-progress
owners: [thiagoac07]
tags: [f16, us-016, manager-home, design-system]
related_adrs: []
openspec_change: openspec/changes/f16-floating-tab-bar/
---

# Floating tab bar for the manager app

## Objective

The manager asked (2026-12-10) for the signed-in tab bar to float as a pill,
like a reference image, instead of the full-width strip at the bottom. The app
keeps its four tabs and its dark Midnight Radiance 2 look.

## Change made

- `src/shared/floating-tab-bar.tsx` (new) holds the bar in one place: its sizes
  (64 px tall, 16 px from each side, 12 px above the bottom safe area), the
  hooks for its bottom offset and for the room scrolling screens leave, the
  pill tab button and the bar styles.
- `src/app/(app)/_layout.tsx` uses them: an absolute pill on `glass-strong`
  with a hairline border and the DESIGN.md floating shadow (iOS shadow,
  Android elevation), labels below icons, and `safeAreaInsets={{ bottom: 0 }}`
  so the bar floats above the safe area instead of padding it.
- The selected tab sits on a `primary-tint` pill: the library draws the active
  background on the tab button with a fixed square radius, so the default
  `PlatformPressable` is reused with a pill radius.
- The bar sets the logical `start`/`end` as well as `left`/`right`, because the
  library's `start: 0`/`end: 0` win on web.
- The bar grows 14 px per step of font scale above 1, and the screens' room
  grows with it, so larger labels stay inside the pill.
- The shadow comes from tokens: `canvas-deep` on iOS, Android elevation, and
  `elevation.floating` as a box shadow on web.
- Início and Risco end their scroll with room for the bar, and their scroll
  indicator stops above it.
- `DESIGN.md`: the tab bar section and the "2 — Bar" elevation row.

## Resulting behavior

- The bar is a rounded pill 16 px from both sides and 12 px above the bottom
  safe area, on Android, iOS and web.
- The selected tab shows a `primary-tint` pill behind its icon and label; the
  pill moves when another tab is selected.
- The last card of Início and Risco stays above the bar.
- The four tabs, their roles (button on iOS, tab on Android and web), the
  selected state, 48 px targets and Sair are unchanged.

## Impact

- **Navigation:** visual only; same routes and tabs.
- **Screens:** Início and Risco gain bottom room.
- **Design system:** DESIGN.md changes the tab bar pattern.
- **Native build:** not required; JavaScript and styles only.
- **Rollback:** revert the change; nothing is stored.

## Validations executed

All on 2026-12-10, Windows, Node 26 with
`NODE_OPTIONS=--no-experimental-webstorage`; Jest with `--forceExit` (the
suite's known "worker process has failed to exit" notice).

| Gate                                                         | Result                                                                                           |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `pnpm format:check`                                          | `All matched files use Prettier code style!`                                                     |
| `pnpm verify` (typecheck, lint, Jest, tooling, spec, skills) | exit 0; `Tests: 231 passed, 231 total`; tooling `pass 29`; OpenSpec `Totals: 7 passed, 0 failed` |
| `pnpm test:coverage`                                         | `Tests: 231 passed`; all files 97.88% lines, 92.45% branches                                     |
| `pnpm build`                                                 | exit 0; Android (4028 modules), iOS (4032) and web (3619) bundled                                |
| `pnpm exec openspec validate f16-floating-tab-bar --strict`  | `Change 'f16-floating-tab-bar' is valid`                                                         |

TDD evidence:
[red](../../openspec/changes/f16-floating-tab-bar/red-evidence.md),
[green](../../openspec/changes/f16-floating-tab-bar/green-evidence.md) (with
the clearance-test correction and the web `start`/`end` cycle),
[refactor](../../openspec/changes/f16-floating-tab-bar/refactor-evidence.md).

Manual checks:

- **iPhone, Expo Go** (task owner, against the local API): approved; the bar
  floats, the selected pill moves, and the last card stays above the bar.
- **Web build** (`expo export --platform web`, API answered by Playwright with
  fictional data): the bar is 16 px from both sides at 390 and 768 px, no
  horizontal overflow, the tabs work with the keyboard, and the last card ends
  above the bar. Axe: one violation, not from the bar
  (`label-content-name-mismatch` on the "Clientes em risco" card of Início,
  from F16).
- **Android:** not checked by hand (no emulator); covered by the shared styles
  and the Jest tests. To check there: the bar at large font sizes, and the tap
  ripple, which the library draws borderless and may spread beyond the pill.

![Web, 390 px](assets/f16-floating-tab-bar/web-390-home.png)
![Web, 390 px, scrolled to the end](assets/f16-floating-tab-bar/web-390-home-bottom.png)
![Web, 768 px](assets/f16-floating-tab-bar/web-768-home.png)

## Related artifacts

- Task: [docs/tasks/f16-floating-tab-bar/task.md](../tasks/f16-floating-tab-bar/task.md)
- Proposal: [proposal.md](../../openspec/changes/f16-floating-tab-bar/proposal.md)
- Specification: [manager-home](../../openspec/changes/f16-floating-tab-bar/specs/manager-home/spec.md)
- Design: Not applicable.
- Tasks: [tasks.md](../../openspec/changes/f16-floating-tab-bar/tasks.md)
- ADR: Not applicable. A local, reversible visual change to one navigator,
  with no new dependency, boundary or compatibility invariant; the design
  rule is recorded in DESIGN.md.

## Usage

Sign in as the manager; the floating bar shows on every signed-in screen.

## Implementation notes

- A new scrolling screen must add `paddingBottom: useTabBarClearance()` to its
  scroll content, or its last item can sit behind the bar.
- Not done here: a notification dot or count on Avisos (task owner decision).
