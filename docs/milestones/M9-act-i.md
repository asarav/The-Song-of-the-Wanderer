# M9 — Act I: The Connected World

**Status: closed 2026-12-07 — superseded by Plan v12.** The Act I implementation and its
current evidence are M9d–M9h; M10 is the next milestone. The task table and Gate C rows
below are a historical record. The paused fixed-stop M9-T08 session was retired with
M9b and is not open work; Plan v12 evidence is `docs/playtests/plan-v12-verification.md`.

**Reopened 2026-12-12 (ADR-0094):** the act has no main thread and ends on an invented
question at the Lion Gate. `M9j` (`docs/milestones/M9j-act-one-main-thread.md`) reworks the
climax around the grain reckoning. Nothing in the closed record below is changed, and the
shipped curtain still ends the act until M9j is built.

**Wave 2 (historical) · follows M8b · Depends on:** M8b (automated pass complete; human
sign-off deferred) and the M8c foundation pass
**Architecture:** `docs/design/ways-through.md`, ADR-0040, ADR-0041, ADR-0044,
`docs/DATA_MODEL.md`, `docs/TOOLING.md`

**Goal:** make the opening region a real act: a connected Eastern Mediterranean with
visible tensions, before the collapse. The roads open first. A traveller can leave Ugarit,
cross Cyprus, reach the Levantine coast, continue through Kadesh and Hattusa, and take the
seaward road through Rhodes and Crete to Pylos and Mycenae without the main mystery and
without a new travel system.

**This pass:** T01's dossiers and phase tables, T02's road spine and T03–T05's authored
content are complete. T06 is now complete: all six M9 major arcs have settled and
defer-return-refuse scenarios, the runner can present an arc-owned resolution after a
first meeting, and every untried choice answer is either exercised or explicitly
baselined. T07b is complete: five rendered browser sessions, six recorded passes, four
defects found and fixed. T06b's human room acceptance and T07's independent review remain
open. Nothing here claims a human playtest happened.

**Pivot (2026-12-04, closed by Plan v12):** the design owner approved a different journey:
authored road events resolved through existing means, one health bar with food/water days,
skill-scaled stakes, and a derived Thread ledger instead of a quest log. That pivot became
[M9b](M9b-road-and-quests.md), which Plan v12 closed after folding the road into
[M9f](M9f-generated-travel.md). **The old M9-T08 session is retired.** The travel spine,
destinations, cast, situations, storylets, provisions and phase model below are reused by
M9d–M9h; the fixed-stop crossing and the old Gate C session are not.

## Non-goals

- No new combat screen, tactical layer, stat block, open-world simulation or live AI story.
- No second inventory, route meter, reputation score, or per-region subsystem.
- No new travel mechanic where routes, services, gates, bookings, conditions and scenes
  already express the shape.
- No invented dates, names or place details. Research enters through dossiers and the
  phase table, with provenance.
- No new currency and no loans/temple-depository work; that remains the parked follow-up.

## Destination slate (9 primary)

The slate is a scope ceiling, not canon. Every in-scope destination now has a dossier with
the ten template sections and a phase table. `dest.emar` remains the existing Euphrates
destination outside this nine-destination slate.

|   # | Destination              | Region            | Phase                   | Road role                                 | Dossier                           |
| --: | ------------------------ | ----------------- | ----------------------- | ----------------------------------------- | --------------------------------- |
|   1 | Ugarit (`dest.ugarit`)   | `region.levant`   | `phase.levant.height`   | Home port and departure                   | `docs/design/dossiers/ugarit.md`  |
|   2 | Cyprus (`dest.cyprus`)   | `region.cyprus`   | `phase.cyprus.harbour`  | Eastern crossing and copper anchor        | `docs/design/dossiers/cyprus.md`  |
|   3 | Byblos (`dest.byblos`)   | `region.levant`   | `phase.levant.height`   | Cedar coast and southbound landing        | `docs/design/dossiers/byblos.md`  |
|   4 | Kadesh (`dest.kadesh`)   | `region.levant`   | `phase.levant.height`   | Orontes ford and north-road gate          | `docs/design/dossiers/kadesh.md`  |
|   5 | Hattusa (`dest.hattusa`) | `region.anatolia` | `phase.anatolia.empire` | Hittite court and Anatolian hinge         | `docs/design/dossiers/hattusa.md` |
|   6 | Rhodes (`dest.rhodes`)   | `region.aegean`   | `phase.aegean.palaces`  | Sea-road hinge between Anatolia and Crete | `docs/design/dossiers/rhodes.md`  |
|   7 | Knossos (`dest.knossos`) | `region.aegean`   | `phase.aegean.palaces`  | Cretan palace and wool/oil stop           | `docs/design/dossiers/knossos.md` |
|   8 | Pylos (`dest.pylos`)     | `region.aegean`   | `phase.aegean.palaces`  | Messenian palace and bay                  | `docs/design/dossiers/pylos.md`   |
|   9 | Mycenae (`dest.mycena`)  | `region.aegean`   | `phase.aegean.palaces`  | Argolid court and far end of the chain    | `docs/design/dossiers/mycena.md`  |

