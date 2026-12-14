# Content authoring

Rules for anything under `src/content/`. Follow this and the linter stays quiet.

## 1. IDs

IDs are stable, lowercase, dot-namespaced, and never reused for a different entity.
Renaming an ID requires a save migration if it appears in existing saves.

| Type                | Prefix                   | Example                                |
| ------------------- | ------------------------ | -------------------------------------- |
| Region              | `region.`                | `region.levant`                        |
| Destination         | `dest.`                  | `dest.ugarit`                          |
| Route               | `route.`                 | `route.ugarit-cyprus`                  |
| Good                | `good.`                  | `good.copper`                          |
| Character           | `char.`                  | `char.ugarit.amnit`                    |
| Event / encounter   | `evt.`                   | `evt.slice.recognition`                |
| Dialogue graph      | `dlg.`                   | `dlg.ugarit.amnit.first-meeting`       |
| Ambient observation | `ambient.`               | `ambient.levant.night.stars-anchorage` |
| Journal entry       | `journal.`               | `journal.slice.first-crossing`         |
| Codex entry         | `codex.`                 | `codex.ugarit`                         |
| Faction             | `faction.`               | `faction.ugarit.palace`                |
| Language            | `lang.`                  | `lang.akkadian`                        |
| Arc                 | `arc.`                   | `arc.slice.refugee-family`             |
| Family              | `family.`                | `family.ugarit.amnit`                  |
| Phase               | `phase.`                 | `phase.levant.height`                  |
| Era                 | `era.`                   | `era.late-bronze-age`                  |
| Calendar            | `cal.`                   | `cal.levant`                           |
| Season              | `season.`                | `season.late-summer`                   |
| Observance          | `obs.`                   | `obs.levant.first-fruits`              |
| Astronomical event  | `astro.`                 | `astro.levant.reported-eclipse`        |
| Rumor               | `rumor.`                 | `rumor.levant.grain`                   |
| Fact                | propositional, no prefix | `ugarit.harbor-tax`                    |
| Language            | `lang.`                  | `lang.akkadian`                        |
| Faction             | `faction.`               | `faction.ugarit.palace`                |
| Culture             | `culture.`               | `culture.levant.coastal`               |
| Flag                | dotted path              | `helped.refugees.ugarit`               |

Character IDs include their home destination: `char.cyprus.kinyras`. A character who
moves keeps their original ID — the ID records origin, not current location.

The file name must match the final segment: `destinations/ugarit.json` → `dest.ugarit`.

## 2. Files and folders

From M5, content is organized in packs (`src/content/packs/<name>/`), each with a
manifest. The slice may start with a single pack. Shared data lives in `pack.core`.

```
src/content/packs/<pack>/
  manifest.json
  regions/*.json
  destinations/*.json
  sites/*.json
  routes/*.json
  groups/*.json
  goods/*.json
  afflictions/*.json
  currencies/*.json
  characters/*.json
  families/*.json
  arcs/*.json
  events/*.json
  storylets/*.json
  dialogues/*.json
  journal/*.json
  codex/*.json
  languages/*.json
  factions/*.json
  cultures/*.json
  religions/*.json
  works/*.json
  climates/*.json
  ecologies/*.json
  eras/*.json
  calendars/*.json
  seasons/*.json
  phases/*.json
  observances/*.json
  astronomy/*.json
  facts/*.json
  rumors/*.json
  objects/*.json
```

One entity per file. Arrays are tolerated for bootstrap data but avoid them for anything
referenced elsewhere. JSON only — no comments, no trailing commas. Prose lives in
`text` fields, not in sidecar files.

Every entity follows the four representations in `DATA_MODEL.md`: an authored definition,
optional saved state, a derived view, and a knowledge projection where the player can learn
it. A destination references shared climate, culture, language, religion, architecture,
economy, and currency profiles; it does not copy them. A route is a corridor with
waypoints, not a bare edge.

Modes and scheduled services are authored on the route itself. A mode belongs to its
corridor, not to a global transport catalog: there is no universal vehicle. A service may
only use a mode on its own route, and its hold may not exceed that mode's. A scheduled
service is one owner's departure on a mode the route already has, with its own fare,
cadence and access condition; it is not a transport rank, upgrade tree or new ledger.

