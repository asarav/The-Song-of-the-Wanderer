# Narrative systems: characters, arcs, lineages, storylets

How people and stories persist across a 300-year game.

Companion to `WORLD_MODEL.md`. Implementation lands in M6; M1–M4 must not contradict it.

## 1. Principles

1. **Characters are not content dispensers.** They have work, households, beliefs, and
   problems that exist before the player arrives.
2. **Time is visible in people.** They age, change status, move, marry, fail, die, and
   are remembered by descendants.
3. **Recurrence must be earned.** Every reappearance has a travel route, a reason, and a
   date that fits.
4. **Arcs are authored, not emergent.** We schedule and gate beats; we do not simulate
   lives.
5. **The player's absence matters.** Characters and arcs continue or decay when the
   player is elsewhere; the world does not wait at the edge of the screen.
6. **Memory is selective.** The journal, character index, and dialogue reflect what the
   protagonist knows, not the world's truth.

## 2. Character model

### 2.1 Definition (authored)

```ts
type CharacterDef = {
  id: CharacterId // char.<home>.<slug>
  name: string
  pronunciation?: string
  pronouns: PronounSet
  culture: CultureId
  languages: LanguageId[]
  home: DestinationId
  tier: 'major' | 'recurring' | 'local' | 'ambient'
  roles: RoleId[] // merchant, scribe, priestess, smith...
  household?: FamilyId
  position: { role: RoleId; rank?: RankId; institution?: FactionId }
  allegiances: AllegianceRef[]
  fame: Record<FameKey, number> // region / faction / social stratum
  wants: string[]
  fears: string[]
  contradiction: string
  worldview: WorldviewRef
  brief: DossierRef // docs/design/characters/<id>.md
  appearance: AppearanceRef
  voice: VoiceRef
  itinerary: ItineraryEntry[]
  arcs: ArcId[]
  knowledge: KnownFactRef[] // what they know at introduction
  relationships: InitialRelationship[]
  reactionRules: ReactionRule[]
  provenance: Provenance
}
```

### 2.2 Runtime (saved)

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
  flags: Record<string, boolean | number | string>
  lastSeenByPlayer?: { day: Day; location: DestinationId }
  nameUsedByPlayer?: string[] // local names and titles the player knows
  memory: CharacterMemory // what they believe about the player
}
```

### 2.3 Tiers and budget

| Tier      | Count per region | Appearance budget        | Requirements                                                     |
| --------- | ---------------- | ------------------------ | ---------------------------------------------------------------- |
| Major     | 3–5              | 3+ scenes across 2+ acts | Arc with ≥1 resolution; family or household; possible descendant |
| Recurring | 8–15             | 2–4 appearances          | Reason to travel; one relationship arc                           |
| Local     | 20–40            | 1–2 scenes               | Daily life, one want, one piece of knowledge                     |
| Ambient   | pooled           | 1 scene                  | Role, voice, one detail; no arc                                  |

The cast budget is a design constraint, not a target. Coverage tooling reports characters
used once and never again, and characters used so often they become a tour guide.

### 2.4 Position, fame, and allegiance

A character's social data is not one role string:

- **Position** — household head, temple scribe, harbor official, guest, exile. It can
  change by phase or event.
- **Fame** — keyed by region, faction, and social stratum. A person can be famous in one
  city, unknown in the next, and notorious to one institution.
- **Allegiance** — a set of ties and obligations, not a team color. Loyalty to a
  household, a debt to a temple, fear of a court, and affection for the player can coexist.
- **Worldview** — values, prejudices, taboos, and what they think is wrong with the world.
  It conditions dialogue and reactions.

### 2.5 Reaction rules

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
and the local `DayContext`. It may not improvise a response outside the authored
vocabulary. The canonical entity shapes are in `DATA_MODEL.md` §8.

## 3. Schedules, itineraries, and movement

A character's location is data, not improvisation.

```ts
type ItineraryEntry = {
  from: Day
  to?: Day
  location: DestinationId | 'at-sea' | 'on-road'
  reason: 'resident' | 'trade' | 'family' | 'exile' | 'pilgrimage' | 'posting' | 'captivity'
  route?: RouteId
  conditions?: Condition
}
```

Rules:

- Residents have a default entry covering their home phase; visitors have explicit
  entries.
- Any move between destinations must be reachable by a route in the time available. The
  recurrence auditor checks this.
- When the player arrives somewhere, eligible characters are those whose current
  itinerary places them there and whose status permits presence.
- A character may be `travelling`: visible on a route encounter if the player is on the
  same route in the same window.
- Displacement is authored: a migration record moves a household, not a teleport.
- No character follows the player without an authored reason tied to trade, patronage,
  family, or mission.

## 4. Arcs

### 4.1 Definition

```ts
type ArcDef = {
  id: ArcId
  owner: CharacterId | FamilyId
  title: string
  premise: string
  stakes: string
  beats: BeatDef[]
  branches: BranchDef[]
  resolutionStates: ResolutionState[] // at least one must be reachable
  failureStates: ResolutionState[] // at least one authored failure
  successor?: { character?: CharacterId; family?: FamilyId; apprentice?: CharacterId }
  provenance: Provenance
}

