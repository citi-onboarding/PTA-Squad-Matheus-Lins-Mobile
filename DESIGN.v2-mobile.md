---
version: beta
name: DistriLux Gestão — Midnight Radiance 2 (Mobile)
description: Mobile edition of the Midnight Radiance 2 proposal for the manager app (React Native 0.86, Expo 57, NativeWind 4, Reanimated 4). Translates the glass, typography and motion language of the CITi-styled prototype into native-safe tokens and patterns.
parent: DESIGN.v2.md (Midnight Radiance 2, Charged), proposal of 2026-12-04
colors:
  # --- unchanged v1 palette (already in src/styles/tokens.json) ---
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
  # --- new for v2 (add to tokens.json so code never holds a literal hex, rule R6) ---
  canvas-deep: "#0D041B"
  card: "#2A1354" # glass-top composited over canvas: the solid card colour
  card-deep: "#190934" # glass-bottom composited over canvas: lower card stop, tab bar
  card-strong: "#291256F5" # dialogs, toasts, sheets
  hairline: "#BDA4F524" # decorative divider only, 1.30:1
  highlight: "#FFFFFF0F" # 1 px top highlight on cards
  primary-tint: "#FFD8001F" # selected tab, pressed secondary, selected row
  primary-line: "#FFD8004D" # yellow 30 % border: hero card, action bar top line
  violet-glow: "#925AFF" # static background art only, never text
  role-seller: "#BDA4F5"
  role-manager: "#FFD800"
  role-finance: "#86EFAC"
  role-admin: "#FDA4AF"
typography:
  display:
    {
      fontFamily: Bricolage Grotesque,
      fontSize: "26px",
      fontWeight: 800,
      lineHeight: "32px",
      letterSpacing: "-1px",
    }
  section-title:
    {
      fontFamily: Bricolage Grotesque,
      fontSize: "20px",
      fontWeight: 700,
      lineHeight: "26px",
      letterSpacing: "-0.4px",
    }
  subtitle:
    {
      fontFamily: Bricolage Grotesque,
      fontSize: "16px",
      fontWeight: 700,
      lineHeight: "22px",
    }
  eyebrow:
    {
      fontFamily: Inter,
      fontSize: "11px",
      fontWeight: 700,
      lineHeight: "16px",
      letterSpacing: "1.5px",
      textTransform: uppercase,
    }
  kpi-value:
    {
      fontFamily: Inter,
      fontSize: "26px",
      fontWeight: 800,
      lineHeight: "32px",
      letterSpacing: "-0.8px",
      fontVariant: tabular-nums,
    }
  kpi-value-small:
    {
      fontFamily: Inter,
      fontSize: "18px",
      fontWeight: 800,
      lineHeight: "24px",
      fontVariant: tabular-nums,
    }
  financial-display:
    {
      fontFamily: Inter,
      fontSize: "30px",
      fontWeight: 800,
      lineHeight: "36px",
      letterSpacing: "-1px",
      fontVariant: tabular-nums,
    }
  body:
    { fontFamily: Inter, fontSize: "16px", fontWeight: 400, lineHeight: "24px" }
  body-small:
    { fontFamily: Inter, fontSize: "14px", fontWeight: 400, lineHeight: "20px" }
  label:
    { fontFamily: Inter, fontSize: "14px", fontWeight: 500, lineHeight: "20px" }
  action:
    { fontFamily: Inter, fontSize: "15px", fontWeight: 600, lineHeight: "20px" }
  caption:
    { fontFamily: Inter, fontSize: "12px", fontWeight: 400, lineHeight: "18px" }
  chip:
    { fontFamily: Inter, fontSize: "12px", fontWeight: 600, lineHeight: "16px" }
  tab-label:
    { fontFamily: Inter, fontSize: "12px", fontWeight: 600, lineHeight: "16px" }
radius:
  badge: "999px" # v1 4px: chips and status tags become pills
  control: "14px" # v1 8px: inputs, list rows, inner tab buttons
  button: "999px" # new key: every button is a pill
  card: "20px" # v1 12px: mobile cards (web v2 uses 28px, see "Token coupling")
  banner: "16px"
  sheet: "24px" # dialogs and bottom sheets (top corners for sheets)
  tab-item: "14px"
  pill: "999px"
spacing:
  xxs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"
  xxxl: "64px"
