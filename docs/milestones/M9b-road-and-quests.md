# M9b — The road and the threads

**Status: closed 2026-12-07 — folded into M9f.** Plan v12 replaced this milestone's
fixed-stop road with generated travel. The implementation and its evidence now live in
[M9f](M9f-generated-travel.md); the checkboxes below are the historical task list of the
retired design, not open work. The shipped road is verified by `pnpm road:audit`
(12 archetypes, 36 variants, 9 routes).

**Wave 2b (historical) · follows M9-T08b · Depends on:** the M9 travel spine, situations and
the storylet/condition machinery
**Decision:** [ADR-0046](../DECISIONS/ADR-0046-the-road-is-an-event-chain.md)
**Design:** [The road and the threads](../design/road-and-quests.md)

**Goal:** make the journey the second half of the game. A player should be able to leave a
town with a contract, a load and a reason, meet two or three authored situations on the
road, resolve them through language, silver, craft, health, a relationship or a hard
choice, arrive changed, and see exactly which thread is still open. The journey shows one
health bar and food/water measured in days. No turn-based combat, no character control, no
per-step survival meters.

**This is the Gate C revision.** The old M9-T08 human session is paused until this
milestone's vertical slice exists. The question the next human session answers is no longer
only “does the road teach the network?”; it is “does the road feel like part of the game?”

## Non-goals

- No tactical or turn-based combat, no HP, no attack rolls, no initiative, no grid, no
  direct control of the protagonist or companions.
- No per-step hunger, thirst, temperature or fatigue meters. The journey shows one
  Health bar and Food/Water as days remaining, spent at leg boundaries; starvation and
  thirst are named conditions, not ticking drains.
- No saved quest object, objective list, map marker or reward track. Threads are derived
  from contracts, arcs, promises, obligations, situations and journal traces.
- No combat stat block or hidden scaling. A small road-skill set and existing knacks
  change the cost or severity of an authored route, visibly.
- No radiant or generated quests. Every road event is authored.
- No new region, dossier rewrite or second travel system.
- No new currency and no reopening loans/temple depositories.

## The loop this milestone must make playable

```
town board / thread  →  load and provision  →  choose a road
        ↑                                        ↓
   close or open a thread  ←  arrival  ←  road events  ←  road events
```

One screen should answer: where am I, what am I carrying, what is the next stop, what does
this choice cost, and why am I going there. The full grammar is in
`docs/design/road-and-quests.md`.

## Decisions taken here

- **Legs live on `route.segments`.** The existing route code already orders them
  with days and waypoint events; a second leg entity would be a parallel route.
- **Water is the same day-count currency as Food.** Two names, one rule; neither is
  a stamina meter.
- **Reserve is folded into Health.** `player.health` is the one visible track; the
  v18 save migrates the old reserve into it and removes the old key.
- **The Thread ledger is a Journal tab.** The journal already holds the trace; a
  separate screen is only justified once T04 proves it is cheaper.

## What exists and is reused

| Existing piece                                        | Used for                          | Change                                                               |
| ----------------------------------------------------- | --------------------------------- | -------------------------------------------------------------------- |
| `route.segments`, `waypoints`, `encounters`           | The road's place and event spine  | Legs become authored units; the deck is scoped to a leg              |
| Storylets, `conditions`, `effects`, scopes, cooldowns | Road events and town boards       | Deck selection uses the same event shape; no new encounter entity    |
| Situations (ADR-0040/0041/0044)                       | Fight/flee/talk/pay grammar       | Road situations use the same three-route, exit and preparation rules |
| `HEALTH_MAX`, Food/Water days, modes' `supplies`      | Survival costs                    | Hunt/gather/ration scenes spend days or health; no new meter         |
| Contracts, promises, obligations, arcs, journal       | Thread sources                    | One derived Thread view; no saved quest record                       |
| Phases, regional events, rumours, factions            | World change on the road          | They select and alter legs and decks                                 |
| Dialogue graph and conditions                         | Recurring-character conversations | Topic hubs with a plain exit; repeat greetings gated                 |
| `ArtPlate` and the art ledger                         | Road and encounter pictures       | No new sizing rules; verdicts still required                         |

## Task status

