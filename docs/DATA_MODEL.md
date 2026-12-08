# Data model

**Status:** design contract · **Companions:** `ARCHITECTURE.md`, `WORLD_MODEL.md`,
`NARRATIVE_SYSTEMS.md`, `SCALING.md`, `CONTENT.md`

This document answers one question: **what is the shape of everything the game knows?**

It is deliberately broader than the vertical slice. The slice implements a subset, but it
must not invent a shape that the full world cannot grow into.

## 1. Four representations

Every entity is modeled in up to four forms:

| Form           | Lives in                  | Mutable | Saved     | Example                                                         |
| -------------- | ------------------------- | ------- | --------- | --------------------------------------------------------------- |
| **Definition** | content pack              | no      | no        | A city's climate profile, a character's wants                   |
| **State**      | `GameState`               | yes     | yes       | The city is occupied; the character is in Cyprus                |
| **View**       | derived at read time      | no      | **never** | Current prices, available actions, who is present               |
| **Knowledge**  | player / character memory | yes     | yes       | The player was told the city fell; a character believes a rumor |

Not every entity has all four. A culture has no runtime state. The player has no authored
definition beyond background and presentation. But no entity may blur the four: a
definition is not a save field, a view is not persisted, and knowledge is never silently
replaced by truth.

This is the same distinction as ADR-0004 (truth vs knowledge) and ADR-0005 (deltas,
derivation, packs), applied at entity level.

## 2. Universal envelope

Every authored entity carries:

```ts
type EntityEnvelope = {
  id: EntityId // stable, namespaced, human-readable
  kind: EntityKind // 'destination' | 'character' | 'route' | ...
  pack: PackId // content pack that owns it
  contentVersion: number
  provenance: Provenance // confidence, sources, notes
  tags?: string[]
}
```

Rules:

- Identity is the `id`, never an array index or a filename.
- References are IDs. No inline copies of another entity's data.
- IDs are stable across content versions. Renames need a migration or an alias.
- Player-visible text is localisable; IDs are not.
- Provenance is mandatory for historical entities and for any claim that looks
  historical. Invented people and scenes are tagged `fictional` even inside real places.
- A local exception carries a reason. "It is different here" is data, not a hunch.

## 3. Entity map

| Domain            | Authored definitions                                                                                            | Saved state                                                              | Derived views                                   |
| ----------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------- |
| Player            | background, presentation, starting contacts                                                                     | identity, location, resources, languages, deeds, reputation, knowledge   | journal, map, index, status                     |
| Affliction        | kind, severity, prose, treatment tags                                                                           | `{id, sinceDay, source?}`                                                | Status conditions, remedy note                  |
| World time        | eras, phases, calendars, climate phases, observances                                                            | current day, region phases, scheduled events                             | `DayContext`, season, festival status           |
| Region            | geography, ecology, cultures, languages, polities, resources                                                    | phase, deltas, control                                                   | regional summary, travel conditions             |
| Destination       | city/port/village/shrine/camp profile, places, cast, market, routes                                             | phase, local delta, control, damage                                      | current market, places, cast, descriptions      |
| Route             | corridor, segments, waypoints, modes, hazards, encounter pools                                                  | route state, closures, known conditions                                  | available modes, duration, risk, encounters     |
| Waypoint          | wonder, battlefield, shrine, ford, pass, camp, ruin, calm place                                                 | condition, control, known state                                          | encounter and knowledge options                 |
| Mobile group      | bandits, pirates, foragers, pastoralists, pilgrims, hermits                                                     | position, strength, mood, obligations                                    | encounter behavior, rumors                      |
| Character         | identity, culture, languages, position, allegiances, wants, fears, worldview, itinerary, arcs                   | status, location, age, fame, position, relationships, memory, arc states | present cast, dialogue eligibility, index       |
| Family            | name, home, generations, inheritance                                                                            | active generation, inherited debts/objects/stories                       | descendant eligibility                          |
| Arc               | premise, stakes, beats, branches, resolutions, failure, successor                                               | current beat, flags, last advanced, stranded                             | available beats, arc summary                    |
| Faction           | type, ideology, interests, resources, hierarchy, territory, members, symbols, rituals, conflicts                | standing, control, obligations, membership, phase                        | access, tolls, permissions, faction view        |
| Pass              | none; granted by an event or scene effect                                                                       | `{id, kind, issuer?, authority?, text, grantedDay, revokedDay?}`         | whether a gate opens                            |
| Culture           | naming, address, hospitality, taboos, festivals, dress, food, art, music, literature, law, currency conventions | local variant and phase                                                  | how people speak, what is polite, what is taboo |
| Language          | family, script, related languages, registers, tiers, learning sources                                           | player/character tiers and XP                                            | comprehension, interpreter need                 |
| Religion / cult   | deities or powers, practices, festivals, sacred places, clergy, texts, secrecy                                  | local phase, public/secret status                                        | observance, taboo, knowledge options            |
| Cultural work     | song, poem, inscription, myth, motif, design, performance                                                       | variants and knowledge                                                   | what the player can hear, read, or repeat       |
| Climate / ecology | climate bands, seasons, flora, fauna, hazards, resources                                                        | authored climate phase                                                   | weather flavour, availability, travel effects   |
| Economy           | goods, currency/units, production/consumption profiles, contracts, transport                                    | market state, contracts, cargo                                           | prices, availability, terms                     |
| Object            | token, seal, letter, relic, tool, trade good                                                                    | holder, location, condition, knowledge                                   | what the player can show, use, or recognize     |
| Event             | world/regional/local/character/storylet envelope                                                                | scheduled, fired, canceled                                               | eligibility, propagation trace                  |
| Fact              | none; facts are asserted by events                                                                              | objective assertions with validity windows                               | current truth for simulation                    |
| Knowledge         | none; learned at runtime                                                                                        | player entries, rumors, character beliefs                                | journal, map, index, dialogue conditions        |
| Meta              | engine and pack versions                                                                                        | seed, difficulty, RNG streams, save version, command log                 | diagnostics, chosen road                        |

## 4. Player

The player is not a content definition with stats. The player is a saved identity plus a
ledger of what they have done and what they know.

```ts
type PlayerState = {
  identity: {
    selfName: string
    presentation: Presentation
    background: BackgroundId[]
    localNames: Record<RegionId, string[]> // names others use, not translations
  }
  location: DestinationId | RouteId
  money: number
  inventory: CargoEntry[]
  capacity: number
  stamina: number // 0..8; one light-survival reserve
  afflictions: AfflictionState[] // lasting authored conditions, not meters
  transport: TransportId
  languages: Record<LanguageId, { xp: number; tier: LanguageTier }>
  deeds: DeedRecord[]
  reputation: Record<ReputationKey, ReputationBand>
  obligations: ObligationId[]
  flags: Record<string, boolean | number | string> // small local state only
}

type CargoEntry = {
  item: GoodId
  quantity: number
  protected?: boolean
  costBasis?: number | null // total silver paid; omitted = zero, null = pre-v2 unknown
}

type AfflictionState = {
  id: AfflictionId // aff.thirst, aff.wound, aff.fever, ...
  sinceDay: Day
  source?: string // the scene or road that caused it
}
```