type BeatDef = {
  id: BeatId
  title?: string // what the player reads in Stories, never the id
  scene: SceneId
  conditions: Condition
  window?: { from: Day; to?: Day }
  priority: number
  optional: boolean
  once: boolean
  effects: Effect[]
  consequences: { onChoice: Record<ChoiceId, Effect[]> }
  next?: BeatId | BeatId[]
  cooldownDays?: number
}
```

The state shape (`ArcState`: arc, owner, current beat, flags, last advanced, visibility,
stranded) is defined once in [`docs/DATA_MODEL.md`](DATA_MODEL.md) §9, which owns the
entity shapes. This file does not repeat it.

The definition says what can happen next; the state says where the arc is, who owns it, and
whether it has stalled. A beat can resolve off-screen and arrive later as a letter, rumor,
changed status, or inherited obligation.

`flags['thread.known']` is reserved: it is set when a beat is presented, including a
direct dialogue handoff. The Thread ledger reads it so an arc opened offscreen at world
start is not shown before the player has seen it; a known owner is the older-save fallback.

### 4.2 Director

The arc director runs on time advance, arrival, and after major events:

1. Collect beats whose conditions and windows are satisfied.
2. Exclude beats whose owner is dead, missing, or elsewhere without a plausible scene.
3. Exclude beats in cooldown; enforce one beat per character per day.
4. Do not interrupt an active scene; queue until the player is free.
5. Select by priority, then authored order, then seeded tie-break.
6. Apply effects; route choices; schedule follow-ups.
7. If an arc has no reachable resolution left, mark it `stranded` and surface it in the
   coverage report — never leave it silently open.

Arcs do not require the player. A beat may resolve off-screen and be reported later
through a letter, a rumor, or a changed character state. The player learns what happened
through the knowledge model.

### 4.3 Branching

Branches are authored, not generated:

- **Choice branches** — the player's decision changes the next beat.
- **Presence branches** — whether the player was there at all.
- **Timing branches** — arriving before/after a window.
- **Relationship branches** — trust bands, not raw numbers.
- **World branches** — phase or local state.
- **Failure branches** — the arc can end badly, unresolved, or with someone else carrying
  it forward.

Every major arc must have at least one path that does not depend on the player, so a run
that misses it still produces a coherent world.

### 4.4 Successors

When an arc's owner dies or disappears, the arc may transfer to:

- a descendant with inherited stakes,
- an apprentice or colleague,
- a rival who now carries the obligation,
- a community or institution.

Successor transfer is authored in the arc definition. It is how family stories survive
time jumps without resurrecting characters.

## 5. Lineages and generations

Families make centuries legible.

```ts
type FamilyDef = {
  id: FamilyId
  name: string
  home: DestinationId
  generations: Generation[] // { index, members, from?, notes? }
  inheritance: InheritanceRule[]
  provenance: Provenance
}
```

Inheritance rules cover:

- a name or house name,
- a trade or workshop,
- a debt or obligation,
- an object (token, seal, letter, tool),
- a story about the protagonist,
- a relationship band with the player (usually reduced and reframed).

Generation rules:

- Descendants are authored, not generated, for anything that appears on screen.
- On a long time jump, the engine advances family generations and applies inheritance;
  authored descendants become eligible.
- A descendant may recognize the protagonist through a story, object, or family account —
  never through unexplained recognition.
- Intermarriage, adoption, and household membership are authored; no procedural family
  trees.

**Implemented** (`narrative/families.ts`, `families/`): `advanceGenerations` runs at new game
and on every time advance (day, rest, work, arrival). A generation whose `from` has
arrived marks each member's runtime flags (`family.generation`), applies each
`InheritanceRule` once (marker `inherited.<ruleId>`; the value also lands in
`inherited.name` / `.trade` / `.object`), writes the rule's `memory` fact into the heir's
beliefs, and emits `GenerationActivated` / `InheritanceApplied`. A character with `born` is
nobody before that day: `isBorn` gates presence queries, and the director will not present
an unborn owner. The slice has three authored households — the Cypriot smithy (two
generations), Amnit's household and Shipti's household — and no generated tree.

## 6. Recurrence and the auditor

Recurrence is an authored itinerary plus a feasibility check.

The recurrence auditor (M6, surfaced in M8) fails when:

- a character appears at a destination with no route and insufficient time since their
  last known location,
- a character appears while dead, missing, imprisoned, or displaced with no authored
  reason,
- a character appears in two places in the same window,
- a character's age is impossible for the date,
- a descendant appears before their birth window,
- a reappearance has no authored reason tag.

It also reports soft problems:

- the same character appears more than four times without an arc,
- a major character has no appearance after their introduction,
- an arc has no resolution reachable from any save state.

**Implemented** (`narrative/audit.ts`, surfaced by `pnpm narrative:check`): a character's
runtime location must be its home, an authored itinerary stop, or a stop its last movement
reachable by an authored route within the days that passed; a dead, missing or unborn
character cannot be somewhere present; two runtime locations cannot claim the same
character on the same day; an age that disagrees with `born` is reported. The soft pass
reports an owner with more than four appearances and no arc, an introduction with no later
appearance, and an arc whose current beat is stranded.

## 7. Recognition and names

Recognition is a rule, not a mood:

```ts
type RecognitionRule = {
  // nested on CharacterDef.recognitionRules
  id: RecognitionId
  basis: 'met-before' | 'family-story' | 'token' | 'name' | 'resemblance' | 'ritual'
  via?: { fact?: FactId; item?: ItemId }
  minYearsSinceMeeting?: number
  requires?: Condition
  outcome: 'recognises-person' | 'recognises-name' | 'mistakes-identity' | 'claims-divine'
  ambiguity?: string // required for claims-divine (ADR-0025)
  effects?: Effect[]
  memory?: { fact: FactId; belief?: Belief }
}
```

Rules:

- Every recognition has a basis the player can eventually understand.
- A recognition may be wrong. Characters can mistake the protagonist for a figure from a
  story, a relative, or a god.
- No recognition confirms divinity. `claims-divine` is a character's claim, not a fact.
- The protagonist's local names are tracked per region in `nameUsedByPlayer`; using the
  right name changes dialogue, never gates the main path.
- Descendant recognition uses family stories and objects, not face memory.

**One name, one person.** Two characters may not answer to the same display name. A
numbered name (`II`, `III`, `IV`) is allowed only for a documented line of descent: the
same family, born after the ancestor, numbered in birth order. `narrative:check` fails a
duplicate without a numeral, a numeral with no ancestor, a numeral out of order or one
whose family link is missing, so the People list never shows one name twice. A different
person in another town is a different name, not a second take on the same one.

**A person belongs to a place.** Every character declares a `culture`, and that culture
must be one its home destination lists under `cultures`. The town's first listed culture
must hold at least three residents in four: a harbor or a garrison may keep a minority
from elsewhere — Kadesh keeps its Hittite officer — but a close-knit town is not a crowd
of strangers. Names are checked against the culture's name stock, and appearance briefs
name that region's garment construction, hair and beard convention; whether the painted
face belongs to the place is judged in the art review against `docs/ASSETS.md` §2.11.

**Implemented** (`narrative/recognition.ts`, ADR-0025): `recognise` runs at new game and
on arrival. `met-before` needs a `metDay` and honours `minYearsSinceMeeting`;
`family-story` and `token` need the fact or item named in `via`; `claims-divine` without an
`ambiguity` note is a validation error. A rule fires once per character (flag
`recognised.<ruleId>`), writes its `memory` into that character, applies its effects, and
emits `CharacterRecognised`. Local names live in `player.identity.localNames` per region
and are set by the `localName` effect; `knownAs` and `nameUsedByPlayer` let a scene read
the name a region uses without exposing world truth.

## 8. Storylets and ambient life

Storylets keep the world inhabited between major beats.

```ts
type StoryletDef = EventDef & {
  kind: 'storylet'
  pool: 'arrival' | 'market' | 'harbor' | 'road' | 'temple' | 'evening'
  tags: string[] // 'food', 'music', 'rumour', 'craft', 'grief'...
  cooldownDays: number
  priority: number
}
```

A storylet is an event, not a parallel entity: it uses the event envelope, so its effects,
conditions and provenance are validated by the same gates. It may not carry `major` and may
not change `destinationState`, `migration`, `characterStatus`, `arc` or `advanceTime`
(`STORYLET_FORBIDDEN_EFFECTS`).

Rules:

- Storylets never change regional phase, faction control, or major character status.
- They may add local color, a small relationship change, a rumor, a recipe, a song, a
  story, or a minor favor.
- Pools are tagged so the director can avoid repeating the same tone three times in a row.
- Each destination should have pools for arrival, market, harbor/road, temple, and
  evening. Quiet vignettes are first-class storylets, not filler.
- A storylet may plant a seed for a later arc, but the payoff is a separate authored
  event.

**Implemented** (`narrative/storylets.ts`): every destination fills the five local pools
(arrival, market, harbor, temple, evening); a route's `encounters` supply the road pool. The
director draws only from pools where the traveller stands, skips a storylet on cooldown
(`storyletCooldowns`), prefers a tag not used in the last two draws, and never presents the
same storylet twice in a row when a fresh one is eligible. `evt.ugarit.yada-archive` is a
temple storylet with `archive`/`craft` tags; `pnpm content:lint` reports 0 warnings now that
it is pooled and reachable.

## 9. Relationships

Keep dimensions small and legible:

| Dimension  | Meaning                           | Shown as          |
| ---------- | --------------------------------- | ----------------- |
| trust      | Will they believe or rely on you? | narrative bands   |
| affection  | Do they like you?                 | narrative bands   |
| obligation | What do they owe or expect?       | explicit promises |
| fear       | Are they afraid of you?           | narrative bands   |
| respect    | Do they value your judgment?      | narrative bands   |

Rules:

- Faction standing is separate from personal relationships (`WORLD_MODEL.md` §8).
- Promises and debts are explicit records with due dates, not hidden numbers.
- Institutional obligations are a separate ledger (`narrative.obligations`) because
  either side may be a faction or a character (ADR-0026). They do not rewrite a personal
  promise, and a faction dimension named `obligation` is not a substitute for a record.
- A carried right is its own record (`narrative.passes`): a letter, seal, token or permit
  with an issuer and a grant day. It opens a gate; it is not a promise, a debt or cargo
  (ADR-0027).
- Decay is authored, not automatic: absence can cool a friendship only where a scene or
  event says so.
- Betrayal and forgiveness are events, not a meter crossing a threshold.

## 10. Character knowledge

Each character has a coarse belief model:

```ts
type CharacterMemory = {
  knows: FactId[] // facts they have heard of
  believes: Record<FactId, 'believed' | 'doubted' | 'disbelieved'>
  aboutPlayer?: { regard?: string; deeds?: string[] }
}
```

It is written by `knowledge` effects, by a beat's `memory`, by a recognition rule, by a
reaction's `memory`, and by `shareEventKnowledge` when the traveller witnesses something a
present character also sees. A belief is not truth: `characterBelieves` reads the
character's own record, and an authored `doubted` stays doubted however often the truth is
asserted.

Use it for:

- dialogue conditions ("she has heard you helped the refugees"),
- rumors (a character repeats what they believe, not the truth),
- recognition and suspicion,
- faction reactions through their members.

Do not simulate every NPC's knowledge exhaustively. Author it for characters who matter
and use regional defaults for the rest.

## 11. Journal, index, and codex

- **Journal** — the protagonist's voice; may be incomplete, uncertain, or wrong. Entries
  are authored or generated from consequences, never auto-summarised from state.
- **Character index** — derived from player knowledge: last seen, known relationships,
  shared events, current status if known, rumors. Never reveals unlearned facts.
- **Map** — known, rumored, and inaccessible destinations; route status only as known.
- **Codex** — optional context, short, phase-appropriate; never resolves deliberate
  ambiguity.

All four are read models over knowledge, not over world truth.

## 12. Continuity and narrative QA

The continuity checker (M8) enforces:

- no dead or missing character speaks or acts,
- no character in two places at once,
- ages consistent with dates,
- no scene before its prerequisites,
- no route used while closed or unknown,
- no language-dependent line above the player's _derived_ comprehension (own tier plus
  related languages at their reduced band, ADR-0034);
- no interpreter fee or omission that the scene does not state, and no interpreter pair
  naming a language the registry does not hold;
- no arc left stranded without an authored failure state,
- no descendant before their birth window,
- no object in two places,
- no fact contradicted without an authored revision event.

Narrative QA also covers:

- cast heat (who is overused, who is orphaned),
- regional representation (ordinary life, not only elites),
- mystery discipline (no confirmation of divinity),
- tone (no grimdark drift, no exoticism),
- prose lint (anachronisms, repetition, readability).

## 13. Worked example: Amnit of Ugarit

A recurring merchant in the slice, extended across the full game.

| Phase           | Amnit                                                                                                                                                                        |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prologue (1230) | Mid-sized household; grain and oil contracts; wary of palace officials. Meets the player over a disputed cargo weight.                                                       |
| Act I (1220s)   | Profits from coastal trade; introduces the player to a Cypriot copper buyer. Arc beat: whether to take a risky open-water contract.                                          |
| Act II (1205)   | Grain prices rise; a palace requisition ruins a contract. Player can lend money, find a new buyer, or advise her to leave.                                                   |
| Act III (1190s) | If helped: family flees to Cyprus with goods and a letter of introduction. If not: household splits; son stays, daughter leaves with nothing.                                |
| Act IV (1130)   | If helped: her granddaughter runs a workshop in Cyprus and knows the player's local name from a family story. If not: a descendant is a harbor laborer who resents the name. |
| Act V (1040)    | A family account of "the one who came before the ships stopped" appears in a Cypriot song. The player may correct or preserve it.                                            |

This is the shape every major arc should take: a personal stake, a decision, a delayed
consequence, a generational echo, and a connection to the world model.

## 14. Authoring checklist

- [ ] Character brief in `docs/design/characters/` using the template.
- [ ] At least one want, one fear, one contradiction, one useful piece of knowledge.
- [ ] Itinerary with reasons, not just locations.
- [ ] Arc with a premise, ≥3 beats, ≥1 resolution, ≥1 failure.
- [ ] One possible non-player resolution.
- [ ] Reappearance basis and travel feasibility.
- [ ] Descendant or successor plan if the timeline outlives them.
- [ ] Recognition rules, if any, with a mundane basis.
- [ ] Knowledge: what they know, what they get wrong.
- [ ] Voice notes and three concrete details.
- [ ] Name is unique in the cast; a numeral only for a documented descendant.
- [ ] Home destination lists this culture, and the town stays three-quarters its own.
- [ ] Provenance tag.

## 15. The room

A scene is planned before it is written (M4c). The story carries the premise, the arc and
an ending for every character; the conversation card carries who wants what and what the
answers change; the brief is the only packet a drafting pass should read; the clarity
rubric separates communication bugs from chosen mystery; and twelve approved pages are the
standard, read rather than scored. Start at `docs/design/canon/README.md` for what may be
assumed and `.agents/skills/sotw-narrative-room/SKILL.md` for the pass itself.

## 16. Standing counsel

A traveller who does not know what to do next can ask a person who would know. This is
not a tutorial, a hint button or a quest log; it is dialogue, and the person has a reason
to answer.

```ts
// on DialogueDef
counsel?: {
  ask: string   // the option at the top of the conversation, in the speaker's voice
  node: string  // the hub node it opens; its questions lead to the answer nodes
}

