---
status: draft
---

# Ways through — situations in arcs

**Status:** draft · 2026-11-29 · not implemented, not scheduled
**Related:** [ADR-0040](../DECISIONS/ADR-0040-situations-are-decision-points-within-arcs.md) · [ADR-0041](../DECISIONS/ADR-0041-a-situation-is-a-door-not-a-wall.md) · [Aims and means](aims-and-means.md)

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

| Family | Reads | Typical cost | What it cannot do |
| --- | --- | --- | --- |
| Silver | money, goods, credit, a stake | spends silver or cargo; may create an obligation | buy a person's belief or a closed gate with no seller |
| Speech | language tier, customs, reputation, relationship, obligation | time, a favour, a promise, a lie's later cost | override a language the traveller cannot speak |
| Knowledge | languages, culture, powers, works, routes, who owes whom | prior learning or a document | substitute for a thing the scene requires |
| Craft | knacks, tools, goods, repair, sailing, stealth | time, a tool, a risk of damage | replace a missing relationship or a sealed pass |
| Force | reserve, capacity, gear, fear/reputation, retinue size | injury, cargo, a retainer, a feud, law | solve a situation with no plausible threat |
| Providence | authored divine/luck events | none the player can farm; interpretation and risk | be selected as a standard option |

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
  one non-violent route. Never all six.

## 5. Preparation and return

A situation is a door, not a wall (ADR-0041).

| Missing route | Preparation the scene may point to |
| --- | --- |
| Silver | trade, take a contract, sell cargo, save the fare |
| Speech | build a relationship, earn a favour, learn who owes whom |
| Knowledge | learn the language, the custom, the route, the name |
| Craft | buy or make the tool, learn the work, repair what is broken |
| Force | train the reserve, hire a guard, find an ally, carry a weapon |
| Providence | no grind; an authored encounter may change the terms |

- No XP, levels or repetition grind. Preparation is concrete means, and training is an
  authored scene.
- A situation shows why it is blocked and what might help, in plain words.
- It has an exit. It either stays available or states that it has closed and why.
- Time-critical situations state the deadline and the likely change before the player
  leaves. Stepping back may cost the opportunity.
- The relevant arc pauses rather than silently closing a deferred beat. The director does
  not advance past an open deferral; a time-critical closure is authored and reported.
- No hidden requirements and no unannounced deadlines.

## 6. Confrontation beats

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

## 7. The larger game

Most content remains trade, relationships and travel. A situation is not the loop; it is a
test inside it. The preparation for a situation is often the ordinary game: a contract that
pays the bribe, a language lesson that opens the checkpoint, a favour that brings a guard,
a road that teaches the custom.

## 8. Slice audit

Current slice content, read from the authored JSON on 2026-11-29:

| Situation | Where | Routes present | Missing | T13 treatment |
| --- | --- | --- | --- | --- |
| Palace gate queue | Ugarit gate | pass/standing, a name or reference, refusal | a practical alternative and an explicit leave/return | make deferrable: leave, prepare, return |
| Crossing checkpoint | `dlg.travel.checkpoint` | silver (toll, master's fee), palace seal, customs knack, Akkadian argument, labour for passage | force, craft as a distinct route, Providence | time-critical; add one force/threat route with a consequence |
| Amnit's weighing | `dlg.ugarit.market.weighing` | speech (honest, shaded, refusal), silver reward | knowledge, craft, force | keep as a character scene with subsets; do not force six routes |
| Salt caravan | `dlg.travel.rescue-caravan` | accept water or shade | force, speech, silver, craft | time-critical; add two or three routes, one non-violent |
| Temple mystery | temple and shrine scenes | knowledge, speech | Providence | stage one Providence event (omen, stranger, incubation), not a standard option |

The checkpoint is mid-crossing, so it is naturally time-critical. The deferrable teacher
should be a pre-departure gate (the palace gate queue), where leaving and returning is
legible. T13 may use the checkpoint, the palace gate and the salt caravan; Amnit's weighing
stays a character scene unless a route can be added without turning it into a puzzle.

## 9. Coverage checklist

- [ ] The situation belongs to a named arc, contract or mission.
- [ ] Two or three plausible routes, not all six.
- [ ] At least one non-violent route.
- [ ] Each route names what it reads and what it costs.
- [ ] A blocked route says why and points to at least one preparation path.
- [ ] The situation has an exit and either a return path or an authored closure.
- [ ] Time-critical situations state the deadline and the likely change.
- [ ] Consequences use existing ledgers; no route meter.
- [ ] Providence, if present, is authored, ambiguous and not a standard option.
- [ ] Force, if present, is a beat sequence with consequences, not a combat system.
- [ ] The arc's other scenes remain scenes; the situation is not the whole arc.

## 10. Violence tone

Violence is a choice with a cost, not spectacle. Threat, escort, law, feud and injury are
the vocabulary. No gratuitous description, no torture, no glorified conquest, no body-count
reward. The Bronze Age collapse is backdrop and consequence, never a combat loop. A named
death is authored and matters to the people who remain.

## 11. Open decisions

1. Does T13 add a force route to the checkpoint and a non-violent alternative to the salt
   caravan, or the reverse?
2. Is the palace gate queue the deferrable teacher, or should the checkpoint gain a
   pre-departure warning and a turn-back?
3. Does the first Providence event belong to the temple mystery or to a road encounter?
4. Does M8b need a new content type, or can situations be authored as dialogue nodes plus
   gates and scheduled events? Prefer the latter until a prototype proves otherwise.
5. How does a deferred arc beat interact with the director's one-beat-per-owner-per-day
   schedule? This needs a design decision before M9 content depends on it.
