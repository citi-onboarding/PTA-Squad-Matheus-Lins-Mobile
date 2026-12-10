---
version: 2.0 (mobile)
name: DistriLux Gestão — Midnight Radiance 2 (Mobile)
description: Mobile edition of Midnight Radiance 2, the visual standard since 2026-12-05, for the manager app (Expo SDK 58, React Native 0.88, NativeWind 4, Reanimated 4). Uses the approved web values through the token names in src/styles/tokens.json, and departs from them only where React Native cannot render them.
parent: Midnight Radiance 2 (Charged), the web portal's DESIGN.md, approved 2026-12-05 (web ADR 0003)
supersedes: docs/design/midnight-radiance-v1-legacy.md
colors:
  # --- approved v1 palette (unchanged) ---
  canvas: "#15072B"
  canvas-secondary: "#1D0B3B"
  surface: "#291256"
  surface-interactive: "#3A1C72"
  primary: "#FFD800"
  on-primary: "#15072B"
  primary-hover: "#FFEA66"
  primary-pressed: "#E5BE00"
  text: "#F8F5FF"
  text-secondary: "#C6B7DF"
  text-accent: "#BDA4F5"
  white: "#FFFFFF"
  divider: "#3A1C72"
  control-border: "#9276C5"
  focus: "#FFD800"
  progress-track: "#482980"
  overlay: "#0D041BCC"
  success: "#86EFAC"
  success-surface: "#193B30"
  error: "#FDA4AF"
  error-surface: "#482032"
  warning: "#FFD800"
  warning-surface: "#3C3021"
  info: "#93C5FD"
  info-surface: "#192D50"
  neutral: "#C6B7DF"
  neutral-surface: "#322541"
  # --- Midnight Radiance 2 roles used on mobile (tokens.json, MW-07) ---
  canvas-deep: "#0D041B"
  glass-top: "#3A1C7294"
  glass-bottom: "#1D0B3B8F"
  glass-strong: "#291256F5"
  hairline: "#BDA4F524"
  primary-tint: "#FFD8001F"
  primary-ring: "#FFD80024"
  violet-glow: "#925AFF"
  role-seller: "#BDA4F5"
  role-manager: "#FFD800"
  role-finance: "#86EFAC"
  role-admin: "#FDA4AF"
typography:
  display-mobile:
    {
      fontFamily: Bricolage Grotesque,
      fontSize: 26px,
      fontWeight: 800,
      lineHeight: 32px,
      letterSpacing: -0.04em,
    }
  section-title-v2:
    {
      fontFamily: Bricolage Grotesque,
      fontSize: 21px,
      fontWeight: 700,
      lineHeight: 28px,
      letterSpacing: -0.02em,
    }
  subtitle-v2:
    {
      fontFamily: Bricolage Grotesque,
      fontSize: 16px,
      fontWeight: 700,
      lineHeight: 24px,
    }
  eyebrow:
    {
      fontFamily: Inter,
      fontSize: 11px,
      fontWeight: 700,
      lineHeight: 16px,
      letterSpacing: 0.14em,
      textTransform: uppercase,
    }
  kpi-value:
    {
      fontFamily: Inter,
      fontSize: 26px,
      fontWeight: 800,
      lineHeight: 32px,
      letterSpacing: -0.03em,
      fontFeature: '"tnum" 1',
    }
  financial-display-v2: {
      fontFamily: Inter,
      fontSize: "clamp(26px, 3vw, 34px)",
      fontWeight: 800,
      lineHeight: "1.25",
      letterSpacing: -0.035em,
      fontFeature: '"tnum" 1',
    } # mobile: 26px / 32px, the size the web renders at phone widths
  body-v2:
    { fontFamily: Inter, fontSize: 14px, fontWeight: 400, lineHeight: 22px }
  body-large:
    { fontFamily: Inter, fontSize: 16px, fontWeight: 400, lineHeight: 26px }
  label-v2: {
      fontFamily: Inter,
      fontSize: 13px,
      fontWeight: 550,
      lineHeight: 20px,
    } # mobile: weight 500, the nearest loaded Inter weight
  action:
    { fontFamily: Inter, fontSize: 14px, fontWeight: 600, lineHeight: 20px }
  caption:
    { fontFamily: Inter, fontSize: 12px, fontWeight: 400, lineHeight: 18px }
  chip: { fontFamily: Inter, fontSize: 12px, fontWeight: 650, lineHeight: 18px } # mobile: weight 600
