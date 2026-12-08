---
status: draft
---

# Ways through — situations in arcs

**Status:** implemented in the slice (M7-T13, T12a, T12b) · 2026-11-30

> **Plan v12 note (2026-12-07):** the crossing-checkpoint audit below is historical. M9f
> retired the required crossing checkpoint and fixed waypoint stop; current travel is
> generated from authored archetypes. The situation grammar in the rest of this note
> remains current.
> **Related:** [ADR-0040](../DECISIONS/ADR-0040-situations-are-decision-points-within-arcs.md) · [ADR-0041](../DECISIONS/ADR-0041-a-situation-is-a-door-not-a-wall.md) · [Aims and means](aims-and-means.md) · [Reader rules](07-player.md)

This is working material, not canon. It defines the grammar for a situation and audits
what the slice already offers.

## 1. Where situations live

A situation is an authored decision point inside an arc, storyline, contract or mission. It
is where the story asks how the traveller gets through with the abilities, relationships
and choices they actually have.

- A major arc might contain two or three; another might contain one; a short contract might
  contain none.
- There is no situations-per-region quota and no requirement that every gate or scene be a
  situation.
- Trade, relationships and travel remain the core loop. Situations punctuate it.

The reference is the Deus Ex grammar, not its genre: prepare, choose one of a small number
of plausible routes, live with who saw it and who is owed. It is authored, not simulated.
No systemic stealth, hacking, physics, AI or tactical combat.

## 2. The five practical families

| Family     | Reads                                                        | Typical cost                                      | What it cannot do                                     |
| ---------- | ------------------------------------------------------------ | ------------------------------------------------- | ----------------------------------------------------- |
| Silver     | money, goods, credit, a stake                                | spends silver or cargo; may create an obligation  | buy a person's belief or a closed gate with no seller |
| Speech     | language tier, customs, reputation, relationship, obligation | time, a favour, a promise, a lie's later cost     | override a language the traveller cannot speak        |
| Knowledge  | languages, culture, powers, works, routes, who owes whom     | prior learning or a document                      | substitute for a thing the scene requires             |
| Craft      | knacks, tools, goods, repair, sailing, stealth               | time, a tool, a risk of damage                    | replace a missing relationship or a sealed pass       |
| Force      | reserve, capacity, gear, fear/reputation, retinue size       | injury, cargo, a retainer, a feud, law            | solve a situation with no plausible threat            |
| Providence | authored divine/luck events                                  | none the player can farm; interpretation and risk | be selected as a standard option                      |

## 3. Providence

Providence is the authored sixth: a holy person's blessing or curse, temple incubation, a
festival, an omen, a dream, a coincidence, an altered state, a stranger who may be a god in
disguise, a god who may be a trick of the light.

Rules:

- It is written into the scene. It is not a prayer button, a luck stat, a reroll, a favor
  meter or a generic "divine intervention" option.
- It cannot be ground, bought or unlocked as a standard check.
- Every event keeps at least one mundane reading and never confirms or denies divinity
  (ADR-0025 and `02-protagonist.md`).
- It may open an authored opportunity in a confrontation, but only because the scene wrote
  it. It is never the safety net that makes every situation passable.
- Temple standing, observance knowledge and cult knowledge feed Speech and Knowledge checks;
  they are not Providence.

## 4. Subsets and combinations

- Two or three plausible routes is the normal shape. Some situations have no force route;
  some have no silver route.
- A route may require two things: invoke the debt and offer silver; use the language and the
  custom; bring the guards and make the threat.
- A six-option dialogue is a design smell. It flattens character voice and makes every
  situation look the same.
- A missing family needs a reason in the scene, not an apology. "These men are not for sale"
  is a reason.
- Coverage: each major arc has at least one situation with two or three routes and at least
  one non-violent route. Not every situation, and never all six.

## 5. Quest and set-piece grammar

A situation can look like a quest or a set piece without becoming a quest log. Borrow the
shape of a good hand-authored quest, not its interface:

1. **A local want.** A person, household or place needs something now, for a reason that
   belongs to them.
2. **A public obstacle and a private pressure.** The gate, debt, patrol, harvest or missing
   letter is what the world sees; the private pressure is why the person cannot simply walk
   away.
3. **Two or three plausible routes.** Each reads an existing mean and has a visible cost.
   At least one is non-violent; never all six.
