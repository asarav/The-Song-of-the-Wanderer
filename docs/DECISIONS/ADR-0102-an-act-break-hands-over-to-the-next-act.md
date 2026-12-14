# ADR-0102 — An act break hands over to the next act

**Status:** accepted · 2026-12-13
**Context:** `docs/design/act-break.md` · `docs/design/03-acts.md` §3 · `docs/milestones/M9-M19-production-waves.md`
**Related:** ADR-0053 (an act ends and the next begins from how it ended) · ADR-0067 (the map is the cockpit) · ADR-0004 (truth vs knowledge)

## Context

ADR-0053 gives an act an ending and a visible time skip, but no surface of its own. Act I
closed on a card that named the day, the purse and the threads, and nothing carried the
player from that card into the world of Act II. The prologue already proves the form that
can: a passage read one beat at a time, each beside its own plate, behind a Continue
control.

The owner asked that every act hand over this way, and that the handover show the state of
the world, what the player's choice did, and the rulers, politics and lands the next act
turns to. ADR-0067 says a full-stage interlude needs its own ADR and a named reason. This
is that ADR and that reason.

The passage is called an **act break**. "Curtain" is already the name of the Act I main
thread's closing scene (`dlg.act1.curtain`), and two things called the same name in one
game are one confusion.

## Decision

1. **Every act ends on an act break.** It uses the prologue's form: one beat at a time,
   each beside a plate, a Continue control and a row of dots. It is the second full-stage
   interlude, and it covers the chart because it is a narrative cut, not a place reading.
2. **It says four things, in this order:** what the traveller did, what they carry, what
   the world did in the skip, and the land, the ruler and the quarrel the next act turns
   to. The last part is three or four cards, each one plate and one paragraph.
3. **It is read-only.** It offers no choice. The act's choices were the play.
4. **It reads knowledge only and it claims no future.** A card states who rules a land now
   and what its court wants. It never says what history will do, and every historical claim
   carries provenance like any authored line.
5. **It adds no save field.** It reads `narrative.acts`, the purse, the journal and map
   knowledge.
6. **It plays once per act, when that act's ending flag is set.** After it the map is
   playable, the roads stay open, and the journal records that the act closed and can show
   the act break again.
7. **An act break is authored after the next act's dossiers exist and before that act is
   playable.** The Act I → Act II break is M9 work that lands with M10's research; the
   later ones belong to M15, M16, M16b and M17.

## Consequences

- ADR-0067 and ADR-0073 are amended: a scene is no longer the only full-stage interlude.
- The Act I closing card moves into the act break rather than sitting beside it.
- `docs/design/act-break.md` holds the shape, the budget and the rules; the table in
  `M9-M19-production-waves.md` names which milestone authors which act break.
- The passage is a content artefact, so it is read at 1280 and 768 and at 200% text, and a
  scenario reaches each ending and the act break after it.
- Writing an act break is research work, not copy work: its cards cannot be drafted before
  the region it introduces has its rulers and politics recorded.

## Alternatives rejected

- **The closing card alone.** It can carry a day, a purse and a count. It cannot carry a
  court, a border and a war, and that is what the owner asked to see.
- **A choice at the handover.** It would make a menu of the act's consequence, which
  ADR-0053 already rejected for endings.
- **A journal entry only.** It is invisible at the moment the act ends, which is the one
  moment the player is looking for what comes next.
- **An auto-generated summary.** The world and its rulers are authored, and a generated
  paragraph cannot carry provenance.
