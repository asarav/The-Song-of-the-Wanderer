# M7 — Society, culture, and economy at scale

**Status:** Complete except T11 (proposal parked) — T01–T10, T12a–T12d and T13 done; T07c's playable caravan lands with Emar in M9 · **Depends on:** M5–M6 · **Architecture:** `SCALING.md` §3
**Goal:** regions differ institutionally and culturally, and trade reacts to politics and
history through authored rules — without an economic simulation.

## Non-goals

- Full economic or political simulation.
- Procedural cultures, languages, or pantheons.
- New regions.

## Tasks

### M7-T01 — Factions and obligations

- [x] `FactionDef`: type, ideology, interests, goals, resources, hierarchy, territory,
      members, symbols, rituals, parent faction, phase state.
- [x] Internal currents and sub-factions; no faction is a monolith.
- [x] Relationship fields: trust, favor, obligation, standing, suspicion.
- [x] Obligations between factions and between factions and characters.
- [x] Conflicts with authored goals; no automatic war resolution.
- [x] Tests: obligation creation/expiry, relationship changes, nested factions, currents.

### M7-T02 — Political consequences

Split into two sessions the way M4b and M4c were, because the model and the slice content
are separate passes.

#### M7-T02a — Passes, gates and access (engine model)

- [x] `narrative.passes`: a right with an issuer, a grant day and a revocation; save v11.
- [x] `gates` inline on places and routes: one condition, one refusal sentence, an optional
      action and an optional toll fee.
- [x] Conditions `hasPass`, `obligationOpen`, `reputationBand`; effects `grantPass`,
      `revokePass`, `openObligation`, `settleObligation`, `reputation`.
- [x] A toll is charged once at departure with the fare and reported as `TollPaid`.
- [x] A shut gate filters the action it closes and explains itself; it changes no state.
- [x] Tests: a favour opens one route and closes another, a letter opens a checkpoint, local
      reputation apart from faction standing, v10 → v11 migration.

#### M7-T02b — Political consequences in the slice

- [x] Access gates: the palace audience, a market the palace can shut, the harbour toll, the
      inn's lodging, the crossing checkpoint.
- [x] The palace letter becomes a pass; burning it leaves the traveller without one.
- [x] One authored conflicting-loyalty event, scheduled by the palace errand, raising
      suspicion on both houses and resolving nothing.
- [x] Local reputation set by two existing outcomes, apart from palace standing.
- [x] Tests: the crossing holds a watched traveller and opens on the letter; the market
      shuts; the inn asks to be able to name you; the loyalty event resolves nothing.

### M7-T03a — Culture, religion and works (engine)

- [x] `CultureDef`: naming, address, kinship, hospitality, taboos, purity, festivals,
      dress, food, body language, law, material culture, currency conventions.
- [x] Architecture, art, literature, music, and religion are referenced shared entities,
      not strings copied into every city.
- [x] `ReligionDef` / `CultDef`: powers, practices, festivals, sacred places, clergy,
      texts, taboos, secrecy, internal disagreement.
- [x] `CulturalWorkDef`: song, poem, inscription, myth, motif, performance; variants,
      language, knowledge, performance context.
- [x] No universal pantheon; a power id declared by two religions is a registry error.
- [x] Dialogue and events can require `cultureKnown`, `powerKnown` and `workKnown`.
- [x] Validation: every named character's name fits their culture's convention or is
      marked as an exception with a reason.
- [x] Save v12: `knowledge.cultures`, `knowledge.powers`, `knowledge.works`; migration and
      the real v0 and v7 fixtures regenerated.
- [x] Tests: address selection and fallback, naming pass/fail/exception, foreign cult
      power and duplicate power id rejected, `learnPower` changes only knowledge and its
      event, learned power unlocks its codex entry, work variant and misquote.

### M7-T03b — The two regions' cultures and pantheons (content)