### M9b-T01 — Settle the road grammar, the means and the stakes

- [x] Write the encounter contract: who is present, what they want, two or three authored
      routes, the visible cost, the outcome, and the witness.
- [x] Define the route families in content terms: talk, pay, stand, run, craft, know. Map
      each to existing atoms; do not add a combat stat block.
- [x] Define the road skills (Foraging, Wayfinding, Watch, Parley) and how existing knacks
      substitute where the fiction fits. Each route states the risk band and what a skill
      changes; no hidden scaling and no repeatable grind.
- [x] Define failure as a change of situation (health, cargo, days, relationship, route,
      affliction), never a game-over or a silent dead end.
- [x] Require every road event to have at least one non-violent route and one route that
      costs something concrete.
- [x] Add the gate checks for missing outcome, missing cost, a single-route event, an
      unreachable return, a “fight” choice that assumes a combat screen, and a skill that
      changes an outcome without saying so in the card.
- [x] Update `docs/design/road-and-quests.md` with the final field names and one worked
      example.

**Acceptance:** the grammar is documented, mapped to existing condition/effect atoms, and
enforced by a gate with a deliberately broken fixture. No new combat, HP or survival
meter exists.

### M9b-T02 — Route legs, archetypes and location variants

- [x] Choose the leg representation: `route.segments`. Existing route code already
      orders them with days and waypoint events, so this is not a parallel entity.
- [x] Extend the route schema and content loader so a route can declare two to four legs,
      each with a place, days, conditions and an event deck or forced waypoint.
- [x] Define the repeatable encounter archetypes: marauders, pirates/buccaneers, a patrol
      or a creditor's enforcers, abandoned cargo, a person who needs help, a damaged
      caravan, a stranded animal. Each gets two or three authored location variants with
      different art, names and costs.
- [x] Replace `encountersPerJourney` as the only road shape; keep it only as a fallback for
      routes not yet converted. Use cooldowns, flags and leg scope so the same group does
      not repeat on consecutive legs.
- [x] Author the Ugarit–Emar road's three legs and at least three events per leg, with the
      existing driver, water and parcel material reused where it fits.
- [x] Make the deck deterministic from the run seed and the leg, and make the studio show
      which events were eligible and why.
- [x] Prove the road with a scenario that reaches Emar after three leg events and asserts
      the event order, costs, art variant and arrival.

**Acceptance:** one route declares its legs and decks, the studio explains eligibility, and
a scenario reaches the destination through three authored road events without a second
travel system.

### M9b-T03 — Health, food, water and resupply

- [x] Add the journey condition strip: one Health bar, Food days and Water days. Spend
      supplies at leg boundaries, not every day; no per-step drain.
- [x] Define starvation and thirst as named conditions at zero supply, with a stated health
      cost, a visible penalty on the next leg and an authored recovery path.
- [ ] Author ration, hunt, gather, buy, ask and press-on scenes with a visible day cost and
      a health, food, water or goods cost. Foraging and Wayfinding change the result.
- [x] Make a failed hunt or a dry well change the next leg (delay, health, price, an
      encounter) rather than ending the run.
- [ ] Add a gate that refuses a survival scene with no cost, no outcome, an unstated
      condition, or a per-step meter.
- [ ] Tune at least one leg so the player must choose between a safe detour and a cheaper
      dry road, and record the measured health/food/water cost in the milestone.

**Acceptance:** a player can refill food or water through authored choices, the choice
changes days/reserve/goods, and no new survival meter is saved or displayed.

**Browser proof (2026-12-04):** driving the running app from Ugarit, the strip read
`HEALTH 6/8 · FOOD 4 · WATER 4` at day 2 and `FOOD 2 · WATER 2` at day 6; at day 10 it
read `FOOD 0 · WATER 0` and showed **HUNGRY** and **THIRSTY**. Choosing
“Fill every skin at the seep” restored `HEALTH 5/8 · FOOD 4 · WATER 4` and cleared both
conditions, with no per-day arithmetic between leg boundaries. These numbers are from the
earlier pass (equal day-counts); the second pass below makes water the thinner count, so
they are superseded rather than current evidence.

