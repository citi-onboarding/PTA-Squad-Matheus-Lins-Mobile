## Why

`DESIGN.md` v2 (Midnight Radiance 2) became the portal standard on
2026-12-05 (web ADR 0003), and `src/styles/tokens.json` is the canonical token
source the web portal projects (ADR 0001). The web cannot adopt v2 until the v2
roles exist here, so this change adds them, under new names, for web task #31
(F04) before the homologation on 2026-12-10.

## What Changes

- `src/styles/tokens.json` gains the v2 roles as **new keys only**: the glass
  and role colours, the `gradients`, `elevation`, `textShadow`, `blur` and
  `easing` groups, the v2 radii, type roles and motion roles (one with a
  delay).
- A v2 value that differs from its v1 role takes a new `-v2` name
  (`control-v2`, `card-v2`, `dialog-v2`, `section-title-v2`, `tab-v2` and the
  like). No existing key is renamed, removed, or given a new value.
- The tooling test that compared the token roles with the mobile `DESIGN.md`
  (still v1) checks that every approved role is kept, instead of requiring the
  same key list, so additive v2 keys are allowed.

**Non-goals:** moving the manager app to v2 (task #27); loading Bricolage
Grotesque on mobile; changing the mobile `DESIGN.md`; any component, screen or
behaviour change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `manager-workspace`: adds the requirement that the token source offers the
  Midnight Radiance 2 roles additively while the workspace keeps the approved
  v1 presentation. Its active change `manager-workspace` is not archived, so
  this delta only adds a requirement, under a new name.

## Impact

- **User outcome:** none on mobile; the manager app looks and behaves the same.
  The web portal can project the v2 roles (US-002, US-004).
- **Navigation and deep links:** none.
- **API contract:** none.
- **Environment:** none; no `EXPO_PUBLIC_*` value.
- **Security and privacy:** none; the file holds only visual values.
- **Accessibility:** none on mobile; the v1 roles in use stay unchanged.
- **Native build:** not needed. JSON only; no `app.json`, plugin, permission or
  native dependency.
- **Documentation:** `docs/changes/midnight-radiance-2-tokens.md`.
- **Code:** `src/styles/tokens.json`, `tests/tooling/midnight-radiance.test.mjs`,
  and a new tooling test.