- [x] Both existing cultures completed; no new culture, region, destination or character.
- [x] `religion.levant.coastal` (6 powers, 3 reachable) and `religion.cyprus.harbour`
      (5 powers, 2 reachable). The unreachable powers are authored for M9.
- [x] Two cults at existing places, each keeping a subset of its religion.
- [x] Four works with variants: the temple hymn, the gate inscription, the lament, the
      harbour work song.
- [x] Sampling on existing surfaces: temple dialogue, harbour talk, checkpoint, shrine and
      net scene. One codex entry per reachable power and per religion, unlocked by
      `powerKnown` / `cultureKnown`.
- [x] `content:guard --update --reason`; `DATA_MODEL.md` §11 rewritten.

### M7-T03c — The traveller's knacks

- [x] `player.knacks` against a closed engine enum, no levels, no stacking.
- [x] Four knacks touching one existing system each: fare, haggling tier, customs line,
      reference at a gate.
- [x] Atoms `hasKnack` and idempotent `grantKnack` with a reason kept for the view.
- [x] The Status screen shows a "What the road has taught you" band; no new screen.
- [x] Earned in four authored beats, never by repetition.
- [x] Tests: fare one shekel lower and never below the toll, the bargain ladder read from
      the deed ledger and capped, idempotent grants, twenty identical trades grant nothing,
      v11→v12 covers knacks, and no source path reads the old bargain flags.

### M7-T04 — Languages, scripts, and interpreters

- [x] `LanguageDef`: family, script, related languages, mutual intelligibility matrix,
      trade-language role.
- [x] Five tiers and XP thresholds per language.
- [x] Comprehension of related languages at reduced tier.
- [x] Interpreter characters with fees, loyalties, omissions, availability.
- [x] Language learning paths: exposure, tutor, documents, ritual, work.
- [x] Tests: tier transitions, mutual intelligibility, interpreter mediated dialogue.

### M7-T05 — Goods and regional economies

- [x] Goods taxonomy with categories, substitutes, weight, fragility, perishability.
- [x] `CurrencyDef`: units, bases, local acceptance, and exchange conventions. No coinage
      unless the period and place support it.
- [x] Regional production and consumption profiles with authored bands.
- [x] Availability by phase, faction control, and local events.
- [x] Price modifiers stack in a fixed order; no unbounded arbitrage in persona runs.
- [x] Tests: price bands across seeds, substitution, scarcity and glut.
      (T05a and T05b both done; see WORKLOG.)

### M7-T06 — Contracts and commercial relationships

- [x] Contract templates: delivery, procurement, escort, letter, find buyer.
- [x] Contracts tied to characters and factions, with deadlines and failure states.
- [x] Reputation and language affect terms and transparency.
- [x] Contracts create story hooks and follow-ups, not fetch loops.
- [x] Tests: completion, breach, deadline, relationship consequences.

### M7-T07 — Transport and scheduled services

- [x] Ships with departure dates, capacity, cost, reliability, owners.
- [x] Caravans with departure dates, capacity, cost, reliability, owners — model proven by
      fixtures and now playable on the Ugarit–Emar road (M9).
- [x] Booking, waiting, missing departure, partial cargo.
- [x] Region-appropriate modes only; no universal vehicle.
- [x] Transport upgrades authored by route and period.
- [x] Tests: schedule determinism, capacity, cancellation, delay propagation.

**Progress — T07a (engine model) is done.** A route may author `services` (owner, mode,
capacity, fare, cadence, authored cancellation and delay). The next departure is derived
from the day; `book` pays the fare once and stores `narrative.booking`; boarding keeps the
fare, a missed day loses it once, a cancellation returns it once, and a delay moves the
arrival. Save v15 adds the empty booking. See ADR-0038. T07b authors the slice's services
and the Travel-screen booking and waiting flow; T07c closes the remaining criteria.