A route may author `distance`; a mode may author `pace`. Days are derived, never a second
authored count. A route without distance or a mode without pace keeps its authored days.
`planRoad` composes the derived days, the leg boundaries and the drawn scenes at departure;
the land roads author a horse mode alongside caravan and own pace, and the sea roads keep
their own posted modes. The mode never changes the road's identity. Land travel leads with
the traveller's own pace, even when a scheduled carrier is also offered. A city or large
port (`port` is this content's large harbor; a small landing is a `village`) may keep a
resident caravan only when the destination authors `size: "large"`; a `small`
settlement shows a caravan only when a service is marked `passing`, its `origin` names the
end where the merchant is, and its `availableWhen` condition says the merchant is there.
Size is authored on the destination, never inferred from `kind`: a port can be small. A
booked passing place is refunded if the merchant leaves before the sailing. Ships are not
gated by settlement size: every harbor with an authored boat offers that boat.
A route's waypoints are map and landfall facts: a waypoint may name a scene as one of its
authored variants, but it must not be the required stop on every crossing. The old fixed
checkpoint/patrol event is retired; patrols are ordinary encounters with authored
conditions (near a coast, an approach or a river, plus pressure or contraband). See
[M9e](milestones/M9e-distance-and-pace.md) and [ADR-0069](DECISIONS/ADR-0069-distance-and-pace-make-days.md).

## 2c. Map and terrain

The drawn map comes from `tools/build-geo.mjs`: Natural Earth 1:50m land, borders, rivers,
lakes and major roads, plus eight hand-authored terrain patches. `GROUND_KINDS` names the
whole vocabulary — plain, hill, mountain, forest, marsh, road, river, lake and sea. A
region's optional `mapFeatures` are only schematic `river`, `mountains` or `border` lines
for a local sketch; they are presentation, not a second geography. The shared projection
places every destination's `geo`, every waypoint's `geo` and every mark; a label may move
to stay legible, the place may not.

Fog is knowledge, never truth. It gates names, routes and marks, not the drawn shape of
the coast and hills (M9d's recorded decision). Unknown travel marks a fogged point; it
never names a bearing or a distance. A lake or sea cancels without a boat; a boat crosses
water and never land. See [M9d](milestones/M9d-map-accuracy.md) and
[ADR-0070](DECISIONS/ADR-0070-terrain-and-water-rule-the-map.md).

## 2d. Weather

Each season may carry a `weather` pool. An entry has a stable `id`, the one-line `text` the
day rail shows, a `kind` (`sun`, `cloud`, `rain`, `storm`, `wind`, `heat`, `cold`, `fire`,
`earthquake`, `fog`) and an optional relative `weight` (default 1). `regions` limits an
entry to the named regions; a pool with no matching regional entry falls back to its
entries that name no region, and a pool with neither leaves the sky blank rather than
borrowing another region's weather.

Weather is chosen from the seed, day, season and region. It is never saved and never a
random draw. Effects are small and authored: `marketMultiplier` joins the price pipeline,
`riskDelta` joins road hazard, and `blocksSea` shuts a sea crossing for the day with the
weather's own sentence as the reason. Keep rare events rare by weight, not by a special
rule: an earthquake belongs at weight 1 in a pool of hundreds, not among the common skies.
Weather may colour a city and move a price; it may not rewrite a city's authored people,
places, markets or history. The design palette and plausible seasonal ranges are in
[`design/05-the-world-in-1230.md`](design/05-the-world-in-1230.md) §2.

A destination's `currency` references a `CurrencyDef`: the units people count in, what the
place takes, and how it weighs. The definition is **descriptive**. Every price, fare and
the traveler's purse are weighed silver in their own ledger, on both shores; the market
header prints one line from the local definition and nothing converts (ADR-0009,
ADR-0035). There is no coinage in this period, and `coinage: true` fails the registry.

Pack manifests declare `id`, `contentVersion`, `requires`, and the entity lists. The pack
dependency graph is acyclic. Cross-pack references are validated at build time. Details:
`SCALING.md` §4.

### Prices quoted in prose

A scene that names a price must be able to pay exactly that price. A market entry may
carry `fixedPrice`, which bypasses `priceModifier`, local-state multipliers (a festival)
and haggling for both buying and selling. Use it for story goods whose price is written
into dialogue and journal text, such as Sibtu's cloth at five shekels. Ordinary trade
goods keep `basePrice` and may move with the harbor and the day.

Buying and selling are two sides of the same stall, not one price used twice. A normal
entry costs its base price less the traveler's haggling discount to buy, and pays 60% of
that base price plus the haggling premium to sell; the market screen shows both columns.
A `fixedPrice` entry is the exception: the prose price is what you pay and what you are
paid, so a story good never gains or loses silver by being bought and sold back.

A good may name `substitutes`, each one another good whose stall takes it at an authored
share of the listed good's selling price. The relation is directional (bronze scrap may be
taken as copper, not the reverse), and a stall takes a substitute only for a good it does
not trade itself. `fragile` cargo is lost before the rest; a `perishable` good must declare
`keepsDays`, which is a declaration, not a spoil clock (spec §9.4).

## 3. Provenance block

Every entity that makes a historical claim carries:

```json
"provenance": {
  "confidence": "documented | strongly-supported | plausible | fictional | unresolved",
  "sources": ["Knapp & Manning 2016", "RS 20.238 (Ugaritic letter)"],
  "notes": "One sentence on what is attested and what is invented."
}
```

Definitions and review expectations: `HISTORY.md`. The linter rejects unknown
confidence values from M1 onward and warns when a `destinations`, `routes`, `goods`, or
`events` entity omits provenance entirely.

## 4. Text and tone

- Write in the protagonist's limited knowledge. The narrator does not lecture.
- Use American spelling in all prose: _color, harbor, traveler, center, gray, defense,
  recognize, organize_. Content ids, enum values, field names and file names keep whatever
  spelling they were authored with — the stored `favour` dimension and the `harbour`
  place kind are examples — because renaming them changes saves or breaks lookups. Never
  rename an identifier to match a spelling pass. The interface follows the same dialect:
  a place or deed kind reaches the screen through its label map (`src/ui/labels.ts`), and
  `src/ui/copy.test.ts` fails on a British spelling in visible copy. `prose:lint` and
  `story:audit` fail one in any authored string, and `tools/prose-lint.test.ts` holds the
  `harbour`/`harbor` pair as a fixture.
- A note teaches a rule or a place. It never disclaims the drawing it sits beside: no "a
  sketch of", "not a plan of it", "not a survey". `src/ui/copy.test.ts` holds every
  `<p className="note">` to this.
- No modern idiom, no anachronistic metaphor, no "okay", "fine", "unit", "economy".
- Avoid faux-archaic thees and thous. Plain, concrete, sensory prose: say what a
  thing is and what a person did. No simile and no metaphor — not "as if", not "the
  way a", not "like a" — because a comparison makes the reader build the picture
  instead of reading the line (ADR-0052). `prose:lint` fails one in any authored
  string, dialogue, destination intro, ambient text and object description alike.
- No two passages open with the same five words. A repeated opening is a template, not
  a voice: it makes a new room arrive already described. `prose:lint` fails it in
  dialogue, journal, ambient and translated variants, and `tools/prose-lint.test.ts`
  holds a duplicated opening as a fixture. The seven expansion first meetings —
  Byblos, Hattusa, Kadesh, Knossos, Mycenae, Pylos and Rhodes — were rewritten against
  this rule so each opens on its own room, object and stake.
- Name things specifically: a type of bread, a harbor smell, a tax, a kinship term.
- Distinguish what a character believes from what is true. Characters can be wrong.
- Ages and crowds follow `docs/design/04-demography.md`: a young population, few elders
  but not none, and a different profile for a harbor, a mine, a garrison and a farming
  village. An age is a brief for voice and casting, never a field, and no age figure
  (life expectancy, shares, head counts) is printed in game text without a source.
- Do not explain the protagonist's nature. Ever. Ambiguity is a design requirement.
- Every word is addressed to the player. Never name the build, the slice, a placeholder,
  a prototype or a dossier in game text; those belong in docs. `pnpm content:lint` warns
  when player-facing prose says "the slice", "this game", "the player" or similar, and
  `src/ui/title.test.ts` holds the main menu and the prologue to the same rule.

**Prose budget per destination (slice):** 1,200 words of scene text, 400 words of
codex, and no more than 12 named characters. A scene offers at most seven choices, and a
choice label is at most 80 characters. Expansion regions follow the budget in
`milestones/M9-M19-production-waves.md`. These are ceilings, not targets: the budget
stops a scene growing past what the cockpit can read, and `story:audit` fails one that
does.

`pnpm story:audit` also owns the shape of Act I. It fails a template marker, a stock
outcome tail, build talk or a British spelling in player-facing copy; the same long beat
in two entities; a dialogue node that no start, entry, counsel option or event reaches,
an arrow to a missing node, or a dead end that is not an ending; a journal entry nothing
writes; a place or people codex whose unlocking fact no scene teaches; an Act I place
without a cast, arc, errand, journal entry, place codex, rumor, two ambient observations
and an event; an Act I contract no scene offers; a want without a stake; and the budgets
above. The gate reads authored content only; it cannot judge whether a line is good,
only whether the world can reach it.

### Pacing and emphasis

Every scene node, destination introduction, journal entry, and codex entry is read in
**beats**. A blank line separates beats; the interface shows one at a time, beside the
picture that belongs to the moment, behind a Continue control whose progress is a row of
dots rather than a count. A choice appears only once the last beat has been read, and then
the whole passage appears at once with a wider picture where the interface has one. Keep a
beat to one idea and one or two sentences — the point of the mechanic is that a reader is
never handed a wall of text.

`**Double asterisks**` set a key word or phrase in bold. Use them for the proper nouns a
reader must keep and the mechanisms they must remember (the harbor tax, the market, the
day). Two or three in a beat is plenty; a bolded sentence is a shout, not an emphasis.
The cheapest place to spend them is a price the reader must weigh or a count of days they
must keep, because that is the guidance the interface offers instead of a quest log. Do
not bold a choice label: a button already stands out, and the label is part of the
mechanics the content guard hashes.

**Which sentence earns the bold.** Choose it by reading the beat, not by matching a
pattern. Bold the one thing a reader would have to carry into the next screen: the person
to see, the place to go, the object to bring, what it costs, what is owed, the hour or the
day. One is usually enough; two only when a beat genuinely names two things a reader must
keep, such as a shelf and a fee. A beat that sets a scene, shows a habit, or lands a joke
stays plain — most beats should — and a beat where the only candidate is the speaker's name
in a beat about that speaker is already served by the name tone. Never bold a clause for
rhythm, never bold the same phrase twice in a beat, and never bold a choice label.

Neither convention reaches the engine: both are presentation only, neither is stored in a
save, and the prose still reads if the markers are stripped.

**Names in the prose.** The interface colours the proper names the slice uses — a place in
bronze, a person in ink-blue — wherever the name appears in prose. The lists are derived,
not authored: destination names and character names come from the content index, and the
neighbouring places the copy already names (Alashiya, Enkomi, Egypt, Thebes, Giza) are the
only hand-kept additions (`src/ui/terms.ts`). Matching is case sensitive on purpose, so
"the market", "the yard" and "the harbor" stay in the body colour while Ugarit, Cyprus
and Hannu do not, and a name inside a bold phrase stays bold. Settings offers a "Colour
names" switch, on by default, stored per device beside the text size; with it off the
prose returns to one colour. Tone is never content: an author writes plain names.

A tinted run is drawn a little heavier than the words around it, because a second colour at
play size reads thin. The reading faces have only regular and bold, so a weight step would jump
to bold; the extra stroke is drawn instead, as one hairline of the run's own colour.

The hairline goes on every tinted run that is read as words: a place or a person in the prose,
the answer line under a scene, the line an exit card carries, a gain or a loss in the market, and
the tinted status lines in the roads panel, a conflict, a map card and the journal's thread list.
It stays off a tinted heading, label, chip, button or chart mark, because those are already set at
600 or 700, or they are drawn as chrome rather than read as prose.

The "Colour names" switch takes a name back to the body colour and takes the hairline off every
run above, so a reader who turns the colour off is left with one colour and one weight. A tinted
block keeps its tint, because the tint is what marks it; only the hairline goes.

**Speech is quoted.** Anything a character says sits inside double quotes, with a speech tag: "\"The twelfth went somewhere,\" she says." A line that only reports the act of speaking gives no words, so it stays narration: "He asks for water.", "She says nothing.", "He tells you, and the number is small." A reported question ("She asks whose bag it is") names no words and stays narration as well. Written matter is read, not said: a letter, a tally or a board is described, and only what a person says aloud takes quotes. A character who quotes another keeps the inner words in the same marks with a tag before them. The traveller is "you" inside a quote, the same as on the page. `pnpm prose:lint` fails a line that reports the content of speech in the third person (ADR-0101).

### Words in their own script

When a word belongs to a language whose writing can be shown, write it in that script and
put its reading in parentheses: `𐀁𐀔𐀀 (e-ma-a₂, read Ermahas)`, `𒀭𒎏𒋚 (Ninshubur)`,
`𐎜𐎂𐎗𐎚 (ugrt)`. The parentheses are not decoration — most players cannot read the signs,
and no character in the scene explains them. Use a script form only where a cited source
attests it; a name invented for the game stays in transliteration. Put the sign-level
source in the entry's provenance, and keep a reconstruction such as _Ermahas_ inside the
codex, never in dialogue. `pnpm content:lint` warns about a script word with no reading in
parentheses, and the prose font falls back to a historic-script family so the signs render
rather than turning into boxes.

The interface follows the same rule where it prints a name: the traveler appears as
`𐀁𐀔𐀀 (e-ma-a₂)` in the new-run masthead and on Status, and the Ugarit heading carries
`𐎜𐎂𐎗𐎚 (ugrt)`. Invented names stay transliterated; there is no sourced spelling to
show for them.

The same pacing applies to journal entries, codex entries, and the conversation log, so
author all of them in beats too. A passage paces the first time it is read in a session
and shows whole afterwards; a scene and its line in the log are the same passage, so the
transcript never re-paces what was just read.

Scene text still has to show rather than tell. A beat that carries a custom through what
someone is doing — a clerk weighing a jar, a scribe wetting a stylus — is worth three
that describe it.

### Knowledge, not truth

If the player should learn something, author the path: who tells them, when, in what
words, and how it might be distorted. A fact existing in world state is not the same as
the protagonist knowing it. Journal, map, character index, and codex read knowledge only
(ADR-0004).

### Condition prose

An affliction's `onset`, `daily` and `recovery` fields are the player-facing text of the
daily condition report. Write `daily` so it can be read on any day the condition persists:
it is a state, not a one-time event. `onset` and `recovery` are for the day it arrives or
lifts. Keep all three consistent with `description` and `remedyNote`. The fields are
optional; the report falls back to generic condition text when one is absent.

### Depth must reach the player

A system earns its place only when an authored use makes the traveller do something
through it: a gate that turns them back, a price that changes with a language, a promise
that falls due. State the reader only sees on Status is not depth yet; mark it internal
until a scene reads it. Put the cause and the cost on the same screen as the choice, and
surface one system at a time rather than a dashboard of meters.

`pnpm depth:audit` lists condition and effect atoms no slice content uses. Zero use is a
question, not a failure: it means the system is either waiting for its milestone or should
be surfaced where the slice already pinches.

### World content

Phases, world/regional/local events, propagation, rumors, destination states, and route
states follow `WORLD_MODEL.md`; characters, itineraries, arcs, lineages, recognition, and
storylets follow `NARRATIVE_SYSTEMS.md`. Do not invent a second way to change the world
inside a destination file.

### Maps

The sketches are presentation over knowledge, so map fields are authored only where a
view needs a position:

- `destinations[].mapPosition` places a place on the regional and world sketches.
- `destinations[].places[].mapPosition` places a local mark on the quarter sketch.
- `destinations[].localMap.water` names the water in the quarter: `sea`, `river` or
  `lake`, with a closed outline in 0–150 × 0–100 sketch units. A `port` must show a sea;
  a harbour, landing or ford must show the water it names. `map:accuracy` rejects a
  landlocked port, a water mark whose footprint never reaches water, any land mark whose
  footprint enters water, and water that no landing, harbour or ford uses. It also fails
  a shoreline with fewer than four authored points, a straight run over 30 units, a turn
  sharper than 60 degrees, or a field outline without a cubic curve.
- `regions[].mapPosition` and `mapRadius` size a region on the world sketch.
- `regions[].mapFeatures` draws schematic ridges (`mountains`), `river` lines and `border`
  lines on the regional and world sketches. They are unnamed and schematic: a border is
  the edge of what the sketch knows, never a political boundary.

Fog is not authored. A region is fogged because no destination in it is known, and it
takes its name only when one is. Do not add a field for "discovered" or draw a place the
protagonist has not heard of; the view must be able to show the map from knowledge alone.
Positions are schematic and need not be survey-accurate, but a quarter must not
contradict its city: a port shows a coast, Emar and Kadesh show their rivers, and an
inland city shows no invented sea. The view computes a smooth local outline and the UI
draws that exact path, not a box with square corners the ground does not have. All ten quarters are captured at 1280
and 768 under `docs/playtests/plan-v12/local-*.png`; `pnpm local:capture` regenerates
them from the shipped cockpit.

## 5. Events

An event is authored content selected by eligibility, not a script. Shape (spec §20.2):

```jsonc
{
  "id": "evt.slice.recognition",
  "kind": "world | regional | local | character | storylet",
  "title": "The woman who knows your face",
  "description": "A merchant recognizes a name she should not know.",
  "dateRange": { "from": "1230-03", "to": "1230-12" }, // optional; omit for any time
  "scope": {
    "regions": ["region.levant"],
    "destinations": ["dest.ugarit"],
  },
  "conditions": { "all": [] },
  "priority": 100,
  "major": true, // bypasses random selection
  "scene": "dlg.slice.recognition",
  "cast": ["char.ugarit.amnit"],
  "effects": [],
  "journal": "journal.slice.recognition",
  "followUps": [{ "event": "evt.slice.recognition-aftermath", "inDays": 30 }],
  "art": "art.slice.recognition",
  "provenance": {
    "confidence": "fictional",
    "sources": [],
    "notes": "Invented scene in a real place.",
  },
}
```

Rules:

- `major: true` events never depend on luck and must not be skippable by random rolls.
- Minor events are selected from eligible pools by priority then seeded weight.
- Every consequence is a DSL effect. No prose in `effects`.
- Every event that changes the world writes a journal entry or explicitly sets
  `"journal": null` with a reason in `provenance.notes`.
- Follow-ups must be schedulable: no absolute dates inside effects, use `inDays`.
- Religious or divine events record observances and claims, never metaphysical facts.
- The full envelope and propagation vocabulary are in `WORLD_MODEL.md` §3–4.

### Night events

A destination may author a `night` band: its own picture and passage, and a weighted
pool of encounters.

```jsonc
"night": {
  "art": "art.ugarit.night",
  "text": "The gate is shut and the moles are lit with oil lamps...",
  "events": [{ "event": "evt.ugarit.night-watch", "weight": 1 }]
}
```

- Night falls when **exactly one day** is spent at the place (`Spend the day`, or a
  one-day rest). Longer skips are montage and stage no scene.
- At most one event is drawn per night, by authored weight from the seeded `encounters`
  stream. Only eligible, non-major events are drawn; `major` events must be scheduled.
  Conditions and `cooldownDays` apply as they do elsewhere.
- A night event may open a scene. That scene owns the evening until it is answered; the
  interface shows the night picture behind it.
- A night with no eligible event still shows the place after dark, then returns to day.
  The night is presentation, not saved state: loading a save always opens in daylight.
- Night scenes must respect the same prose, provenance and journal rules as any other
  event.

### Daytime events

A destination may author a `day` band beside `night`. It uses the same event envelope and
the same `weight` shape; the only difference is when it is drawn.

```jsonc
"day": {
  "events": [{ "event": "evt.ugarit.day-water-line", "weight": 1 }]
}
```

- After **exactly one day** at the place, at most one eligible daytime event is drawn
  before the night draw. Major events stay scheduled; a day event is not a replacement for
  a main scene.
- `conditions` and `cooldownDays` apply. The draw uses the seeded `encounters` stream.
- A day event must earn its place: it is a scene or a change, not a second ambient layer.
  If it only sets a mood, it belongs in `ambient/`.

### Ambient observations

Ambient observations are one or two beats of player-facing copy. They have no effects, no
scene, no condition on world truth and no saved state. The view derives one from the seed,
day, location and context.

```jsonc
{
  "id": "ambient.levant.night.stars-anchorage",
  "context": "night",
  "cultures": ["culture.levant.coastal"],
  "scope": { "destinations": ["dest.ugarit"] },
  "conditions": { "all": [] },
  "weight": 1,
  "tags": ["stars", "omens"],
  "text": "A sailor names the stars over the mole...",
  "beatArt": ["art.ugarit.night"],
  "provenance": { "confidence": "plausible", "sources": [], "notes": "..." },
}
```

Rules:

- `context` is `day`, `night` or `travel`. `cultures` and `scope` are filters; a travel
  observation scopes to routes, a day/night one to destinations.
- One or two beats, one `beatArt` per beat, existing plates only. Ambient cannot grow the
  beat-art debt; a missing plate fails the art tests.
- The selector avoids the previous day's tag when another eligible observation exists,
  and night falls back to the destination's `night.text` when nothing matches.
- Divine or astrological statements are **reported belief**, never a metaphysical fact.
  Every historical claim carries provenance like any other content.
- A culture needs four day and four night observations before `ambient:check` passes; a
  route needs six travel observations.

## 6. Dialogue graphs

```jsonc
{
  "id": "dlg.ugarit.amnit.first-meeting",
  "speaker": "char.ugarit.amnit",
  "start": "greet",
  "nodes": {
    "greet": {
      "text": "You have the look of someone who has slept on a boat.",
      "textByLanguage": { "lang.ugaritic": { "basic": "..." } },
      "choices": [
        {
          "text": "Buy the lesson.",
          "conditions": { "moneyAtLeast": 5 },
          "unavailableNote": "A lesson costs five shekels. You have less than that.",
          "next": "laughs",
          "effects": { "relationship": { "character": "char.ugarit.amnit", "delta": 1 } },
        },
        { "text": "(Say nothing.)", "next": "end" },
      ],
    },
  },
}
```

A graph can also open somewhere else once the player has done something. `entries` are
checked in order, first match wins, before `start`:

```jsonc
{
  "start": "greet",
  "entries": [
    { "when": { "flag": "yada.paid-lesson" }, "node": "practised" },
    { "when": { "flag": "yada.free-lesson" }, "node": "return" },
  ],
}
```

Rules:

- Every `next` resolves, or is `null` to end the conversation. No dangling nodes.
- Every entry node and `start` resolves; a node reachable from no opening is a warning.
- A recurring character should use `entries` once they can remember the player. Repeating
  the same opening after a scene has changed something reads as a bug, not as reserve.
- Separate what is repeatable from what is not. A greeting, a price, or a view can repeat;
  a finished commission, a handed-over letter, or a night that has already happened cannot.
  The node that finishes such a scene sets a flag, and a later opening reads that flag.
- A nightly event with no `entries` replays its first scene every night. Gate it on a flag
  set by its own answers, and author a second, shorter opening for later nights.
- Every graph is reachable from at least one event, destination place, or place action.
- A choice that can be locked should carry `unavailableNote`, written in the character's
  situation, not in system language.
- Choices express temperament, not alignment. Avoid `[Good]`, `[Evil]`, `[Neutral]`.
- A choice that requires language is optional; there is always a way to continue.
- Do not write dialogue that confirms the protagonist's divinity.
- Keep nodes short: 1–4 sentences of speech, then a decision. Long monologues belong in
  stories told by characters, not in UI boxes.

## 7. Historical figures and gods

- Historical figure: tag the entity `fictional` for invented dialogue, record the
  attested facts in `provenance.notes`, and never attribute secret motives to them.
- Deity: use the `Mythological figure` checklist in `HISTORY.md`. A deity's domains,
  epithets, and stories are culture-specific. Do not map equivalents across cultures.
- A divine encounter must have at least one mundane explanation available to the player.

## 8. Workflow

1. Create or update the dossier in `docs/design/dossiers/` (template provided).
2. Plan the matrix with `pnpm factory -- audit`; scaffold with `pnpm factory -- new` or
   expand an authored recipe with `pnpm factory -- variants`. Fill every `TODO:` before
   running a gate.
3. Add entities to `src/content/`.
4. Run `pnpm content:lint` and `pnpm ambient:check` until clean.
5. Add or extend a scenario in `src/engine/scenarios/` that reaches the new content.
6. Run `pnpm check`.
7. Update the destination's section in `docs/design/01-regions.md` if scope changed.

### 8.1 Planning a scene before writing it

Since M4c a scene is the last artefact, not the first:

1. **Story.** `pnpm story:new story.<id>` and fill the seven stages; a scene contract
   with no story fails `pnpm story:check`. Stories live in `docs/design/stories/`.
2. **Card.** `pnpm card:new <dialogue id>`, fill every field including what changes, then
   `pnpm card:sync`. Cards live as data in `docs/design/cards/cards.json`.
3. **Brief.** `pnpm room:brief <story id | dialogue id>` writes a budgeted brief to
   `docs/design/briefs/`; draft from the brief and nothing else.
4. **Draft, critique, revise.** One independent critique of brief against draft, at most
   two revisions before going back to the story or the card.
5. **Clarity.** `pnpm clarity:audit` before `pnpm check`; deliberate ambiguity goes in
   `docs/design/clarity.allowlist.json` with a reason.
6. **Copy.** `pnpm copy:review` for the editorial pass: hard slop fails `pnpm copy:check`
   in `pnpm check`; generic phrasing, thin contracts and scene-economy candidates are
   warnings. Read `docs/design/copy-review.md` before drafting.
7. **Canon.** Facts a scene relies on must be `status: canon` and listed in
   `docs/design/canon/README.md`. Drafts and audits are never cited as settled.

The full pass, with the five roles, is `.agents/skills/sotw-narrative-room/SKILL.md`.

## 9. Localisation readiness

- All player-visible strings come from content, never hard-coded in components.
- Use `{{name}}` placeholders rather than concatenation; keep them named, not positional.
- Do not bake plural rules into prose. Write around them or use explicit variants.
- Keep UI labels in `src/ui/strings.ts` (M2) so they can be extracted.

## 10. Codex entries

The codex is the reader's own reference shelf: everything on it is available at any time,
and it reads player knowledge only. Entries are short and paced in beats like every other
passage.

```jsonc
{
  "id": "codex.shekel",
  "title": "Silver, weighed",
  "category": "measure",
  "text": "...",
  "provenance": { "confidence": "documented", "sources": [], "notes": "" },
}
```

`category` is required and closed — `place`, `people`, `language`, `road`, `measure` — and
decides which shelf of the index the entry sits on. The reader meets the shelves in this
order: Places, Peoples and names, Languages, Roads and the sea, Money and measure. A shelf
with nothing on it is not shown. Adding a shelf means editing the closed list in the entry
schema and the reading order in `src/ui/codex.ts`; an entry on a shelf the reader does not
know is shown under "Other" rather than disappearing from the index.

Entries on the `measure` shelf explain the units the interface prints — shekels, minas,
the days of the year — and may gloss them in modern measures for the reader's sake. That
is the one place a modern comparison belongs. ADR-0008 sets its limits, and it never
extends to prices: a price in play is authored, and a modern equivalent would be a claim
the game does not make.

### Goods and their pictures

Every good has an `art` ID: a square thumbnail used in the market and cargo lists. The
linter and the art test both require it, and `src/ui/art.test.ts` requires every good to
have a picture of its own rather than sharing one. A good without a plate is a content
error, not a screen that quietly falls back to text.

### Beats and their pictures

A blank-line-separated paragraph of paced prose is a beat, whether it belongs to dialogue,
a place introduction, a night passage, a journal entry or a codex entry. Each passage
carries a `beatArt` array with one `art.*` ID per beat, in reading order. The array is
all-or-nothing, may not repeat a picture inside the passage, and must cover every language
variant at the same beat count. A new beat without a plate fails the gate; the legacy
ledger in `src/ui/beatArtBacklog.ts` may shrink but never grow. See `docs/ASSETS.md` §2.12.

### Art ownership and the scene-type bands

`content/art-scene-types.json` classifies every shipped plate as `day`, `water`,
`interior`, `night`, `portrait` or `good`. The five scene types are the visual contract;
`good` is a separate band for the 20 market and cargo thumbnails, which are object
close-ups rather than scenes. A plate with no classification fails the gate.

`content/art-ownership.json` is not an authored target: `pnpm art:ownership:derive`
measures the plates currently in `public/art` and records, for each scene type, the
accepted hue distribution, chroma, value structure, warm/cool proportion, bright-edge
range and the named light direction already present in that type. The file pins the
shipped image digest, the scene-type mapping and the catalog; changing any of them makes
the bands stale until the change has been reviewed and re-derived.

`pnpm art:ownership` runs in the normal gate, preflight and CI. It fails a plate outside
its band with the measured value and accepted range, fails an extra or missing image in
`public/art`, and fails a quarantined candidate that unexpectedly passes. If a shipped
plate fails its own derived band, fix the classification or the measurement and re-derive;
do not widen the gate to admit an outlier.

The four rejected repaints are evidence, not assets. They live under
`tools/fixtures/art-ownership/quarantine/` and are never copied to `public/art`. Their
`fixtures.json` records the non-palette defects the bands cannot see: signature,
metal hinges, chimney, lateen sail and gull on water, plus the teapot lamp, misdirected
pour and disembodied limb. A fixture has a normalized box and a measured region; the gate
checks the box stays in frame and the region's ink, edge, bright or white fraction clears
the stated minimum. The annotation is the review; the measurement proves the review is on
the picture. `art:review` still owns the prose-to-picture judgement, and a plate that
passes the bands still needs its depiction, exclusions and prose hash reviewed.
