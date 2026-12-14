---
status: canon
---

# Acts and pacing

Source: spec §6, §17. This is the narrative frame the slice must fit into, not a script.
ADR-0053: an act ends, and the next act begins from how it ended.

## 1. Act structure

| Act                                    | Promise                                             | Content focus                                                                | Slice?  |
| -------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------- | ------- |
| Prologue — The Merchant                | Learn the loop; one unexplained moment              | Ugarit, market, first cast, first recognition                                | **Yes** |
| Act I — The Connected World            | The world works; reputation and language open doors | One region; trade, factions, a language learned, the first rumor of distance | Yes     |
| Act II — The World Before the Collapse | The world is full and worth keeping                 | Every region, its people and its quarrels; one load of tin and one real war  | No      |
| Act III — The Collapse                 | Familiar places change or vanish                    | Destructions, rescue, record preservation, loss, the reset                   | No      |
| Act IV — The Reaction                  | People rebuild; the map redraws                     | Refugee networks, new communities, broken routes, old debts                  | No      |
| Act V — The Long Memory                | Emergence: the world is smaller and quieter         | Inherited stories, descendants, the old names half-forgotten                 | No      |
| Epilogue — The Roads That Remain       | Meaning, not victory                                | Combined endings, optional continued travel, what the traveller leaves       | No      |

Act I is the shortest. It ends **well before the collapse**; Act II is the long
exploration of the world that is about to break. Act III runs through the break itself,
Act IV through the reaction, and Act V through the emergence that follows it.

Act II's spine is one load of tin and three courts (`threads-and-climaxes.md` §4c). The war
it sits in is real — Babylon's recovery from Assyria, c. 1210–1200 BCE — and its ending is
fixed. The player changes which court remembers them, never what happened.

## 2. Prologue and slice content

The slice is the Prologue plus the first step of Act I. It must establish:

- The protagonist is a merchant, not a hero.
- Travel is the engine of discovery.
- People have lives that continue without the player.
- Language and relationships change what is possible.
- History is present but not yet catastrophic.
- One thing happened that the protagonist cannot explain.

Act I is now rebuilt from scratch around stakes, not around a second system. Every
scene should carry one of: a stake the player can state before choosing, an emotional
cost on a named person, a piece of Bronze Age exposure that is ordinary before it is
exotic, or a hint of something the protagonist cannot explain. The opening, Ugarit,
Cyprus and Emar are written for people, obligations and the first rumor of distance;
no generated filler, no radiant objective and no fixed patrol. The prose is plain:
name the thing and what a person did (ADR-0052).

The slice ends on return to Ugarit (or arrival back in Cyprus), with the loop closed and
a reason to continue: a letter, a rumor, a name, a person who needs help.

## 2b. Milestone mapping

| Act      | Built in                                                    |
| -------- | ----------------------------------------------------------- |
| Prologue | M1–M4 (slice)                                               |
| Act I    | M9d–M9h (map, travel and stakes)                            |
| Act II   | M10–M14 region content, gated by M14b scale and M14c access |
| Act III  | M15 the collapse waves                                      |
| Act IV   | M16 the reaction and new networks                           |
| Act V    | M16b the long memory, a smaller world                       |
| Epilogue | M17 endings and continued travel                            |

Each region milestone authors its own phases from opening state through its end state, so
Acts II–V are not retrofitted: the data is there from M9 onward. M15 schedules the
breaking waves across regions; it does not invent the world.

## 3. How one act ends and the next begins

- Every act has **two or three authored endings**. An ending is chosen by what the
  traveller did, not by a score.
- An ending writes **flags** into `narrative.acts`. The next act opens with those flags
  and no others.
- Between acts **time passes in a visible skip**: the calendar moves, the journal records
  the gap, and no scene pretends the traveller waited through it.
- The skip is shown on an **act break**: a read-only passage in the prologue's form that
  says what the traveller did, what they carry, what changed in the skip, and the land, ruler
  and quarrel the next act turns to (`act-break.md`, ADR-0102). It offers no choice.
- A **quest line may depend on a quest line in a prior act**: what was dropped closes
  the later line, and what was kept opens it.
- **Threads and morals run across acts.** A thread is presented in Act I, complicated
  in Acts II–III, concluded in Act IV, and strengthened in Act V and the epilogue. A
  moral is posed, tested and either concluded or left open.

## 4. Pacing rules

- Not every journey is a crisis. Aim for roughly one authored complication per 2–3
  journeys, and at least one quiet vignette per journey.
- Allow the player to stay. Time in a place should produce relationships and language,
  not just waiting costs.
- Alternate scale: a market argument, then a palace audience, then a night on the water.
- Delayed consequences are the default for meaningful choices. Immediate feedback is for
  small things.
- The historical timeline advances through authored triggers, not a visible countdown.
- Never block the main narrative behind a single skill check, language, or faction.

## 5. Emotional range checklist

Every act should contain scenes that produce at least four of:

wonder · warmth · competence · tension · grief · hope · mystery · quiet observation

The Bronze Age Collapse is the backdrop, not the whole tone. Ordinary life, humor,
craft, food, music, and hospitality carry equal weight.

## 6. Endgame logic

- Endings are composed from aims, means, arc outcomes, the ways situations were navigated
  and Providence encounters — not chosen from a menu and not read from one power score.
- A situation the traveller deferred, prepared for, or walked away from is part of the
  ending's history; no arc is silently closed by a deferral.
- Regional endings vary: a Mediterranean-focused run ends differently from one that
  reached Nubia, South Asia, or Anyang.
- No region is mandatory for every ending.
- The protagonist's final choice is about what their existence means: remember, preserve,
  protect, belong, move on, accept or refuse the divine name, or be forgotten.
- The one epilogue power use ([ADR-0059](../DECISIONS/ADR-0059-one-epilogue-power.md))
  happens here, once, and its cost is part of the ending.
- Post-ending play reflects the ending; it does not pretend the story reset.

## 7. Tone guardrails

- No grimdark nihilism. Suffering is specific and human, not decorative.
- No triumphalism. The player does not conquer history.
- No exoticism. Every culture is presented from inside its own logic.
- No modern moral framing imposed on ancient institutions; characters disagree in
  period terms.
- No fake quotations. Invented speech is clearly authored drama, never "the tablets say".
- Mystery is maintained by restraint, not by withholding basic information.

## 8. What the slice must prove

From spec §22.1, restated as testable questions:

1. Is the travel loop enjoyable on its own?
2. Does trade give a reason to move?
3. Do characters make the player want to return?
4. Is language progression rewarding rather than obstructive?
5. Do faction relationships create understandable opportunities?
6. Does the world feel vivid and specific?
7. Does the mystery create curiosity without confusion?

M4 records evidence for each, with playthrough notes.
