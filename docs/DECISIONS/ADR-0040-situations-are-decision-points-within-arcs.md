# ADR-0040 — Situations are decision points within arcs

**Status:** Accepted · **Date:** 2026-11-29 · **Milestone:** M7 design (T13)

## Context

The opening exercises silver at the toll, a pass or standing at the checkpoint and market,
and speech at the inn. Force, craft, knowledge and the divine layer are not real
alternatives. Future arcs would default to the same single-route shape unless the rule is
written down.

The reference is the Deus Ex grammar, not its genre: the player can prepare, choose one of
a small number of plausible routes, and live with who saw it and who is owed. This game is
authored and story-driven. Trade, relationships and travel remain the core loop; situations
punctuate it. There is no systemic stealth, hacking, physics, AI or tactical combat.

## Decision

1. **A situation is an authored decision point inside an arc, storyline, contract or
   mission.** A major arc might contain two or three; another might contain one; a short
   contract might contain none. There is no situations-per-region quota and no requirement
   that every scene be one.
2. **Two or three plausible routes, not a menu.** A situation offers a subset of the
   available ways, sometimes a combination of two requirements. Some have no force route;
   some no silver route. A six-option dialogue is a design smell.
3. **Five practical families plus Providence.** Silver, Speech, Knowledge, Craft and Force
   are the practical routes. **Providence** is the authored divine/luck layer: holy people,
   omens, incubation, festivals, altered states, a stranger who may be a god. It is not a
   prayer button, a luck stat, a reroll or a generic solution. Every Providence event keeps
   at least one mundane reading and never confirms or denies divinity.
4. **Coverage is at arc level.** Each major arc includes at least one situation with two or
   three routes and at least one non-violent route. Not every situation, and never all six.
5. **Force is a beat sequence, not a combat system.** Three to five authored beats, each
   offering a subset of options and deterministic checks over existing means: reserve,
   capacity, gear, fear/reputation and retinue size. There is no grid, initiative, HP bar or
   tactical command layer. Consequences are authored (wound, lost cargo, lost retainer,
   obligation, fine, feud, closed gate); defeat returns the traveller and costs, it does not
   end the run. A true attribute block would need its own ADR; physical development stays on
   ADR-0014's reserve/capacity path.
6. **Consequences use existing ledgers.** Deeds, relationships, factions, promises,
   obligations, passes, cargo, afflictions and reputation record what happened. No route
   meter or "chaos" score is added.
7. **This is not an immersive sim.** No systemic stealth, hacking, physics, AI or generated
   situations. The routes are authored content, not a simulation.
8. **Quests and set pieces are framing, not a second system.** A situation may be presented
   as a local job, a contract, a mission or a set piece, but its grammar stays the same: a
   local want, a public obstacle with a private pressure, two or three routes, a witness,
   and a trace in existing ledgers. There is no quest log, objective marker, mission-select
   screen or separate quest state. A set piece is a short authored sequence with a named
   place, a clear stake and a human voice, not a combat layer.

## Alternatives considered

- **A six-option dialogue at every gate.** Rejected: it reads as a menu, dilutes character
  voice, and makes every situation the same shape.
- **A skill-check system with new attributes.** Rejected for this decision: the game has no
  stat block, and ADR-0014 deliberately keeps physical development coarse. Force reads
  what the traveller has, not a Body score.
- **A stealth/combat simulation.** Rejected by spec §21 and by the project's authored,
  deterministic engine.
- **Providence as a temple-prayer buff.** Rejected: it would turn the mystery into a
  repeatable resource and a luck meter, and would resolve what must stay ambiguous.

## Consequences

- T13 audits the slice's existing arcs and adds routes where a situation is actually
  blocked; ordinary gates stay ordinary.
- M8-T05 and M8b check route plurality, single-route situations, all-six dumps, missing
  non-violent routes, and Providence used as a generic option.
- M9–M14 deliver each major arc with at least one multi-route situation; M15–M17 endings
  read how those arcs were navigated.
- The design note is `docs/design/ways-through.md`; the door-not-wall rule is ADR-0041.