easing:
  standard: [0.2, 0.8, 0.2, 1] # Easing.bezier(0.2, 0.8, 0.2, 1)
  out: [0, 0, 0.58, 1] # Easing.out(Easing.ease)
motion:
  feedback: { duration: "150ms", timingFunction: ease-out }
  press: { duration: "200ms", timingFunction: standard }
  tab: { duration: "250ms", timingFunction: standard }
  overlay: { duration: "200ms", timingFunction: ease-out }
  sheet: { duration: "300ms", timingFunction: standard }
  toast: { duration: "350ms", timingFunction: standard }
  progress: { duration: "350ms", timingFunction: standard }
  enter: { duration: "500ms", timingFunction: standard }
  enter-title: { duration: "600ms", timingFunction: standard }
  data-grow: { duration: "900ms", timingFunction: standard, delay: "200ms" }
  stagger-step: { duration: "45ms", maxIndex: 10 }
  pulse: { duration: "2400ms", timingFunction: ease-out }
  pulse-warning: { duration: "1400ms", timingFunction: ease-out }
components:
  button-primary:
    {
      backgroundColor: "{colors.primary}",
      textColor: "{colors.on-primary}",
      typography: "{typography.action}",
      radius: "{radius.button}",
      minHeight: "48px",
      pressed: { backgroundColor: "{colors.primary-pressed}", scale: 0.96 },
    }
  button-secondary:
    {
      backgroundColor: "{colors.surface-interactive}",
      borderColor: "{colors.control-border}",
      textColor: "{colors.text}",
      radius: "{radius.button}",
      minHeight: "48px",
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
      minHeight: "48px",
    }
  input:
    {
      backgroundColor: "{colors.canvas-secondary}",
      borderColor: "{colors.control-border}",
      focusBorderColor: "{colors.focus}",
      radius: "{radius.control}",
      minHeight: "48px",
    }
  card:
    {
      backgroundColor: "{colors.card}",
      borderColor: "{colors.hairline}",
      topHighlight: "{colors.highlight}",
      radius: "{radius.card}",
      padding: "16px",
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
      borderColor: "{colors.primary-line}",
      valueColor: "{colors.primary}",
      valueGlow: "textShadow 0 0 16px primary @ 35 %",
    }
  chip:
    {
      typography: "{typography.chip}",
      radius: "{radius.badge}",
      paddingX: "10px",
      paddingY: "3px",
    }
  banner:
    {
      radius: "{radius.banner}",
      padding: "12px 14px",
      borderWidth: "1px",
      borderColor: currentColor,
    }
  app-header:
    {
      backgroundColor: "{colors.canvas}",
      paddingX: "18px",
      eyebrowLine: "Olá, <nome> · atualizado às HH:mm",
      title: "{typography.display}",
      borderBottom: "{colors.hairline}",
    }
  tab-bar:
    {
      backgroundColor: "{colors.card-deep}",
      borderTop: "{colors.hairline}",
      itemMinHeight: "48px",
      itemRadius: "{radius.tab-item}",
      activeFill: "{colors.primary-tint}",
      activeColor: "{colors.primary}",
      inactiveColor: "{colors.text-secondary}",
      iconSize: "20px",
    }
  sheet:
    {
      backgroundColor: "{colors.card-strong}",
      borderColor: "{colors.primary-line}",
      radius: "{radius.sheet}",
      padding: "24px",
      backdrop: "{colors.overlay}",
    }
  toast:
    {
      backgroundColor: "{colors.card-strong}",
      borderColor: "{colors.primary}",
      radius: "{radius.pill}",
      padding: "12px 18px",
      position: "bottom, above the tab bar and safe area",
    }
  status-dot:
    {
      size: "8px",
      halo: "0 → 7px, fading",
      ok: "{colors.success}",
      stale: "{colors.warning}",
    }
  progress:
    {
      trackColor: "{colors.progress-track}",
      fillColor: "{colors.primary}",
      height: "10px",
      radius: "{radius.pill}",
    }
---

# DistriLux Gestão — Midnight Radiance 2 (Mobile)

**Status.** Proposal, written on 2026-12-04. It is the mobile translation of `DESIGN.v2.md` (Midnight Radiance 2, "Charged"), which is itself a proposal pending approval by the squad, the manager (Mateus) and the client (Sofia B.). Until both are approved, the current `DESIGN.md` (alpha) stays the source of truth for this repository. Never mark it approved without the date, the channel and who approved it.

