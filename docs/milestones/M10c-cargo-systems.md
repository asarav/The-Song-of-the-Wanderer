# M10c — The Cargo: systems, cast and hand-off

**Outcome:** Act II's main thread is buildable. The tin is an entity with state, regard is the
shipped faction reputation and nothing new, the deadline is a dated situation, the audience is
a scene contract, and Act III reads the three cargo flags. The carter, the old trader and the
three gatekeepers exist as cast with wants and pressures.
**Depends on:** M10-T00, M10-T04. **Feeds:** M10-T06, M10b, M15.
**Design:** `docs/design/threads-and-climaxes.md` §4c, `docs/design/act-clock.md` §3.

## Tasks

### M10c-T01 — The tin

- [ ] Add the tin as a cargo entity: a goods definition, a carried record with a quantity and
      a holder, and one item id. It is not a contract and not a currency.
- [ ] The tin can be carried, stored at one court, seized in the betrayal, and recovered. Each
      state is visible in the journal, and only the delivered state closes the flag.
- [ ] Content lint accepts the entity, and no bespoke logic sits in a content file.

### M10c-T02 — Regard

- [ ] Regard at each court is the shipped faction reputation. No new meter, no second score.
- [ ] The three gatekeepers read that reputation at a threshold, and the threshold is authored
      once per court and shared by the scenes that need it.
- [ ] Failing a court's work lowers its regard but never closes the road: Act II travels
      (ADR-0094, no gate blocks travel).

### M10c-T03 — The deadline

- [ ] The muster is a dated situation, created when the tin is handed over, due on the day the
      army musters in the second spring (`act-clock.md` §3).
- [ ] The journal shows the season, not a countdown. The four warnings fire in order, and each
      is a scene with a speaker.
- [ ] A late delivery is a valid ending: it changes standing and writes its own line, and it
      does not fail the act.

### M10c-T04 — The audience

- [ ] One scene contract for the audience, used by all three courts: who is in the room, what
      the king knows, what the traveller can say, and what the court decides about them.
- [ ] Each court has its own king's manner and its own three answers. No answer changes the
      war; all three change regard.
- [ ] The scene writes `main.act2.cargo-egypt`, `-cargo-assyria` or `-cargo-babylon` and the
      faction effects that go with it, and nothing else.

### M10c-T05 — Cast

- [ ] **The old trader** who gives the tin: his want, his pressure, his through-line, and what
      he does when the tin is lost.
- [ ] **The carter:** a young man from a border town, proud and tired, whose family is where
      the war will go. He travels with the tin and the traveller for the whole act. The player
      must like him before the choice.
- [ ] **The three gatekeepers:** the vizier's scribe, the general, the priestess. Each has a
      want, a doubt about the traveller, and a reason to speak for them.
- [ ] Every one of them has a fate in Act III, recorded now, and a first appearance in a scene
      that is not a hand-over.

### M10c-T06 — Act III hand-off

- [ ] The three flags write faction regard and a short record of who the traveller stood with.
- [ ] Act III opens on that record: a friend in one court, an enemy in another, and a carter
      whose town is on a known side.
- [ ] No Act III scene may reverse the war's result to reward a flag.

## Acceptance

- [ ] The tin exists as a data entity with carried, stored, seized, recovered and delivered
      states, and the journal can show each.
- [ ] Regard uses faction reputation only; no new meter exists.
- [ ] The deadline is a dated situation with four ordered warnings, and a late delivery is a
      valid ending.
- [ ] The audience uses one scene contract and three authored answers per court.
- [ ] The carter, the old trader and the three gatekeepers have cast entries and Act III fates.
- [ ] `pnpm check` passes.