4. **A witness.** Someone sees how it was done, and that changes what they think or ask
   next. Consequences are social before they are numerical.
5. **A return or an authored closure.** The door stays open, or it closes for a stated
   reason with its consequence reported.
6. **A trace.** A journal line, relationship, obligation, deed, rumor or changed access.
   There is no separate quest record, objective list, marker or reward track. A derived
   Thread ledger (ADR-0046) may read these traces together; it is a view, not a second
   saved record.

A set piece uses the same grammar with a tighter frame: one named place, one clear stake, a
stated deadline if time-critical, and a human voice that makes the moment belong to someone.
Three to five beats is the useful ceiling. The references for this are immersive-sim and
character-led RPG set pieces, not mission-select screens, radiant quests or combat arenas.
The question is always "who wanted this, who saw it, and what remains?"
The prose register for these scenes is in `07-player.md` §8.

The useful emotional grammar is **loyalty-sized**, **weight-bearing**, **set-piece** and
**after-action**: one person with one ask and one quiet aftermath; cargo that matters to
someone; a named place with a countdown and a human voice; and a letter, rumor or journal
line that shows what remained. These are pacing references, not systems. There is no
companion meter, delivery score, mission-select screen or combat layer behind them.

## 6. Preparation and return

A situation is a door, not a wall (ADR-0041).

| Missing route | Preparation the scene may point to                            |
| ------------- | ------------------------------------------------------------- |
| Silver        | trade, take a contract, sell cargo, save the fare             |
| Speech        | build a relationship, earn a favour, learn who owes whom      |
| Knowledge     | learn the language, the custom, the route, the name           |
| Craft         | buy or make the tool, learn the work, repair what is broken   |
| Force         | train the reserve, hire a guard, find an ally, carry a weapon |
| Providence    | no grind; an authored encounter may change the terms          |

- No XP, levels or repetition grind. Preparation is concrete means, and training is an
  authored scene.
- A situation shows why it is blocked and what might help, in plain words.
- It has an exit. It either stays available or states that it has closed and why.
- Every deferral names the person or place to return to, and leaves a visible trace in the
  journal or in standing counsel. A door with no address is still a wall.
- Time-critical situations state the deadline and the likely change before the player
  leaves. Stepping back may cost the opportunity.
- The relevant arc pauses rather than silently closing a deferred beat. The director does
  not advance past an open deferral; a time-critical closure is authored and reported.
- No hidden requirements and no unannounced deadlines.

## 7. Confrontation beats

Force is a beat sequence, not a combat screen in the tactical sense.

- Three to five beats, each with a situation line and a subset of two to four options.
- Options are tagged by family. Checks are deterministic thresholds over existing means:
  reserve and capacity, gear, fear/reputation, retinue size, language, knack, silver, a
  pass, a relationship.
- A scene-local advantage (or "the room turns") may change which options are open, but it is
  not saved as a route meter or a second HP bar.
- Consequences are authored: a wound or affliction, lost cargo, a lost retainer, an
  obligation, a fine, a feud, a closed gate, a changed relationship.
- Withdrawal is available unless the scene has authored a trap; a trap is a consequence,
  not a silent dead end.
- Defeat returns the traveller and costs; it does not end the run. Named NPCs may die where
  the story authored it.
- No grid, initiative, HP bar, tactical command layer or army management. Retinue size and
  caravan size are the "militia": named people with wages, not units to command.
- A true attribute block is out of scope. Force reads what the traveller has; physical
  development stays on ADR-0014's reserve/capacity path.

## 8. The larger game

Most content remains trade, relationships and travel. A situation is not the loop; it is a
test inside it. The preparation for a situation is often the ordinary game: a contract that
pays the bribe, a language lesson that opens the checkpoint, a favour that brings a guard,
a road that teaches the custom.

Trade keeps the loop moving. It is a narrative reason to travel and meet people, not a
price-optimization game; see `aims-and-means.md` §9 for the boundary. Frontier-level trading
depth would be a separate pillar decision, not a quiet expansion of a situation.

## 9. Slice audit

Current slice content, read from the authored JSON on 2026-11-30:

