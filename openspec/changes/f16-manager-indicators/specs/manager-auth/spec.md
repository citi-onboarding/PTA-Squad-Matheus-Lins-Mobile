## ADDED Requirements

### Requirement: MA-11 Dark start and Midnight Radiance 2 sign-in

The app SHALL start on a dark purple splash (`#15072B`), with no light screen
before the first view, on Android, iOS, and web. Sign-in, the
management-only refusal, and the start screens (checking the session and
starting offline) SHALL follow Midnight Radiance 2 mobile (`DESIGN.md`), with
light status bar content and the dark interface style. When the operating
system asks for reduced motion, they SHALL show the same information without
animation. Text SHALL scale with the system font size and MUST NOT be clipped
at the largest size. Sign-in fields SHALL be filled with `#1D0B3B` and bounded
by `#9276C5`; a focused field SHALL show a yellow focus ring.

#### Scenario: Dark splash

- **WHEN** the app starts
- **THEN** the splash and the Android adaptive icon background are `#15072B`,
  the interface style is dark, and the status bar content is light

#### Scenario: Dark page on web

- **WHEN** the app opens in a browser, before the first view has rendered
- **THEN** the page background is `#15072B`, not the browser's default white

#### Scenario: Focused field

- **WHEN** the manager focuses the e-mail field on sign-in
- **THEN** the field shows the yellow focus ring, and the ring goes away when
  the field loses focus

#### Scenario: Reduced motion on sign-in

- **WHEN** reduced motion is on and sign-in opens
- **THEN** the same title, fields, and "Entrar" action are shown as with
  motion on

#### Scenario: Refusal with reduced motion

- **WHEN** reduced motion is on and a seller is refused
- **THEN** "O acesso ao app é só para a gerência" is shown

#### Scenario: Largest font size on sign-in

- **WHEN** the system font size is the largest
- **THEN** the sign-in labels, fields, messages, and "Entrar" are shown in
  full, wrapping instead of being clipped