**Scope.** The manager app, "DistriLux Gestão" (US-016, US-017, US-022):

- sign-in restricted to management;
- "Esta semana" (a few clear numbers);
- "Clientes em risco";
- "Avisos";
- pull-to-refresh;
- offline snapshot;
- access denied.

The app reads only the portal back-end, never the ERP. This document changes presentation only: no new screens, routes, data or business rules.

**What carries over from the web proposal:**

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

## Platform baseline (as found in the repository on 2026-12-04)

| Need                     | Available now                                                                    | Note                                                                                                                        |
| ------------------------ | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Styling                  | NativeWind 4.2.7 + `tailwind.config.js` reading `src/styles/tokens.json`         | Rule R6: colours, fonts and radii come from tokens, never literal hex                                                       |
| Motion                   | `react-native-reanimated` 4.5.1 + worklets 0.10.1                                | Layout animations (`entering`/`exiting`), `Keyframe`, `withTiming`, `withRepeat`, `useReducedMotion`, `ReduceMotion.System` |
| Gestures                 | `react-native-gesture-handler` 2.32                                              | Press feedback, swipe if a flow asks for it                                                                                 |
| Vector art and gradients | `react-native-svg` 15.15                                                         | Use `<LinearGradient>`/`<RadialGradient>` inside `<Svg>` for the few gradients. No new dependency.                          |
| Icons                    | `lucide-react-native`                                                            | Same family as the web, stroke 1.8–2                                                                                        |
| Fonts                    | `expo-font` + `@expo-google-fonts/inter`, `manrope` (`barlow` is also installed) | Bricolage Grotesque and Inter 800 need new font imports (see Typography)                                                    |
| Blur                     | **Not installed**                                                                | No glass blur. Use solid composited colours (below). `expo-blur` only with approval.                                        |
| Linear gradient view     | **Not installed**                                                                | Use `react-native-svg`. `expo-linear-gradient` only with approval.                                                          |
| Haptics                  | **Not installed**                                                                | Optional future: `expo-haptics` for "Marcar como tratado" and refresh. Needs approval.                                      |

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

The v1 palette, its contrast table and its semantic rules apply unchanged. The table below lists only the v2 additions.

| Token          | Value                            | Usage                                                                                                           |
| -------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `card`         | `#2A1354`                        | Card surface: the web glass gradient's top stop already composited over `canvas`, so no blur or alpha is needed |
| `card-deep`    | `#190934`                        | Tab bar background, the lower stop of a card gradient                                                           |
| `card-strong`  | `#291256` @ 96 %                 | Dialogs, bottom sheets, toasts                                                                                  |
| `hairline`     | `#BDA4F5` @ 14 %                 | Dividers and non-interactive card borders. **Decorative only** (1.30:1).                                        |
| `highlight`    | white @ 6 %                      | 1 px top border that gives cards a lit edge                                                                     |
| `primary-tint` | `#FFD800` @ 12 %                 | Active tab fill, pressed secondary button, selected row                                                         |
| `primary-line` | `#FFD800` @ 30 %                 | Border of the single hero card, top line of an action bar, sheet border                                         |
| `violet-glow`  | `#925AFF`                        | Static radial art behind the header only. Never text.                                                           |
| `role-*`       | lavender / yellow / green / rose | Avatar fill + role tag. Identity, not status: always next to the role name.                                     |

NativeWind opacity modifiers (`bg-primary/10`) are acceptable when the alpha is not a named token. Prefer the named tokens above so web and mobile stay in sync.

### Contrast (WCAG relative luminance, from the hex tokens)

| Foreground on `card` `#2A1354` |   Ratio |     | Foreground on `card-deep` `#190934` |   Ratio |
| ------------------------------ | ------: | --- | ----------------------------------- | ------: |
| `text`                         | 14.73:1 |     | `text`                              | 17.22:1 |
| `text-secondary`               |  8.49:1 |     | `text-secondary`                    |  9.93:1 |
| `text-accent`                  |  7.40:1 |     | `primary` (active tab)              | 13.31:1 |
| `primary`                      | 11.39:1 |     | `success`                           | 13.21:1 |
| `error`                        |  8.39:1 |     | `error`                             |  9.81:1 |

