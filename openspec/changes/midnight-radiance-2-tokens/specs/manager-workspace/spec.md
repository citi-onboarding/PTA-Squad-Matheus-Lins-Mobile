## ADDED Requirements

### Requirement: MW-07 Midnight Radiance 2 roles offered additively

The design token source SHALL offer the Midnight Radiance 2 visual roles under new names, so that the web portal can project them (F04, US-002, US-004, web ADR 0003), and it MUST keep every approved Midnight Radiance role with its name and value, so that the manager workspace presentation does not change on Android, iOS, or web.

#### Scenario: v2 roles available by name

- **WHEN** the token source is read
- **THEN** it offers the v2 glass, hairline, tint, ring, deep canvas and role colours, the v2 gradients, elevations, text glow, blurs and easing curves, the v2 radii, type roles and motion roles, and the data-grow motion delay, each with the value `DESIGN.md` v2 approves

#### Scenario: v2 values that differ from v1 take new names

- **WHEN** a v2 radius, type role or motion role has a value different from the approved role of the same name
- **THEN** the v2 value is offered under a new `-v2` name and the approved role keeps its value

#### Scenario: Approved presentation unchanged

- **WHEN** the token source is compared with the approved Midnight Radiance roles
- **THEN** every approved colour, type, radius, spacing, motion and component role is present with its original name and value
