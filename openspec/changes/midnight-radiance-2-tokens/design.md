## Context

The web portal projects `src/styles/tokens.json` into CSS (web ADR 0001,
ADR 0002) and pins the mobile commit it read. `DESIGN.md` v2 lives in the web
repository; this repository's `DESIGN.md` is still the approved v1 and stays so
until the manager app moves to v2 (task #27).

## Goals / Non-Goals

**Goals:** offer every v2 role the web base (task #31, PR 1) needs, under
names that cannot collide with a v1 role; keep the manager app unchanged.

**Non-Goals:** adopting v2 in the app, loading new fonts, touching components.

## Decisions

- **D1 — New keys only.** A v2 value equal to its v1 role reuses the v1 key
  (`action`, `caption`, `financial-table`, `pill`, `feedback`). A different
  value takes a `-v2` key: radii `control-v2` 14px, `card-v2` 28px,
  `dialog-v2` 24px; type `section-title-v2`, `subtitle-v2`, `body-v2`,
  `label-v2`, `financial-display-v2`; motion `tab-v2`, `overlay-v2`, `toast-v2`,
  `progress-v2`. Alternative rejected: changing the v1 values, which would
  restyle the manager app outside #27.
- **D2 — New groups mirror `DESIGN.md` v2.** `gradients`, `elevation`,
  `textShadow` (the `glow-value` text glow, split from `elevation` because it
  is a text shadow), `blur` and `easing`. `easing` holds only the two curves
  (`standard`, `in-out-cubic`); the CSS keywords `ease-out` and `linear` need
  no token and would override framework defaults on the web.
- **D3 — References stay references.** Gradients and motion curves use the
  existing `{group.key}` form already used by `components`; the web generator
  resolves them.
- **D4 — Two glows the components need.** `glow-credit` (credit bar fill) and
  `glow-dot` (latest timeline dot) come from the v2 component contracts, where
  they are written inline.
- **D5 — Tooling check.** MW-01 kept an exact key list against this
  repository's v1 `DESIGN.md`; it now asserts that every approved role is
  present, and a new test asserts the v2 keys and that no v1 leaf changed.

## Risks / Trade-offs

- NativeWind spreads `radius` into `borderRadius`, adding utility names such
  as `rounded-button`; nothing uses them yet, so the app output is unchanged.
- The token file grows; the app imports it whole already.