### 4.1 Deeds, not just flags

"What the player has accomplished" is a first-class ledger:

```ts
type DeedRecord = {
  id: DeedId
  kind: 'traded' | 'bargained' | 'helped' | 'refused' | 'learned' | 'preserved' | 'betrayed' | ...
  day: Day
  place: DestinationId | RouteId
  subject: EntityId
  witnesses: CharacterId[]
  knowledge: { fact: FactId; spread: 'private' | 'local' | 'regional' }[]
  consequence?: string
}
```

A flag can answer "did this happen?" A deed answers "who saw it, who heard about it, and
what did it change?" Names, fame, obligations, and endings read deeds, not a single
reputation number.

A bargain struck at an authored counter is a `bargained` deed: the scene writes its id and
subject, and the haggling knack reads the count of distinct bargains from this ledger. The
engine holds no list of counters (ADR-0030).

### 4.2 Reputation and names

- Reputation is keyed by region, faction, and social stratum. There is no global score.
- Local names are local. A name in Ugarit is not a translation of a name in Egypt.
- The player's own interpretation of their nature is a choice, not a stat. There is no
  `isDivine` field. See `design/02-protagonist.md`.

### 4.3 Player read models

The journal, map, character index, codex, and dialogue eligibility are views over
knowledge. They never read the fact ledger directly.

### 4.4 Afflictions

An affliction is a **discrete authored condition**, not a survival meter. It has a kind
(`thirst`, `hunger`, `wound`, `fever`, `poison`, `curse`), a severity (`light` or
`grave`), and one or more **treatment tags** (`town`, `rest`, `water`, `food`, `healer`,
`antidote`, `shrine`). The state stores only `{id, sinceDay, source?}`; the definition
lives in the core pack and the text is read from content.

A run also stores its chosen pressure in `meta.difficulty` (`gentle`, `wanderer` or
`perilous`). It changes the opening purse and reserve and contributes one signed road-risk
factor; it does not change the treatment model or fork the hazard rules. See ADR-0016.

Scenes apply a treatment tag; they never remove an affliction directly. This keeps the
remedy path in content and lets a later quest add a new tag or a new cure without changing
the save shape. A town day supplies `town`, Rest supplies `rest` and `town`, and an
authored healer scene supplies `healer`. A grave condition can therefore outlive a rest if
its only cure is a healer, antidote or shrine. The Status screen lists active conditions
and their authored remedy note.

Definitions also carry optional `onset`, `daily` and `recovery` prose. A derived day report
compares the conditions before and after a calendar move and uses those lines to say what
arrived, what is still present and what lifted. The report is never saved and does not add
a condition timer; "worse" means a new condition arrived, not that an untreated one lost
severity. See `design/afflictions-and-road-hazards.md` for the daily-report rules.

## 5. Places: regions, destinations, and the places within them

### 5.1 Region

A region is a large authored area with shared geography and history:

```ts
type RegionDef = {
  id: RegionId
  name: string
  climate: ClimateId
  ecology: EcologyId
  cultures: CultureId[]
  languages: LanguageId[]
  /** The language strangers trade in here; must be listed and marked `trade: true`. */
  tradeLanguage?: LanguageId
  /** The region's authored production, consumption and price bands. */
  economy?: RegionalEconomyId
  resources: GoodId[]
  destinations: DestinationId[]
  routes: RouteId[]
  phases: RegionPhaseId[]
  /** Schematic 0–100 center and radius for the world sketch. Presentation, not geography. */
  mapPosition?: { x: number; y: number }
  mapRadius?: number
  /** Schematic ridges, rivers and border lines for the regional and world sketches. */
  mapFeatures?: MapFeatureDef[]
  provenance: Provenance
}
```

Regions own phase tables and world-event hooks. They do not own the definition of a
culture or language; they reference shared entities.

`mapFeatures` are schematic polylines — a ridge (`mountains`), a `river`, or a `border`
line. They are unnamed presentation data: the shape of a sketch, not a geographical or
political claim, and the world sketch draws them only for a region that is not fogged.

```ts
type MapFeatureDef = {
  id: string
  kind: 'river' | 'mountains' | 'border'
  /** Two or more schematic points, 0–100 on each axis. */
  points: { x: number; y: number }[]
}
```

### 5.2 Destination

A destination is any place the player can be: city, port, village, shrine, camp, ruin, or
quarter. "City" is a kind, not the only kind.

A destination is a **composition of profiles plus local truth**:

```ts
type DestinationDef = {
  id: DestinationId
  kind: 'city' | 'port' | 'village' | 'shrine' | 'camp' | 'ruin' | 'quarter'
  /** Authored settlement size; only `large` keeps a resident caravan (ADR-0076). */
  size: 'large' | 'small'
  region: RegionId
  name: string
  location: { coastal?: boolean; river?: RiverId; terrain: TerrainId }
  profiles: {
    climate: ClimateId
    ecology: EcologyId
    cultures: CultureRef[]
    languages: LanguageRef[]
    religions: ReligionRef[]
    architecture: ArchitectureStyleId
    economy: EconomyProfileId
    currency: CurrencyId
    arts: CulturalWorkRef[]
    ambience: AmbientAudioProfileId
  }
  localOverrides?: LocalOverride[]
  /** Schematic 0–100 position for the map sketch. Presentation data, not geography. */
  mapPosition?: { x: number; y: number }
  institutions: FactionId[]
  cast: CharacterId[]
  /** The market, the harbor, the gate: places within this destination. */
  places: PlaceId[]
  market: MarketProfileId
  routes: RouteId[]
  /** The place after dark: presentation, plus an authored encounter pool. */
  night?: { art?: AssetId; text: string; events: EncounterEntry[] }
  /** Daylight encounters, drawn once after exactly one day at the place. */
  day?: { events: EncounterEntry[] }
  eventPools: EventPoolId[]
  phaseStates: DestinationPhaseState[]
  assets?: { art?: AssetId[]; audio?: AssetId[] }
  provenance: Provenance
}
```

The profile list is how a city carries climate, culture, language, currency, architecture,
art, religion, literature, and music without duplicating them. A local override is for a
real difference, not a copy. A destination's `currency` is a reference to a `CurrencyDef`,
never a second balance or a prose description of one (ADR-0035).

