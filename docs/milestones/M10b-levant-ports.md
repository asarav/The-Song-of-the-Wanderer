# M10b — The Levant's other ports: Tyre and Sidon

**Outcome:** Act II's Levant road gains Tyre and Sidon. They are the two great Phoenician
harbours south of Byblos, and the traveller passes them on the way from Ugarit to Canaan and
Egypt. Both are Act II destinations: they hold a court's favour track, they see the tin pass,
and they carry the coast's memory into Act III.
**Depends on:** M10-T00, M10-T01. **Feeds:** M11.
**Design:** `docs/design/01-regions.md` §2, `docs/design/threads-and-climaxes.md` §4c.

## Why they are Act II, not Act I

Act I's road ends in the Aegean. The southbound crossing through Canaan is Act II's opening
(`M10-T00`), so Tyre and Sidon belong to the act that walks it. They are not added to Act I's
fifteen; the act already carries its full slate.

## Tasks

### M10b-T01 — Two dossiers

- [ ] Write a dossier for each port on the shipped template, with a phase table and a source
      and status for every historical claim.
- [ ] **Tyre:** an island harbour with two entrances, a king's house, a temple of Melqart's
      city god, and the purple dye works. Tyre's own king answers to Egypt in this period.
- [ ] **Sidon:** an older mainland harbour with a sheltered roadstead, a glass and dye trade,
      and a king who keeps his own fleet. The two cities are rivals and neighbours.
- [ ] Names that are not documented for the act's year appear as offices.

### M10b-T02 — Routes and landfalls

- [ ] Author the coastal legs: Byblos→Sidon, Sidon→Tyre, Tyre→the Canaan road. Each leg draws
      from its own deck, with its own landfall and its own patrol and weather placement.
- [ ] A sea arrival at Tyre uses the island approach; a road arrival at Sidon uses the
      mainland gate. Neither is a menu choice.
- [ ] `pnpm road:audit`, `pnpm explore:audit` and `pnpm map:accuracy` pass at 1280 and 768.

### M10b-T03 — Destinations, goods and cargo

- [ ] Each port owns the five pools: arrival, market, harbor, temple, evening.
- [ ] Market rows and goods suit each harbour: purple dye, cedar, glass, oil, wine, grain and
      the coastal toll. Sidon sells what Tyre's island cannot store.
- [ ] **The tin passes here.** Both ports see the cargo on its way, and one carter speaks of
      the buyer he was told to expect. This is the act's main thread seen from the coast; it
      writes no new flag.
- [ ] Each port is a place mark with a phase table entry that matches `00-timeline.md`.

### M10b-T04 — Cast, dialogue and threads

- [ ] Two to three recurring people per port: a dye master, a harbour master, a king's
      steward, a ship's owner with a debt.
- [ ] One side thread per port that feeds the act's favour tracks: a cargo that must reach a
      court, a witness who can open a throne room, a quarrel a king will hear.
- [ ] Dialogue cards with node ids, choice ids and effects for every new speaker.

### M10b-T05 — Art and images

- [ ] A hero plate for each port, or a recorded refusal with a route in `docs/ASSETS.md`. Tyre
      must read as an island with two entrances, not as a walled mainland town.
- [ ] Place art for the dye works, the harbour, the temple and the king's house; portraits for
      the new cast; local water and an audio owner for each port.
- [ ] No plate is reused from Byblos or Ugarit.

### M10b-T06 — Copy

- [ ] Place reading, arrival, five pools, codex, journal, rumors and ambient lines, inside the
      CONTENT §4 budget.
- [ ] Earlier wars and rulers follow M9k's rules; the Egyptian garrison on the coast is named
      as a fact the people feel, not explained.
- [ ] Purple dye is written as work and smell, not as a luxury list.

## Acceptance

- [ ] Both ports are destinations with a dossier, a phase table, five pools and market goods.
- [ ] Three coastal legs exist with their own decks and landfalls.
- [ ] Each port has two to three recurring people, one side thread that feeds a favour track,
      dialogue cards, art and copy.
- [ ] The tin passes both ports without writing a new flag.
- [ ] Every historical claim carries a status and a source.
- [ ] `pnpm check` passes.