**Progress — second pass (2026-12-04):** every self-provisioned mode now costs `food 1`
and `water 2` per leg, while a carrier passage stays `0/0`. A leg is paid when it begins:
`continueJourney` pays the next leg at the current leg's last day and waits only to that
boundary, rather than paying it at its end and so spending the last leg's cost on arrival.
`src/content/slice-supplies.test.ts` checks every self-provisioned leg and proves water
empties before food on the inland caravan; `src/engine/narrative/journey.test.ts` holds a
crossing at the boundary with the second leg already paid. The authored ration/buy/ask
scenes, the survival-scene gate and the leg tuning remain open.

### M9b-T04 — The Thread ledger

- [ ] Define the derived Thread view over contracts, arc beats, promises, obligations,
      situations and journal traces. No new saved quest object.
- [ ] Give each thread a player-facing title, one line of what next, giver, return place,
      last change and state.
- [x] Add the town board: the three to five actionable threads at the current destination.
- [ ] Add the road view: the current contract, the next stop and the open thread in the
      persistent strip.
- [ ] Add a gate that refuses a thread with no return address, no source record, or a
      state that disagrees with its source.
- [ ] Prove the view in the studio and with a scenario that opens, defers and closes one
      thread.

**Acceptance:** a player can answer “what am I doing, for whom, where do I return?” from one
view, and the view is derived rather than saved.

**Progress — second pass (2026-12-04):** the derived view landed as
`deriveThreads` (`src/engine/views/threads.ts`): a contract, promise or running arc becomes
a row with a title, one next line, giver, return place, last change and state, and a row
whose source has no return address is left out. The Journal renders it in a **Threads** tab
with its count and saves no quest record. `src/content/thread-ledger.test.ts` covers open,
overdue, broken, stranded and missing-address cases.

**Progress — dialogue gate (2026-12-05):** `model:check` now enforces the five
dialogue-shape rules content-agnostically: repeat nodes need a condition; named people
and facts need a meeting/knowledge condition; a scene event needs a place (or `anywhere`
with a reason), and a scope cannot substitute; a probe node returns or declares `ending`;
an unreferenced object is an error. The stricter place rule exposed 33 scoped scenes,
which now name their authored stage. `src/content/ugarit-scroll.test.ts` plays Kinyras’s
first visit, Amnit’s Sibtu question before and after meeting her, the mystery’s temple
staging, and every Ugarit probe node through the engine. The conversation-hub conversion
and scene-contract checks in T05 remain open.

**Progress — town board (2026-12-05; thread layout superseded 2026-12-07):**
`deriveTownBoard` filters that ledger to open or waiting threads that return to the
current port and caps the board at five, reporting the remainder as hidden. The Journal's
Threads tab shows the same ledger as one master-detail view with **Active**, **Here**,
**Done** and **All**, so more authored questlines never become one longer list. The branch-width rule is
written in `docs/design/road-and-quests.md` §6 and is already gated by the situation
coverage. A planted board test covers six local threads (five shown, one hidden) and a
closed thread that stays in the ledger but leaves the board. The road strip, the Thread
gate, and the studio/scenario proof remain open.

**Progress — thread index (2026-12-07):** the folded board was retired. The Journal's
**Threads** tab is now a master-detail index with **Active**, **Here**, **Done** and
**All** filters and a search over title, next step, giver and return place. The selected
thread carries its next step, source, giver, return, last change, point of no return and
collapse fate. The town board remains on the map; the derived ledger is still the only
source and no quest record is saved. An arc appears only after a beat has been presented;
opening every arc offscreen at world start therefore cannot leak unknown names into the
Journal or the town board. A knowledge-index fallback keeps arcs known by older saves.

### M9b-T05 — Conversations that return

- [ ] Convert the three Ugarit recurring conversations used by the road slice to topic
      hubs: state-aware greeting, topics, plain exit, every topic returns.
- [ ] Gate repeat greetings on having met the character; fix the Kinyras first-visit
      “You again” bug at the cause.
- [ ] Add a gate that refuses a probe node with no hub return or ending, and a repeat
      greeting reachable on a first visit.
- [ ] Add a scene-contract check for topic promises: each topic's one-line description
      matches what the scene actually says.
- [ ] Record the Fallout/Caravaneer reference in the design doc without importing a
      dialogue wheel or a voiced-protagonist assumption.