rounded:
  pill: 999px # chips, status tags, role tags, toasts
  button: 999px # every button is a pill
  control-v2: 14px # inputs, list rows, tab-bar items
  banner: 16px
  card-compact: 20px # mobile cards (the web's 28px card-v2 is for wide layouts)
  dialog-v2: 24px # dialogs and bottom sheets
spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  xxxl: 64px
easing:
  standard: cubic-bezier(.2, .8, .2, 1) # Easing.bezier(0.2, 0.8, 0.2, 1)
  in-out-cubic: cubic-bezier(.65, 0, .35, 1)
motion:
  feedback: { duration: 150ms, timingFunction: ease-out }
  press: { duration: 200ms, timingFunction: "{easing.standard}" }
  tab-v2: { duration: 250ms, timingFunction: ease-out }
  overlay-v2: { duration: 200ms, timingFunction: ease }
  dialog: { duration: 300ms, timingFunction: "{easing.standard}" }
  toast-v2: { duration: 350ms, timingFunction: "{easing.standard}" }
  progress-v2: { duration: 350ms, timingFunction: "{easing.standard}" }
  enter: { duration: 650ms, timingFunction: "{easing.standard}" }
  enter-title: { duration: 1000ms, timingFunction: "{easing.standard}" }
  data-grow:
    { duration: 1100ms, timingFunction: "{easing.standard}", delay: 300ms }
  pulse: { duration: 2600ms, timingFunction: ease-out }
components:
  button-primary:
    {
      backgroundColor: "{colors.primary}",
      textColor: "{colors.on-primary}",
      typography: "{typography.action}",
      rounded: "{rounded.button}",
      minHeight: 48px,
      pressed: { backgroundColor: "{colors.primary-pressed}", scale: 0.96 },
    }
  button-secondary:
    {
      backgroundColor: "{colors.surface-interactive}",
      borderColor: "{colors.control-border}",
      textColor: "{colors.text}",
      rounded: "{rounded.button}",
      minHeight: 48px,
      pressed:
        {
          backgroundColor: "{colors.primary-tint}",
          borderColor: "{colors.primary}",
          textColor: "{colors.primary}",
          scale: 0.96,
        },
    }
  button-ghost:
    {
      textColor: "{colors.text-accent}",
      pressedTextColor: "{colors.primary}",
      minHeight: 48px,
    }
  input:
    {
      backgroundColor: "{colors.canvas-secondary}",
      borderColor: "{colors.control-border}",
      focusBorderColor: "{colors.focus}",
      focusRing: "{colors.primary-ring}",
      rounded: "{rounded.control-v2}",
      minHeight: 48px,
    }
  card:
    {
      backgroundColor: "{colors.glass-top} over {colors.canvas}",
      borderColor: "{colors.hairline}",
      topHighlight: "white at 6 %",
      rounded: "{rounded.card-compact}",
      padding: 16px,
    }
  card-interactive:
    {
      extends: card,
      borderColor: "{colors.control-border}",
      pressed: { borderColor: "{colors.primary}", scale: 0.98 },
    }
  card-hero:
    {
      extends: card,
      borderColor: "primary at 30 %",
      valueColor: "{colors.primary}",
      valueGlow: "text shadow 0 0 24px, primary at 35 % (web glow-value)",
    }
  chip:
    {
      typography: "{typography.chip}",
      rounded: "{rounded.pill}",
      paddingX: 10px,
      paddingY: 3px,
    }
  banner:
    {
      rounded: "{rounded.banner}",
      padding: 12px 14px,
      borderWidth: 1px,
      borderColor: currentColor,
    }
  app-header:
    {
      backgroundColor: "{colors.canvas}",
      paddingX: 16px,
      eyebrowLine: "Olá, <nome> · atualizado às HH:mm",
      title: "{typography.display-mobile}",
      borderBottom: "{colors.hairline}",
    }
  tab-bar:
    {
      backgroundColor: "{colors.glass-bottom} over {colors.canvas}",
      borderTop: "{colors.hairline}",
      itemMinHeight: 48px,
      itemRounded: "{rounded.control-v2}",
      activeFill: "{colors.primary-tint}",
      activeColor: "{colors.primary}",
      inactiveColor: "{colors.text-secondary}",
      iconSize: 20px,
    }
  sheet:
    {
      backgroundColor: "{colors.glass-strong}",
      borderColor: "primary at 30 %",
      rounded: "{rounded.dialog-v2}",
      padding: 24px,
      backdrop: "{colors.overlay}",
    }
  toast:
    {
      backgroundColor: "{colors.glass-strong}",
      borderColor: "{colors.primary}",
      rounded: "{rounded.pill}",
      padding: 12px 18px,
      position: "bottom, above the floating tab bar: bottom = useTabBarClearance()",
    }
  status-dot:
    {
      size: 8px,
      halo: "0 → 7px, fading",
      ok: "{colors.success}",
      stale: "{colors.warning}",
    }
  progress:
    {
      trackColor: "{colors.progress-track}",
      fillColor: "{colors.primary}",
      height: 10px,
      rounded: "{rounded.pill}",
    }