**T07b scope.** Author two or three NPC-owned services on the Ugarit–Cyprus crossing (the
merchant house's sailing and a palace errand, at minimum), expose `services` on
`RouteView`, and add the Travel-screen Book / Wait / Board flow with the existing
missed, cancelled and delayed outcomes. A voluntary give-up-place path and tests for
schedule determinism, capacity, cancellation and delay belong here. No new engine state
beyond the booking record is expected.

**Progress — T07b is done.** The crossing now authors the merchant house's coastal sailing
(8 shekels, 20 minas, every morning), Tiro's open-water packet (14 shekels, 20 minas,
every third day) and the palace's letter errand (1 shekel, 4 minas, every seventh day,
cancelled for a traveller who forced the checkpoint). `RouteView` carries the derived
services; the Travel screen offers Book, Wait, Board and Give up your place. The merchant
sailing is delayed when its grain is late. A missed day loses the fare, a carrier
cancellation refunds it, and a voluntary give-up forfeits it.

**Progress — T07c is done, and the playable caravan landed in M9.** Services may author
`availableWhen` and `unavailableNote`; `deriveService` exposes the derived `available`
reason, `book` refuses an unavailable arrangement with that note, and the Travel screen
disables and explains it. The merchant house now keeps a priority berth (6 shekels,
20 minas, every other day) for a trader with merchant standing. One booking still blocks
every other service, and the screen now says so beside each one. See ADR-0042. Land
services are proven by a caravan fixture in `transport.test.ts`; modes remain authored per
route and never become a universal vehicle. The playable caravan waits for a real overland
destination rather than inventing one; Emar supplies it in M9.

### M7-T08 — Hospitality, lodging, and local law

- [x] Hospitality customs by culture; obligations incurred.
- [x] Paid lodging vs host household; quality and safety differences.
- [x] Local law and customs affecting behavior, fines, disputes.
- [x] Tests: accepting hospitality creates an obligation; law violation consequences.

**Progress — T08 is done.** Sibtu's workshop-quarter room and Ada's yard offer a paid bed
or a host's bed: paying costs 2 or 3 and restores 2 stamina; accepting restores 3 and
opens an ordinary obligation between the host and their patron, plus the traveller's
promise to the host. Paid buys privacy and no claim; the host's floor buys warmth and the
household's watch, at the cost of the obligation. (The obligation ledger has no player party, so the player-facing side
is the existing promise ledger; no new state was added.) Refusing leaves both untouched.
The harbour board scene offers a 3-shekel fine, a witness route that requires Amnit's
trust and creates a promise, or a refusal that costs Hannu's trust and writes the refusal
on the board. No law meter, crime loop, or generic punishment. See
`slice-hospitality.test.ts`.

### M7-T09 — Port the slice and prove generality

- [x] Re-express Ugarit's palace/harbor faction, Akkadian learning, and market on the
      general model.
- [x] Add a synthetic second region with a different culture, language family, and
      faction structure using content only.
- [x] Scenario proves the synthetic region needs no engine changes.
- [x] Update slice docs and content IDs where needed, with migrations.

**Progress — T09 is done.** ADR-0043 fixes objects as one authored placement plus saved
overrides, with knowledge kept separate from truth. `ObjectDef`, `world.objects`,
`knowledge.objects`, `object`/`holdsObject` conditions, object events and the derived
`deriveObjects` view are in place; save v16 adds the state. The slice's first object is
Hannu's letter, wired through the Shipti letter contract. The synthetic pack under
`src/content/__fixtures__/packs/synthetic/` is a test fixture only, with fictional
`culture.synthetic.expanse`, `lang.synthetic.thal` and `faction.synthetic.assembly`; it is
not in the shipped manifest, map or any player route. `synthetic-fixture.test.ts` loads,
starts and moves an object with no engine change.

### M7-T10 — Validators and balance v1