The paired candidates were resolved as **Enkomi/Kition composite → the existing Cypriot
harbor**, **Rhodes**, **Knossos**, **Pylos**, and **Mycenae**. The Canaanite inland node is
**Kadesh** on the Orontes. No tenth destination was added; the slate stays within 8–10.

## Full chronology

The chronology is the authored spine for the road opening. Dates are approximate; the
game's phase boundary is a play convention, not a claim that a region changed on 1 January 1185.

| Date             | Event / condition                                                                                        | Status                       | How it is felt on the road                                                                                            |
| ---------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| c. 1259 BCE      | Egyptian–Hittite treaty after the battle of Kadesh                                                       | documented                   | Kadesh's ford and garrison are a shared frontier in memory; veterans and scribes disagree about what the treaty says. |
| c. 1230 BCE      | Opening state; Ugarit, Cyprus, Byblos, Kadesh, Hattusa, Rhodes, Knossos, Pylos and Mycenae are reachable | play convention              | The road is open; prices, fares and services are authored for play.                                                   |
| c. 1230–1215 BCE | Hittite court and Anatolian road system still function                                                   | strongly-supported           | Hattusa can issue a road receipt and a caravan can cross the pass.                                                    |
| c. 1215–1200 BCE | Frontier obligations, dynastic disputes and displacement increase                                        | plausible / debated          | More people on the road, more requests for written authority, no staged collapse.                                     |
| c. 1200–1185 BCE | Aegean and Anatolian palace systems under pressure; destruction horizon approaches                       | strongly-supported / debated | The phase stops before the destructions; no invasion narrative is staged.                                             |
| 1185 BCE         | End of the authored Act I phase                                                                          | play convention              | Later phases belong to Act II.                                                                                        |

### Phase table per destination

No gaps or overlaps inside the opening phase. A destination that does not exist in a later
phase will have no activities, market, routes or cast there.

| Destination | Phase                   | From       | To         | Opening state                                                     |
| ----------- | ----------------------- | ---------- | ---------- | ----------------------------------------------------------------- |
| Ugarit      | `phase.levant.height`   | 1230-01-01 | 1185-01-01 | Harbor, palace checkpoint and Cyprus crossing open.               |
| Cyprus      | `phase.cyprus.harbour`  | 1230-01-01 | 1185-01-01 | Copper yard and landing open; Byblos packet unlocked on arrival.  |
| Byblos      | `phase.levant.height`   | 1230-01-01 | 1185-01-01 | Cedar landing and lower market open; Orontes road available.      |
| Kadesh      | `phase.levant.height`   | 1230-01-01 | 1185-01-01 | Ford market open; north road requires Akkadian or court standing. |
| Hattusa     | `phase.anatolia.empire` | 1230-01-01 | 1185-01-01 | Citadel gate and lower market open; seaward road available.       |
| Rhodes      | `phase.aegean.palaces`  | 1230-01-01 | 1185-01-01 | Twin harbor and market open; Knossos packet available.            |
| Knossos     | `phase.aegean.palaces`  | 1230-01-01 | 1185-01-01 | Palace court and town market open; western sea available.         |
| Pylos       | `phase.aegean.palaces`  | 1230-01-01 | 1185-01-01 | Palace gate and bay landing open; Argolid road available.         |
| Mycenae     | `phase.aegean.palaces`  | 1230-01-01 | 1185-01-01 | Lion Gate and lower market open; the Act I road ends here.        |

The regional phase entities are `phase.levant.height`, `phase.cyprus.harbour`,
`phase.anatolia.empire` and `phase.aegean.palaces`.

### Region artifacts

Every region pack shipped in this pass names the phase that governs it and the destination
dossiers that carry its local texture. No region introduces a second phase or an
independent travel system.

| Region artifact   | Phase                   | Destination dossiers                               |
| ----------------- | ----------------------- | -------------------------------------------------- |
| `region.levant`   | `phase.levant.height`   | `ugarit.md`, `byblos.md`, `kadesh.md`              |
| `region.cyprus`   | `phase.cyprus.harbour`  | `cyprus.md`                                        |
| `region.anatolia` | `phase.anatolia.empire` | `hattusa.md`                                       |
| `region.aegean`   | `phase.aegean.palaces`  | `rhodes.md`, `knossos.md`, `pylos.md`, `mycena.md` |

## Travel network

Every leg is an ordinary `route` with `services`; the next departure is derived from the
service schedule, not stored as a timetable. Routes are bidirectional in the reducer, so
every leg has a return path. The chain uses the existing route, service, booking, gate and
arrival-event atoms. There is no new travel subsystem.

> Historical note: the checkpoint and route-requirement entries below are the retired
> fixed-stop M9 design. Current travel has no checkpoint gate or route requirement; see
> [M9f](M9f-generated-travel.md) and `pnpm road:audit`.

