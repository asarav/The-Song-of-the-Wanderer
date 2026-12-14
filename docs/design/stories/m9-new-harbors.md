---
id: m9-new-harbors
status: draft
scenes:
  [
    dlg.byblos.nebet,
    dlg.kadesh.ahat-milku,
    dlg.hattusa.kupanta,
    dlg.rhodes.iason,
    dlg.knossos.kore,
    dlg.pylos.echephron,
    dlg.mycena.klymenos,
  ]
characters:
  [
    char.byblos.nebet,
    char.kadesh.ahat-milku,
    char.hattusa.kupanta,
    char.rhodes.iason,
    char.knossos.kore,
    char.pylos.echephron,
    char.mycena.klymenos,
  ]
---

# m9-new-harbors

Seven working people on the road keep a count that does not agree with the official one, and
each asks the traveller to be a witness to the smaller count.

## Premise

Nebet keeps the temple’s second tally. Ahat-milku keeps a crossing right at the ford. Kupanta
copies a corrected treaty. Iason needs a hold filled before the wind turns. Kore counts fleeces
against a shepherd’s tag. Echephron records a ship under two names. Klymenos must vouch for a
stranger at the Lion Gate.

## Reader

Each first meeting must make the work legible before the ask: what is counted, who will read it,
and what the traveller can carry. Each return is a portrait epilogue, not a separate story scene:
it remembers the first answer and gives one smaller piece of work.

## Beginning, middle, end

Beginning: the worker states the mismatch. Middle: the traveller is offered the count or the
route. End: the traveller takes the work, names a price, or refuses. The return epilogue is a
single beat: it answers the first choice and offers one correction, or it leaves the record alone.

## Character arcs

Each recurring character wants a count that survives the palace, the temple or the harbor. None
has a full arc; their wants are local and their return epilogue is the consequence.

## Causal outline

The mismatch exists before the traveller arrives. The worker cannot leave the post, so a
traveller is useful. The return is possible because the first answer writes a flag the
portrait epilogue reads.

## Scene outline

- `dlg.byblos.nebet` — temple terrace; the first tally.
- `dlg.kadesh.ahat-milku` — upper ford; the crossing right.
- `dlg.hattusa.kupanta` — tablet house; the corrected treaty.
- `dlg.rhodes.iason` — ropewalk; the manifest and the load.
- `dlg.knossos.kore` — wool rooms; the first fleece count.
- `dlg.pylos.echephron` — record room; the ship under two names.
- `dlg.mycena.klymenos` — Lion Gate; the missing house name.

## Portrait epilogues

Outside the scene plan, each first meeting has one portrait epilogue beat:

- `dlg.byblos.nebet.again` — the second tally, one correction.
- `dlg.kadesh.ahat-milku.again` — the crossing right, one correction.
- `dlg.hattusa.kupanta.again` — the corrected treaty, one copy.
- `dlg.rhodes.iason.again` — the manifest and the load, one smaller freight.
- `dlg.knossos.kore.again` — the first fleece count, one mark.
- `dlg.pylos.echephron.again` — the ship under two names, one second line.
- `dlg.mycena.klymenos.again` — the Lion Gate errand, one missing house name.

Each has one node, two terminal choices, no scene contract and `ending: true`; it reads
the speaker’s portrait and answers the first choice with one smaller piece of work.

## Draft

Authored for M9. Each first meeting is a full scene. Each return is one portrait epilogue
beat with two choices and no separate card, brief, critique or scene contract.

## Audit

Structural editors: `content:lint`, `model:check`, `narrative:check` and `copy:review`.

## Review

2026-12-03. Scenes read before refactoring: all fourteen, first meetings and returns. Reader
test: pass for the first meetings; each names the count, the instrument and the institution
before the choice, and each return gives a smaller piece of work rather than repeating the
story. The seven returns were then rewritten as one-beat portrait epilogues outside the story
plan, and their generated cards, briefs and critiques were removed. The new epilogue prose
has not yet had a fresh reader test; it needs a prose pass before acceptance. Findings: the
greeting, account and close scaffolding was the same sentence-for-sentence template across
the scene and ran through the other M9 arc scenes; two male scenes called their speaker
"she", fixed in place; `dlg.kadesh.ahat-milku` and `dlg.knossos.kore` named a harbor their
destination does not have, and the officer and palace were substituted. Every first-meeting
beat borrows Cypriot night, inn, Amnit or copper plates for places that are not all Cypriot.
The epilogues use the speaker's portrait and no scene plate; the scene art debt is recorded
against the first meetings. Fixes: the pronoun errors and the four harbor lines were repaired;
`content:lint` and `prose:lint` stayed green. Open: the shared template is with the copy owner,
including the eighteen arc scenes; the scene art debt is with the art owner. Independent
critiques: one per first meeting, `docs/design/drafts/critique-<scene>.md`. Human acceptance
as design owner is still pending.

## Endings

- char.byblos.nebet: the count is carried or refused; the portrait epilogue gives a smaller piece.
- char.kadesh.ahat-milku: the complaint is carried or refused; the portrait epilogue remembers it.
- char.hattusa.kupanta: the corrected line is heard or left; the portrait epilogue gives a copy.
- char.rhodes.iason: the load is checked or left; the portrait epilogue gives a smaller freight.
- char.knossos.kore: the count is taken or refused; the portrait epilogue gives a mark.
- char.pylos.echephron: the double entry is named or left; the portrait epilogue gives a second line.
- char.mycena.klymenos: the house name is stood behind or refused; the portrait epilogue gives a gate errand.