- [x] Culture/language/faction/economy validators.
- [x] Balance report: price bands, route costs, language pacing, contract profitability.
- [x] Document thresholds and tune the slice against them.
- [x] Depth audit: every condition/effect atom is either read by slice content or recorded
      as internal until its milestone (`pnpm depth:audit`).
- [x] Update `STATUS`, `WORKLOG`, docs.

**Progress — T10 is done.** `src/engine/economy/balance.ts` audits price bands, route
cost per day, contract profit per day and language exposure. Thresholds are documented in
`docs/design/balance.md`: route cost at most 5 silver a day, contract at least 0.5 silver
a day, and exposure at most 120 days before conversational Akkadian. `pnpm balance:audit`
reports no watch findings on the slice.


### M7-T11 — Loans and temple depositories (proposal only)

**Status:** parked after T10 and the T09 object model; not part of the T07–T10 sequence.
The proposal is [`docs/design/loans-and-temple-depositories.md`](../design/loans-and-temple-depositories.md).
Do not begin until the proposal is approved, a separate plan is written, and a new ledger
shape has an ADR. No engine or content work is implied by this entry.

- [ ] Decide whether a loan is a new player-facing record beside contracts or a reviewed
      contract kind with an explicit money goal; do not widen obligations.
- [ ] Decide whether the first version charges a fixed, disclosed fee or nothing; no
      accruing rate, compounding or background collection, and no passive return on a
      deposit. If a fee is used, the customary benchmark may inform the authored total,
      but the record stores a total, not a live rate.
- [ ] Settle the depository claim against the T09 object model: a pass, an object, or a
      small deposit record, not a second inventory.
- [ ] Author at most one temple loan and one depository in the existing slice; no new
      region, cast or currency.
- [ ] Model institutional failure as an authored closure or suspension with a visible
      consequence, not a bank-run simulation or an interest clock that keeps running.
- [ ] If implemented later: Status visibility, exactly-once failure, save migration and
      deterministic tests are acceptance criteria.

### M7-T12 — Aims, means and scale (complete)

**Status:** T12a, T12b, T12c and T12d are complete and exercised by focused content tests.
No new commitment ledger, power score or passive income is implied.

- [x] **T12a — First stake.** Author one small stake with an existing character (Amnit's
      grain or a share in a shipment) as a storylet or contract. No new ledger by default;
      one due day, one authored resolution, one consequence through existing state.
      **Exists:** `contract.ugarit.grain-share`, the offer/step-back/three-route dialogue,
      and its journal entries. Exercised by `slice-stake.test.ts` (8/8).
- [x] **T12b — First retainer.** A named guide or guard who follows the traveller, with a
      wage expressed as an existing promise or obligation and one authored edge in travel
      or a force situation. Any new state needs an ADR and the pre-release save decision.
      **Exists:** `char.ugarit.ilu-habdu`, his hire dialogue, the checkpoint edge and the
      silver/favor/settled/broken wage promises. Exercised by `slice-retainer.test.ts`
      (7/7); no follower field or new ledger.
- [x] **T12c — Aims.** One or two active aims chosen in dialogue in the opening, shown as a
      journal entry, revisable at an authored cost. No aim points, class or quest log.
      **Exists:** the three opening aim entries plus flags and Tiro's revision path.
      Exercised by `slice-aims.test.ts` (6/6); no aim record or quest log.
- [x] **T12d — Scale.** A ship share on the existing Cyprus crossing; no daily income,
      compounding or background collection. Exercised by `slice-ship-share.test.ts`.
- [x] Test the refusal, the resolution and the "step back and prepare" path for T12a before
      adding a second stake.
- [x] Test T12b's refusal, three hire routes, wage deadline, settled promise and broken
      promise before adding a second retainer.
- [x] Test T12c's one-aim and two-aim paths, the skipped aim, both journal entries and the
      Tiro revision cost before treating aims as complete.

