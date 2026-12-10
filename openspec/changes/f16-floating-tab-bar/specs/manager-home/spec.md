## ADDED Requirements

### Requirement: MH-10 Floating tab bar

The signed-in tab bar SHALL float as a pill: fully rounded corners, a margin
from both screen sides and above the bottom safe area, on the `glass-strong`
surface with a hairline border. The selected tab SHALL show a `primary-tint`
pill behind its icon and label, and the other tabs SHALL show none. Screen
content SHALL keep clear of the bar, so the last item stays visible above it.
The tabs, their roles, their selected state and their 48 px targets SHALL stay
as MH-03 defines them.

#### Scenario: The bar floats

- **WHEN** a signed-in manager sees the tabs
- **THEN** the bar has fully rounded corners and a margin from the screen sides and bottom

#### Scenario: Selected tab pill

- **WHEN** Início is selected
- **THEN** Início shows a `primary-tint` pill and Risco, Avisos and Sair show none

#### Scenario: Content above the bar

- **WHEN** a screen's content reaches the bottom
- **THEN** the content ends with bottom space at least as tall as the floating bar