- `primary` on the active tab fill (`primary-tint` over `card-deep`) stays above 10:1.
- `control-border` keeps 4.27:1 on `surface`: it is the boundary for inputs and **interactive** cards. The `hairline` is never the only boundary of something tappable.
- These are calculations, not a conformance claim. Check real devices with large text and both platforms' screen readers.

## Typography

| Role                                                        | Font                                            | Mobile size                            |
| ----------------------------------------------------------- | ----------------------------------------------- | -------------------------------------- |
| Screen title ("Esta semana", "Clientes em risco", "Avisos") | Bricolage Grotesque 800, −1 px tracking         | 26 / 32                                |
| Section title / card title                                  | Bricolage Grotesque 700                         | 20 / 26, 16 / 22                       |
| Header line ("Olá, Fernanda · atualizado às 14:32")         | Inter 400, `text-secondary`                     | 12 / 18                                |
| Eyebrow (optional, at most once per screen)                 | Inter 700, 11 px, +1.5 px, uppercase, `primary` | 11 / 16                                |
| Hero value (weekly revenue)                                 | Inter 800, tabular, `primary`                   | 30 / 36                                |
| Card value (overdue customers, risk counts)                 | Inter 800, tabular                              | 26 / 32, or 18 / 24 in a 2-column grid |
| Body, labels, buttons, chips, tab labels                    | Inter 400–600                                   | v1 sizes; buttons 15 px                |

**Loading fonts**

- Add these imports to `AppProviders`' `useFonts`, after approval:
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
  - 48 px minimum targets, bottom safe-area padding;
  - `accessibilityRole="tab"` and `accessibilityState={{ selected }}`.
- **Touch targets:** at least 48 × 48 logical px for every tappable element, including chips that act as filters.

## Elevation and depth

There is no blur, so depth comes from **solid layers + a lit edge + yellow light**:

| Level          | Recipe                                                                                              | Used by                                     |
| -------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| 0 — Canvas     | `canvas` (+ optional static violet glow behind the header)                                          | Screen background                           |
| 1 — Card       | `card`, 1 px `hairline` border, 1 px `highlight` top border                                         | Metric cards, risk cards, notice cards      |
| 1h — Hero card | `card` + `primary-line` border; value in `primary` with `textShadowColor` primary @ 35 %, radius 16 | **One per screen**: the weekly revenue card |
| 2 — Bar        | `card-deep` + hairline top border                                                                   | Tab bar                                     |
| 3 — Floating   | `card-strong`, `primary-line` border, `overlay` backdrop                                            | Dialogs, bottom sheets, toasts              |

**Shadows:** use few. On iOS, use `shadowColor` black @ 50 %, offset y 12, radius 24 for floating surfaces only. On Android, use `elevation` (black only). React Native 0.76+ accepts the `boxShadow` style on the New Architecture. If the team uses it for a soft yellow glow on the primary button, verify it on both platforms first and keep a plain fallback.

**Card gradient:** a card may use the web's 160° look, `card` → `card-deep`, through an absolutely positioned `<Svg>` behind the content. That is a nice-to-have. Solid `card` is the default and is correct.

## Shapes

| Element                                             | Radius |
| --------------------------------------------------- | ------ |
| Buttons, chips, status tags, role tags, toasts      | pill   |
| Inputs, list rows, inner tab buttons, tab-bar items | 14     |
| Banners                                             | 16     |
| Cards                                               | 20     |
| Dialogs, bottom sheets (top corners)                | 24     |

**Icons:** Lucide, 20 px in the tab bar and controls, 16 px inline. Stroke 1.8–2. `text-accent` by default, `primary` when selected. Tappable icons need an `accessibilityLabel`.

## Motion

### Principles (same as the web, adapted to touch)

1. **Motion follows a touch or a screen change.** No idle or decorative animation. The only loops are status indicators, and they always come with text.
2. **One curve:** `Easing.bezier(0.2, 0.8, 0.2, 1)`. Durations are about 20 % shorter than on the web, because phone sessions are short.
3. **Animate only `opacity` and `transform`** (translate, scale) through Reanimated on the UI thread. Never animate `width`, `height`, margins or layout properties.
4. **Numbers appear final.** No count-up, ever.
5. **Never celebrate before the server confirms.** "Marcar como tratado" shows its loading state until the request succeeds.
6. **Play the cascade once per screen or tab change**, not on every data refetch or re-render.