**Progress — T12a–T12c are done and verified.** Aims are journal entries plus flags, the
stake is on the existing contract ledger, and the retainer uses an ordinary promise. The
reference grammar (quest/set-piece shape, return addresses, house voice, easter-egg
discipline and trade-depth boundary) is folded into `design/ways-through.md`,
`design/07-player.md` and `design/aims-and-means.md`. ADR-0039, ADR-0040 and ADR-0041 live
at the canonical `docs/DECISIONS/` path; this repository has no `docs/adr/` tree. T12d
is now complete as a 10-shekel ship share bought from Kinyras, granting
`pass.cyprus.copper-share` and a journal entry, with no income or new ledger.

### M7-T13 — Situations in the slice arcs

**Status:** complete (2026-11-29). Uses existing dialogue, gates and effects; no new engine
type, save change or UI change.

- [x] Audit the checkpoint, the palace gate and the salt caravan against the five practical
      families; keep Amnit's weighing a character scene unless a route is genuinely additive.
- [x] Give the checkpoint one force/threat route with an authored consequence; keep its
      silver, seal, knowledge and labour routes.
- [x] Make the palace gate queue the deferrable teacher: the player can leave, prepare a
      pass, standing, silver or language, and return; the refusal says what might help.
- [x] Make the salt caravan time-critical and give it two or three routes, including one
      non-violent route; state what changes if the player walks away.
- [x] Stage one authored Providence event (omen, stranger, incubation or festival) in the
      temple mystery; it is not a standard option and keeps a mundane reading.
- [x] Test that no situation offers all six families, the deferral returns, the time-critical
      closure is reported, and the Providence event cannot be farmed.

## Demo script

Play the slice with the general systems: language changes a negotiation, a palace favor
opens a checkpoint, a merchant house contract conflicts with a harbor official, and a
synthetic second region demonstrates a different culture and language without new code.

## Exit criteria

- Slice systems are general, not special-cased.
- A second synthetic region works with content only.
- Price and language pacing within documented bands.
- No new engine dependency added.

## Sequencing for T03–T10

The order matters because T09 rewrites the slice's IDs.

1. **T03 Culture, religion, works, knacks** — three sessions: the models, the two
   regions' content, then the traveller's knacks. Address forms and taboos use the
   existing five language tiers, so this does not wait for T04.
2. **T04 Languages** — **done.** Families, scripts, per-language thresholds, mutual
   intelligibility (ADR-0034), two recurring interpreters and fees, and the five learning
   paths. Uses T03's register and address vocabulary.
3. **T05 Goods and regional economies** — **done.** Two sessions: the taxonomy and
   `CurrencyDef`, then the regional bands and the fixed order in which modifiers stack.
4. **T06 Contracts** — templates on T01 obligations, priced in T05 currency, letters as T02
   passes, with completion, breach and deadline consequences.
5. **T07 Transport** — departures, capacity, reliability and owners, on the existing route
   quotes and T06 contracts.
6. **T08 Hospitality and local law** — T03 customs plus T01 obligations; law outcomes are
   authored events, not a meter.
7. **T09 Port the slice** — `ObjectDef` lands here, flags become objects, Ugarit is
   re-expressed on the general model, and a synthetic second region proves content-only
   generality. Depends on T03–T08 so that IDs settle first.
8. **T10 Validators and balance** — culture, language and economy validators, the price,
   language and contract bands, and tuning against them. Last.

T11 is parked outside that order. It records a future proposal, not an approved task; it
waits for T09's objects and a separate plan.

T05's currency work is not independent of T04: price transparency reads language tiers
today, so keep the order. Each task still gets its own plan and its own commit.

**After T10**, `M7b — The protagonist's own account` builds spec §5.7's self-understanding
stance (`docs/milestones/M7b-protagonist-nature.md`, ADR-0033). It needs this milestone's
powers, cults, registers and recurring cast, so it is not a T03 gap and is not scheduled
inside M7.
