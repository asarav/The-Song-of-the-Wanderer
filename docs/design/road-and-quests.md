---
status: draft
---

# The road and the threads

**Status:** current generated-travel design · 2026-12-04; M9b closed, M9f implemented
**Decision:** [ADR-0046](../DECISIONS/ADR-0046-the-road-is-an-event-chain.md)
**Related:** [Ways through](ways-through.md) · [Stakes and provisioning](stakes-and-provisioning.md) · [Aims and means](aims-and-means.md)

This document turns the design direction into a buildable grammar. It is working
material, not canon; M9f and `road:audit` now implement it.

## 1. The loop

```
map cockpit  →  load and provision  →  choose a crossing
     ↑                                    ↓
close or open a thread  ←  arrival  ←  drawn leg scene
```

The map is the base: the quarter, the route card and the learned world are all on it.
The road is where the choice is tested. Arrival is where the result becomes a
relationship, a debt, a price or a new thread. A scene is the only full-stage
interlude; a place is a reading over the chart.

## 2. The leg plan

A route is no longer one scene. It is two to four **legs**, each with:

- a named place and a number of days derived from distance and pace;
- the conditions under which the leg exists (phase, season, route state, faction control);
- one or two drawn scenes from a deck of twelve to sixteen authored archetypes,
  each with three to five variants;
- at least one way to pass without violence, and at least one way that costs something
  concrete;
- an arrival line that says where the caravan now is and what it can see.

The route's `segments` and `waypoints` are geography and landfall; they are not a
required stop. The old fixed waypoint checkpoint is retired. The implementation draws
from the route's authored deck, weighted by the leg's conditions; a patrol is an
ordinary encounter and is offered only near a coast, an approach or a river, with
pressure, contraband or a warrant. A scripted ambush, an enforcer or a faction boat
comes from an open thread. It must not create a parallel route entity.

A leg is inspectable in the studio and replayable in a scenario. The same seed draws
the same scenes; a later leg never repeats the first leg's scene.

## 3. Encounter grammar

An encounter is an authored scene with a situation, not a random fight. The scene has:

- **Who is here.** Marauders, a patrol, a starving family, a driver with a parcel, a
  broker, a priest, a body in the water. The person or group has a want.
- **What they want now.** Cargo, a name, a road receipt, water, a bribe, a witness, a
  guide. The ask is visible before the player chooses.
- **Two or three routes.** Each route reads an existing mean and names its cost:

| Route | Reads                                         | Typical cost                        | What it can leave                      |
| ----- | --------------------------------------------- | ----------------------------------- | -------------------------------------- |
| Talk  | language tier, custom, standing, relationship | time, a promise, a lie's later cost | a rumour, a return address, a favour   |
| Pay   | silver, goods, credit                         | silver or cargo                     | a debt, a receipt, a resentful witness |
| Stand | reserve, gear, retinue, fear                  | reserve, injury, cargo, a feud      | respect, a scar, a patrol's attention  |
| Run   | reserve, route knowledge, load                | cargo, days, a lost animal          | escape, a story, a damaged reputation  |
| Craft | knack, tool, repair, sailing                  | time, a tool, damage                | a repair, a shortcut, a useful object  |
| Know  | language, culture, fact, route                | prior learning or a document        | access, a name, a corrected rumour     |

- **No dead end.** Every route has an outcome line. A failed stand or run is a change of
  situation, not a game-over. It can cost reserve, cargo, days, a relationship or a route,
  and it always leaves the player somewhere with a next move.
- **A witness.** Someone sees how it was done. The witness is how the road becomes a
  relationship or a reputation, rather than a number in a hidden ledger.

This is the same grammar as `ways-through.md`, applied to the road. It is not a combat
system. `Force` is a cost family, not a damage roll.

### 3.1 Rare passersby, and the courier's thread

Three quiet beats sit in the road's decks at weight 0.06, against the 1–3 of the beats beside
them, so most crossings pass without them. Played headless for 200 real crossings each, the courier
going the other way comes up in 6.5% of inland crossings, the raft in 1.5% of the Cyprus sea
crossing and the cove in 0.5%:

- **A word passing** (`evt.road.people.passing-messenger`, `archetype.people`): a courier going the
  other way gives you one sentence about the road ahead and keeps his pace. Nothing is gained; the
  road is shown to be busy with other people's business.
