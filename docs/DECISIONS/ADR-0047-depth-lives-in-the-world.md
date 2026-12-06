# ADR-0047 — Depth lives in the world, not in the mechanics

**Status:** Accepted · **Date:** 2026-12-04 · **Milestone:** M9b pivot guardrail

## Context

The second playtest and the reference games make one ambiguity unavoidable. “More depth”
can mean more systems, more simulation and more optimization, or it can mean a deeper
world, story, cast, culture and a changing world. The project cannot afford both, and it
should not pretend they are the same pleasure.

The Big Al Game is the least open-world sandbox in the reference set; Merchant of the
Skies is the coziest and asks for the least micromanagement. Caravaneer, Frontier and
Space Trader are useful for legible routes, prices and risk, not for a spreadsheet as
the main loop. The common shape is a simple loop inside a world that carries the weight.

The road model (ADR-0046) already adds a leg deck, Health, Food/Water, road skills and
repeatable archetypes. That is enough mechanics for the journey. The risk is that every
future “depth” request adds another system, another meter or another verb until the game
becomes the simulation the plan excludes.

“Depth” is therefore not a feature label. It is a design claim about where the player
finds meaning. Without a written boundary, “more depth” can justify any mechanic, any
second ledger and any additional micromanagement.

## Decision

1. **Depth is authored world, story, characters, culture and a changing world.** The
   player should remember a place, a person, an obligation and a consequence. The depth
   is not the number of rules, goods, meters or verbs.
2. **“More depth” is not a reason to add a mechanic.** A proposed mechanic needs a
   pillar decision and its own ADR, and it must answer the four scope questions in
   `PLAN.md` §8. It must also show what is cut to pay for it.
3. **The existing mechanics stay simple and legible.** One purse, one Health bar,
   Food and Water in days at leg boundaries, a small road-skill set, storylets and
   situations, and a derived Thread ledger. There is no second economy, combat system,
   quest log, crafting tree or per-step survival meter.
4. **A conversation is a hub, not a maze.** A recurring character opens with a short
   state-aware greeting and offers a small set of topics plus a plain exit. A situation
   offers two or three routes, at least one non-violent route, and an authored outcome.
   No chain of probes may hide the next move, and no scene may be a dead end with
   nothing to do next.
5. **Content depth is authored, not generated, and it is budgeted.** The region budgets
   in `docs/milestones/M9-M19-production-waves.md` are caps, not targets. Generated
   filler, radiant objectives and a second parallel quest record are not depth.
6. **Depth is judged through the player, not by system count.** The useful questions
   are: can the player name a choice and its consequence, a person and a place, and
   something that changed without them? If not, the world is not deep yet; adding a
   meter will not fix it.
7. **This governs M9b through M19.** It is a guardrail on the existing pillar, not a
   new pillar. A future decision to compete on mechanical optimization must supersede
   this ADR explicitly; it cannot arrive as “more depth”.

## Consequences

**What this protects.**

- Scope stays finishable: one region per milestone, one authored loop, one save model.
- The player can state what a choice costs before making it, and the road never becomes
  a hidden optimization puzzle.
- Content quality gets the budget and the review time, instead of a growing set of
  systems that each need their own content, localisation and tests.
- The reference-game clarity survives: visible risk, visible prices, a named person and
  a next place, without the spreadsheet becoming the game.

**What this costs.**

- “Simple” can read as shallow if the world, cast and prose are not strong enough.
  That is a content risk, not a reason to add mechanics.
- Players who want route optimization, a price model or a caravan-upgrade tree will not
  find that pleasure here. That is an accepted loss, not a gap to close quietly.
- Mechanical novelty is capped. A future mechanic can still be added, but only with a
  new pillar decision and a cut.

**What remains open.**

- There is no numeric depth test. The working questions are in
  `docs/design/the-pivot.md`; they are a review aid, not an automated measure.
- There is no separate story/cast budget yet. The existing word and cast ceilings are
  the current guardrail; the brief records the gap.
- The road model may already be at the mechanical limit. The M9b playtest decides
  whether a leg, deck or skill is cut before anything is added.
- At the time of this decision, 252 legacy art plates and eight stale reviews remained
  a human backlog. This ADR did not close them, and no review was fabricated to make a
  gate green. The current counts are in `STATUS.md`.
- The paused M9-T08 human Gate C session is not discharged by this decision. It is
  rewritten after M9b-T07, around one complete road run.

## Alternatives considered

- **Mechanical depth as the differentiator.** More goods, a price model, route
  upgrades, a second currency and a larger survival simulation. Rejected: it imports a
  different game’s pillar, contradicts the no-simulation scope, and multiplies content,
  save and UI work without making the world deeper.
- **No explicit decision; rely on taste.** Rejected: “more depth” would then justify
  every new meter and every second ledger, and the project would rediscover the same
  scope problem at every milestone.
- **Full open-world sandbox like The Big Al Game.** Rejected: it is the least
  open-world reference in the set, and its depth is breadth and systems, not the
  authored world this project is built to carry.
- **A full economic simulation with prices, supply and transport upgrades.** Rejected
  as a new pillar. It would need its own ADR, its own content and its own QA, and it
  would make trade the game rather than the loop that enables the story.

## What this ADR does not decide

- The exact number of road skills, or whether the M9b leg deck is already too large.
- Whether loans and temple depositories ever ship; that remains a proposal in M7-T11.
- Whether trade optimization is ever allowed as a new pillar; it is excluded here, not
  designed.
- How many destinations or regions are enough; the existing per-region budgets and the
  one-region-per-milestone rule still govern.
- Any art verdict. Picture appearance is a human review, not a code test.

If a later decision wants the game to compete on mechanical optimization, it must say
so directly, explain what is cut, and supersede this ADR. It must not describe the
change as “adding depth”.
