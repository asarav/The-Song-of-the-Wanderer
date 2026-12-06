# M9-T07b — agent preflight of the whole slate, 2026-12-02

**Status:** complete, agent evidence only. It does not tick T08, Gate C, the independent
review (T07) or T06b's human acceptance, and it does not claim a human playtest happened.

**Mechanical half:** `pnpm preflight:m9` (`tools/m9-preflight.ts`), 14/14 checks pass.
Run against `HEAD` `90ed553` with the M9 working tree uncommitted, local Node 24.

| #   | What the plan requires                                                        | Result | Evidence                                                                                                                                                                                                                                                               |
| --- | ----------------------------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Destination activities for every phase each destination exists in             | pass   | `pnpm preflight:m9` `places`: all nine destinations have four or more place activities (Ugarit 7; the other eight 4 each); `storylets`: every destination has four or more destination-specific storylets                                                              |
| 2   | Destination texture behind the existing market/passage nodes                  | pass   | `place-cast`: every place is registered and every place's cast resolves inside its destination's cast; `content:lint` 506 entities, 0 errors                                                                                                                           |
| 3   | Cast counts: major, recurring, local                                          | pass   | `cast-counts`: 6 major, 11 recurring, 24 local (21 local plus 3 ambient, not marked in data)                                                                                                                                                                           |
| 4   | Each major has a reachable resolution and failure                             | pass   | `arcs`: 7 arcs, each with `resolutionStates` and `failureStates`; every major owns an arc; every beat scene resolves                                                                                                                                                   |
| 5   | Each arc has a situation with three routes and one non-violent route          | pass   | `situations`: 8 situations, every one deferrable, three routes, two non-force, a plain return address, and an anchor beat that exists in its arc                                                                                                                       |
| 6   | Byblos road confrontation and the deferrable court/merchant situation shipped | pass   | `npx tsx tools/simulate.ts m9-abiram-road-present` replays green; `situations` anchors both `dlg.byblos.abiram.resolve` and `dlg.kadesh.teshub-milku.resolve`; `playtest:review` 0 errors                                                                              |
| 7   | Institutions authored and referenced                                          | pass   | `institutions`: 9 factions; the five new institutions exist and each is referenced by content                                                                                                                                                                          |
| 8   | Languages, interpreters and intelligibility edges                             | pass   | `languages`: 6 language entities, 5 interpreters including the three new ones (Nebet, Ahat-milku, Kupanta); `content:lint` resolves every `lang.*` reference                                                                                                           |
| 9   | Regional goods, production/consumption and contracts on the silver ledger     | pass   | `economy`: 2 currencies (no new one), 10 contracts, every market good resolves; `pnpm price:check` 0 errors, 10 allowlisted                                                                                                                                            |
| 10  | Knowledge lessons; player-facing views knowledge-only                         | pass   | `knowledge`: 30 facts including the seven M9 lessons; `card:check` 0 problems; `pnpm playtest:review` reports no invisible-state contradiction                                                                                                                         |
| 11  | Destination-specific storylet pools, not shared road-opening pools            | pass   | `storylets`: no destination references `evt.act1.road-*`; every destination has a day pool and an evening pool, all registered                                                                                                                                         |
| 12  | One scenario per major arc, with refusal, deferral and return                 | pass   | `npx tsx tools/simulate.ts m9-arc-<six>-{settled,defer-refuse}`: 12/12 replay, no pending scene and no stranded beat; `story:check` 0 problems                                                                                                                         |
| 13  | Coverage has no untried answer that is not explicitly baselined               | pass   | `pnpm coverage:choices`: 215 scenarios, 284 untried answers, 284 accepted, 0 unexpected                                                                                                                                                                                |
| 14  | References resolve: pack ids, destination entities, manifest dependencies     | pass   | `content:lint` 0 errors (it owns unknown ids and undeclared manifest entities); `model:check` 0 errors, 0 warnings; `card:check` 0 problems                                                                                                                            |
| 15  | Authored ids replace every authored-placeholder turn of phrase                  | pass   | `placeholders`: none in `src/content/packs` or `docs/design`; the T04 milestone rows name the authored ids                                                                                                                                                             |
| 16  | Persona path without the main mystery, and the full travel chain              | pass   | `npx tsx tools/simulate.ts m9-act1-road` (76 steps to Mycenae, no pending scene); `slice-act-one` (45 steps, the M6 persona path); `m9-act1-road-gate` replays the refusal at booking; `npx vitest run src/engine/scenarios src/content/m9-reachability.test.ts` 10/10 |
| 17  | Nothing in play reads the mina (the disputed ratio stays inert)               | pass   | `mina-inert`: in 99 engine and store rule files no file mixes money with minas within three lines; minas appear only as cargo capacity (`schema.ts`, `registry.ts`) and as display units (`src/ui/units.ts`)                                                           |

## Findings fixed in this preflight

1. **`model:check` had one warning, and the milestone claims 0/0 for T04.**
   `dlg.byblos.abiram.meet` node `close` ended on its only choice with one prose beat, so
   the scene closed on a click without a closing beat. `close` now has a second beat (the
   foreman's count) and a second plate (`art.cyprus.yard`); `model:check` is 0 errors,
   0 warnings.
2. **The T07 source review's two fixes are visible in play.** `codex.shekel` and
   `codex.mina` no longer assert one shekel-to-mina count, and Shipti, a Cypriot, no longer
   says "Alashiya" after `codex.cyprus` tells the player islanders do not use the name. See
   `docs/design/drafts/t07-source-review-2026-12-02.md`.

## Accepted, not changed

- Ugarit has two _activity_ places (market, harbour) and five texture places (palace gate,
  temple, workshops, archive, high city) with gates but no `actions`. Ugarit was authored in
  M8a; the four-activity guarantee is met by its seven places and its storylets, and the
  texture is deliberate.
- `prose:lint` reports 6 warnings and `clarity:audit` 1 warning, both pre-existing and
  recorded in `docs/design/drafts/room-review-2026-12-01-m9.md`; neither is an error.

## What this does not cover

- Whether the prose is good, whether the world feels like the Late Bronze Age, and whether
  the routes are enjoyable: the human's judgment at T08.
- The T07 independent read: the source check was the author's, so T07 stays open until one
  person accepts or refutes its verdicts (`t07-source-review-2026-12-02.md`).
- T06b's human design-owner acceptance, M8b-T06 and Gate C.

**T08 sheet:** `docs/playtests/human/2026-12-02-m9-t08-session-sheet.md`.

## Addendum — 2026-12-02, art pass and map labels

- The mechanical preflight now runs sixteen checks: the map sketch must keep every
  destination label on the frame and clear of its neighbours (`map-label-fit`).
- The first run found real crowding: Byblos under Ugarit, Cyprus under Mycenae and
  Rhodes, Emar under Kadesh, Knossos under Mycenae. `src/ui/mapLabels.ts` now stacks
  and shifts labels, and the check passes with all ten destinations.
- Art: all nine destinations and all 41 characters have their own plates and portraits;
  the world map was loaded in the dev server and inspected. Prose and feel remain the
  human's judgment at T08.
