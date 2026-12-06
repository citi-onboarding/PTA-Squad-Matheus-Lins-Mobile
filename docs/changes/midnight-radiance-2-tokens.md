---
change_id: midnight-radiance-2-tokens
date: 2026-12-06
status: in-progress
owners: [thiagoac07]
tags: [F04, design-system, tokens, midnight-radiance-2]
related_adrs: [ADR-0001]
openspec_change: openspec/changes/midnight-radiance-2-tokens/
---

# Offer the Midnight Radiance 2 roles in the token source

## Objective

`src/styles/tokens.json` is the canonical token source that the web portal
projects (ADR 0001). The portal cannot adopt Midnight Radiance 2 (web task #31,
F04) until the v2 roles exist here, so this change adds them without changing
the manager app.

## Change made

- `src/styles/tokens.json` gains the v2 roles as new keys only: 15 colours
  (glass, hairline, spark, the four role colours), v2 radii, type roles and
  motion roles, and five new groups: `gradients`, `elevation`, `textShadow`,
  `blur` and `easing`.
- A v2 value that differs from its v1 role takes a new `-v2` name
  (`control-v2`, `card-v2`, `dialog-v2`, `section-title-v2`, `tab-v2`). No
  existing key is renamed, removed or given a new value. In each group the v1
  keys come first, in their original order.
- `tests/tooling/midnight-radiance-2-tokens.test.mjs` checks the v2 roles by
  name, the `-v2` names, and every v1 leaf against
  `tests/tooling/fixtures/tokens-v1.json`.
- `tests/tooling/midnight-radiance.test.mjs` (MW-01) now requires every
  approved role to be kept, instead of the exact same key list, so additive
  keys are allowed.

## Resulting behavior

- The manager app looks and behaves as before on Android, iOS and web: every
  v1 role keeps its name and value.
- The web portal can project the v2 roles from a pinned commit of this file.

## Impact

- **Web portal.** It pins the commit of this change with
  `scripts/sync-design-tokens.mjs --sync`; this pull request goes first.
- **Manager app, navigation, deep links, API, environment.** No impact. No
  component, screen or behaviour changed; no `EXPO_PUBLIC_*` value.
- **Native build.** Not needed: JSON and tests only.
- **Task #27.** The manager app's own move to v2 finds the roles ready. The
  token file carries v1 and v2 keys until then; retiring the v1 keys and the
  `-v2` suffix is later work.

## Validations executed

All ran on 2026-12-06, on Windows.

| Command              | Result                                                                                                                                             |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`  | `All matched files use Prettier code style!`                                                                                                       |
| `pnpm verify`        | exit 0: typecheck and lint clean; jest `55 passed, 55 total`; tooling `pass 25, fail 0`; `spec:validate` `3 passed, 0 failed`; skills check passed |
| `pnpm test:coverage` | `Tests: 55 passed, 55 total`; statements 91.66 %, branches 87.11 %, functions 87.03 %, lines 93.84 %                                               |

A script also compared the file with the v1 fixture: every v1 key comes first
in its group, in the original order, with the same value.

Not run: the app on a device or emulator, because no screen or component
changed.

## Related artifacts

- Proposal: `openspec/changes/midnight-radiance-2-tokens/proposal.md`
- Specification:
  `openspec/changes/midnight-radiance-2-tokens/specs/manager-workspace/spec.md`
  (MW-07)
- Design: `openspec/changes/midnight-radiance-2-tokens/design.md`
- Tasks: `openspec/changes/midnight-radiance-2-tokens/tasks.md`
- ADR: [0001](../adr/0001-midnight-radiance.md). No new ADR: Not applicable.
  The change only adds keys to an existing file, under the ownership and
  pairing rules ADR 0001 already sets; it changes no boundary or contract in
  use, adds no dependency and sets no invariant here. The `-v2` naming rule is
  recorded in the web portal's ADR 0004, where it is enforced.

## Usage

Not applicable. The manager app does not use the new keys yet.

## Implementation notes

The mobile `DESIGN.md` still describes v1; it changes with task #27.
