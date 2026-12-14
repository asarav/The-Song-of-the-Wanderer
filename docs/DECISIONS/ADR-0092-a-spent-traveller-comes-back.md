# ADR-0092 — A spent traveller comes back, and the record says what they did

- **Status:** accepted
- **Date:** 2026-12-11
- **Related:** ADR-0055 (honor is one axis, read as words), ADR-0057 (the conflict engine),
  ADR-0062 (the honor engine), ADR-0016 (the stakes ladder)

## Context

The S20–S24 playtest sitting (`docs/playtests/agent/2026-12-09-act1-branch-sweep/21-s20-branch-followup.md`)
played the branch families and found five defects no earlier pass had seen, because no earlier pass
reached them:

- **C35.** At 0/8 health on Wanderer the road kept drawing scenes. A lion opened at zero health and
  the walk went on. The rule that returns a spent traveller to the port they left existed — the
  journey reads `road.exhausted` and collapses the leg — but only the authored `health` effect raised
  that flag. Damage from a conflict wrote `player.health` directly, so the flag never rose.
- **C36.** "Cross the ford" cost health or silver on each try with no change to the scene, so a
  player could press it to zero health and still press it.
- **C37.** The Halys crossing was scoped to `route.byblos-kadesh`, the southern Orontes road, so the
  file name, the conflict id and the map disagreed, and the north road never met a river at all.
- **C34.** An honor deed moved the score and set its flag, but pushed no `player.deeds` record, and
  no surface read `player.honor`. The Record said "Nothing yet that anyone would remember."
- **C38.** A contract could be declined with one press and no word about the silver the clause took.

## Decision

1. **One health spend.** `spendHealth` in `src/engine/state/run.ts` clamps the one track and raises
   `road.exhausted` when the last of it goes on a leg. The authored `health` effect and both conflict
   damage paths call it. No caller writes `player.health` down on its own.
2. **A fight or a ford cannot take the last point.** `sceneFloor` is 1 on Gentle and Wanderer, so a
   lost fight or a failed ford leaves the traveller beaten at 1 health and the road goes on with the
   scene closed. The prices that are not a scene — thirst, a hazard, an authored effect — still
   reach 0, and then the road hands the traveller back to the port they left: two days later, at 2
   health, with one load gone. Perilous keeps its zero and its ending (ADR-0016, C35).
3. **A ford that refused gives way, and the water does not fight.** Each failed try at the same
   crossing raises the odds the next one succeeds (`acrossRetry`, +0.15, capped at 0.95), read from
   `conflict.log`, so a replay of the same save sees the same odds. A failed ford costs one health
   (`acrossFailHealth`) and keeps the scene a crossing; before this it opened a fight and the river
   answered as an enemy, which could spend a whole leg's health (C36).
4. **The river is named for the road it is on.** `crossing.halys` becomes `crossing.orontes`,
   `evt.act1.halys-crossing` becomes `evt.act1.orontes-crossing`, the flag becomes
   `act1.orontes.crossed`, and both files take the name. The art ids (`art.conflict.halys-ford`,
   `-spate`) keep their names: they are plate names for a painted ford, which shows no river name
   to a player (C37).
5. **An honor deed is a record.** `honorDeed` writes a `player.deeds` row with the deed's kind, the
   place, the day and a subject — the authored `subject`, else the deed's faction, else the place.
   The Record reads the honor band in words. Honor stays one axis and is never shown as a number
   (ADR-0055, C34).
6. **A contract names the price of declining at the decision.** One function, `forfeitLine` in
   `src/engine/views/contracts.ts`, gives the sentence: "Decline it and forfeit N shekels" when the
   clause is legible at the destination's speech, "The forfeit is written in a hand you cannot read"
   when it is not, and nothing when declining costs nothing. It sits on the answer that offers the
   contract, read from the same terms acceptance will use, and on the Record row, so the player sees
   the forfeit before the choice and the two screens can never disagree (C38).

## Consequences

- `stranded:audit` and every conflict scenario still pass; `spendHealth` is the only writer, so a
  new damage source cannot miss the flag.
- `health.test.ts`, `engine.test.ts` and `honor-reach.test.ts` prove the floor, the flag, the ford
  that always gives way within twelve tries over forty seeds, and the deed row.
- A player who is beaten on Wanderer keeps the road at 1 health; a player who reaches 0/8 by hunger,
  thirst or a hazard loses two days and a load instead of walking on. `m9-act1-road` and
  `m9-abiram-road-present` passed again without a collapse.
- The plate files keep "halys" in their asset names while the content id says Orontes. A later art
  pass may rename them; nothing in play reads the asset name.