- **The tablet on the raft** (`evt.road.wreckage.dying-courier`, `archetype.wreckage`): a man who
  was carrying a sealed tablet comes ashore dying. Take the tablet and you accept
  `contract.road.courier-tablet`: put it in Šaggar-abu's hand in the Emar market inside thirty-four days,
  and the merchants pay the courier's fee. The term is that long on purpose: the raft lands in
  Cyprus, so the carrier must cross back and take the inland road, which is thirty days of travel
  from the wreck. Sit with him instead and the tablet goes into the water
  with him, and the crew lose the day. The beat is not offered again while the contract is open or
  after it is kept, and its cooldown is longer than the deadline.
- **What the water left** (`evt.road.wreckage.dead-merchant`, `archetype.wreckage`): a drowned
  merchant, four bales and a jar. Cutting the bales loose gives one measure of cloth and writes a
  `stole` deed, so the honor band shows it; covering him with a bale writes a `preserved` deed;
  leaving the cove costs nothing and gains nothing.

The deck cap is why none of these is a new archetype: a deck carries three to five archetypes and
the road decks are already full. Both wreckage beats stand beside the existing wreck variants; the
courier beat stands beside the starving family, the lost child and the sealed parcel. The contract
and its tablet exist only for this thread, and the tablet is delivered by a choice in the market
that is visible only while the contract is open and the pass is carried.

## 4. Survival with one bar and two supplies

The journey shows **Health** (one body bar) and **Food** and **Water** (each measured in
days). The supplies are spent when a leg begins, not ticked every day: departure pays the
first leg, and the previous leg's last day pays the next one, so the last leg is paid before
arrival rather than on it. Water is the thinner count — every self-provisioned leg costs one
Food day and two Water days — so water runs out first while both stay day-counts. At zero
Food, carried grain is opened a measure at a time, only as far as the shortfall needs, and
the road says so; starvation begins only when Food and grain are both gone, and thirst at
zero Water. Either is a named condition with a stated health cost and a visible penalty
on the next leg. Health reaching zero is an authored collapse or return, not a death
screen.

A leg can ask:

- **Ration** — eat from Food; a shortfall opens carried grain as the last resort. No scene
  and no manual conversion.
- **Hunt** — spend a day; a craft/reserve check; result is meat, a skin, a delay or an
  encounter with something else.
- **Gather** — spend a day; find water, fodder, fruit, reeds or nothing.
- **Buy** — pay a caravan, a well-keeper or a village; the price is visible.
- **Ask** — use a relationship or a custom; cost is a favour or a story.
- **Press on** — save a day, risk Health or an affliction.

Health is the one body bar. A failed hunt costs health, food or days; it does not create a
second body meter. The road should make the player ask “can I afford the detour?”, not
“which bar is lowest?”. Food and water are shown as days remaining, not as a simulation of
every mouthful.

The crossing screen carries five visible choices, and none of them sits behind a fold. The
first is the crossing's own control: **Sail on** (on water) or **Walk on** (on a road)
passes a day and reads the crossing to its next stop or scene, so a crossing between beats
is never a screen with nothing to press. The other four each spend a day, and on water the
first of them is **Fish from the deck**: a boat has no ground to hunt on, and a line over
the side lands a catch without asking for the Foraging knack, so the sea's own way to get
food is always open (ADR-0089). On land the first is **Hunt**, and **Gather**, **Make camp**
and **Cook** follow on both. Foraging turns a hunt into meat; Wayfinding turns a gather into
a seep. The catch is cooked like game, so on water the fourth choice reads **Cook the
catch**; on land it is **Cook the game**. A failed hunt or a dry well still changes the
situation: it adds one day-count to the _next_ leg instead of ending the run. Camp can be
made once per crossing and sometimes draws other travellers to the fire. Cooking turns
road game into three Food; there is no separate hunger meter and no parallel inventory.
The choices are called a day on the road, not "road work" (ADR-0088). The same five
controls fit one window at every size a player uses: 1280x700, 1024x600, 768x600 and
390x664 all measured with no scroll on the crossing's own scroller. The screen gives up
height before it gives up a choice — the chart is capped in `vh`, the heading and the
body's strip tighten, and on a phone the four choices stay two across — never by moving
a control behind a fold.

### Who provisions the passage

A route mode may declare `suppliedBy: "carrier"`. On such a passage the shipmaster
provisions the traveller: the leg costs `0` Food and `0` Water, and the traveller’s own
day-counts are not spent at the boundary. This is responsibility, not a discount — the
cost lives with the person who took the passenger on. A self-supplied mode spends the
traveller’s own Food and Water at each leg boundary; a shortfall opens carried grain as the
last resort, never at boarding (ADR-0080). The distinction is a field on the authored mode,
so a new passage does not need a branch in the screen.

### How stakes level with skill

A small road-skill set changes the odds and the cost, visibly:

| Skill      | What it changes                                                                           |
| ---------- | ----------------------------------------------------------------------------------------- |
| Foraging   | Finds water or food on a gather/hunt scene; reduces the day cost of a failed search       |
| Wayfinding | Opens a cheaper or safer leg; reveals a shortcut or a dry-road warning                    |
| Watch      | Reduces theft, ambush or night loss; turns a surprise into a choice                       |
| Parley     | Improves the talk route with patrols, marauders and officials; lowers a bribe or a demand |

Existing knacks can stand in for a skill where the fiction fits. Skills improve through
authored training, a mentor, a job or a significant success, not a repeatable grind. The
encounter shows the risk band before the choice: “the ford is deep; your Wayfinding can
find the shallows” is a different offer from a hidden dice roll.

## 5. Repeatable encounters without a treadmill

Marauders, pirates or buccaneers, a patrol or a creditor's enforcers, abandoned cargo, a
person who needs help, a damaged caravan, a mule train that will trade, be robbed, or
hand over a measure to carry to the next market for a price, and a stranded animal can recur. They are
**authored archetypes**, not generated events:

- each archetype has two or three location variants (coast, river, dry road, city gate,
  night camp) with different art, names and costs;
- the leg, phase and story state select the variant; a cooldown or flag stops the same
  group appearing twice in a row;
- the same archetype can be resolved by different means as the player's skills grow, so
  the repeat is a changed problem rather than the same text again;
- the first meeting can establish a person or a group who returns later. The encounter is
  partially authored, but its consequence is remembered.

City encounters use the same archetype table with a `day` or `night` place scope. A patrol
at the gate, a thief in the market or a person asking for help after dark are not a separate
system; they are the same grammar with a different stage.

## 6. Threads

The clarity problem is not that the game lacks quests. It is that contracts, arcs,
promises, obligations and journal traces are scattered. The answer is one **Thread**
ledger, derived from those records.

A thread has:

- **A title in the player's words** — “Amnit's short measure”, “The driver's parcel”.
- **One line of what next** — “Carry three grain to Emar's gate.”
- **Who gave it and where to return** — a person, a place, a road.
- **What changed** — the last outcome, in one sentence.
- **A state** — open, waiting, closed, failed, or lost.

The ledger does not save a separate quest object. It is a read model over the existing
records. This preserves ADR-0005 and ADR-0041's “no separate quest record” while giving
the player the Frontier/Caravaneer board they need.

The town board is the same view filtered to the current destination. It shows at most five
open or waiting threads, each with one next line and one return address; the rest are
reported as a count, not expanded into a longer board. More questlines live in more ports,
not in one longer board.

### The questline rule

A questline is a thread, not a second structure. AI can author more threads, scenes and
places; it does not author a new branching rule. The rule has four parts:

- **One next line, one return address.** Every board row says what to do next and where to
  answer it. A thread with no return address is not shown.
- **Branching is inside a scene, not between threads.** A scene may offer two or three
  routes, and each route names its cost before the choice and its consequence after it. A
  branch changes a flag, a relationship, a cargo or a price; it never creates a second
  thread.
- **Every branch converges.** A route ends at a later beat, an authored ending, or a clear
  failure. There is no orphan branch and no hidden chain of scenes.
- **Clarity is a cost, not more text.** The player sees the next step, its cost and who is
  asking. A dossier or a preview of every branch is not required and does not make a choice
  clear.

**Cyberpunk 2077** is the reference for a legible next job: a fixer, a place and a next
step. **Caravaneer** is the reference for a board small enough to read. The game takes the
first's clarity and the second's size, and neither one's volume for its own sake.
[ADR-0049](../DECISIONS/ADR-0049-questlines-are-capped-threads.md) records the rule.

The Journal's **Threads** tab is a master-detail ledger over contracts, promises and
running arcs. It opens on the active work when any exists, and narrows the same derived
list with **Active**, **Here**, **Done** and **All**, plus a title/person/place search.
The selected thread carries its next step, giver, return place, last change and authored
deadline in one reading; when the return place is elsewhere, **Show on map** closes the
Journal and opens the world chart there. The town board is the same view with a narrower
filter; the road strip is still to be built. An arc enters the ledger only after a beat
has been presented; the director's offscreen opening is not a visible quest, and an older
save that already knows the owner keeps that row.

## 7. Conversations

A recurring character's conversation is a hub:

1. a state-aware greeting (first meeting, after the last job, after a refusal);
2. three to five topics, each with a one-line promise of what it is about;
3. a plain “leave” that returns to the place;
4. topics that change after a thread advances.