| Leg              | Route                  | Mode(s)                  |    Days | Service fare | Requirement / gate                                      | Return                       |
| ---------------- | ---------------------- | ------------------------ | ------: | -----------: | ------------------------------------------------------- | ---------------------------- |
| Ugarit → Cyprus  | `route.ugarit-cyprus`  | coastal / open           |   5 / 3 |      8 or 14 | Akkadian basic or `met.tiro`; palace checkpoint; toll 1 | existing bidirectional route |
| Cyprus → Byblos  | `route.cyprus-byblos`  | coastal / open           |   4 / 3 |            7 | none                                                    | bidirectional                |
| Byblos → Kadesh  | `route.byblos-kadesh`  | caravan / own pace       |  7 / 10 |            8 | none                                                    | bidirectional                |
| Kadesh → Hattusa | `route.kadesh-hattusa` | caravan / own pace       | 13 / 18 |           12 | Akkadian basic **or** Carchemish court standing ≥ 1     | bidirectional                |
| Hattusa → Rhodes | `route.hattusa-rhodes` | road-and-ship / own pace | 11 / 16 |           15 | none                                                    | bidirectional                |
| Rhodes → Knossos | `route.rhodes-knossos` | coastal / open           |   4 / 3 |            8 | none                                                    | bidirectional                |
| Knossos → Pylos  | `route.knossos-pylos`  | coastal / open           |   5 / 4 |            9 | none                                                    | bidirectional                |
| Pylos → Mycenae  | `route.pylos-mycenae`  | caravan / own pace       |  8 / 11 |            7 | none                                                    | bidirectional                |

**Discovery.** Each destination's `onArrival` event fires once, records
`act1.seen.<destination>`, and unlocks the next route. The existing Cyprus arrival event now
also unlocks `route.cyprus-byblos`. This is knowledge state, not a new map system.

**Confrontation and refusal.** The Kadesh–Hattusa road clerk still refuses a traveller
without Akkadian or court standing, and the replay checks that refusal at booking. The
Byblos road confrontation is now authored in `dlg.byblos.abiram.resolve`: speech, silver and
force routes, a walk-away exit, and a journal return trace. The Kadesh ford hearing is the
deferrable court/merchant situation in `dlg.kadesh.teshub-milku.resolve`. Both are
agent-tested at the content level; neither has a dedicated scenario yet (T06).

## Cast and character arcs

The shipped cast is now 41 characters: 6 major, 11 recurring and 24 local (three of the locals are ambient in intent but carry the same `local` tier in data). Every one carries a culture-specific `appearance` brief, a voice where they speak, and `presence` naming the destinations where they can be met.
Amnit keeps `arc.amnit.ledger` and its existing collection situation. The four existing
majors — Belet, Hannu, Sibtu and Kinyras — now have authored arcs with resolution and failure
endings. Abiram and Teshub-milku are the two new majors; the planned Hattusa, Rhodes,
Knossos, Pylos and Mycenae majors are deliberately **recurring**, not major, so the slate
stays inside the six-major ceiling.

| Major                                     | Arc                        | Resolution                    | Failure                              | Situation                         |
| ----------------------------------------- | -------------------------- | ----------------------------- | ------------------------------------ | --------------------------------- |
| Belet (`char.ugarit.belet`)               | `arc.ugarit.belet-votive`  | the line is copied out        | the hymn is sung as written          | `dlg.ugarit.belet.arc`            |
| Hannu (`char.ugarit.hannu`)               | `arc.ugarit.hannu-gate`    | the answer is made public     | the letter goes back unopened        | `dlg.ugarit.hannu.arc`            |
| Sibtu (`char.ugarit.sibtu`)               | `arc.ugarit.sibtu-house`   | the weave is counted          | the cloth is taken                   | `dlg.ugarit.sibtu.arc`            |
| Kinyras (`char.cyprus.kinyras`)           | `arc.cyprus.kinyras-share` | the partner answers           | the seal breaks in public            | `dlg.cyprus.kinyras.arc`          |
| Abiram (`char.byblos.abiram`)             | `arc.byblos.cedar-debt`    | the count is read on the road | the traveller takes the purse        | `dlg.byblos.abiram.resolve`       |
| Teshub-milku (`char.kadesh.teshub-milku`) | `arc.kadesh.oath`          | the finding is written        | the fee is taken and the hand unpaid | `dlg.kadesh.teshub-milku.resolve` |

Recurring additions: Nebet (Byblos temple clerk), Ahat-milku (Kadesh ford keeper), Kupanta
(Hattusa scribe), Iason (Rhodes shipmaster), Kore (Knossos wool factor), Echephron (Pylos
scribe) and Klymenos (Mycenae steward). Each has a first meeting and a return graph, three
voice samples and a want that names a scene. Twenty-one local walk-ons give each new
destination two or three working people; they are baselined as texture without wants or
dialogue, and the baseline reason is recorded in `content/quality-baseline.json`.

### Situations

| Arc                        | Situation                         | Status                     | Routes                   | Non-violent route |
| -------------------------- | --------------------------------- | -------------------------- | ------------------------ | ----------------- |
| `arc.amnit.ledger`         | `dlg.cyprus.amnit.collection`     | authored and replayed      | witness / silver / force | witness, silver   |
| `arc.byblos.cedar-debt`    | `dlg.byblos.abiram.resolve`       | authored, scenario pending | speech / silver / force  | speech, silver    |
| `arc.kadesh.oath`          | `dlg.kadesh.teshub-milku.resolve` | authored, scenario pending | speech / silver / force  | speech, silver    |
| `arc.ugarit.belet-votive`  | `dlg.ugarit.belet.arc`            | authored                   | speech / silver / force  | speech, silver    |
| `arc.ugarit.hannu-gate`    | `dlg.ugarit.hannu.arc`            | authored                   | speech / silver / force  | speech, silver    |
| `arc.ugarit.sibtu-house`   | `dlg.ugarit.sibtu.arc`            | authored                   | speech / silver / force  | speech, silver    |
| `arc.cyprus.kinyras-share` | `dlg.cyprus.kinyras.arc`          | authored                   | speech / silver / force  | speech, silver    |

