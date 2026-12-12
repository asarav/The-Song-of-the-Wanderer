# M9l — Act I's missing cities

**Outcome:** Act I's road covers the cities the world had. Carchemish, Aleppo, Tarsus, Miletus
and Wilusa join the ten destinations, the Kadesh→Hattusa road gets the Carchemish it asks for,
and Knossos is corrected from a working palace to a post-palace town.
**Depends on:** M9j. **Feeds:** M9k, M10-T00.
**Design:** `docs/design/01-regions.md` §2, `docs/design/act-one-dossier.md`.

## Tasks

### M9l-T01 — Five dossiers

- [ ] Write a destination dossier for each new place on the shipped template: people and
      social roles, food, music, stories, work, the ordinary want, the cost, the unknown, and
      a phase table. Each historical claim carries a status and a source.
- [ ] **Carchemish:** the Hittite viceroyalty on the Euphrates, a cadet branch of the royal
      house, the crossing to Mesopotamia, and the court Emar's appeals go to.
- [ ] **Aleppo:** the vassal kingdom of Halab with its own king, the storm god's temple, and
      the Orontes road between Ugarit and Emar.
- [ ] **Tarsus:** the Cilician plain, the Kizzuwatna road between Anatolia and Syria, and a
      town that answers to Hattusa and trades with Cyprus.
- [ ] **Miletus (Millawanda):** a Mycenaean-contact town on the Anatolian coast, named in
      Hittite complaints; the seam between the Aegean and the Hittite world.
- [ ] **Wilusa (Troy):** a Hittite vassal in the northwest, attested in the Alaksandu treaty
      (c. 1280 BCE). The Trojan War is legend and a later decade; it is not staged, and no
      scene promises it.
- [ ] Names that are not documented for the act's year appear as offices, per
      `act-one-dossier.md` §"Who rules, and what people remember".

### M9l-T02 — Routes and the road rule

- [ ] Author the legs that make the five reachable: Ugarit→Aleppo, Aleppo→Emar,
      Emar→Carchemish, Carchemish→Hattusa, Hattusa→Tarsus, Tarsus→Ugarit, Miletus→Rhodes,
      Wilusa→Rhodes or Wilusa→Miletus.
- [ ] The `route.kadesh-hattusa` requirement names the Carchemish court. With Carchemish a
      destination, the requirement is met by a place the player can reach; it may not point at
      a court that has no destination.
- [ ] `pnpm road:audit` and `pnpm map:accuracy` pass at 1280 and 768 with the new legs.

### M9l-T03 — Destinations and pools

- [ ] Each new destination owns the five pools: arrival, market, harbor, temple, evening, with
      at least one beat each and no template echo.
- [ ] Each new destination has a phase table entry that matches `00-timeline.md`, and no
      activity exists in a phase where the place is gone.
- [ ] Every arrival is an authored landfall, and every new destination is a place mark on the
      world chart.

### M9l-T04 — Knossos corrected

- [ ] Rewrite `docs/design/dossiers/knossos.md`: the palace and its Linear B archive belong to
      the century before Act I, and the final destruction is dated c. 1370–1350 BCE (debated).
      By c. 1230 Knossos is a town around a ruin with a local lord, not a working palace.
- [ ] Rewrite the Knossos destination content so no scene presents a living palace archive:
      the palace is a ruin, a memory, or a source of old clay.
- [ ] The date status is `unresolved` where the sources disagree, and the copy does not settle
      it.

### M9l-T05 — Gate C and the slate

- [ ] `M9-M19-production-waves.md` Gate C reads fifteen destinations, and the Act I paragraph
      names the five.
- [ ] `pnpm content:coverage`, `pnpm content:continuity` and `pnpm story:check` pass with the
      larger act.
- [ ] A persona run completes Act I through its main thread with fifteen destinations
      reachable, and the act's length is measured again.

## Acceptance

- [ ] Fifteen Act I destinations exist, each with a dossier, a phase table and five pools.
- [ ] Carchemish is reachable, and no route requirement names a court without a destination.
- [ ] Knossos is a post-palace town in every scene, and its dossier says so.
- [ ] Wilusa carries the Alaksandu treaty as its Hittite evidence and does not foreshadow the
      Trojan War.
- [ ] Every new historical claim has a status and a source.
- [ ] `pnpm check` passes.
