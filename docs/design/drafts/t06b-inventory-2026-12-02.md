---
status: draft
---

# M9-T06b — mechanical completeness inventory, 2026-12-02

> Superseded on 2026-12-03 by `docs/milestones/M9-T06b-checklist.md`, derived by
> `tools/m9-t06b-audit.ts` after the five shared road-opening storylets were removed.
> Kept as history.

The question this answers: is anything still missing from the M9 scope, before a human is
asked to accept it? The inventory was derived from the pack, not from the milestone's
prose — one script read the built content index and counted what the slate and the phase
table ask for. The numbers below are its output on `90ed553` plus this working tree.

## Destinations

| Destination        | Places | Place actions | Scoped events | Market rows | Cast | Cast with a scene | Placed |
| ------------------ | ------ | ------------- | ------------- | ----------- | ---- | ----------------- | ------ |
| Ugarit             | 7      | 2             | 19            | 10          | 6    | 6                 | 6      |
| The Cypriot harbor | 4      | 2             | 13            | 8           | 4    | 4                 | 4      |
| Byblos             | 4      | 2             | 10            | 4           | 5    | 2                 | 2      |
| Kadesh             | 4      | 1             | 10            | 4           | 5    | 2                 | 2      |
| Hattusa            | 4      | 1             | 10            | 4           | 4    | 1                 | 1      |
| Rhodes             | 4      | 2             | 10            | 4           | 4    | 1                 | 1      |
| Knossos            | 4      | 1             | 10            | 4           | 4    | 1                 | 1      |
| Pylos              | 4      | 2             | 10            | 4           | 4    | 1                 | 1      |
| Mycenae            | 4      | 1             | 10            | 4           | 4    | 1                 | 1      |

Every destination in the nine-destination slate has four places, a market and at least ten
scoped events, so the "four to six activities for every phase the destination exists in"
bars are cleared with room. Phase-state casts are placed; no place lists anyone outside its
destination's cast.

- **Emar** is the tenth destination and has no cast by design: it is the Euphrates landing on
  the Ugarit road, and its content is its two road events, not a household. It is not in the
  M9 slate and needs no face.

## Arcs, situations and cast

- **Seven arcs**, each with a resolution _and_ a failure beat: Amnit's ledger, the Byblos
  cedar debt, the seal on Kinyras's share, the Kadesh oath, Belet's votive, Hannu's gate,
  Sibtu's household. Every owner stands at a place.
- **Eight situations**, each with three routes and at least two non-violent ones:
  `dlg.byblos.abiram.resolve`, `dlg.cyprus.amnit.collection`, `dlg.cyprus.kinyras.arc`,
  `dlg.kadesh.teshub-milku.resolve`, `dlg.travel.rescue-caravan`, `dlg.ugarit.belet.arc`,
  `dlg.ugarit.hannu.arc`, `dlg.ugarit.sibtu.arc`. Seven are deferrable, one (the caravan
  rescue) is time-critical with a stated deadline.
- **41 characters**, 19 with a scene, spread over the nine destinations: 6 major, 11
  recurring, 21 local and 3 ambient. The locals without a scene are the texture the slate
  asks for, not unfinished graphs.

## Institutions, economy and knowledge

- 9 factions (palace, temple, merchant house, harbour board, craft households and their
  Anatolian and Aegean counterparts), 2 cults, 2 religions, 4 regional economies, 10
  contracts, 6 languages, 5 interpreters.
- 30 facts, 18 codex entries, 46 journal entries, 1 rumour. The destination knowledge
  lessons are the second tally, the ford watch list, the Akkadian road tongue, the two-harbor
  dues, the palace wool count, the bay record and the Lion Gate house name.
- 92 dialogue graphs, 55 scene contracts, 97 events. `coverage:choices` reports 215
  scenarios, 284 untried answers, all 284 baselined, 0 unexpected.

## Art: what the new content actually shows

**Update 2026-12-02: the Byblos set is generated and wired** (eight plates: hero, second
intro beat, four places, Abiram and Nebet portraits). The first take was rejected for
classical Doric architecture, tiled roofs and glossy photo-real rendering; the accepted
prompt is the Bronze Age one below. Generation then stopped at the image service's quota,
so the other six destinations, their 24 place plates and the remaining portraits still
borrow the catalogue. The debt is unchanged for them.

**Locked prompt (use verbatim, then add the subject):**

> Hand-painted illustration with visible brush strokes, gouache and oil sketch feel, Late
> Bronze Age Eastern Mediterranean, c. 1230 BCE, muted earth palette, warm local light.
> Architecture is Bronze Age Levantine: mudbrick and rubble-stone walls, flat roofs of reed
> and packed earth, plain rectangular doorways, no pediments, no classical columns or
> capitals, no tiled roofs, no Roman arches. Ships are round-hulled with a square sail and
> a high stern, no lateen rig. Grounded human proportions, simple linen and wool. No text,
> no modern elements, no fantasy glow, no cinematic lens effects, no photographic realism,
> no 3D render, no watermark.

Before this pass, no new image had been generated for M9 and the catalogue held 172 plates;
the new content borrowed them.

- All seven new destinations use `art.land.levant` for their hero and their intro beat —
  one generic Levantine landing, shared with Emar, for Byblos, Kadesh, Hattusa, Rhodes,
  Knossos, Pylos and Mycenae alike.
- The 28 new places draw on five plates: Ugarit's market (6 places), Ada the Cypriot smith
  (7), the Cypriot arrival (7), the prologue gate (5) and the passenger boat (3). A temple
  in Byblos is shown as a Cypriot smith at her hearth.
- Resolved 2026-12-02: all 41 characters have a generated portrait and a written
  culture-specific appearance brief; the row below records the original debt.
- (History) New cast portraits borrow trade goods: Abiram, Teshub-milku and Kupanta all show the
  copper board; Nebet and Ahat-milku show copper ingots; Shapshu shows grain.

`art.test.ts` passes because it checks that every `art.*` id resolves to a served file and
that no plate repeats **within one destination**; it does not check that a plate depicts its
subject, and cross-destination reuse is invisible to it. This is visual debt, not a broken
gate: ASSETS.md places production art at M18, and M9's acceptance criteria asked for
illustrated blocks, not new plates. It should be named before a human judges the world's
sense of place, so that a screen showing the wrong harbour is not mistaken for a bug in the
writing.

## What the inventory says about T06b

Nothing in the M9 scope is missing. The counts meet or exceed every bar the milestone set
(T03's activities and places, T04's cast and endings, T05's institutions, economies,
interpreters and knowledge, T06's pools and scenarios). No content was authored for this
record, because inventing filler to match a number would be worse than saying the number is
already met.

Two things it does **not** claim:

- The writing has not been accepted by the design owner. That is the open T06b box and only
  a person can tick it.
- The scenes added in the 2026-12-01 pass carry the independent critique recorded in
  `docs/design/drafts/room-review-2026-12-01-m9.md`. The changes made on 2026-12-02 were
  formatting only — the literal-escape repair and joining each destination intro into one
  illustrated block — so no passage was rewritten and no new critique was required. The
  earlier medium finding (the seven recurring first meetings share a sentence shape) stays
  recorded, not suppressed.
- Loans and temple depositories stay parked, as the plan says.
