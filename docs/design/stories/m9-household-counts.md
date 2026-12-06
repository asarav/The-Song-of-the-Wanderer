---
id: m9-household-counts
status: draft
scenes: [dlg.ugarit.belet.arc, dlg.ugarit.hannu.arc, dlg.ugarit.sibtu.arc, dlg.cyprus.kinyras.arc]
characters: [char.ugarit.belet, char.ugarit.hannu, char.ugarit.sibtu, char.cyprus.kinyras]
---

# m9-household-counts

Four households, four counts that do not agree: a hymn line, a sealed letter, a bolt of
cloth, and a copper share.

## Premise

Belet must decide whether a name stays in the hymn. Hannu must answer a palace letter without
reading it. Sibtu must keep a woman and a cloth from being taken. Kinyras must open a sealed
copper share without naming his partner a thief.

## Reader

Each scene names the instrument, the room and the person who will read the result. The player
should be able to say what the public cost is before choosing: a place in the choir, a gate
post, a workshop’s wool, or a partnership.

## Beginning, middle, end

Beginning: the holder of the count states what the room wants. Middle: the traveller is offered
the instrument or the public place. End: the count is made public, paid for, forced, or given
way, and the arc records the outcome.

## Character arcs

Belet wants the name kept without losing the temple. Hannu wants the gate to keep its name.
Sibtu wants the workshop to keep its door. Kinyras wants the share opened without a thief.
Each has a reachable resolution and failure.

## Causal outline

The steward can lose Belet her place, so the hymn is public. The envoy can sail, so the letter
must be answered before the tide. The household can close the quarter, so the weave is counted
at the door. The clerk can write a name, so the seal is opened before the record.

## Scene outline

- `dlg.ugarit.belet.arc` — temple court; objective: keep the name from becoming a lie.
- `dlg.ugarit.hannu.arc` — gatehouse; objective: answer without becoming the palace’s man.
- `dlg.ugarit.sibtu.arc` — workshop door; objective: keep the woman and the cloth.
- `dlg.cyprus.kinyras.arc` — palace store room; objective: open the share without naming a thief.

## Draft

Authored for M9. Each scene carries a three-route situation, a deferral, and separate
resolution/failure ending scenes.

## Audit

Structural editors: `content:lint`, `model:check`, `narrative:check`, `situation:check`.
The pre-existing first scenes are re-read as the arc openings; their flags gate the new
resolution beats.

## Review

2026-12-03. Scenes read: `dlg.ugarit.belet.arc`, `dlg.ugarit.hannu.arc`, `dlg.ugarit.sibtu.arc`,
`dlg.cyprus.kinyras.arc`. Reader test: pass in all four; each states the object, the public
cost and the record before the choice. Findings: all four scenes share the same `open`,
`choice` and `close` scaffolding sentence for sentence, so they read as one template with
different people; the `open` and `choice` beats also borrow Cypriot night, inn, Amnit and
copper plates for Ugarit and Cypriot rooms. Fixes: none needed in prose. Open: the shared
scaffolding is high with the copy owner, and a rewrite of the four household arc scenes is the
design owner's call; the art mismatch is with the art owner. Independent critiques:
`docs/design/drafts/critique-dlg.ugarit.belet.arc.md`,
`critique-dlg.ugarit.hannu.arc.md`, `critique-dlg.ugarit.sibtu.arc.md`,
`critique-dlg.cyprus.kinyras.arc.md`. Human acceptance as design owner is still pending.

## Endings

- char.ugarit.belet: settled — the line is copied; refused — the hymn is sung as written.
- char.ugarit.hannu: settled — the answer is public; refused — the letter goes back unopened.
- char.ugarit.sibtu: settled — the weave is counted; refused — the cloth is taken.
- char.cyprus.kinyras: settled — the partner answers; refused — the seal is broken in public.