// on the answer node itself, next to the prose that answers it:
resolves?: string  // the gate or promise thread this answer resolves
```

**One option, not a menu of hints.** The engine adds `counsel.ask` to the conversation's
opening beats — the authored start and every `entries` target — and resolves it by an
index one past the last authored answer, so no content file repeats the line and no
mid-scene argument grows a help option. Choosing it moves the pending node to
`counsel.node` inside the same graph.

**Repeatable by construction.** Counsel sets no flag and spends nothing. The same question
is there on the next visit, because being lost is not a resource and a player who is stuck
twice must not be rationed.

**Advice may not move the world.** An answer under the counsel node may carry only
`relationship` and `knowledge`; `model:check` refuses money, goods, flags, journal
entries, promises, passes, schedules and time. Counsel tells you where the hinge is, never
opens the door.

**A thread is proven where the prose is.** There is no list of threads beside the graph.
The answer node itself carries `resolves`, naming the gate a traveller cannot pass or the
promise they still owe. Coverage is read from those nodes: `model:check` walks the advice
hub, and only a `resolves` on a node the hub reaches counts — not the hub itself, not a
node of the conversation's ordinary opening, not a declaration the hub cannot reach. A
thread may be answered by one node only (two nodes claiming it are an error), and a
`resolves` naming something that is not an authored gate or promise is an error. Delete the
answer and the thread becomes uncovered again; that is the point.

**The right person.** Each proven thread must resolve to an authored gate or an authored
promise, and the speaker must be the one the thread concerns: cast where a gate applies, or
the character a promise belongs to. The union across all counsel graphs must cover every
gate and every promise in the pack, so a thread can never ship without someone who will
answer for it. Advice topics are gated by ordinary conditions (`promiseOpen`, standing, a
pass) and hidden while they do not apply, so the questions offered match the trouble the
traveller is actually in.

**Authoring.** Write the option as a thing this person would let you ask, not as UI copy.
Write the answers as what they would say — a place, a person, a cost, a reason — and let
the player infer the plan. A general "where does a stranger begin" answer is worth having
beside the thread-specific ones: it is the answer for a player who is lost before they
have accepted anything.