All seven situations are deferrable and carry a journal trace and a plain return address.
Every one has at least two non-violent routes. The Byblos road confrontation and the Kadesh
court/merchant hearing are shipped, not designed.

## Languages

Three language families now meet on the road. The new language entities are in
`pack.core`; thresholds are play balance, not historical claims.

| Language        | Family        | Script                      | Where it matters                                                         | Learning path                               |
| --------------- | ------------- | --------------------------- | ------------------------------------------------------------------------ | ------------------------------------------- |
| Akkadian        | Semitic       | cuneiform                   | Diplomatic and commercial lingua franca across the eastern Mediterranean | Exposure in ports; existing thresholds      |
| Ugaritic        | Semitic       | alphabetic cuneiform        | Ugarit's local speech and writing                                        | Existing exposure                           |
| Canaanite       | Semitic       | alphabetic                  | Byblos and Kadesh local speech                                           | Market and household exposure; new          |
| Hittite         | Indo-European | cuneiform                   | Hattusa court and archive                                                | Court/scribe exposure; new                  |
| Mycenaean Greek | Indo-European | Linear B                    | Rhodes, Knossos, Pylos and Mycenae                                       | Palace/harbor exposure; new                 |
| Cypriot         | unresolved    | Cypro-Minoan (undeciphered) | Cyprus                                                                   | Existing exposure; never translated in play |

Interpreters are not a new subsystem: harbor brokers, scribes and caravan masters speak
more than one language, and the existing language checks gate comprehension. The road's
Kadesh gate uses the existing `languageAtLeast` atom.

## Factions

Five destination institutions are now authored alongside the existing Ugarit palace,
merchant house, Carchemish court and Emar elders. They are the powers the new cast answers
to; no service pretends to answer to a power that is not in the index.

| Institution               | Status   | Interest                                            | Obligation / conflict                        |
| ------------------------- | -------- | --------------------------------------------------- | -------------------------------------------- |
| `faction.byblos.temple`   | authored | cedar tithe, offering table, avoiding an audit      | second tally vs harbor dues                  |
| `faction.kadesh.chariots` | authored | horses fed, a quiet crossing, reports controlled    | frontier obligation to Hattusa               |
| `faction.hattusa.court`   | authored | border garrisons, tablets that agree with the seal  | appeals that arrive before feuds             |
| `faction.rhodes.harbor`   | authored | one dues list for two harbors, manifests that match | berths and stevedore work                    |
| `faction.aegean.palaces`  | authored | wool, oil and bronze counted in palace script       | three courts recognizing seals before people |

Institution relationships are descriptive only. They do not add a reputation score or a
second faction system.

## Economy

- One silver ledger. Ugarit, Byblos, Kadesh, Hattusa, Rhodes, Knossos, Pylos and Mycenae
  price goods in the existing silver/copper conventions; no new currency exists.
- Road markets exist with authored stock and price bands: grain and oil in the east, wool,
  oil and wine in the Aegean, copper and tin where the road meets metal.
- The route services carry 20 minas and charge the fares in the network table. Fares,
  provisions and durations are game abstraction.
- The Kadesh–Hattusa road has an authored hard requirement; the other legs are open.
- Loans and temple depositories remain parked and are not part of this economy.

## Knowledge and discovery plan

| What can be learned                    | From whom / where             | Form                                    | Distortion or correction                        |
| -------------------------------------- | ----------------------------- | --------------------------------------- | ----------------------------------------------- |
| The next road exists                   | Destination arrival event     | Route unlocked in knowledge state       | The unlock is bookkeeping, not a rumour         |
| Akkadian is required on the north road | Kadesh booking refusal        | Authored refusal sentence               | Clear and immediate; no hidden check            |
| The temple keeps a second tally        | Nebet / Byblos temple terrace | `byblos.temple-keeps-a-second-tally`    | The harbor's copy is the one the audit sees     |
| The ford keeps a watch list            | Ahat-milku / Kadesh ford      | `kadesh.ford-keeps-a-watch-list`        | The list is read in Hattusa, not at the ford    |
| Akkadian is the road tongue at Hattusa | Hattusa gate and tablet house | `hattusa.akkadian-is-the-road-tongue`   | A local scribe may still refuse to seal it      |
| Two harbors keep one dues list         | Rhodes harbor authority       | `rhodes.two-harbors-one-dues-list`      | The berths are separate; the dues are not       |
| The palace counts wool into tens       | Kore / Knossos wool rooms     | `knossos.wool-is-counted-by-the-palace` | The weavers keep their own marks                |
| The bay record is read monthly         | Echephron / Pylos record room | `pylos.the-bay-record-is-read-monthly`  | A ship entered twice is a question, not a proof |
| The Lion Gate needs a house name       | Klymenos / Mycenae gate       | `mycena.the-gate-needs-a-house-name`    | A name can be lent, and a lent name is a debt   |
| The sea road bends through Rhodes      | Rhodes arrival / route graph  | Route discovery                         | The harbor does not explain the network         |
| The M8b debt continues                 | Existing Amnit arc            | Authored collection scene               | Existing, unchanged                             |

