## Why

The manager asked (2026-12-10) for the signed-in tab bar to float as a pill,
like a reference image, instead of the full-width strip at the bottom. The app
keeps its dark Midnight Radiance 2 look (F16, US-016).

## What Changes

- The tab bar floats as a rounded pill, away from the screen sides and the
  bottom safe area, on the `glass-strong` surface with a hairline border and
  the floating shadow.
- The selected tab shows a `primary-tint` pill behind its icon and label.
- Screen content keeps clear of the bar.
- DESIGN.md: the tab bar section and the elevation table.
- Not included: a notification dot or count; new or renamed tabs; a light bar.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `manager-home`: an added requirement for the floating tab bar (MH-10). The
  tabs, roles and selected state of MH-03 do not change.

## Impact

- **Navigation:** visual only; same routes and tabs.
- **Screens:** content gains bottom space for the bar.
- **Design system:** DESIGN.md changes the tab bar pattern.
- **Platforms:** Android, iOS and web; shadows follow DESIGN.md (iOS shadow,
  Android elevation).
