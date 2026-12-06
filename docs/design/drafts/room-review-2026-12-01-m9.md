---
status: draft
---

# M9 content room — critique and guardrail record

**Date:** 2026-12-01
**Status:** agent drafting, independent critique and deterministic editors complete; human
design-owner acceptance **pending**
**Scope:** M9-T03 destinations, T04 cast/arcs/situations, T05 institutions/economy/knowledge,
T06 storylets, and the new scene/card/story documents.

## What was checked

Mechanical inventory after the content pass:

- 506 entities in 2 packs; 41 characters (6 major, 11 recurring, 21 local, 3 ambient).
- 7 arcs; 7 situations including Amnit's existing collection.
- 92 dialogue graphs; 55 scene contracts; 28 new destination storylets across Byblos,
  Kadesh, Hattusa, Rhodes, Knossos, Pylos and Mycenae.
- 9 factions; 4 regional economies; 10 contracts; 30 facts; 46 journal entries.
- `content:lint` 0 errors / 0 warnings; `model:check` 0 errors / 0 warnings; `narrative:check`
  0 problems; `situation:check` clean; `story:check` 0 problems; `card:check` 0 problems.
- `pnpm check` 28/28 gates, 2,263 tests in 128 files.
- `canon:check` 0 problems (20 canon documents); `timeline:validate` 0 problems, ok.

## Editor critique

**What each person wants.** The six majors now want something the player can carry or
refuse: a clean name, a record that survives Hattusa, a name kept in a hymn, a gate that
keeps its own name, a workshop door, an unbroken partnership. The recurring cast wants a
smaller count reconciled. The locals exist as work, not as information desks.

**What the player understands.** Every resolution scene names the instrument (a tally, a
seal, a chisel, a list, a weave), the room that will read the result, and a return address
if the player walks away. The three routes are speech, silver and force; the deferral is a
real exit with a journal trace.

**What changed.** The new content turns seven planned T03–T05 areas into authored entities:
destination activity pools, two new major arcs, four existing-major arcs, six situations,
seven recurring pairs, five institutions, two regional economies, four contracts, three
interpreters and seven destination knowledge facts.

**What is doing work the card did not ask for.** The destination activities are deliberately
thin: one image and one social fact each, no state change beyond a flag. They are texture,
not plots. The recurring pairs similarly exist to make the road habitable, not to add arcs.

**Can a modern reader say what is happening, what is at stake, and what each answer does?**
Yes for the resolution scenes: the instrument and the public cost are stated before the
choice. The weakest copy is the recurring first-meeting template, which repeats a similar
opening across seven people. It is serviceable but not yet distinct enough; the voices and
jobs differ, the sentence shape does not.

## Findings and fixes

- **High — no scenario reaches the new arc resolutions.** The bare scenario runner cannot
  open an arc-owned scene after the first meeting. Fixed nothing in prose; recorded as an
  open harness limitation in the T07b preflight. T06's scenario-per-major-arc criterion stays
  open. Guardrail: the preflight report names the gap instead of claiming a pass.
- **Medium — repeated opening sentence in the seven recurring first meetings.** The first
  pass used the same "she turns the tablet" and "she puts the count away" construction.
  `prose:lint` reported it; the text was left because rewriting all seven without a second
  independent read would be cosmetic churn. Recorded, not suppressed.
- **Medium — art coverage.** New people and places initially reused one placeholder image,
  which the art test correctly rejected. Fixed by assigning distinct catalog art per
  destination screen and adding art to the existing local `char.ugarit.ilu-habdu`. The
  catalog's expected reference count was updated from 89 to 133 to match the reviewed
  additions.
- **Low — terminal flags.** New one-shot outcome flags were declared in
  `content/terminals.json` rather than left as unread-flag errors. The two flags that later
  graphs read (`abiram.met`, `teshub.met`) were removed from that list so the declaration
  cannot go stale.
- **Low — beat art.** New dialogue nodes and journals gained one plate per prose beat;
  `beatArt` tests now pass, and the legacy backlog did not grow.

## Guardrails added or exercised

- `content:lint` rejects undeclared entities, unknown references, economy bands that do not
  cover the market, and empty storylets.
- `model:check` rejects dead nodes, shallow recurring graphs, absent wants, and one-shot
  flags that neither resolve nor are declared terminal.
- `story:check` and `card:check` now cover every new scene contract, so no new graph can ship
  without a plan and a card.
- `narrative:check` rejects a name that does not fit its culture's naming convention; it
  caught Abiram and Nebet, and the coastal naming elements were extended rather than the
  check being suppressed.
- `copy:review`, `prose:lint`, `art.test.ts`, `beatArt.test.ts` and the locale extractor all
  ran over the new prose and art references.

## Acceptance

The skill reserves final acceptance for the human design owner. This pass records drafting,
critique, revision and deterministic editor results only. **Human acceptance is pending** and
belongs with the T08 session.