Every player-facing view must read knowledge, not world truth. The current road reveal uses
knowledge state (`knownRoutes`) and the existing arrival event mechanism.

## Routes and scenarios

Implemented routes:

`route.cyprus-byblos`, `route.byblos-kadesh`, `route.kadesh-hattusa`,
`route.hattusa-rhodes`, `route.rhodes-knossos`, `route.knossos-pylos`,
`route.pylos-mycenae`, plus the existing `route.ugarit-cyprus` and `route.ugarit-emar`.

| Scenario                          | What it proves                                                                                                                                                                                                                                                                                                                                              | Status       |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `scenario.m9.act1-road`           | Ugarit → Cyprus → Byblos → Kadesh → Hattusa → Rhodes → Knossos → Pylos → Mycenae, plus a return to Cyprus and a second arrival; the Cyprus arrival event and scene present once across both arrivals; the collection beat's effects land before `ArcAdvanced`; no arc beat advances twice in one day; every next route unlocks; no pending scene at the end | replay green |
| `scenario.m9.act1-kadesh-arrival` | A learned Kadesh–Hattusa road is booked and travelled without a checkpoint gate, and the traveller arrives at Hattusa; the retired fixed-stop requirement no longer blocks a known road                                                                                                                                                                     | replay green |
| `scenario.slice.amnit-collection` | Force route reaches settlement after the travel changes                                                                                                                                                                                                                                                                                                     | replay green |
| `scenario.slice.amnit-silver`     | Silver route reaches settlement                                                                                                                                                                                                                                                                                                                             | replay green |
| `scenario.slice.amnit-witness`    | Witness route reaches settlement and settles `promise.amnit.witness`                                                                                                                                                                                                                                                                                        | replay green |

The intended-path replay opens through `newGame`, resolves the Cyprus arrival scene once,
follows the Amnit collection to settlement, returns to Cyprus, and then uses the new
services. Its assertions count the two `JourneyArrived` events at Cyprus while requiring
one `evt.cyprus.arrival` firing and one arrival-scene presentation, order the arrival
event's `CharacterMoved` effect before its scene and the collection's `FlagSet` before its
`ArcAdvanced`, and reject any `ArcAdvanced` pair sharing a day. The
`narrative:check` gate also refuses an event whose scene is owned by an arc beat. It is
agent evidence, not a human playtest. Separate browser passes covered the opening and the
Cyprus crossing/inn, but not this full road chain. Together the road replay and the
narrative gate assert all four invariants above.
Nothing was committed, pushed, merged, or opened as a pull request for this evidence;
`M8b-T06` stays unchecked and deferred to the single consolidated session.

## World-event hooks

| Hook                              | Enters                | Local consequence                                           | Status              |
| --------------------------------- | --------------------- | ----------------------------------------------------------- | ------------------- |
| Arrival at a new road destination | On first arrival      | Sets `act1.seen.<destination>`, unlocks the next route      | authored            |
| Kadesh north-road refusal         | At booking            | Explains the requirement and leaves the traveller in Kadesh | authored            |
| Amnit's collection                | Existing M8b schedule | Opens the collection scene on Cyprus                        | existing, rechecked |
| Hittite frontier pressure         | Planned T05           | More written authority demanded on the north road           | planned             |
| Aegean palace demand              | Planned T05           | Wool/oil prices and obligations tighten                     | planned             |

## Provenance and historical review

- Every new destination, route, phase, region and language carries a `provenance` block.
- Dossiers separate documented, strongly-supported, plausible, reconstructed and fictional
  claims; each has an evidence ledger and open questions.
- **The source check is recorded; an independent reviewer is not.** Ten claims were checked
  against published sources on 2026-12-02, and two defects were fixed as a result: the shekel
  to mina count was asserted as a local fact where the archives disagree, and a Cypriot
  character named her own island Alashiya against the codex's own rule. Verdicts, fixes and
  citations are in `docs/design/drafts/t07-source-review-2026-12-02.md`. M9-T07 remains open
  until someone who did not write the content accepts or refutes those verdicts.
- The road names and places are drawn from the existing historical frame; the individual
  clerks, brokers, fares, schedules and market prices are authored for play.
- No new claim is made about the date of any destruction or the cause of the Late Bronze Age
  collapse.

## Task status

### M9-T01 — Research gate, destination slate and phase table

- [x] Choose the final nine-destination slate and record the site for each paired choice.
- [x] Write one dossier per destination with all ten template sections, evidence ledger and
      bibliography.
- [x] Write the phase table from opening state through the region end state, with dates and
      uncertainty.
- [x] Record the unresolved claims and the fact that independent historical review is not
      yet assigned.
- [ ] Run `pnpm canon:check` and `pnpm timeline:validate` on the final research data after
      the independent review (T07).

**Acceptance:** every destination has a dossier and phase table; the historical reviewer
and final review disposition remain open.

### M9-T02 — The road opening and travel spine