| Situation                  | Where                                                           | Routes present                                                                                        | Missing                               | T13 treatment                                                                                                                                  |
| -------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Palace gate queue          | Ugarit gate                                                     | pass/standing, a name or reference, silver, Ugaritic                                                  | force, craft, Providence              | **done:** `preparing` names a seal, a name, two shekels or Ugaritic; leaving closes only this visit                                            |
| Crossing checkpoint        | `dlg.travel.checkpoint`                                         | silver (toll, master's fee), palace seal, customs knack, Akkadian argument, labour for passage, force | craft as a distinct route, Providence | **done:** `stand-your-ground` spends two reserve, raises palace suspicion and records a refused deed                                           |
| Amnit's weighing           | `dlg.ugarit.market.weighing`                                    | speech (honest, shaded, refusal), silver reward                                                       | knowledge, craft, force               | keep as a character scene with subsets; do not force six routes                                                                                |
| Amnit's winter grain share | `dlg.ugarit.amnit.meeting` / `contract.ugarit.grain-share`      | silver stake, a name on the tally, or reading the measure                                             | force, craft, Providence              | **T12a:** five-day contract; refusal and step-back both return to the offer; one measure resolves it                                           |
| Ilu-habdu at the rail      | `dlg.ugarit.tiro.passage` / `dlg.travel.checkpoint`             | silver now, a two-shekel promise, or a favor with the customs knack                                   | force, craft, Providence              | **T12b:** named guide follows one crossing; refusal exits; the wage is due while the patrol boat is in sight, with a settled or broken promise |
| Salt caravan               | `dlg.travel.rescue-caravan`                                     | water, shade, speech, silver, labour, walk on                                                         | force, knowledge, Providence          | **done:** deadline stated; speech, silver and labour are non-violent routes; walking on sets `road.caravan-gone` and closes the scene          |
| Temple mystery             | temple and shrine scenes                                        | knowledge, speech, Providence omen                                                                    | force, silver, craft                  | **done:** one-shot `evt.ugarit.temple-omen` scheduled by the hymn; journal once; a lamp, a stranger and a name that may be misheard            |
| Cyprus collection          | `dlg.cyprus.amnit.collection` / `arc.amnit.ledger` `collection` | speech (witness promise), silver (cover the balance), force (hold the yard)                           | knowledge, craft, Providence          | **M8b:** three beats, an exit naming the return before the tide, a journal trace, and a force route that costs reserve and starts a feud       |

The crossing checkpoint was mid-crossing and naturally time-critical. T13 used the palace
gate queue as the deferrable teacher, where leaving and returning is legible, and used the
checkpoint and salt caravan for the time-critical closures. Plan v12 later retired the
required checkpoint; the situation grammar survives as ordinary authored encounters. Amnit's
weighing stays a character scene unless a route can be added without turning it into a
puzzle.

**T13 evidence.** Checkpoint: the patrol will not wait; force is a threat with a reserve
cost and a palace consequence, not a combat exchange. Gate queue: `leave-waiting` reaches
`preparing`, which names the concrete means, then `go-and-prepare` returns to play. Caravan:
the line leaves before the sun moves off the water; speech, silver and labour each record a
flag and a deed, and `walk-on-before` reaches the authored `gone` closure. Temple: the omen
is scheduled once by `wait-for-her`, is not a dialogue option, records its journal once, and
keeps the mundane reading. Amnit's weighing was audited and left a character scene.

**T12a evidence.** The offer states why Amnit will not write a stranger into the tally and
names the three preparations: three shekels, a name, or Ugaritic enough to read the hand.
The fifth day is stated in the offer and the contract. Refusal ends the conversation with
no record; the step-back node names the same preparations and exits; the offer is still
there on return because no contract has been accepted. Silver, name and reading each open
the one contract, and one measure at Amnit's scale closes it. Late expiry records the
failure in the journal and cools the relationship.

**T12b evidence.** Tiro states why the patrol will not take the traveller's word and names
the concrete preparations: two shekels now, a promised wage, or a favor if the traveller
knows the harbor's forms. Refusal ends the conversation with no hire, no payment and no
promise. Silver, promise and favor each write the hire and move Ilu-habdu to `travelling`.
At the checkpoint he speaks for the traveller and the patrol turns away; the wage is then
due before the boat is out of sight. Paying, keeping the favor, or admitting the failure
settles or breaks the ordinary promise and records it. No route meter, no follower field
and no new ledger.

**M8b evidence.** The Cyprus collection is the first situation authored with an explicit
`situation` block. Its three routes name real choices: the witness promise, two shekels,
and a threat that spends reserve and records what the watch saw. Leaving the yard writes
`journal.slice.amnit-collection-deferred` and sets `amnit.collection-deferred`, which opens
the return visit; the arc stays on the collection beat until `amnit.ledger-collected`, so the
director cannot skip to an ending. The salt caravan carries the time-critical half: its
deadline is stated before the player can walk on. No new save field, no route meter and no
linear script.

## 10. Coverage checklist

- [x] The situation belongs to a named arc, contract or mission.
- [x] Two or three plausible routes, not all six.
- [x] At least one non-violent route.
- [x] Each route names what it reads and what it costs.
- [x] A blocked route says why and points to at least one preparation path.
- [x] The situation has an exit and either a return path or an authored closure.
- [x] Every deferral names who or where to return to and leaves a visible journal or
      counsel trace.
- [x] Time-critical situations state the deadline and the likely change.
- [x] Consequences use existing ledgers; no route meter.
- [x] Providence, if present, is authored, ambiguous and not a standard option.
- [ ] Force, if present, is a beat sequence with consequences, not a combat system.
      The checkpoint's force answer is a single threat beat; M8b owns full confrontations.
- [x] The arc's other scenes remain scenes; the situation is not the whole arc.

## 11. Violence tone

Violence is a choice with a cost, not spectacle. Threat, escort, law, feud and injury are
the vocabulary. No gratuitous description, no torture, no glorified conquest, no body-count
reward. The Bronze Age collapse is backdrop and consequence, never a combat loop. A named
death is authored and matters to the people who remain.

## 12. Easter eggs and recognition

An easter egg is a reward for recognition, not a puzzle the player must solve with outside
knowledge.

- **Period-plausible on the surface.** It must work as an ordinary object, name, story or
  person in 1230 BCE. A reference that only makes sense as a modern joke is out of place.
- **Rewarding to the historically literate.** A scribe's copy of an Old Babylonian complaint
  about bad copper can be a funny, plausible archive scene; a living Ea-Nasir in 1230 would
  be a five-hundred-year anachronism. Use the tablet, the reputation or the story, not the
  impossible cameo.
- **Never required to understand the scene.** A player who misses the reference still gets
  the want, the stake and the choice.
- **Comedy is allowed; canon confusion is not.** When an egg is played for humor, the joke
  belongs inside the fiction's own frame. A merchant's clerk can keep a scribe's copy of an
  old complaint about bad copper because it is too good a story to throw away, and can be
  plainly delighted that the grudge has outlived everyone involved. Nobody in the scene
  thinks the complainant is present, and the game never asks the player to believe the
  archive is five hundred years younger than it is. The surface stays plausible; the
  comedy comes from the people treating the relic as gossip, not from a modern wink.
- **Ambiguity is preserved.** Mycenaean story-tellers may tell a tale that later ages attach
  to Odysseus; the game does not need a character wearing the name. The tale can be funny
  and obviously embellished, but it stays a local story about a man who blinded a giant,
  not a costumed cameo. Literal time travellers and aliens are not part of the historical
  frame. Providence is the sanctioned lane for a stranger who knows too much, an omen, a
  dream, a god in disguise or a metal object no one can name, and even then the mundane
  reading survives.
- **No collectible layer.** An egg is an authored moment, not a hidden checklist of
  references.

## 13. Decisions

1. **Resolved by T13:** the checkpoint gained the force route and the salt caravan gained
   speech, silver and labour routes, all non-violent.
2. **Resolved by T13:** the palace gate queue is the deferrable teacher; the checkpoint
   states that the patrol will not wait.
3. **Resolved by T13:** the first Providence event belongs to the temple mystery.
4. **Resolved by M8b-T01 (ADR-0044):** no new content type. A scene declares its situation
   in an optional `situation` block on the dialogue, naming its routes and exit by stable
   node and choice ids. Coverage reads that block directly; there is no parallel list.
5. **Resolved by M8b-T01:** deferral works through the beat and its authored ending. The
   situation beat stays current, the scene writes a flag or journal trace on leaving, and
   the dialogue's `entries` open the return visit. An unmet ending condition keeps the
   director from advancing, and the one-beat-per-owner-per-day schedule is unchanged. A
   time-critical closure is one authored event, reported once.

This section ratifies the grammar the slice already uses. It does not introduce a route
meter, a quest log or a new save field.
