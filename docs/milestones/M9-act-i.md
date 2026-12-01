# M9 — Act I: The Connected World

**Wave 2 · In progress · follows M8b · Depends on:** M8b (automated pass complete; human
sign-off deferred) and the M8c foundation pass
**Architecture:** `docs/design/ways-through.md`, ADR-0040, ADR-0041, ADR-0044,
`docs/DATA_MODEL.md`, `docs/TOOLING.md`

**Goal:** make the opening region a real act: a connected Eastern Mediterranean with
visible tensions, before the collapse. The roads open first. A traveller can leave Ugarit,
cross Cyprus, reach the Levantine coast, continue through Kadesh and Hattusa, and take the
seaward road through Rhodes and Crete to Pylos and Mycenae without the main mystery and
without a new travel system.

**This pass:** the T01 destination dossiers and phase tables exist for every destination in
the slate, and the T02 road spine is playable and replayed. The wider regional content —
per-destination activities, full casts, arcs, factions, economy and storylet pools — is
still T03–T07 work. Nothing in this file claims that content is authored when it is not.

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

## Travel network

Every leg is an ordinary `route` with `services`; the next departure is derived from the
service schedule, not stored as a timetable. Routes are bidirectional in the reducer, so
every leg has a return path. The chain uses the existing route, service, booking, gate and
arrival-event atoms. There is no new travel subsystem.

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

**Confrontation and refusal.** The Kadesh–Hattusa road clerk refuses a traveller without
Akkadian or court standing. The replay checks that refusal at booking. A full authored road
confrontation with force/silver/witness routes is still M9-T04; the current gate is the
non-violent refusal branch and the road's one tested hard requirement.

## Cast and character arcs

The current shipped major cast is Ugarit/Cyprus: Amnit, with `arc.amnit.ledger` and its
existing collection situation. The following are planned major briefs for T03–T04. They are
recorded here so the dossiers and situations are designed together; they are **not** shipped
runtime characters yet.

| Destination | Major character               | Arc                  | Resolution                                                         | Failure                                                      | Situation routes (designed)         |
| ----------- | ----------------------------- | -------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------ | ----------------------------------- |
| Byblos      | Abiram, harbor broker         | The cedar debt       | The debt is paid or witnessed without breaking the crew's contract | The crew leaves and the debt is sold on                      | force, silver, witness              |
| Kadesh      | Teshub-milku, chariot officer | The oath at the ford | The oath is honored or publicly released                           | The household loses its claim and the officer loses standing | force, compensation, public witness |
| Hattusa     | Kupanta, court scribe         | The wrong border     | The tablet is corrected without a war                              | The lie is sealed and a village pays                         | correct, suppress, witness          |
| Rhodes      | Iason, shipmaster             | The missing cargo    | The cargo is found or compensated                                  | The crew is blamed and the harbor closes its berth           | search, silver, oath                |
| Knossos     | Kore, wool factor             | The short flock      | The count is audited or reconciled                                 | A shepherd is punished for a palace error                    | audit, compensation, refuse         |
| Pylos       | Echephron, palace scribe      | The last tablet      | The debt is preserved or honestly cancelled                        | The record is destroyed and the household erased             | preserve, bargain, refuse           |
| Mycenae     | Klymenos, palace steward      | The guest-friend     | The guest is restored or the obligation is released                | The house closes its gate to strangers                       | force, compensation, witness        |

Existing recurring cast (Amnit, Hannu, Yada, Tiro, Belet, Sibtu, Kinyras, Ada, Shipti)
keeps its M8b briefs. No new recurring/local cast is claimed in this pass.

### Situations

| Arc                 | Situation                     | Status                | Non-violent route                         |
| ------------------- | ----------------------------- | --------------------- | ----------------------------------------- |
| `arc.amnit.ledger`  | `dlg.cyprus.amnit.collection` | authored and replayed | witness / pay / step back                 |
| Abiram's cedar debt | Byblos landing confrontation  | designed, T04         | witness or payment                        |
| Teshub-milku's oath | Kadesh ford hearing           | designed, T04         | public witness or compensation            |
| Kupanta's tablet    | Hattusa archive dispute       | designed, T04         | correct the tablet or let a witness speak |
| Iason's cargo       | Rhodes harbor inquiry         | designed, T04         | search or oath                            |
| Kore's flock        | Knossos wool audit            | designed, T04         | audit or compensation                     |
| Echephron's tablet  | Pylos archive decision        | designed, T04         | preserve or bargain                       |
| Klymenos's guest    | Mycenae gate hearing          | designed, T04         | witness or compensation                   |

Every designed situation has a non-violent route. None is marked playable until its cast,
dialogue, scenario and coverage exist.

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

The road currently reuses the existing authored institutions for service ownership. The
destination-specific institutions below are planned for T05; they are not claimed as
authored.

| Institution                   | Status      | Interest                           | Obligation / conflict                    |
| ----------------------------- | ----------- | ---------------------------------- | ---------------------------------------- |
| Ugarit palace                 | authored    | Dues, order, not being embarrassed | Checkpoint and audience gates            |
| Ugarit merchant house         | authored    | Cargo, credit, reliable masters    | Owns the Cyprus/Byblos packet services   |
| Carchemish court              | authored    | Hittite frontier order and tolls   | Owns the north-road and seaward carriers |
| Emar elders                   | authored    | Local law and caravan order        | Existing Euphrates road                  |
| Byblos temple household       | planned T05 | Oaths, stores, cedar dues          | Rival claim to harbor dues               |
| Kadesh chariot households     | planned T05 | Land, horses, muster               | Frontier obligation to Hattusa           |
| Hattusa temple/palace         | planned T05 | Grain, labor, treaty order         | Court vs temple store claims             |
| Aegean palace administrations | planned T05 | Wool, oil, bronze, tribute         | Palace vs household surplus              |