### Catalogue

| Name              | Trigger                               | Implementation (Reanimated 4)                                                                                                                                                                         | Timing                                                     |
| ----------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Press             | Any `Pressable`                       | `scale` 1 → 0.96 (cards: 0.98) with `withTiming` on `onPressIn`/`onPressOut`. Primary fill → `primary-pressed`. Secondary: border + text `primary`, fill `primary-tint`.                              | 200 ms, standard                                           |
| Title in          | Screen or tab change                  | `entering={titleIn}`: `Keyframe` from `{ opacity: 0, transform: [{ translateX: -12 }] }` to `{ opacity: 1, translateX: 0 }`                                                                           | 600 ms, standard                                           |
| Rise (cascade)    | Screen or tab change                  | `entering={rise.delay(Math.min(i, 10) * 45)}`: `Keyframe` from `{ opacity: 0, transform: [{ translateY: 16 }, { scale: 0.985 }] }`                                                                    | 500 ms, delay `i × 45 ms`, i capped at 10 (≤ 950 ms total) |
| Tab switch        | Tab press                             | Active icon `translateY(-2)` + `scale(1.1)`. Fill `primary-tint` and colour `primary` change in the same frame.                                                                                       | 250 ms, standard                                           |
| Bar grow          | First render of a progress/credit bar | `scaleX` 0 → 1 with `transformOrigin: 'left'` (Reanimated 4 supports `transformOrigin`)                                                                                                               | 900 ms, delay 200 ms                                       |
| Progress change   | The value changes                     | `scaleX` to the new ratio                                                                                                                                                                             | 350 ms, standard                                           |
| Sheet / dialog in | Opening                               | `Modal` with `animationType="fade"` for the backdrop + content `Keyframe` from `{ opacity: 0, transform: [{ translateY: 24 }, { scale: 0.97 }] }`                                                     | 300 ms, standard                                           |
| Toast in          | Feedback                              | `entering` from `{ opacity: 0, transform: [{ translateY: 16 }, { scale: 0.96 }] }`, `exiting` fade 200 ms. Announce with `AccessibilityInfo.announceForAccessibility`.                                | 350 ms                                                     |
| Sync dot          | Header / offline banner               | A halo `View` behind the 8 px dot: `scale` 1 → 1.9 and `opacity` 0.6 → 0 with `withRepeat(withTiming(...), -1)`. Green when synced, yellow when stale (faster).                                       | 2400 ms / 1400 ms                                          |
| Refresh           | Pull to refresh                       | Native `RefreshControl` with `tintColor={colors.primary}` (iOS) and `colors={[colors.primary]}` + `progressBackgroundColor={colors.card}` (Android). Plus the text "Buscando no servidor do portal…". | Native                                                     |
| Loading           | Async content                         | Native `ActivityIndicator` (already used by `Button`) with a text label. No shimmer skeletons.                                                                                                        | Native                                                     |
| Item removed      | A notice marked as handled            | `exiting={FadeOut.duration(200)}` + `layout={LinearTransition.duration(250)}` so the list closes the gap                                                                                              | 200 / 250 ms                                               |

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
| Input                   | `workspace-controls.tsx` | Radius 14, `canvas-secondary` fill, `control-border`, `focus` border on focus (already there). Error text below, error border + `error-surface`.                                                                                                                                                                               |
| Card                    | `workspace-records.tsx`  | Radius 20, `card` fill, hairline border + `highlight` top edge, 16 px padding. The interactive variant uses `control-border` and the 0.98 press scale, and announces itself as a button.                                                                                                                                       |
| Hero card (new variant) | `workspace-records.tsx`  | Weekly revenue: label in `caption`, value in `financial-display`, `primary` with a text glow, delta line ("▲ 3,2 % vs semana anterior (R$ …)"), `primary-line` border. Only one per screen.                                                                                                                                    |
| Credit / progress card  | `CreditLimitCard`        | 10 px track in `progress-track`, `primary` fill with the bar-grow entrance, real over-limit amount printed, percentage + limit label.                                                                                                                                                                                          |
| Chip / status badge     | `workspace-controls.tsx` | Pill, Inter 600 12 px, semantic surface + text from the v1 mapping. Add `Aguardando financeiro` (warning) and `Cancelado` (neutral) when the data contract supplies them.                                                                                                                                                      |
| Banner / alert          | `Alert`                  | Radius 16, 1 px currentColor border, semantic surface. Offline: warning surface + "Sem conexão. Mostrando os últimos números, buscados em dd/MM/yyyy HH:mm." Denied: "O app é só para a gerência comercial."                                                                                                                   |
| Tabs / tab bar          | `Tabs`                   | `card-deep` bar, items 48 px, active = `primary-tint` fill + `primary` icon and label + icon lift. Inactive = `text-secondary`. Never colour alone: the selected state is also exposed to accessibility.                                                                                                                       |
| Dialog / sheet          | `Modal`                  | Radius 24, `card-strong`, `primary-line` border, `overlay` backdrop, the sheet-in motion, initial focus on the title, Android back closes it.                                                                                                                                                                                  |
| Toast                   | `Toast`                  | Pill, `card-strong`, solid `primary` border, above the tab bar and the safe area, announced. Errors that need action stay on screen as a banner.                                                                                                                                                                               |
| Timeline                | `Timeline`               | Lavender 2 px line. The latest dot is `primary`, the others hollow lavender. Labels and timestamps carry the meaning.                                                                                                                                                                                                          |
| Mobile action bar       | `MobileActionBar`        | `card-strong`, `primary-line` top border, safe-area padding, one primary action.                                                                                                                                                                                                                                               |
| Header (new)            | screen level             | Greeting + real fetch time, `display` title, hairline divider, optional static violet glow.                                                                                                                                                                                                                                    |
| Role avatar (new)       | shared                   | Circle filled with the role colour and `canvas` initials, next to the role name.                                                                                                                                                                                                                                               |