Every topic returns to the hub, so the player can ask about the road, the person and the
job without falling into a chain of probe nodes. The Kinyras first-visit bug is the
smallest example of what the gate must catch: “You again” must be gated on having met him.
The depth of this game belongs to the world, the story, the characters and the culture,
not to a maze of dialogue; the mechanics stay simple and straightforward. The reference
games and the full rule are recorded in `aims-and-means.md` §12.

## 8. The changing world

The world already has phases, regional events, rumours and route conditions. The road
uses them directly:

- a war closes a leg or changes its patrol encounter;
- drought raises water prices and adds a dry-well scene;
- famine adds refugees and a food choice;
- Sea People rumours add a burned landing, a deserted road or a patrol looking for
  deserters;
- a faction's standing changes who stops the caravan and what a receipt is worth.

No new world simulation. A leg's deck is a set of conditions over authored events. If the
world changes and the road does not, the phase work is not finished.

## 9. What this reuses and what it changes

| Reuse                                           | Change                                                               |
| ----------------------------------------------- | -------------------------------------------------------------------- |
| Route segments, waypoints, services             | A route becomes a leg plan; the crossing is no longer one cutscene   |
| Storylets, conditions, scopes, cooldowns        | Leg decks use the same event shape; no new encounter entity          |
| Situations and the five families                | Road encounters use the same grammar and exit rule                   |
| Health, food, water, goods, prices              | One health bar; supplies counted in days and spent at leg boundaries |
| Contracts, promises, obligations, arcs, journal | A derived Thread ledger gives one view over them                     |
| Phases, rumours, faction standing               | They select and alter road events                                    |
| Dialogue graph                                  | Topic hubs with return choices; no terminal probes                   |

| Retire or fold                                | Reason                                                                  |
| --------------------------------------------- | ----------------------------------------------------------------------- |
| “Travel is a fare and a cutscene”             | The road must carry story                                               |
| `encountersPerJourney` as the only road shape | It cannot express legs, places or survival choices                      |
| A separate quest log with objectives          | Duplicates contracts and arcs                                           |
| Any combat screen, HP or stat block           | Not this game; force is an authored cost                                |
| A per-step hunger/thirst meter                | One health bar and two day-counts carry the tension without bookkeeping |

## 10. The map is the home surface

The map is the centre of the game, not a menu beside it: one chart at two depths —
the world, and the quarter they stand in, with the world zoomable in place. A mark on the
chart is the control; its reading answers the three questions the player asks — what
does this road cost, what is worth carrying there, who is waiting for an answer there —
and the quarter reading names the people in a building and lets the player speak.

- **A price is knowledge.** A market's prices show only where the traveller has stood:
  `deriveTradeHint` reads the price in front of them against what a visited market pays
  (ADR-0004). A port never entered says prices are learned by standing in it, or by asking
  someone who has come from there: a broker or a returning driver can tell a price as
  knowledge, with its day and what the teller was worth (ADR-0051), and the card marks the
  figure told. A told figure the paying lines do not show stays in the card as a tip, so a
  plan may rest on a number that pays nothing yet. Once a price is seen or told, hovering
  its mark names it for the goods in the hold — a convenience, never a way into a market.
  The chosen place is a store seam, so the reading over the chart is read and checked
  without a pointer landing on a mark.
- **One reading, not a second screen.** The reading opens over the same chart; travel,
  trade and threads stay reachable without leaving the map.
- **The map does not replace the fare board.** Booking a scheduled passage keeps its own
  screen, because a fare, a departure and a cargo limit need the room the card lacks.

### What the reference UIs differ in, and what stays

| Reference                 | Taken                                                                      | Left, and why                                                                                                                                                                                                                             |
| ------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Caravaneer 2              | The world map and the town map, one place panel, the next stop at a glance | A price list at a town not yet traded in: here a market's prices are the traveller's knowledge, learned by standing in it or told by someone who has come from there, and a hover only repeats what was seen or told (ADR-0004, ADR-0051) |
| Frontier and Space Trader | The map first, and one compact row of the next destinations                | Buying and selling stay in the market, where a quantity and a quote live; the card's figure is a hint, not a transaction                                                                                                                  |
| All three                 | The map as the home surface                                                | The People, Journal and Codex screens stay: the map answers “where”, not “who am I”, and a portrait or a language is not a place                                                                                                          |

Two menu rows were cannibalised and one was kept. The direct-crossings strip is retired:
the marks themselves are the choices. A chosen place's trade and threads read in its
reading. The Roads sheet remains, because a fare, a departure and a cargo limit do not
fit a chart margin.