No new faction entity is invented in this pass, so no service pretends to answer to a power
that does not exist in the index.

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

| What can be learned                    | From whom / where                     | Form                              | Distortion or correction                |
| -------------------------------------- | ------------------------------------- | --------------------------------- | --------------------------------------- |
| The next road exists                   | Destination arrival event             | Route unlocked in knowledge state | The unlock is bookkeeping, not a rumour |
| Akkadian is required on the north road | Kadesh booking refusal                | Authored refusal sentence         | Clear and immediate; no hidden check    |
| Hittite court expects writing          | Hattusa dossier / planned cast        | Planned T04–T05                   | Not yet a shipped lesson                |
| Aegean palace counts wool and oil      | Knossos/Pylos dossiers / planned cast | Planned T04–T05                   | Not yet a shipped lesson                |
| The sea road bends through Rhodes      | Rhodes arrival / route graph          | Route discovery                   | The harbor does not explain the network |
| The M8b debt continues                 | Existing Amnit arc                    | Authored collection scene         | Existing, unchanged                     |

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
| `scenario.m9.act1-road-gate`      | Kadesh booking is refused without Akkadian or court standing, and the traveller stays at Kadesh                                                                                                                                                                                                                                                             | replay green |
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
- **Independent historical review is not yet recorded.** The dossiers say so. M9-T07 remains
  open until a reviewer is named and unresolved claims are dispositioned.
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

- [ ] Author 4–6 destination activities for every phase in which each exists.
- [ ] Author the full destination texture behind the current market/passage nodes.
- [ ] Validate pack references, destination entities and manifest dependencies.

### M9-T04 — Cast, arcs and situations

- [ ] Author 4–6 major, 10–15 recurring and 20–40 local characters with briefs and
      itineraries.
- [ ] Give each major character an arc with a reachable resolution and failure.
- [ ] Give each major arc at least one situation with two or three routes and one
      non-violent route.
- [ ] Add the authored road confrontation and the deferrable court/merchant situation.

### M9-T05 — Languages, factions, economy and knowledge

- [ ] Add the language lessons, interpreters and intelligibility edges needed in play.
- [ ] Author the palace, temple, merchant, harbour and craft institutions listed in the
      dossiers.
- [ ] Author regional goods, production/consumption and contracts; keep one silver ledger.
- [ ] Write the knowledge lessons and distortions.

### M9-T06 — Storylets, scenarios and coverage

- [ ] Replace the shared road-opening pools with destination-specific arrival, market,
      road/harbour, temple and evening pools.
- [ ] Add one scenario per major arc, including refusal, deferral and return.
- [ ] Bring `coverage:choices` to no untried answer that is not explicitly baselined.

### M9-T07 — Historical review and provenance

- [ ] Tag every historically significant claim with its status and source.
- [ ] Record the independent reviewer and resolve or park the dossiers' open questions.
- [ ] Run `pnpm canon:check` and `pnpm timeline:validate` after the review.

### M9-T08 — Consolidated human playtest and Gate C

- [ ] After the roads are playable, run **one** human session covering the three Cyprus
      collection routes, one walk-away and return, the force beat (deferred M8b-T06), and
      the Act I travel chain.
- [ ] Judge whether each situation route names its means and cost and whether every return
      address is plain.
- [ ] Judge whether the road teaches the network without the main mystery.
- [ ] Record the session under `docs/playtests/` and tick `M8b-T06` and this task.

## Gate C status

| Criterion                                                  | Status                                                                        |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 8–10 destinations with dossiers and phase tables           | met on paper: 9/9                                                             |
| Two language families with learning paths and interpreters | language entities and families exist; interpreter/lesson content is T05       |
| One regional arc with three outcomes                       | not yet authored; Amnit's arc is the existing M8b arc                         |
| Full travel chain Ugarit → Aegean                          | met and replayed                                                              |
| Persona run completes Act I without the main mystery       | road chain replayed; full persona run is T06/T08                              |
| One confrontation and one deferrable situation playable    | Amnit collection is playable; the road confrontation is designed, not shipped |
| Every major situation has a non-violent route              | existing Amnit situation meets this; designed situations each specify one     |
| `pnpm check` green and coverage accounted                  | verified at the end of this pass                                              |
| Consolidated human playtest recorded                       | **not done; M8b-T06 remains open and deferred**                               |

## Demo script

Open the travel chain in the studio, then run `scenario.m9.act1-road`: Ugarit → Cyprus →
Byblos → Kadesh → Hattusa → Rhodes → Knossos → Pylos → Mycenae. Show the booked legs, the
Kadesh gate refusal in `scenario.m9.act1-road-gate`, and the deferred Cyprus collection
return in the same session. The human session is still the only place the prose, route
clarity and M8b sign-off are judged.

## Parked

- **Loans and temple depositories** — proposal only, outside Gate C, waiting on an explicit
  decision and a separate ADR. See `docs/design/loans-and-temple-depositories.md`.
- **Full-set playtest-review legacy debt** — the no-argument replay reports old scenario
  failures. Keep the helper persona's two-warning result as the release gate until the
  stale scenarios are repaired or retired.