- [x] Define the full chain from Ugarit to the Aegean through Cyprus, the Levant, Anatolia
      and the Aegean sea lanes.
- [x] Author routes with existing `route` fields: endpoints, mode, days, fare, gates,
      requirements and authored refusal text.
- [x] Use `services` for scheduled sailings and caravans; next departure is derived, not a
      stored clock.
- [x] Every leg is bidirectional and therefore has a return path.
- [x] Prove the chain with replayed scenarios that reach the far end without the main
      mystery.
- [x] Reuse the M8b situation/arrival pattern; no parallel travel system.

**Acceptance:** a traveller can go Ugarit → Cyprus → Byblos → Kadesh → Hattusa → Rhodes →
Knossos → Pylos → Mycenae with bookings, fares, a hard gate and arrival handoffs.

### M9-T03 — Destinations, packs and activities

- [x] Author 4–6 destination activities for every phase in which each exists: 28 new
      destination storylets across the seven new destinations, plus the existing Ugarit and
      Cyprus pools.
- [x] Author the full destination texture behind the current market/passage nodes: two new
      places per new destination (temple, archive, workshop, ford, grave circle), all
      destination-specific.
- [x] Validate pack references, destination entities and manifest dependencies.

**Acceptance:** every destination in the slate has at least four activities and a textured
place set; `content:lint` is 0/0 and every new event is declared in the manifest.

**Evidence (2026-12-02 completion):** `tools/destination-matrix.ts` derives the destination ×
phase pairs and counts destination-owned storylets; seven arrival storylets were authored so
each pair owns `arrival`, `market`, `harbor`, `temple` and `evening`. Counts: Byblos, Kadesh,
Hattusa, Rhodes, Knossos, Pylos and Mycenae 4 activities + 1 arrival; Emar 4 + 1; Cyprus 7 + 1;
Ugarit 11 + 1. `cyprus-arrival` and a new `emar-hero` were rebuilt through the scene presets;
three heroes are recorded as refusals with routes in `docs/ASSETS.md`.

**Evidence (2026-12-03 verification):** `pnpm destination:matrix` prints one row per
destination × phase pair and exits clean: 10 pairs, 0 matrix problems and 0 texture
problems — Byblos, Kadesh, Hattusa, Rhodes, Knossos, Pylos, Mycenae and Emar each own 4
activities + 1 arrival; Cyprus 7 + 1; Ugarit 11 + 1. Texture is gated by
`textureProblems` in `tools/destination-matrix.test.ts`: intro of at least 200 characters,
night passage, at least three market rows, every place description of at least 40
characters, and every day/night event id resolving in the pack. The 28 new activity flags
are `act1.activity.<destination>.<pool>` in `docs/design/generated/flags.md`;
`coverage:choices` 215 scenarios / 284 accepted / 0 unexpected; `content:lint` 518
entities, 0 errors / 0 warnings; `model:check` 0/0.

### M9-T04 — Cast, arcs and situations

- [x] Author 6 major, 11 recurring and 24 local characters with briefs, voices and
      destination presence.
- [x] Give each major character an arc with a reachable resolution and failure.
- [x] Give each major arc a situation with three routes and at least two non-violent routes.
- [x] Ship the Byblos road confrontation and the deferrable Kadesh court/merchant hearing.
- [x] Replace the planned T04 entries in this file with the authored ids.

**Acceptance:** six majors, seven arcs including Amnit, seven situations, no major without
an ending. `model:check` 0 errors / 0 warnings.

### M9-T05 — Languages, factions, economy and knowledge

- [x] Add interpreters to Nebet, Ahat-milku and Kupanta; with Yada and Kinyras (authored
      earlier) the cast now holds five. Keep the existing language thresholds and
      intelligibility edges.
- [x] Author the Byblos temple, Kadesh chariot, Hattusa court, Rhodes harbor and Aegean
      palace institutions, and the two craft institutions the dossiers name: `faction.hattusa.crafts`
      (craft households of the palace and temple) and `faction.knossos.crafts` (the palace
      workshops).
- [x] Author the Anatolian and Aegean regional economies and four contracts on the existing
      silver ledger.
- [x] Write seven destination knowledge facts (second tally, ford watch list, Akkadian road
      tongue, two-harbor dues, palace wool count, bay record, Lion Gate house name).

**Acceptance:** institutions and economies resolve; contract goals use existing goods;
no new currency or ledger exists.

### M9-T06 — Storylets, scenarios and coverage

- [x] Replace the shared road-opening pools with destination-specific arrival, market,
      harbor, temple and evening storylets. All ten destinations own all five pools: Byblos,
      Kadesh, Hattusa, Rhodes, Knossos, Pylos and Mycenae as `evt.act1.<dest>.<pool>`, Ugarit
      as `evt.ugarit.<scene>` (five market, three evening, one arrival, one harbor, two temple
      storylets), and Cyprus and Emar as `evt.<dest>.<scene>` (two harbor and two temple each,
      arrival, market, evening). The five `evt.act1.road-*` events were then removed:
      `storyletCandidates` scopes every storylet to the destination, so all five could be
      drawn at all seven, and `tools/m9-t06b-audit.ts` reports 0 shared storylets and 17
      destination-owned road storylets.