**Prototype parity.** The prototype's app uses a literal amber border (`#c77700`) on the "N aviso(s) pedem ação" card. In the app, use `warning-surface` + a `warning` border. The rest of the prototype app screens map one to one onto the table above.

## Token coupling with the web (read before editing tokens.json)

Mobile owns the canonical `src/styles/tokens.json`. The web pins a mobile commit and projects it with `scripts/sync-design-tokens.mjs`. Consequences:

- **Changing an existing key changes the web on its next sync.** Example: `radius.card` 12 → 20. Agree the change with the web owner. If web and mobile values must differ (web cards 28 px, mobile 20 px), add new keys (`card-compact`, `button`) instead of overloading one key.
- **New groups** (`easing`, colour alphas) are ignored by the web script today. It only reads `colors`, `radius`, `typography`, `motion` and `spacing`. 8-digit hex colours pass through unchanged.
- **Motion values stay strings** (`"500ms"`), as today. Convert them once in `src/shared/motion.ts` (`parseInt`), not in each component.
- A token change is a normal task (spec, TDD, PR) with an ADR note. It is not part of this document.

## Native configuration to review

These are outside the token file and need a new native build (`AGENTS.md`):

- `app.json`:
  - `splash.backgroundColor` is `#F5F5F5`;
  - `android.adaptiveIcon.backgroundColor` is `#FFFFFF`;
  - `userInterfaceStyle` is `automatic`.

  With a dark-only theme, this can show a light splash before the purple app (`SystemUI.setBackgroundColorAsync(colors.canvas)` already covers the gap after the splash). Recommended values: `canvas` `#15072B` for both backgrounds and `"dark"` for the interface style.

- Status bar: light content on `canvas`.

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

| Item                                 | State                                                                     |
| ------------------------------------ | ------------------------------------------------------------------------- |
| Parent proposal (`DESIGN.v2.md`)     | Written 2026-12-04, not approved                                          |
| This mobile edition                  | Written 2026-12-04, not approved, not yet discussed with the mobile owner |
| New fonts (Bricolage, Inter 700/800) | Pending dependency approval and an ADR                                    |
| Blur / linear gradient / haptics     | Not adopted. Solid colours + `react-native-svg` cover the design.         |
| `app.json` splash and icon colours   | Recommended change, needs a native build                                  |
| Reduced motion                       | Follows the OS (decided for mobile in this proposal)                      |

## Do's and Don'ts

**Do**

- Keep the app calm: static light, one hero number, yellow only on what is live or selected.
- Use the solid `card` colour instead of trying to fake glass.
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