Ambient observations are a separate content type, not destination truth and not a scene.
They are selected by a pure view from the seed, day, location and context, and are never
saved.

```ts
type AmbientObservationDef = {
  id: AmbientId // ambient.<culture>.<context>.<slug>
  context: 'day' | 'night' | 'travel'
  cultures: CultureId[]
  scope?: { destinations?: DestinationId[]; routes?: RouteId[] }
  conditions: Condition
  weight: number
  tags: string[]
  text: string // one or two beats
  beatArt: AssetId[] // one per beat, existing plates only
  provenance: Provenance
}
```

A place is the unit of arrival and presence: its own hero picture, description, people,
and actions. The destination owns the cast; a place's `cast` is an authored subset of it.
A character present at the destination but assigned to no place appears under **Elsewhere
in the port**, so nobody vanishes. This is content-only at first: destination presence is
runtime state, place assignment is authored, and no save field changes.

```ts
type PlaceDef = {
  id: PlaceId
  name: string
  kind: 'market' | 'harbour' | 'palace' | 'temple' | 'quarter' | 'workshop' | 'archive'
  description: string
  art?: AssetId
  /** Authored subset of the destination's cast. One place per character. */
  cast?: CharacterId[]
  /** Verbs this place actually affords. Empty means no buttons, not a placeholder. */
  actions?: ('trade' | 'passage')[]
  /** Schematic 0–100 position on the local sketch. Presentation only. */
  mapPosition?: { x: number; y: number }
}
```

A place is a noun: the market, the harbor. An **action** is a verb it affords: trade at the
market, arrange passage at the harbor. A place with no implemented action shows none.
Place assignment and action lists are validated against the destination; they are not
saved and do not make presence dynamic.

The `night` band is content, not state: it supplies the picture and passage shown when a
day ends, and a weighted pool from which at most one minor event may be drawn. The night
is never persisted; a save opened in the morning opens in daylight, and a night event's
consequences are ordinary effects, journal entries and scheduled follow-ups.

A destination's `places` may each carry a `mapPosition` for the local sketch. They are
presentation data like the destination's own position: a schematic placement, not a
survey. A place without one is placed on a fallback ring.

**Map views.** `deriveLocalMap`, `deriveRegionalMap` and `deriveWorldMap` are pure read
models over knowledge. The local sketch needs only the current destination. The regional
sketch shows known places in the region the player is in (or traveling from) and only
crossings that stay inside it. The world sketch shows every known place and crossing, and
every authored region shape: an unvisited region is drawn as fog and its name is omitted
until a destination in it is known. Fog is derived, never authored or saved, and it cannot
reveal a place the protagonist has not heard of. Terrain and border lines come from the
same authored `mapFeatures` and follow the same rule: only regions the protagonist knows
show them. The local sketch draws a footprint for each place in the quarter.

### 5.3 Phase states and deltas

```ts
type DestinationPhaseState = {
  phase: RegionPhaseId
  intro: TextRef
  places: PlaceId[]
  /** A future dynamic model may move a person between places; the slice is authored. */
  cast: {
    character: CharacterId
    presence: 'resident' | 'visitor' | 'absent'
    place?: PlaceId
  }[]
  market: { available: GoodId[]; modifiers: PriceModifier[] }
  routes: RouteId[]
  eventPools: EventPoolId[]
  art?: AssetId
}
```

Saved deltas sit on top: destroyed, occupied, flooded, festival, quarantine, siege, and
authored local changes. The current display state is derived from phase + delta + active
events. It is never saved.

### 5.4 What a city must be able to answer

For any destination, the model must be able to answer:

- What does it look like, smell like, and sound like here?
- Who lives here, who rules here, and who is merely present?
- What is ordinary work, food, dress, and hospitality?
- What languages are spoken, read, and written?
- What is sacred, taboo, fashionable, or forbidden?
- What is made, sold, needed, and scarce?
- What stories, songs, inscriptions, and styles come from here?
- What is different in this phase, and why?
- What does the player know, and what do they merely believe?

## 6. Routes and the spaces between

A route is not a graph edge. It is a corridor with its own places and life.

```ts
type RouteDef = {
  id: RouteId
  name: string
  kind: 'sea' | 'river' | 'road' | 'pass' | 'canyon' | 'desert' | 'steppe' | 'coastal'
  from: DestinationId
  to: DestinationId
  distance?: number // authored leagues; days derive from pace
  segments?: RouteSegment[] // ordered ground the crossing covers
  waypoints?: RouteWaypoint[] // map/landfall facts, not required stops
  risk?: RouteRisk
  seasonality?: SeasonRule[]
  hazard?: { baseChance: number; outcomes: HazardOutcome[] }
  closureNote?: string // authored reason shown when closedWhen is true
  exhaustionDialogue?: DialogueId // return scene when Health reaches zero
  modes: TravelMode[]
  services?: RouteService[] // scheduled passages on a mode this route owns
  gates?: Gate[] // authored tolls and access points
  closedWhen?: Condition // world truth evaluated when the route is read
  encounters: EncounterEntry[] // weighted variants for the route's decks
  encountersPerJourney: { min: number; max: number }
  provenance: Provenance
}
```

There is no route `requirements` list. Knowledge, capacity, gates, season and
closure are evaluated by the reducer and route view against the authored fields
above. A route is a corridor, not a graph edge.

### 6.1 Waypoints

Waypoints are first-class places along a route:

- a spring, ford, pass, anchorage, or oasis
- a shrine, hermitage, cult site, or pilgrimage stop
- a battlefield, ruin, monument, or natural wonder
- a camp, caravanserai, toll post, or market
- a quiet place for rest, meditation, or conversation

A waypoint is a map and landfall fact: a named spring, ford, pass, anchorage or
caravanserai that gives the crossing a shape. It is not a required checkpoint, a
fixed-stop scene, or a route requirement. Events are drawn from the route's authored
decks by leg; a waypoint may name one of those scenes, but the crossing does not wait
for it.

### 6.2 Mobile groups

Bandits, pirates, foragers, pastoralists, pilgrims, merchants, and hermits are not one
category:

```ts
type MobileGroupDef = {
  id: MobileGroupId
  kind: 'bandit' | 'pirate' | 'forager' | 'pastoralist' | 'pilgrim' | 'hermit' | ...
  territory: RouteId[]
  motives: string[]
  taboos: string[]
  strength: number
  seasonality: SeasonRule[]
  relationships: GroupRelationship[]
  encounterPools: EncounterPoolId[]
  provenance: Provenance
}
```

Bandits and pirates prey on travelers. Foragers and pastoralists are communities with
their own territories and rights; they are not generic hazards. A group may be linked to a
faction, but it is not automatically a faction.

