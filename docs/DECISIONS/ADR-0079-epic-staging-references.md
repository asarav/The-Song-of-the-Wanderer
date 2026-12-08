# ADR-0079 — Epic staging is a reference, not a film finish

**Status:** accepted · 2026-12-07
**Related:** [Assets](../ASSETS.md) · [ADR-0075](ADR-0075-a-deep-mediterranean-palette.md) · [ADR-0078](ADR-0078-regional-ground-foliage-contract.md) · [ADR-0050](ADR-0050-an-agent-may-review-a-plate.md)

## Context

The approved art direction is a painted Late Bronze Age illustration, not a film still:
no photographic realism, no 3D render, no cinematic lens effects. At the same time the
plates need the scale, intimacy and weather of a historical epic rather than a flat
catalogue of objects. The user named four staging references: _Gladiator_ (Ridley Scott,
2000), _The Odyssey_ (Christopher Nolan, 2026), and, to a lesser extent, _Spartacus_
(Stanley Kubrick, 1960) and _Ben-Hur_ (William Wyler, 1959). _The Prince of Egypt_
(DreamWorks, 1998) was named separately as a storytelling and image-craft reference:
how a shot carries stakes, dread, scale and emotion without prose, and how a sequence of
images can hold a whole beat. It is not a style reference.

Naming a film in a text-to-image prompt is dangerous. It pulls actor likeness, Roman
armour, film grain, a grade, a letterbox and a literal scene. None of those belongs in this
game, and several are already explicit exclusions. The useful part of the reference is
compositional: where the camera stands, how many planes the picture has, how a human face
sits inside massed action, and how weather and work make the scale feel real.

## Decision

- Add an `epic` scene preset: low or wide camera at the edge of a crowd or procession, one
  near human anchor, one hard directional source through dust, smoke or spray, three
  planes (foreground detail, massed workers, distant gate/ship/ridge), and a restrained
  ochre/olive/oxblood/slate script with one saturated accent.
- Add a positive staging sentence to the style block: historical epic depth, human scale,
  hard direction, atmosphere and tactile surfaces, then an explicit "painted staging, not
  a film still" with no letterbox, lens flare, anamorphic bokeh, photographic realism or
  3D render.
- Add `--beat` to the prompt builder. The beat is an authoring note, printed above the
  style block and never included in the pasted image prompt; the subject and composition
  must carry it. The first replacement pass proved the risk: a beat sentence placed in the
  prompt was rendered as a sign over a gate. The Prince of Egypt reference is about what an
  image does in a story: scale becomes awe, colour becomes feeling, one gesture carries a
  relationship, and an intimate face cuts against the monumental frame. A plate that does
  not carry its beat is a failed plate even when its palette passes.
- `EPIC_REFERENCES` and `STORY_REFERENCES` in `tools/art-style.ts` record the references
  with `use` and `doNotImport`. Their names are pinned in `docs/ASSETS.md` §2.14–2.15 and
  must never appear in a generation prompt; the test suite checks both.
- The references are translated into paint terms. The Roman films' architecture, armour,
  sandals, arena and monument vocabulary are not imported. The Prince of Egypt's frames are
  not a compositional or stylistic target: its sail rigs, dress and architecture are not
  copied, and its 2D character design, musical staging and animation finish are not
  imported. The game remains painted Late Bronze Age, with its own rig and palette.
- Colour scripts are restrained, not grades: Gladiator's ochre/charcoal/oxblood, The
  Odyssey's sea-slate/sea-green/linen/bronze/fire, Spartacus's terracotta/red/gold against
  deep blue, Ben-Hur's limestone/dust/blue with one Tyrian accent. Regional palette wins;
  no sepia wash, no Technicolor default.

## Consequences

- A plate is judged on two axes: does it belong to the painted visual language, and does it
  carry the beat? The palette gate and the prose review answer different parts of that.
- The epic preset is not a licence for spectacle. It requires a near human anchor, work
  and weather; a wide empty postcard fails its own direction.
- The film references remain historical/epic cinema about other periods. They are staging
  and storytelling references, not a shot list; any attempt to paint Roman material, a film
  still or The Prince of Egypt's frames as a target is rejected under the existing
  architecture, ship and finish exclusions.
- Changing the reference set or importing a new film is an ADR-level art-direction change,
  not a one-off prompt.