**Acceptance:** a recurring character can be talked to about the road, the person and the
job, every topic returns, and no first visit can say “again”.

### M9b-T06 — The world changes the road and the city

- [ ] Define the road-facing inputs: regional phase, route state, faction standing, a
      rumour, a drought/famine/war flag and displacement.
- [ ] Author at least one leg variant per input on the Ugarit–Emar road: a patrol, a dry
      well, a refugee family, a burned landing or a closed ford.
- [ ] Add city day/night encounters on the same archetype grammar: a patrol at the gate, a
      thief in the market, a person asking for help after dark. Scope them by story beat,
      phase and place, with the place's own art.
- [ ] Make the town board and the leg deck read the same conditions, so a rumour in town
      changes what waits on the road.
- [ ] Add a gate that refuses a leg variant with no condition, no visible signal or no
      return to the unmodified leg, and a city encounter with no day/night or story scope.
- [ ] Record the phase/event hooks in the M9 world-event table.

**Acceptance:** changing a phase or a world flag changes the road deck, the town board or
both, with an authored in-world signal rather than a hidden modifier.

### M9b-T07 — The Ugarit–Emar vertical slice

- [ ] Build the complete run on the M9b grammar: pick up a contract, see and adjust the
      load, choose the road, resolve three authored leg events, arrive at Emar and deal,
      talk or move on.
- [ ] Keep a persistent strip for silver, days, load and the current contract; the map is
      the home surface; every choice shows its cost.
- [ ] Make health/food/water, a hunt or gather, a road skill changing a stake, a
      relationship thread and a world-change variant visible in the same run.
- [ ] Keep the existing campaign screens reachable and unchanged when the slice flag is
      off.
- [ ] Drive the full run in the browser preflight with no console errors and no dead-end
      choices; answer the five player questions from the single road screen.
- [ ] Record the session under `docs/playtests/agent/` and list what was seen, what was
      not, and any human-only question.

**Acceptance:** one complete Ugarit–Emar run works in the browser, the five questions are
answerable without leaving the road screen, and the flag-off build still passes the
existing gates.

## Gate C revision

The old Gate C asked whether the network was legible. M9b adds the journey test:

| Criterion                                                         | How M9b proves it                   |
| ----------------------------------------------------------------- | ----------------------------------- |
| A road is a sequence of authored legs                             | T02 scenario and studio eligibility |
| Repeatable encounters change with place and story                 | T02/T06 variants and studio         |
| Encounters resolve through means, not combat                      | T01 gate and T02/T07 content        |
| Skills and knacks visibly change the stakes                       | T01 gate and T07 run                |
| Health, food and water create stakes without per-step bookkeeping | T03 gate and T07 run                |
| A thread ledger makes the next step clear                         | T04 gate and studio                 |
| A recurring conversation returns                                  | T05 gate and browser run            |
| The world changes the road                                        | T06 variant and scenario            |
| One complete run is playable in the browser                       | T07 preflight                       |

After T01–T07, the paused M9-T08 session is rewritten as one human session covering the
road run, one thread deferral and return, and the five player questions. M9-T06b and T07
remain open until then.

## Questions settled

- **Legs live on `route.segments`.** `planLegs` already splits a crossing from the
  authored segments and stores the plan on `journey.legs`, so a second leg entity or a
  waypoint-owned leg would be a parallel route. No schema change was needed.
- **Water is a day-count beside Food, and the thinner one.** Both stay on the journey
  strip and are spent at leg boundaries; there is no waterskin inventory and no good. Every
  self-provisioned leg costs `food 1` and `water 2`, so water runs out first, while a
  carrier passage spends neither.
- **Health replaced reserve; there is one body bar.** Save v18 folded the old reserve into
  `player.health`, and `SelfView`/`JourneyView` carry only health. No second pool exists to
  show or migrate.
- **The Thread ledger is a Journal tab, with a capped town board.** The derived view and
  tab landed; the board is the same view filtered to this port and capped at five. The road
  strip remains to be built.
- **The one-scene crossing survives as the fallback deck.** A route with no authored legs
  keeps `encountersPerJourney` and its waypoint stops; converting every route is not
  required for the slice.