### 6.3 Encounter pools

Pools are authored, tagged, and phase-aware:

```ts
type EncounterPoolDef = {
  id: EncounterPoolId
  context: 'sea' | 'river' | 'road' | 'pass' | 'desert' | 'shrine' | 'camp' | ...
  tags: ('danger' | 'trade' | 'rumour' | 'calm' | 'ritual' | 'grief' | 'music')[]
  events: EventId[]
  weight: number
  cooldownDays: number
}
```

Calm, meditation, philosophising, songs, and small kindnesses are first-class storylets,
not filler between fights. They are authored and optional, and they do not become a
survival meter.

### 6.4 What a passage asks

```ts
type TravelMode = {
  id: TravelModeId
  name: string
  days: number // fallback when distance or pace is absent
  pace?: number // leagues a day; with route distance it derives the days
  baseCost: number
  capacity: number
  description: string
  exertion?: number // Health spent at departure; default max(1, ceil(days / 2))
  supplies?: { food: number; water: number } // spent at each self-supplied leg
  suppliedBy?: 'self' | 'carrier'
  hazardModifier?: number // added to the route's derived hazard chance
}
```

Exertion and leg supplies are saved only through the journey that already records its
mode; the player's Health and day-counts are persisted, the passage's price is authored.
Grain is not a mode field: it stays cargo and is opened by `spendSupplies` only when Food
is short (ADR-0080). A route may name an `exhaustionDialogue` for the return when Health
reaches zero on the road. See ADR-0014.

A route may also author scheduled **services**. A service is not a second kind of mode: it
is one owner's departure on a mode the route already has.

```ts
type RouteService = {
  id: RouteServiceId
  name: string
  mode: TravelModeId // must be one of this route's modes
  owner: { kind: 'faction' | 'character'; id: FactionId | CharacterId }
  capacity: number // minas of cargo; never more than the mode's hold
  fare?: number // shekels; omitted means the mode's baseCost
  every: number // one departure every N days
  offset: number // sails when day % every === offset
  cancelWhen?: Condition // read on the departure day; true means no sailing
  cancelNote?: string
  delay?: { when: Condition; days: number; note?: string }
  description?: string
}
```

The next departure is derived from the day and the cadence; nothing schedules a sailing in
advance and no carrier is simulated. A route with no services is taken whenever it is open,
as before. Content validation keeps the mode on its route and the capacity within that
mode's hold (ADR-0038).

`narrative.booking` is the one stored part: service, route, mode, owner, departure day and
the fare already paid. It belongs to the traveller alone and is cleared once by boarding,
by missing the day, by an authored cancellation, which returns the fare, or by the
traveller giving up the place voluntarily (`giveUpBooking`), which forfeits the fare.

A route may also author a `hazard`: a base percent chance and a weighted list of scene
events. The chance is **derived**, never stored: route risk, mode, destination language,
known destinations, local trust, active afflictions, low reserve, route state, and local
pressures (`war`, `famine`, `disease`, `unrest`) move it, as does the chosen road's signed
shift. The roll uses its own `hazard` RNG stream and adds at most one authored scene to the
journey. The outcome table is
content, so a rescue by a caravan, a patrol, a healer, a setback or a wreck can be added
without a new rule. See ADR-0015.

## 7. Time: calendar, climate, observance, and events

### 7.1 Layers

| Layer          | Authored?                     | Example                                |
| -------------- | ----------------------------- | -------------------------------------- |
| Era            | yes                           | Late Bronze Age                        |
| Regional phase | yes                           | Ugarit at its height                   |
| Climate phase  | yes                           | Drier decades in Anatolia              |
| Season         | yes                           | Flood, harvest, sailing season         |
| Day            | derived from calendar         | The specific date                      |
| Event          | yes, scheduled or conditional | Grain crisis, festival, eclipse report |
| Weather        | deterministic flavour         | A hot wind, a sudden squall            |

Climate change is authored, not simulated. Weather is local color derived from climate
and seed; it does not rewrite history. Major environmental change belongs in a phase or a
world event.

### 7.2 Day context

The player never reads a global "world mood." They read a derived `DayContext`:

```ts
type DayContext = {
  day: Day
  date: {
    year: number
    month: number
    dayOfMonth: number
    dayOfYear: number
    season: SeasonId | null
  }
  era: EraId | null
  regionPhases: Record<RegionId, RegionPhaseId>
  phase: RegionPhaseId | null // the region the traveller is standing in
  climate: ClimatePhaseId[]
  weather: {
    id: string
    text: string
    kind:
      'sun' | 'cloud' | 'rain' | 'storm' | 'wind' | 'heat' | 'cold' | 'fire' | 'earthquake' | 'fog'
    marketMultiplier?: number
    riskDelta?: number
    blocksSea?: boolean
  } | null // derived from seed, day, season and region
  observances: ObservanceId[]
  astronomical: AstronomicalEventId[]
  activeEvents: EventId[] // only events the traveller has learned of
  modifiers: {
    market: number // one multiplier, not a list of chips
    risk: number
    routes: { route: RouteId; state: RouteState; note?: string }[]
    encounters: EncounterTag[]
  }
  arrivals: { rumor: RumorId; destination: DestinationId }[]
}
```

It is derived from the calendar, timeline, active events, and player knowledge. It is never
saved.

### 7.3 Observances, astronomy, and the divine

- Calendars carry festivals, fasts, processions, market days, and agricultural work.
- Astronomical events are authored and scheduled. They may be visible only in some
  regions and known only through reports.
- A religious event records what people **do** and what they **claim**: a ritual, an omen,
  a sighting, an interpretation. It never asserts a metaphysical fact such as "a god
  appeared."
- The fact ledger may hold `temple.performed.ritual`; it must not hold `god.is.real`.
  Mystery is preserved through interpretation, not through a hidden boolean.
- Local cults may be public, restricted, or secret. Knowledge of them follows the same
  rules as any other knowledge.

## 8. Characters

### 8.1 Definition

```ts
type CharacterDef = {
  id: CharacterId
  name: string
  pronunciation?: string
  pronouns: PronounSet
  culture: CultureId
  languages: LanguageId[]
  home: DestinationId
  tier: 'major' | 'recurring' | 'local' | 'ambient'
  household?: FamilyId
  family?: FamilyId // a lineage in `families/` (M6-T06)
  born?: GameDate // nobody before this day
  position: { role: RoleId; rank?: RankId; institution?: FactionId }
  allegiances: AllegianceRef[]
  fame: Record<FameKey, number> // region / faction / social stratum
  wants: string[]
  fears: string[]
  contradiction: string
  worldview: WorldviewRef
  appearance: AppearanceRef
  voice: VoiceRef
  itinerary: ItineraryEntry[]
  arcs: ArcId[]
  knowledge: KnownFactRef[]
  relationships: InitialRelationship[]
  reactionRules: ReactionRule[]
  recognitionRules?: RecognitionRule[]
  provenance: Provenance
}
```