- [x] Add one scenario per major arc, including refusal, deferral and return. Each of
      Abiram, Teshub-milku, Belet, Hannu, Sibtu and Kinyras has a settled scenario and a
      defer → return → refuse scenario. `presentArcScene` presents the current authored
      beat through the director, so a first meeting no longer dead-ends before the
      resolution scene.
- [x] Bring `coverage:choices` to no untried answer that is not explicitly baselined:
      `coverage:choices` reports 215 scenarios, 136 unvisited nodes and 284 untried answers,
      all 284 accepted in `content/quality-baseline.json`, 0 unexpected. The count began this
      pass at 338.

**Acceptance:** destination pools are authored for all ten destinations; seven arc
scenarios prove settlement, refusal, deferral and return (`m9-arc-<arc>-settled` and
`m9-arc-<arc>-defer-refuse` for six arcs, and `slice-amnit-witness`, `slice-amnit-collection`
and `slice-amnit-silver` for Amnit's ledger); every remaining untried answer is reasoned in the
baseline. `pnpm simulate m9-act1-road` reaches Mycenae and asserts no `journal.slice.mystery`.
T06 is complete.

### M9-T06b — Content completeness and the writer's room

- [x] Inventory the gaps and author the missing M9 scope content (T03–T05).
      `tools/m9-t06b-audit.ts` derives `docs/milestones/M9-T06b-checklist.md` from the
      packs; every in-scope row is met: ten destinations fill all five pools, 7/7 arcs have
      settled and defer-refuse scenarios, 6/11/24 cast, 8 situations, 11 factions across all
      five institution kinds, 4 economies / 13 goods / 10 contracts, 5 interpreters over 6
      languages, 30 facts and 1 rumour, 215 scenarios, 284 baselined choices and 41
      dialogue scenes. It supersedes the 2026-12-02 inventory's slate. No filler was
      authored to match a number. Emar remains castless by design (a river landing, not a
      household).
- [x] Run every new scene through story → card → brief → draft → independent critique →
      revision → deterministic editors, and record `## Reader` and `## Review` on the three
      M9 stories. `pnpm room:brief` wrote 22 briefs; 22 dated critiques sit beside the
      story (`docs/design/drafts/critique-dlg.*`), and the four existing M8b critique files
      plus the 2026-11-29 room review cover the 18 M8b scenes. All 12 stories carry
      `## Reader` and a dated `## Review`; `tools/m9-t06b-audit.ts` reports 12/12
      stories, 22/22 changed M9 scenes and 18/18 M8b scenes re-read, with no gaps.
- [x] Fix systemic defects and record guardrails in
      `docs/design/drafts/room-review-2026-12-01-m9.md`. The 2026-12-03 room run
      repaired four male speakers called “she” (`kupanta`, `iason`, `echephron`,
      `klymenos`) and four scenes that named a harbor their destination does not have
      (Kadesh, Hattusa, Knossos, Mycenae now name the officer, palace or gate). The
      shared greeting/account/close scaffolding across the M9 scenes is recorded, not
      rewritten: `prose:lint`'s repeated-opening rule fired eight times and is the
      warning-only guardrail; the checklist rows make the room state measurable so it
      cannot report all met while unrun.
- [ ] Human design-owner acceptance. The agent records this as pending and does not claim it.

**Acceptance:** no known missing authored content in M9 scope; every new/changed scene has
an independent critique and recorded review; no unresolved high-severity finding; the copy
and clarity gaps are recorded rather than suppressed. Human acceptance remains open. The
2026-12-01 critique still stands for the scenes it covered; the 2026-12-02 changes were
formatting only (escape repair, one illustrated block per intro), so no passage was
rewritten and the recorded medium finding (repeated first-meeting sentence shape) stays
open rather than being suppressed.

### M9-T07 — Historical review and provenance

- [x] Tag every new historically significant claim with status and source; fictional people,
      prices and scenes say so in their provenance blocks.
- [ ] Record an independent reviewer and resolve or park the dossiers' open questions. The
      subagent route refused with `freebuff_catalog_stale` (409) before any review began
      (`docs/design/drafts/t07-independent-review-blocked-2026-12-02.md`), so the claims were
      checked against published sources directly instead: ten verdicts, five findings, two
      fixes, all cited in `docs/design/drafts/t07-source-review-2026-12-02.md`. That pass was
      made by the author and is therefore a source check, not the independent read; T07 stays
      open rather than self-certifying, and the second box now needs one person's
      accept-or-refute rather than a fresh review from nothing.
- [x] Run `pnpm canon:check` (0 problems, 20 canon documents) and `pnpm timeline:validate`
      (0 problems, ok) after the content pass.

**Acceptance:** provenance is complete and every claim has a cited verdict; an independent
reader has not yet accepted or refuted them. T07 remains open.

### M9-T07b — Agent speedrun and browser preflight

- [x] Ten distinct headless branches, zero unexpected rejections, and a learned
      Kadesh–Hattusa arrival with no checkpoint gate in
      `scenario.m9.act1-kadesh-arrival`; raw JSON under ignored evidence.
- [x] Five fully rendered browser sessions. Six passes are recorded: the earlier title and
      first-arrival pass, then Ugarit → Cyprus with a complete crossing, Byblos → Abiram →
      the caravan north, the Kadesh ford hearing with deferral and return, a fresh Perilous
      game through the gate branch and the temple, and a checkpoint load into the Cypriot
      arrival and inn. No console errors in the five post-fix passes.

- [x] Preflight the whole slate, end to end, before T08. `pnpm preflight:m9` (14/14
      mechanical checks) plus `content:lint`, `model:check`, `card:check`, `story:check`,
      `coverage:choices`, `price:check` and the scenario replays are recorded with a
      pass/fail line and evidence for every T03–T06b item in
      `docs/playtests/agent/2026-12-02-m9-t07b-preflight.md`. The preflight fixed one
      `model:check` warning in Abiram's first meeting; it leaves no known agent-fixable
      failure.

**Acceptance:** `docs/playtests/agent/2026-12-02-m9-browser-preflight.md` records the six
passes and all ten findings. Four were fixed during the passes (unreadable intros,
unreachable cast, an unreachable major arc, a director that stranded a scene it was
showing); the remaining five were reproduced, fixed and shown fixed in the running game in
a second pass the same day: the recap card no longer blocks a click, passage descriptions
no longer quote a fare the knack lowers, the interpreter line pluralises, the reading rail
no longer starves the header, and reachability is proven at every destination
(`src/content/m9-reachability.test.ts`). The preflight also corrected the `cyprus-arrival`
checkpoint, which replayed 7 of 12 steps and landed mid-crossing. Each class now has a
guardrail in the gate suite. This is agent evidence only and cannot tick M8b-T06 or T08.

### M9-T08 — Consolidated human playtest and Gate C (retired)

**Retired 2026-12-07.** The fixed-stop session was paused by M9b and then closed with it;
Plan v12's 30 headless runs and three UI runs replace it as the plan's playthrough
evidence. The checkboxes below are historical and stay unticked; no human playtest is
claimed. The current evidence is `docs/playtests/plan-v12-matrix/`,
`docs/playtests/plan-v12/` and `docs/playtests/plan-v12-verification.md`.

- [ ] Run **one** human session covering the three Cyprus collection routes, one walk-away
      and return, the force beat (deferred M8b-T06), and the Act I travel chain.
- [ ] Judge whether each situation route names its means and cost and whether every return
      address is plain.
- [ ] Judge whether the road teaches the network without the main mystery.
- [ ] Record the session under `docs/playtests/` and tick `M8b-T06` and this task.

**Status:** not started. The agent preflight is not human evidence. The short session
sheet — what to play, what to look for and the one T07 disposition question — is
`docs/playtests/human/2026-12-02-m9-t08-session-sheet.md`; the longer preparation note
is `docs/playtests/human/2026-12-02-m9-t08-session-script.md`.

## Gate C status

| Criterion                                                  | Status                                                                                                                                             |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 8–10 destinations with dossiers and phase tables           | met: 9/9                                                                                                                                           |
| Two language families with learning paths and interpreters | met: six languages, five interpreters (Ahat-milku, Kinyras, Kupanta, Nebet, Yada), destination knowledge facts                                     |
| One regional arc with three outcomes                       | met: six major arcs, each with resolution and failure                                                                                              |
| Full travel chain Ugarit → Aegean                          | met and replayed                                                                                                                                   |
| Persona run completes Act I without the main mystery       | met as agent evidence: `scenario.m9.act1-road` reaches Mycenae and asserts no `journal.slice.mystery`; the human persona read still belongs to T08 |
| One confrontation and one deferrable situation playable    | met: Byblos road confrontation and Kadesh hearing are authored                                                                                     |
| Every major situation has a non-violent route              | met: speech and silver routes in all six new situations                                                                                            |
| `pnpm check` green and coverage accounted                  | met: 29/29 gates, 2,263 tests; 284 untried answers, all 284 explicitly baselined, 0 unexpected                                                     |
| Consolidated human playtest recorded                       | **retired with M9b; not a Plan v12 requirement. Plan evidence: 30 headless + 3 UI runs; human sign-off remains unclaimed**                         |
| Road loop: legs, authored encounters, health and supplies  | **met by M9f: 12 archetypes, 36 variants, 9 route decks; `road:audit` 0 problems**                                                                 |
| Thread ledger answers the next step                        | **met by the Journal's Threads ledger; `story:audit` covers open contracts, promises and arcs**                                                    |

## Demo script

Open the travel chain in the studio, then run `scenario.m9.act1-road`: Ugarit → Cyprus →
Byblos → Kadesh → Hattusa → Rhodes → Knossos → Pylos → Mycenae. Show the booked legs, the
Kadesh–Hattusa arrival without a checkpoint gate in
`scenario.m9.act1-kadesh-arrival`, and the deferred Cyprus collection return in the same
session. The retired human session is not required; its prose, route clarity and M8b
sign-off questions are historical.

## Parked

- **Loans and temple depositories** — proposal only, outside Gate C, waiting on an explicit
  decision and a separate ADR. See `docs/design/loans-and-temple-depositories.md`.
- **Full-set playtest-review legacy debt** — the no-argument replay reports old scenario
  failures. Keep the helper persona's two-warning result as the release gate until the
  stale scenarios are repaired or retired.