---

# DistriLux Gestão — Midnight Radiance 2 (Mobile)

**Status.** The visual standard of the manager app. Midnight Radiance 2 was approved by Matheus (manager) on 2026-12-05, in the review of web pull request #13 and in web [ADR 0003](https://github.com/citi-onboarding/PTA-Squad-Matheus-Lins-web/blob/main/docs/adr/0003-midnight-radiance-2.md), as the standard of the portal and the manager app. This mobile edition was written by Thiago on 2026-12-04 and aligned with the approved values and the token names of `src/styles/tokens.json` on 2026-12-07 (pull request #6). The client (Sofia B.) has not reviewed it yet: record her review in the table at the end.

**Source of truth.** This file alone answers visual questions for the app. The v1 text is kept unchanged in [`docs/design/midnight-radiance-v1-legacy.md`](docs/design/midnight-radiance-v1-legacy.md) as the record of the screens built up to F16. Those screens use v1 tokens until the adoption task (#27) migrates them: v2 values, the Bricolage font and the motion catalogue reach code only through that task, never hand-coded in a screen.

**Values.** Every value comes from the approved web `DESIGN.md` through a key in `tokens.json`. A v2 value that differs from a v1 role has a `-v2` key (`card-v2`, `section-title-v2`), and the v1 key keeps its value. Mobile departs from the web only where React Native cannot render the web value; each departure is marked "mobile:" in the front matter and listed in "Token coupling with the web"

**Scope.** The manager app, "DistriLux Gestão" (US-016, US-017, US-022):

- sign-in restricted to management;
- "Esta semana" (a few clear numbers);
- "Clientes em risco";
- "Avisos";
- pull-to-refresh;
- offline snapshot;
- access denied.

The app reads only the portal back-end, never the ERP. This document changes presentation only: no new screens, routes, data or business rules.

**What carries over from the web edition:**

- the palette and semantic roles;
- the role colours;
- Bricolage Grotesque for headings;
- Inter 800 with tabular numbers for values;
- pill buttons and chips, and larger corners;
- the "one hero per region" rule;
- one easing curve;
- one entrance cascade per screen change;
- numbers shown at their final value;
- status loops paired with text.

**What does not carry over:**

- the ambient canvas (aurora animation, constellation, lightning);
- the delivery-truck transition;
- the cursor spotlight, 3D tilt, magnetic buttons and parallax;
- the typewriter hero;
- the command palette;
- gradient text.

These need a pointer or a web canvas, or cost too much on a phone. The manager app stays calm: it is checked quickly, often on the move.

## Platform baseline (as found in the repository on 2026-12-07)

| Need                     | Available now                                                                                             | Note                                                                                                                        |
| ------------------------ | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Styling                  | NativeWind 4.2.7 + `tailwind.config.js` reading `src/styles/tokens.json` (Expo SDK 58, React Native 0.88) | Rule R6: colours, fonts and radii come from tokens, never literal hex                                                       |
| Motion                   | `react-native-reanimated` 4.7.1 + worklets 0.13.0                                                         | Layout animations (`entering`/`exiting`), `Keyframe`, `withTiming`, `withRepeat`, `useReducedMotion`, `ReduceMotion.System` |
| Gestures                 | `react-native-gesture-handler` 3.3                                                                        | Press feedback, swipe if a flow asks for it                                                                                 |
| Vector art and gradients | `react-native-svg` 15.16                                                                                  | Use `<LinearGradient>`/`<RadialGradient>` inside `<Svg>` for the few gradients. No new dependency.                          |
| Icons                    | `lucide-react-native`                                                                                     | Same family as the web, stroke 1.8–2                                                                                        |
| Fonts                    | `expo-font` + `@expo-google-fonts/inter`, `manrope` (`barlow` is also installed)                          | Bricolage Grotesque and Inter 800 need new font imports (see Typography)                                                    |
| Blur                     | **Not installed**                                                                                         | No glass blur. Use solid composited colours (below). `expo-blur` only with approval.                                        |
| Linear gradient view     | **Not installed**                                                                                         | Use `react-native-svg`. `expo-linear-gradient` only with approval.                                                          |
| Haptics                  | **Not installed**                                                                                         | Optional future: `expo-haptics` for "Marcar como tratado" and refresh. Needs approval.                                      |

Every new dependency follows `AGENTS.md`:

- install with `pnpm exec expo install`, with an exact pin;
- open an ADR;
- a native dependency or an `app.json` change means a new native build, which must be said in the proposal and the PR.

## Concept on a phone

**Night switchboard, at rest.** It is the same idea as on the web: dark purple everywhere, yellow only where something is live. The phone shows it through **static light** instead of moving light:

- a soft violet glow painted once behind the header;
- yellow on the hero number and the selected tab;
- a breathing sync dot.

Nothing loops except status. Nothing moves unless the user acted or the screen changed.

## Colors

The v1 palette, its contrast table and its semantic rules apply unchanged. The table below lists only the v2 roles the app uses.

**Glass without blur.** The app paints no animated background, so a translucent glass colour over the plain `canvas` already looks like the web's glass: `glass-top` over `canvas` composites to `#2A1354` and `glass-bottom` to `#190934`. Use the glass tokens directly on a `canvas` background; no blur library and no extra solid colour token are needed.

| Token          | Value                            | Usage                                                                       |
| -------------- | -------------------------------- | --------------------------------------------------------------------------- |
| `glass-top`    | `#3A1C72` @ 58 %                 | Card surface over `canvas` (shows as `#2A1354`)                             |
| `glass-bottom` | `#1D0B3B` @ 56 %                 | The lower stop of a card gradient                                           |
| `glass-strong` | `#291256` @ 96 %                 | Dialogs, bottom sheets, toasts, the floating tab bar (MH-10)                |
| `hairline`     | `#BDA4F5` @ 14 %                 | Dividers and non-interactive card borders. **Decorative only** (1.30:1).    |
| white @ 6 %    | `border-white/[0.06]`            | 1 px top border that gives cards a lit edge (the web `inset-highlight`)     |
| `primary-tint` | `#FFD800` @ 12 %                 | Active tab fill, pressed secondary button, selected row                     |
| primary @ 30 % | `border-primary/30`              | Border of the single hero card, top line of an action bar, sheet border     |
| `primary-ring` | `#FFD800` @ 14 %                 | Focus ring around a focused input                                           |
| `violet-glow`  | `#925AFF`                        | Static radial art behind the header only. Never text.                       |
| `role-*`       | lavender / yellow / green / rose | Avatar fill + role tag. Identity, not status: always next to the role name. |

NativeWind opacity modifiers (`border-primary/30`) are acceptable when the alpha is not a named token, as for the two rows above. Prefer a named token whenever one exists, so web and mobile stay in sync.

### Contrast (WCAG relative luminance, from the hex tokens)

| On `glass-top` (`#2A1354`) |   Ratio |     | On `glass-bottom` (`#190934`) |   Ratio |
| -------------------------- | ------: | --- | ----------------------------- | ------: |
| `text`                     | 14.73:1 |     | `text`                        | 17.22:1 |
| `text-secondary`           |  8.49:1 |     | `text-secondary`              |  9.93:1 |
| `text-accent`              |  7.40:1 |     | `primary` (active tab)        | 13.31:1 |
| `primary`                  | 11.39:1 |     | `success`                     | 13.21:1 |
| `error`                    |  8.39:1 |     | `error`                       |  9.81:1 |

- `primary` on the active tab fill (`primary-tint` over the tab bar) stays above 10:1.
- `control-border` keeps 4.27:1 on `surface`: it is the boundary for inputs and **interactive** cards. The `hairline` is never the only boundary of something tappable.
- These are calculations, not a conformance claim. Check real devices with large text and both platforms' screen readers.

## Typography

| Role                                                        | Font                                                         | Mobile size                            |
| ----------------------------------------------------------- | ------------------------------------------------------------ | -------------------------------------- |
| Screen title ("Esta semana", "Clientes em risco", "Avisos") | `display-mobile`: Bricolage Grotesque 800, −0.04 em          | 26 / 32                                |
| Section title / card title                                  | `section-title-v2`, `subtitle-v2`: Bricolage 700             | 21 / 28, 16 / 24                       |
| Header line ("Olá, Fernanda · atualizado às 14:32")         | `caption`: Inter 400, `text-secondary`                       | 12 / 18                                |
| Eyebrow (optional, at most once per screen)                 | `eyebrow`: Inter 700, +0.14 em, uppercase                    | 11 / 16                                |
| Hero value (weekly revenue)                                 | `financial-display-v2`: Inter 800, tabular, `primary`        | 26 / 32 (the web clamp at phone width) |
| Card value (overdue customers, risk counts)                 | `kpi-value`: Inter 800, tabular                              | 26 / 32                                |
| Body, long text                                             | `body-v2`, `body-large`: Inter 400                           | 14 / 22, 16 / 26                       |
| Labels, buttons, chips, tab labels                          | `label-v2` (500 on mobile), `action`, `chip` (600 on mobile) | 13 / 20, 14 / 20, 12 / 18              |

**Loading fonts**

- Add these imports to `AppProviders`' `useFonts` in the adoption task (#27), with the dependency approval and its ADR:
  - `Inter_700Bold` and `Inter_800ExtraBold`, from the Inter package already installed;
  - Bricolage Grotesque 700 and 800, through its `@expo-google-fonts` package (confirm the package name and version with `pnpm exec expo install`, and check the OFL licence in the ADR).
- Extend `fontFamily` in `tailwind.config.js` with `display` (Bricolage 800), `display-bold` (Bricolage 700) and `numeric` (Inter 800).
- Keep Manrope as the fallback until every screen has migrated.
- `barlow` is installed but not part of the system: do not use it.

**Font scaling**

- Never set `allowFontScaling={false}`.
- On KPI cards you may cap `maxFontSizeMultiplier` at 1.6. Let values wrap rather than clip.
- Use `fontVariant: ['tabular-nums']` for every amount and count. Keep "R$" and the amount on one line when possible, but allow reflow.

## Layout

- **Screen:** `SafeAreaView` (edge-to-edge is already on), 16 px horizontal margins, content in a `ScrollView` with a `RefreshControl`.
- **Header:**
  - the greeting line with the real fetch time, plus " (sem conexão)" when offline;
  - the screen title in `display`;
  - a hairline bottom border;
  - optional static art: a violet radial glow drawn with `react-native-svg`, at most 120 px tall, `pointerEvents="none"`.
- **Content:** a vertical stack of cards, 12 px gap. Metrics may sit in a 2-column grid (`flex-row flex-wrap`, 8 px gap) when the values fit. Long names wrap.
- **Tab bar:**
  - three destinations, Início (`LayoutDashboard`), Risco (`TriangleAlert`) and Avisos (`Bell`, with the count in the label: "Avisos (4)"), plus Sair;
  - a floating pill (MH-10): `glass-strong`, hairline border, `rounded-pill`, 64 px tall, 16 px from each side and 12 px above the bottom safe area, with the floating shadow; the selected tab sits on a `primary-tint` pill, icon above label;
  - scrolling screens end with room for the bar (`useTabBarClearance`, `src/shared/floating-tab-bar.tsx`);
  - 48 px minimum targets;
  - `accessibilityRole="tab"` and `accessibilityState={{ selected }}`.
- **Touch targets:** at least 48 × 48 logical px for every tappable element, including chips that act as filters.

## Elevation and depth

There is no blur, so depth comes from **solid layers + a lit edge + yellow light**:

| Level          | Recipe                                                                                                 | Used by                                     |
| -------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------- |
| 0 — Canvas     | `canvas` (+ optional static violet glow behind the header)                                             | Screen background                           |
| 1 — Card       | `glass-top`, 1 px `hairline` border, 1 px white 6 % top border                                         | Metric cards, risk cards, notice cards      |
| 1h — Hero card | `glass-top` + primary 30 % border; value in `primary` with `textShadowColor` primary @ 35 %, radius 24 | **One per screen**: the weekly revenue card |
| 2 — Bar        | `glass-strong` pill, hairline border, floating shadow, away from the screen edges                      | Tab bar (MH-10)                             |
| 3 — Floating   | `glass-strong`, primary 30 % border, `overlay` backdrop                                                | Dialogs, bottom sheets, toasts              |

**Shadows:** use few. On iOS, use `shadowColor` black @ 50 %, offset y 12, radius 24 for floating surfaces only. On Android, use `elevation` (black only). React Native 0.76+ accepts the `boxShadow` style on the New Architecture. If the team uses it for a soft yellow glow on the primary button, verify it on both platforms first and keep a plain fallback.

**Card gradient:** a card may use the web's 160° look, `glass-top` → `glass-bottom`, through an absolutely positioned `<Svg>` behind the content. That is a nice-to-have. Plain `glass-top` is the default and is correct.

## Shapes

| Element                                             | Radius                 |
| --------------------------------------------------- | ---------------------- |
| Buttons, chips, status tags, role tags, toasts      | `button`, `pill` (999) |
| Inputs, list rows, inner tab buttons, tab-bar items | `control-v2` (14)      |
| Banners                                             | `banner` (16)          |
| Cards                                               | `card-compact` (20)    |
| Dialogs, bottom sheets (top corners)                | `dialog-v2` (24)       |

Chips and status tags are pills (`rounded-pill`). The v1 `badge` key keeps 4 px for the screens not yet migrated.

**Icons:** Lucide, 20 px in the tab bar and controls, 16 px inline. Stroke 1.8–2. `text-accent` by default, `primary` when selected. Tappable icons need an `accessibilityLabel`.

## Motion

### Principles (same as the web, adapted to touch)

1. **Motion follows a touch or a screen change.** No idle or decorative animation. The only loops are status indicators, and they always come with text.
2. **One curve:** `Easing.bezier(0.2, 0.8, 0.2, 1)` (`easing.standard`). Durations are the web's, read from `tokens.motion`; never write a duration in a component.
3. **Animate only `opacity` and `transform`** (translate, scale) through Reanimated on the UI thread. Never animate `width`, `height`, margins or layout properties.
4. **Numbers appear final.** No count-up, ever.
5. **Never celebrate before the server confirms.** "Marcar como tratado" shows its loading state until the request succeeds.
6. **Play the cascade once per screen or tab change**, not on every data refetch or re-render.

### Catalogue

| Name              | Trigger                               | Implementation (Reanimated 4)                                                                                                                                                                            | Timing                                            |
| ----------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Press             | Any `Pressable`                       | `scale` 1 → 0.96 (cards: 0.98) with `withTiming` on `onPressIn`/`onPressOut`. Primary fill → `primary-pressed`. Secondary: border + text `primary`, fill `primary-tint`.                                 | `press` 200 ms, standard                          |
| Title in          | Screen or tab change                  | `entering={titleIn}`: `Keyframe` from `{ opacity: 0, transform: [{ translateX: -12 }] }` to `{ opacity: 1, translateX: 0 }`                                                                              | `enter-title` 1000 ms, standard                   |
| Rise (cascade)    | Screen or tab change                  | `entering={rise.delay(Math.min(i, 10) * 55)}`: `Keyframe` from `{ opacity: 0, transform: [{ translateY: 16 }, { scale: 0.985 }] }`                                                                       | `enter` 650 ms, delay `i × 55 ms`, i capped at 10 |
| Tab switch        | Tab press                             | Active icon `translateY(-2)` + `scale(1.1)`. Fill `primary-tint` and colour `primary` change in the same frame.                                                                                          | `tab-v2` 250 ms, ease-out                         |
| Bar grow          | First render of a progress/credit bar | `scaleX` 0 → 1 with `transformOrigin: 'left'` (Reanimated 4 supports `transformOrigin`)                                                                                                                  | `data-grow` 1100 ms, delay 300 ms                 |
| Progress change   | The value changes                     | `scaleX` to the new ratio                                                                                                                                                                                | `progress-v2` 350 ms, standard                    |
| Sheet / dialog in | Opening                               | `Modal` with `animationType="fade"` for the backdrop + content `Keyframe` from `{ opacity: 0, transform: [{ translateY: 24 }, { scale: 0.97 }] }`                                                        | `dialog` 300 ms, standard                         |
| Toast in          | Feedback                              | `entering` from `{ opacity: 0, transform: [{ translateY: 16 }, { scale: 0.96 }] }`, `exiting` fade 200 ms. Announce with `AccessibilityInfo.announceForAccessibility`.                                   | `toast-v2` 350 ms                                 |
| Sync dot          | Header / offline banner               | A halo `View` behind the 8 px dot: `scale` 1 → 1.9 and `opacity` 0.6 → 0 with `withRepeat(withTiming(...), -1)`. Green when synced, yellow when stale; the text says which.                              | `pulse` 2600 ms                                   |
| Refresh           | Pull to refresh                       | Native `RefreshControl` with `tintColor={colors.primary}` (iOS) and `colors={[colors.primary]}` + `progressBackgroundColor={colors.surface}` (Android). Plus the text "Buscando no servidor do portal…". | Native                                            |
| Loading           | Async content                         | Native `ActivityIndicator` (already used by `Button`) with a text label. No shimmer skeletons.                                                                                                           | Native                                            |
| Item removed      | A notice marked as handled            | `exiting={FadeOut.duration(200)}` + `layout={LinearTransition.duration(250)}` so the list closes the gap                                                                                                 | 200 / 250 ms                                      |

Rules:

- Define the keyframes once, in a shared module (`src/shared/motion.ts`), together with the durations read from `tokens.motion`.
- Components import `rise`, `titleIn`, `press` and the rest, and never redefine curves or durations.

### Not on mobile

- Ambient canvas, aurora drift, lightning, sparks.
- The truck transition: use the native stack transition.
- Spotlight, tilt, magnetic, parallax, typewriter, conic border, gradient-text shimmer: there is no `MaskedView` dependency, and it is not needed.
- Brand shimmer: the wordmark is solid.
- Pointer-only hover states.

### Reduced motion

- **Follow the OS setting.** Read `useReducedMotion()` from Reanimated. Pass `.reduceMotion(ReduceMotion.System)` explicitly on every layout animation, so the intent is visible in code.
- When reduced motion is on:
  - entrances render in place, with no delay;
  - the sync halo is static and the text stays;
  - press feedback keeps the colour change and drops the scale;
  - the bar grow is skipped.
- No information or feedback may depend on motion.
- The web prototype's "always on" demo override does **not** apply to the app.

### Performance

- All animated styles run through `useAnimatedStyle` or layout animations on the UI thread. No `Animated` from `react-native` alongside them.
- Cap the cascade at 10 items. Long lists (`FlatList`) animate only the first screenful.
- No continuously running animation except the sync halo (one small view).
- The React Compiler is enabled (`experiments.reactCompiler`): keep animation worklets pure.

## Components (mobile contracts)

The v1 component contracts apply. These are the v2 changes, mapped to the existing files in `src/shared/components`.

| Component               | File today               | v2 contract                                                                                                                                                                                                                                                                                                                    |
| ----------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Button                  | `button.tsx`             | Radius `button` (pill) instead of `control`. Keep `min-h-12`. Add the 0.96 press scale with Reanimated. Secondary pressed state: `primary-tint` fill + `primary` border and text. Ghost: `text-accent`, pressed `primary`. Disabled stays `opacity-50` + `accessibilityState.disabled`. Loading keeps the `ActivityIndicator`. |
| Input                   | `workspace-controls.tsx` | Radius `control-v2`, `canvas-secondary` fill, `control-border`, `focus` border plus a `primary-ring` ring on focus. Error text below, error border + `error-surface`.                                                                                                                                                          |
| Card                    | `workspace-records.tsx`  | Radius `card-compact`, `glass-top` fill, hairline border + white 6 % top edge, 16 px padding. The interactive variant uses `control-border` and the 0.98 press scale, and announces itself as a button.                                                                                                                        |
| Hero card (new variant) | `workspace-records.tsx`  | Weekly revenue: label in `caption`, value in `financial-display-v2`, `primary` with a text glow, delta line ("▲ 3,2 % vs semana anterior (R$ …)"), primary 30 % border. Only one per screen.                                                                                                                                   |
| Credit / progress card  | `CreditLimitCard`        | 10 px track in `progress-track`, `primary` fill with the bar-grow entrance, real over-limit amount printed, percentage + limit label.                                                                                                                                                                                          |
| Chip / status badge     | `workspace-controls.tsx` | Pill, `chip` (Inter 600, 12 px), semantic surface + text from the v1 mapping. Add `Aguardando financeiro` (warning) and `Cancelado` (neutral) when the data contract supplies them.                                                                                                                                            |
| Banner / alert          | `Alert`                  | Radius `banner`, 1 px currentColor border, semantic surface. Offline: warning surface + "Sem conexão. Mostrando os últimos números, buscados em dd/MM/yyyy HH:mm." Denied: "O app é só para a gerência comercial."                                                                                                             |
| Tabs / tab bar          | `Tabs`                   | floating `glass-strong` pill (MH-10), items 48 px, active = `primary-tint` pill + `primary` icon and label + icon lift. Inactive = `text-secondary`. Never colour alone: the selected state is also exposed to accessibility.                                                                                                  |
| Dialog / sheet          | `Modal`                  | Radius `dialog-v2`, `glass-strong`, primary 30 % border, `overlay` backdrop, the sheet-in motion, initial focus on the title, Android back closes it.                                                                                                                                                                          |
| Toast                   | `Toast`                  | Pill, `glass-strong`, solid `primary` border, above the tab bar and the safe area, announced. Errors that need action stay on screen as a banner.                                                                                                                                                                              |
| Timeline                | `Timeline`               | Lavender 2 px line. The latest dot is `primary`, the others hollow lavender. Labels and timestamps carry the meaning.                                                                                                                                                                                                          |
| Mobile action bar       | `MobileActionBar`        | `glass-strong`, primary 30 % top border, safe-area padding, one primary action.                                                                                                                                                                                                                                                |
| Header (new)            | screen level             | Greeting + real fetch time, `display-mobile` title, hairline divider, optional static violet glow.                                                                                                                                                                                                                             |
| Role avatar (new)       | shared                   | Circle filled with the role colour and `canvas` initials, next to the role name.                                                                                                                                                                                                                                               |

**Prototype parity.** The prototype's app uses a literal amber border (`#c77700`) on the "N aviso(s) pedem ação" card. In the app, use `warning-surface` + a `warning` border. The rest of the prototype app screens map one to one onto the table above.

## Token coupling with the web (read before editing tokens.json)

Mobile owns the canonical `src/styles/tokens.json`. The web pins a mobile commit and projects it with `scripts/sync-design-tokens.mjs`. The v2 roles were added as new keys by the `midnight-radiance-2-tokens` change (MW-07, pull request #7). Consequences:

- **Never change an existing key's value.** The web picks the change up on its next sync. A v2 value that differs takes a `-v2` key (web ADR 0004), as `card-v2` and `section-title-v2` do.
- **Motion values stay strings** (`"650ms"`). Convert them once in `src/shared/motion.ts` (`parseInt`), not in each component. Curves are `{easing.*}` references; resolve them there too.
- **Where mobile departs from the web, and why:**
  - `financial-display-v2` is a CSS `clamp()`; the app uses 26 / 32, the size the web renders at phone widths.
  - `label-v2` (550) and `chip` (650) use weights the app does not load; the app uses 500 and 600.
  - Glass colours are drawn without blur: over the plain `canvas` they look the same.
  - The web `stagger-step` (55 ms) has no token yet; the cascade uses 55 ms until the adoption task adds it.
- A token change is a normal task (spec, TDD, PR). It is not part of this document.

## Native configuration

These are outside the token file and need a new native build (`AGENTS.md`). Applied in `f16-manager-indicators` (manager-auth MA-11):

- `app.json`:
  - `splash.backgroundColor` is `canvas` `#15072B`;
  - `android.adaptiveIcon.backgroundColor` is `canvas` `#15072B`;
  - `userInterfaceStyle` is `"dark"`.

  `SystemUI.setBackgroundColorAsync(colors.canvas)` covers the gap after the splash, and the navigation theme paints `canvas` under every view and the translucent tab bar.

- Status bar: light content on `canvas`.
- Web: `src/app/+html.tsx` paints `canvas` on `<html>` before the first view.

## Verification before calling it done

- Test on a real Android and iOS device or simulator, at default and largest font size, with reduced motion off and on.
- With reduced motion on, every screen must show the same information.
- **Screen readers:**
  - TalkBack and VoiceOver read the header time, the chips, the selected tab, the toasts and the offline banner;
  - focus order follows the visual order;
  - dialogs trap and return focus.
- **States:** loading, empty, error, offline (with snapshot), denied, plus long customer names, large BRL values and 4+ notices.
- **Performance:** no dropped frames during the cascade on a mid-range Android device (use the performance monitor).
- `pnpm verify`. `pnpm build` + `pnpm run doctor` when fonts, dependencies or `app.json` change.
- Record what was not tested.

## Review record

| Item                                  | State                                                                                                                           |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Midnight Radiance 2 (web `DESIGN.md`) | Approved by Matheus (manager) on 2026-12-05, web PR #13 and web ADR 0003                                                        |
| This mobile edition                   | Written 2026-12-04 by Thiago; aligned with the approved values and tokens on 2026-12-07 in pull request #6, reviewed by Matheus |
| Client review (Sofia B.)              | Pending                                                                                                                         |
| New fonts (Bricolage, Inter 700/800)  | Installed in `f16-manager-indicators`; recorded in ADR 0002, still `proposed` until the dependency approval is recorded         |
| Blur / linear gradient / haptics      | Not adopted. Solid colours + `react-native-svg` cover the design.                                                               |
| `app.json` splash and icon colours    | Applied in `f16-manager-indicators`; needs a native build, not yet seen on a device                                             |
| Reduced motion                        | Follows the OS (PM decision)                                                                                                    |

## Do's and Don'ts

**Do**

- Keep the app calm: static light, one hero number, yellow only on what is live or selected.
- Use the glass tokens over the plain `canvas` instead of adding a blur library.
- Animate on the UI thread with Reanimated, once per screen change, with the shared curve.
- Pair every status colour and loop with text. Expose the selected state to accessibility.
- Show the real fetch time, keep the offline snapshot, and label it.

**Don't**

- Port the web atmosphere (canvas, lightning, truck, tilt, spotlight) to the phone.
- Animate numbers, layout properties, or anything while the user is reading a list.
- Put literal hex colours in components (R6). Add a token.
- Add blur, gradient, haptics or font packages without the dependency process.
- Use the hairline as the only boundary of something tappable.
- Claim approval, accessibility conformance or performance without evidence.