### 8.2 State

```ts
type CharacterState = {
  status: 'alive' | 'missing' | 'dead' | 'displaced' | 'unknown'
  location: DestinationId | 'travelling' | 'unknown'
  age: number | 'unknown'
  fame: Record<FameKey, number>
  position: { role: RoleId; rank?: RankId; institution?: FactionId }
  allegiances: AllegianceRef[]
  arcStates: Record<ArcId, ArcState>
  relationships: Record<CharacterId, Relationship>
  memory: CharacterMemory
  lastSeenByPlayer?: { day: Day; location: DestinationId }
  flags: Record<string, boolean | number | string>
}
```

### 8.3 Position, fame, and allegiance

- **Position** is social and institutional: household head, temple scribe, harbor
  official, guest, exile. It can change by phase or event.
- **Fame** is not one number. A person may be famous in a city, unknown in a village, and
  notorious in one faction. `FameKey` combines region, faction, and stratum.
- **Allegiance** is a set of ties and obligations, not a team color. A character can be
  loyal to a household, owe a temple, fear a court, and still help the player.
- **Worldview** is authored: values, prejudices, taboos, and what they think is wrong with
  the world. It conditions dialogue and reactions.

### 8.4 Reaction rules

Characters react through authored rules, not a general AI:

```ts
type ReactionRule = {
  id: ReactionId
  trigger: EventId | FactId | 'player-arrives' | 'player-leaves' | 'news-arrives'
  conditions: Condition
  response: 'welcome' | 'bargain' | 'flee' | 'report' | 'hide' | 'help' | 'challenge' | ...
  effects: Effect[]
  memory?: { fact: FactId; belief: 'believed' | 'doubted' | 'disbelieved' }
}
```

A rule may read the character's memory, relationship bands, position, allegiances, fame,
and the local `DayContext`. It may not invent a response outside the authored vocabulary.

### 8.5 Itinerary and memory

Location is data, not improvisation: itinerary entries, routes, travel time, and reasons.
Memory is coarse but real: what they know, what they believe, and what they think of the
player. See `NARRATIVE_SYSTEMS.md` §3, §10.

A character whose `born` day has not arrived has no runtime state and no presence. Family
generation and inheritance are not stored as entities: they are flags on the member
(`family.generation`, `inherited.<ruleId>`, `inherited.name|trade|object`), which keeps a
lineage save-compatible without a new table.

## 9. Arcs

An arc is a state machine over authored beats.

```ts
type ArcDef = {
  id: ArcId
  owner: CharacterId | FamilyId
  premise: string
  stakes: string
  beats: BeatDef[]
  branches: BranchDef[]
  resolutionStates: ResolutionState[]
  failureStates: ResolutionState[]
  successor?: { character?: CharacterId; family?: FamilyId; apprentice?: CharacterId }
  provenance: Provenance
}

type BeatDef = {
  id: BeatId
  /** The player-facing line the Stories list prints; the id is never shown. */
  title?: string
  scene: SceneId
  conditions?: Condition
  window?: { from: GameDate; to?: GameDate }
  priority?: number
  optional?: boolean
  once?: boolean
  effects?: Effect[]
  consequences?: Record<string, Effect[]>
  memory?: { fact: FactId; belief?: Belief }
  next?: BeatId | BeatId[]
  cooldownDays?: number
}

type ArcState = {
  arc: ArcId
  owner: EntityId
  current: BeatId
  flags: Record<string, boolean | number | string>
  lastAdvanced: Day
  visibility: 'player-present' | 'offscreen' | 'reported'
  stranded: boolean
}
```

The state says where the arc is, who owns it, and whether it has stalled. The definition
says what can happen next and how it can end. A beat can resolve off-screen and be
delivered later as a letter, rumor, changed status, or inherited obligation.

A beat may carry `conditions` (checked before it comes due) and each branching target may
carry its own `conditions`; `nextBeat` takes the first target whose condition holds, in
authored order. `visibility` returns to `offscreen` once a presented scene has finished, so
an arc can show a second scene on a later day.

`flags['thread.known']` is reserved for the Thread ledger: it is set when one of the arc's
beats reaches the screen, including a direct dialogue handoff. It is not authored content
and it is not a second quest record; it only keeps an offscreen opening out of the
player-facing Journal. A character already in the knowledge index is accepted as a
fallback for older saves.

### 9.1 Lineages

```ts
type FamilyDef = {
  id: FamilyId
  name: string
  home: DestinationId
  generations: { index: number; members: CharacterId[]; from?: GameDate; notes?: string }[]
  inheritance?: InheritanceRule[]
  provenance: Provenance
}

type InheritanceRule = {
  id: string
  kind: 'name' | 'trade' | 'debt' | 'object' | 'story' | 'relationship'
  from: CharacterId
  to: CharacterId
  value?: string
  text?: string
  effects?: Effect[]
  memory?: { fact: FactId; belief?: Belief }
}
```

### 9.2 Situations on a scene

A situation is a decision point inside an arc, contract or mission. It is authored as an
optional block on the dialogue that stages it, so its routes name real choices rather than
a parallel list (ADR-0044).

```ts
type SituationDef = {
  anchor: { arc: ArcId; beat: BeatId } | { contract: ContractId }
  kind: 'deferrable' | 'time-critical'
  deadline?: { when: GameDate; consequence: string } // required when time-critical
  exit: { node: string; choice: string; returnTo?: string; trace?: string }
  routes: SituationRoute[]
  preparation: { family: SituationFamily; path: string }[]
}

type SituationRoute = {
  node: string
  choice: string
  family: 'silver' | 'speech' | 'knowledge' | 'craft' | 'force' | 'providence'
  reads: string
  cost: string
  consequence?: string
}
```

Every route and the exit must name a choice that exists in the dialogue. A time-critical
situation must state its deadline and consequence before the player can leave. Deferral is
recorded by the scene's ordinary flags or journal entries, and the situation beat stays
current until its authored ending condition holds; there is no situation state in the save
and no route meter.

Generation `from` dates must move forward and generations are numbered `1..n`; inheritance
moves only from an earlier generation to a later one and applies once per person. Every
member must name a declared character, and a character's `family` must agree with the
family that lists them. See ADR-0025 for recognition, and `NARRATIVE_SYSTEMS.md` §5, §7.

## 10. Factions and institutions

