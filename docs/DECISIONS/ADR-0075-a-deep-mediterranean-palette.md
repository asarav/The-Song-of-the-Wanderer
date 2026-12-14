# ADR-0075 — A deep Mediterranean palette

**Status:** accepted · 2026-12-07
**Related:** [Interface](../design/08-interface.md) · [The world in 1230](../design/05-the-world-in-1230.md) · [Assets](../ASSETS.md) · [ADR-0045](ADR-0045-women-are-opaque-and-covered.md)

## Context

The first interface shared one warm register with the art: cream parchment, ochre and
bronze over saturated earthy illustrations. Charts, reading surfaces and plates all
resolved to the same brown-beige, so coast, woodland, river and sea looked like one
desert. A first correction went to deep pine and verdigris. It removed the beige, but
put a green cast over every screen, made long reading surfaces heavy, and treated the
symptom in the interface rather than the palette of the pictures.

The user asked for the middle ground: a dark cockpit that does not strain the eye, a
reading surface with dark ink on muted stone, and pictures whose own palettes vary by
region. They also rejected a global colour grade as a shortcut.

## Decision

- The cockpit is deep warm charcoal, not pine, verdigris or green-black. The sidebar,
  title, map chrome and dialogs use that neutral family.
- Long reading happens on muted limestone with dark ink. The scene, journal, people,
  cargo, settings and route panels are stone, not luminous cream and not dark green.
- Accents are terracotta, olive, lapis and muted gold. Gold is a rule and an accent, not
  the ground; no single accent owns a screen.
- The chart is painted in several grounds: limestone plain, fallow, field, forest, slate
  mountain and blue water. The local quarter is a stone-and-field plan, not a sand field;
  the world chart is not one green field.
- There is no global filter or colour grade over the artwork. The title and scene wash is
  a neutral legibility scrim only; the picture supplies its own colour.
- Art style v4 keeps the v3 rendering and wardrobe rules but replaces "saturated earthy
  color" with deep mineral colour, restrained saturation, strong value contrast and a
  regionally varied palette. A sepia wash or a single brown-beige register is a defect.
- Four desert-dominant environment plates and the title road were replaced with
  mixed-ground v4 takes: the Ugarit market, Hattusa, Mycenae, the Kadesh camp and the
  road behind the title. Existing plates otherwise stay as shipped; no mass regeneration
  is implied.

## Consequences

- `docs/ASSETS.md` §2.2, §2.7 and the scene presets carry the v4 palette rule;
  `tools/art-style.test.ts` pins it. `docs/design/08-interface.md` carries the middle-ground
  interface rule.
- The local map, world map, ledgers and title wash use the same token family; a new screen
  cannot reintroduce the parchment field or the pine field by accident.
- The art review ledger names what each replaced plate now shows and what it still lacks.
  A plate is not re-reviewed merely because the direction changed, but a replaced plate is
  reviewed against its new picture.
- A future palette change needs a new ADR and a repaint, not a CSS filter over the set.