```ts
type FactionDef = {
  id: FactionId
  type: 'court' | 'temple' | 'household' | 'guild' | 'army' | 'cult' | 'community'
  interests: string[]
  ideology?: { id: string; text: string }
  goals?: { id: string; text: string }[]
  resources?: { id: string; text: string }[]
  hierarchy?: { id: string; name: string; authority?: string }[]
  members?: CharacterId[]
  territory?: DestinationId[]
  relationships?: FactionRelationship[]
  obligations?: FactionObligationSeed[]
  conflicts?: { faction: FactionId; goal: string; text?: string }[]
  symbols?: { id: string; text: string }[]
  rituals?: { id: string; text: string }[]
  phaseStates?: { phase: PhaseId; note?: string }[]
  parent?: FactionId
  currents?: FactionId[] // internal tendencies, not monoliths
  provenance: Provenance
}

type FactionObligationSeed = {
  id: string
  counterpart: { kind: 'faction' | 'character'; id: string }
  direction: 'owes' | 'owed'
  kind: 'duty' | 'debt' | 'favour'
  text: string
  dueInDays?: number
}
```

Faction state records trust, favour, obligation, standing, suspicion and phase. The five
player-facing dimensions are unchanged. Institutional obligations are not personal
promises: `narrative.obligations` records a debtor and creditor that may each be a faction
or a character, plus a due day and status (ADR-0026). An authored `obligations` entry seeds
that ledger once at the start of a run.

Factions are not monolithic: `currents` lets a court contain a rival faction, a temple
contain a reform movement, or a merchant house contain a cadet branch. A current names the
containing faction as its `parent`, and the parent lists the current; cycles are rejected.
A conflict names another faction's authored goal. It is a report, never an automatic war
or a standing change.

A place or a route may carry authored `gates`: one condition, one refusal sentence, and an
action or a fee only where it needs them. A shut gate filters the action it closes and says
why; it never changes standing, starts a war or moves anyone. A toll is the one gate with a
price, charged once with the fare. A pass in `narrative.passes` is a right the traveller
carries, not a debt: a checkpoint reads it, and it stays apart from promises and
institutional obligations (ADR-0027).

### 10.1 Contracts

A contract is a player-facing record beside promises and obligations (ADR-0037). It never
widens `ObligationParty` and it is not a personal promise: the issuer may be a faction or a
character, the traveller is always a party, and the goal can name goods, an escorted
person, a letter or a buyer.

```ts
type ContractDef = {
  id: ContractId
  name: string
  issuer: { kind: 'faction' | 'character'; id: FactionId | CharacterId }
  kind: 'delivery' | 'procurement' | 'escort' | 'letter' | 'find-buyer'
  summary: string
  goal:
    | {
        goods: { item: GoodId; quantity: number }[]
        destination: DestinationId
        recipient: CharacterId
      }
    | { character: CharacterId; destination: DestinationId }
    | { pass: PassId; recipient: CharacterId; destination: DestinationId }
    | {
        goods: { item: GoodId; quantity: number }[]
        buyer: CharacterId
        destination: DestinationId
      }
  terms: {
    when?: Condition
    reward: number
    deadlineDays: number
    penalty?: number
  }[]
  onAccept?: Effect[]
  onComplete?: Effect[]
  onFail?: Effect[]
  provenance: Provenance
}

type ContractState = {
  contract: ContractId
  status: 'open' | 'completed' | 'failed' | 'abandoned'
  acceptedDay: Day
  dueDay: Day
  reward: number // snapshotted at acceptance
  penalty?: number // snapshotted at acceptance
  closedDay?: Day
}
```

The first term whose `when` holds is snapshotted; the last term must be unconditional.
Acceptance applies `onAccept`, records the due day and emits `ContractAccepted`. Completion
verifies the goal at the recipient, consumes ordinary cargo, revokes a delivered pass or
moves an escorted character, pays the reward once and emits `ContractCompleted`. Expiry or
abandonment applies the penalty once (clamped at zero) and `onFail`, then emits
`ContractFailed`. Turn-ins are authored scenes: the engine does not watch market sales.

## 11. Culture, language, religion, and works

## 11. Culture, language, religion, and works

### 11.1 Culture

A culture profile is not a costume or an ethnic essence. It is an authored, local,
historical interpretation that can overlap with others and change by phase.

```ts
type CultureDef = {
  id: CultureId
  name: string
  names?: {
    order: 'given-first' | 'theophoric-first'
    elements: string[]
    theophoric: string[]
    pattern: string
    exceptions: { character: CharacterId; reason: string }[]
  }
  address?: {
    id: string
    audience: 'stranger' | 'guest' | 'superior' | 'peer' | 'household'
    text: string
    register: 'plain' | 'formal' | 'familiar'
  }[]
  kinship?: LabeledNote[]
  hospitality?: LabeledNote[]
  taboos?: LabeledNote[]
  purity?: LabeledNote[]
  dress?: LabeledNote[]
  food?: LabeledNote[]
  bodyLanguage?: LabeledNote[]
  law?: LabeledNote[]
  materialCulture?: LabeledNote[]
  currencyConventions?: LabeledNote[]
  festivals?: ObservanceId[]
  art?: CulturalWorkId[]
  music?: CulturalWorkId[]
  literature?: CulturalWorkId[]
  religions?: ReligionId[]
  provenance: Provenance
}
```

A `LabeledNote` is `{ id, text }`: one authored statement with a stable id, so a review can
cite it and a later phase can supersede it. Address forms are chosen, not generated
(ADR-0028). The scene shows only the **guest** form, and only when the traveller is actually
received (the speaker's regard at trust 2, or `knack.customs`); a stranger gets no form
above a beat, and the three greetings live in the customs knack's own text instead.
`addressFor` still resolves every audience, with `plain` as the fallback when a culture
authored no form for it.

Destinations and characters reference cultures; they do not copy them. A city can contain
several cultures, and a character can move between them.

### 11.2 Language

Languages define family, script, related languages, mutual intelligibility, per-language
XP thresholds, and learning sources. The stored record is study only; comprehension is
derived at read time (ADR-0034).

```ts
type LanguageDef = {
  id: LanguageId
  name: string
  family?: string
  script?: string
  trade?: boolean
  related?: { language: LanguageId; intelligibility: number }[] // 0–1, symmetric
  thresholds?: { basic: number; conversational: number; fluent: number; deep: number }
  learning?: { exposure: { xpPerDay: number; cap: number } }
}
```

A related edge at 0.75+ keeps the related tier, 0.41–0.74 drops one, 0.40 or below drops
two, and never exceeds the language it was learned from. `languageAtLeast`, haggling, the
`textByLanguage` variant and the Languages screen all read `comprehensionFor`. Exposure
XP is stored in `player.languageExposure` only as the spent allowance against the cap.

Interpreters are recurring characters with `interpreter.pairs`, a fee and a note. The
scene that mediates is authored: the fee is a choice, and every omission or softening is
written prose. A pair declares `from` (the language spoken) and `to` (the language rendered
for the traveller).

### 11.3 Religion and cult

Religion is local and plural. A power belongs to one religion and lives inside it;
there is no shared pantheon and no top-level power entity (ADR-0028).

```ts
type PowerDef = {
  id: string
  name: string
  epithets?: string[]
  domains: string[]
  character: string
  provenance: Provenance
}

type ReligionDef = {
  id: ReligionId
  name: string
  culture: CultureId
  powers: PowerDef[]
  practices?: LabeledNote[]
  festivals?: ObservanceId[]
  sacredPlaces?: PlaceId[]
  clergy?: { role: string; who?: CharacterId }[]
  texts?: CulturalWorkId[]
  taboos?: LabeledNote[]
  secrecy: 'open' | 'reserved' | 'hidden'
  disagreement?: LabeledNote[]
  provenance: Provenance
}

type CultDef = {
  id: CultId
  name: string
  religion: ReligionId
  place: PlaceId
  powers: string[] // a subset of that religion's powers
  practices?: LabeledNote[]
  offerings?: LabeledNote[]
  secrecy?: 'open' | 'reserved' | 'hidden'
  provenance: Provenance
}
```

The registry rejects a power id declared by two religions, a cult power that does not
belong to its religion, and a sacred or cult place that no destination holds. Knowing a
power is a reading record, never a modifier: `knowledge.powers[]` grows by `learnPower`
and nothing else changes.

### 11.4 Cultural works

Songs, poems, inscriptions, myths, motifs, and performance traditions are entities, not
decorative strings:

```ts
type CulturalWorkDef = {
  id: CulturalWorkId
  kind: 'song' | 'poem' | 'inscription' | 'myth' | 'motif' | 'performance'
  culture: CultureId
  language: LanguageId
  medium: string
  variants: WorkVariant[]
  knowledge: KnowledgeRef[]
  performanceContext?: string
  provenance: Provenance
}
```

A work can carry a memory of the player, a faction's propaganda, a family's grief, or a
false story about the protagonist. It can be learned, misquoted, translated, or lost.

`knowledge.works[workId] = { learnedDay, variant, misquoted? }` remembers which variant
was heard, because the temple's wording and the palace's cut are different authored texts
(ADR-0028). A correct re-hearing of the same variant may clear `misquoted`; a different
variant never rewrites the record silently.

`knowledge.prices[destination][item] = { price, day, source, reliability }` is a price the
traveller was told — by a broker, or by a driver just back from the road — for a market
they have not stood in (ADR-0051). It is knowledge, never market truth: the record keeps
the day of the telling and what the teller was worth, and a market the traveller has
stood in always answers over a claim about it.

## 12. Economy, objects, and transport

- **Goods** have categories, substitutes, weight, fragility, perishability, and tags. A
  substitute is directional: another stall may take this good in place of one it lists, at
  an authored share of that good's selling price. `fragile` cargo is lost before the rest;
  `perishable` declares `keepsDays` but has no spoil clock yet (ADR-0036).
- **Currency** is a unit of account, not a purse. A `CurrencyDef` names the basis, units,
  local acceptance and weighing conventions, and a destination references one. The player
  reads **shekels** for money and **minas** for cargo; the stored numbers stay abstract
  integers, `src/ui/units.ts` names them, and every price stays on one silver ledger
  (ADR-0009, ADR-0035). There is no coinage in this period.
- **Markets** are authored bands, in one fixed order: `basePrice` × destination modifier ×
  local state × region phase × season × observance × event consequence, then haggling and
  the sell share, with one rounding (ADR-0036). No full economic simulation, and stock is
  what is on offer today rather than a depleted reserve.
- **A market row may carry `when`**, a condition like any other: a region phase, a faction's
  phase or a local event can remove the good from the view and from every quote. Local
  events close rows through the existing `availabilityDelta`.
- **A regional economy** (`RegionalEconomyDef`, referenced by a region) declares what the
  region produces and consumes and the band each good's base price should sit in. It adds
  no multiplier; the registry checks every authored `basePrice` inside its band.
- **`pnpm economy:audit`** reports same-day margins per unit, per weight and per route day
  against a documented ceiling. It is a read-only tuning report, not a gate.
- **Contracts** are promises with deadlines, parties, and failure states.
- **Transport** has schedules, capacity, cost, reliability, and owners.
- **Objects** have a holder, a location, a condition, and a knowledge path. A seal, letter,
  token, or relic must not be in two places at once. `ObjectDef` authors one starting
  placement; `world.objects` stores only movement away from it. `knowledge.objects` records
  what the traveller has seen or been told, never world truth (ADR-0043). An object is not
  cargo: it has no weight and no price. A letter may grant an ordinary pass, but the pass
  remains a separate right.
- **Synthetic fixtures are not canon.** A pack under `src/content/__fixtures__/packs/` may
  prove the general model with a different culture, language family and faction structure;
  it is never declared in a shipped manifest, map or route.

## 13. Knowledge, rumor, and deeds

Three stores, never conflated:

1. **Facts** — objective, time-bound assertions from events.
2. **Player knowledge** — what the protagonist learned, from whom, with what reliability,
   and what they believe.
3. **Character memory** — coarse beliefs for characters who matter.

A rumor is a knowledge delivery with delay, distortion, and a source. It is presented as
reported speech, never as narration. A correction is an authored event or scene, not an
automatic overwrite.

`DeedRecord` connects the player's actions to knowledge: who witnessed it, who heard about
it, and what it changed. The journal, index, map, and dialogue read the knowledge store.

## 14. Ownership and storage

| Data                          | Definition      | Saved state                                       | Derived                            | Notes                             |
| ----------------------------- | --------------- | ------------------------------------------------- | ---------------------------------- | --------------------------------- |
| Region                        | yes             | phase, control, deltas                            | summary, conditions                | phases are authored               |
| Destination                   | yes             | phase, delta, control, damage                     | current market, cast, places       | display state never saved         |
| Route                         | yes             | state, closures, known conditions                 | duration, risk, modes              | route state is authored by events |
| Character                     | yes             | status, location, fame, position, memory          | presence, dialogue eligibility     | itinerary is definition           |
| Arc                           | yes             | current beat, flags, stranded                     | available beats                    | off-screen resolution allowed     |
| Faction                       | yes             | standing, control, obligations                    | access, permissions                | internal currents exist           |
| Culture / language / religion | yes             | local phase only                                  | address, comprehension, observance | shared, referenced                |
| Player                        | background only | identity, resources, deeds, reputation, knowledge | journal, map, index                | no `isDivine`                     |
| Fact                          | no              | asserted facts                                    | truth queries                      | source event required             |
| Knowledge                     | no              | entries, rumors, beliefs                          | read models                        | never leaks truth                 |

Rules:

- Untouched regions derive from the timeline. Only deltas are saved.
- A derived value in a save is a bug, not an optimization.
- A state change has a source event or an authored initial condition.
- Content versions are recorded for diagnosis; save versions are migrated.
- Saves are small because the world is authored, not simulated.

## 15. Modeling rules

1. **Reference, do not copy.** A city references a culture, climate, language, and economy
   profile. It does not contain private duplicates.
2. **Model only what a system reads or a player experiences.** Data with no reader is
   clutter. Add it when a scene, check, or view needs it.
3. **Prefer phase variants to duplicate entities.** A city that changes is one destination
   with phase states, not three unrelated cities.
4. **Every mutable fact has a source.** Events, not vibes, change state.
5. **Every derived value has a pure function.** If it cannot be derived, it is state.
6. **Every player-facing assertion has a knowledge path.** Truth existing is not enough.
7. **Every local exception has a reason and provenance.** Difference is authored.
8. **Culture is plural and historical.** Avoid bounded ethnic essences, modern national
   identities, and universal pantheons.
9. **No logic in content.** Conditions and effects only. If the DSL cannot express it, the
   DSL is extended with tests.
10. **No simulation of history.** We simulate consequences of authored events, not
    famines, wars, or migrations from variables.
11. **No hidden global mood.** Conditions are regional and local; `DayContext` is derived.
12. **No unmodeled entity in shipped prose.** If a scene names a place, person, work, or
    object that matters, it has an ID or is explicitly ambient.

## 16. Anti-patterns

| Anti-pattern                 | Why it fails                          | Correct shape                               |
| ---------------------------- | ------------------------------------- | ------------------------------------------- |
| City as a bag of strings     | Cannot validate, translate, or evolve | Composition of referenced profiles          |
| Route as a bare edge         | The journey has no places or life     | Corridor with waypoints and pools           |
| One global fame score        | Nobody is famous everywhere           | Fame keyed by region/faction/stratum        |
| Allegiance as a team color   | People have conflicting ties          | Ties + obligations + fear + interest        |
| Faction as a monolith        | Courts and temples have currents      | Sub-factions and internal tendencies        |
| Culture as costume           | Essentialist and unhistorical         | Local, plural, phase-aware profile          |
| Date as world mood           | Erases regional difference            | Derived `DayContext` per region             |
| Character as quest dispenser | No life beyond the player             | Wants, fears, position, itinerary, memory   |
| Arc as a linear script       | Cannot survive absence or death       | Graph with branches, failure, successor     |
| Storing derived state        | Saves rot and patches fail            | Derive from definition + state + date       |
| Rumor as narration           | Destroys truth/knowledge split        | Reported speech with source and reliability |
| `isDivine`                   | Resolves the mystery                  | Interpretations, claims, ambiguity          |

## 17. New entity checklist

- [ ] `id`, `kind`, `pack`, `contentVersion`, `provenance`.
- [ ] Definition fields and a clear owner system.
- [ ] State fields, if it can change.
- [ ] Derived view, if the UI or simulation needs one.
- [ ] Knowledge path, if the player can learn it.
- [ ] References resolve; no copied shared data.
- [ ] Phase and date validity.
- [ ] Local exceptions have reasons.
- [ ] At least one test or scenario reaches it.
- [ ] Coverage and continuity reports know about it.
- [ ] Player-visible text is localisable.
- [ ] Historical claims are tagged and sourced.

## 18. Milestone mapping

| Milestone | Data model work                                                          |
| --------- | ------------------------------------------------------------------------ |
| M1        | Envelope, `GameState`, calendar, RNG, save version                       |
| M2        | Player, destination, route, character, market, dialogue basics           |
| M5        | Full time model, phases, `DayContext`, facts, propagation, rumors        |
| M6        | Characters, fame, position, reaction rules, arcs, lineages, memory       |
| M7        | Culture, language, religion, cultural works, factions, economy, currency |
| M8        | Studio inspection, coverage, continuity, data-completeness checks        |
| M9–M14    | Region packs: destinations, routes, waypoints, cast, factions, works     |
| M15–M17   | Fates, migrations, descendants, inherited objects and stories            |
| M18–M19   | Localisation, asset manifests, save compatibility                        |

The slice implements a subset. It must use the same shape, so scale work is extension,
not replacement.

## Appendix A — Phase 0 reconciliations (adopted in M1)

These were the seven conflicts between the design documents and the engine. Each is now
the implemented behavior; the documents and the code agree.

1. **Relationship dimensions.** `relationship` and `factionStanding` atoms take an optional
   `dimension`. Defaults: `trust` for people, `standing` for factions. Dimensions are
   `trust, affection, obligation, fear, respect` and `trust, favor, obligation, standing,
suspicion`. Values clamp to `[-5, 5]` and a clamp emits `EffectClamped`.
2. **Deeds.** A `deed` effect records `{id, kind, subject, witnesses, consequence}` with the
   day and place. `flag` remains small local state; deeds are the record of what was seen
   and what it changed.
3. **Knowledge write path.** A `knowledge` effect writes `{fact, source, reliability,
belief}` into `knowledge.entries`. Player-facing models read only knowledge, never the
   world (ADR-0004).
4. **RNG streams.** Seven named streams: `market`, `encounters`, `travel`, `hazard`,
   `flavour`, `narrative`, `tests`. Each is seeded by hashing `${seed}:${stream}`, so adding a stream
   never shifts another stream's sequence.
5. **BCE arithmetic.** One month table (twelve 30-day months plus five epagomenal days),
   `dateToDay`/`dayToDate`, and comparisons on the day counter — never on the display year.
6. **`save`/`load` are not commands.** They live in `src/engine/save`; `serialize` takes an
   injected `savedAt`, because the engine has no clock.
7. **Screens and tooling.** The screen list includes language and faction overviews. The
   scenario format uses `narrative.characterStates.<id>.status` paths and numeric choice
   indices.

Two additions came out of implementation and are recorded here rather than in a new ADR:

- **`onArrival` on a destination.** Arrival scenes are authored, not random: `newGame` and
  `arrive()` fire the destination's `onArrival` event when it is eligible, and the event's
  `once` cooldown lives with every other storylet's. See ADR-0007.
- **`dialogueByDestination` on a character.** A traveler who is met in two places gets a
  different conversation in each; `talkTo` prefers the current destination's graph.
