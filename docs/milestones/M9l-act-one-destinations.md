# M9l — Act I's missing cities

**Outcome:** Act I's road covers the cities the world had. Carchemish, Aleppo, Tarsus, Miletus
and Wilusa join the ten destinations, the Kadesh→Hattusa road gets the Carchemish it asks for,
and Knossos is corrected from a working palace to a post-palace town. Each new city ships with
its full content: dossier, roads, cast, side thread, dialogue cards, art, copy, codex, journal,
rumors and market goods.
**Depends on:** M9j, M9k. **Feeds:** M10-T00, M10b.
**Design:** `docs/design/01-regions.md` §2, `docs/design/act-one-dossier.md`,
`docs/design/threads-and-climaxes.md` §4.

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

### M9l-T02 — Routes, roads and decks

- [ ] Author the legs that make the five reachable: Ugarit→Aleppo, Aleppo→Emar,
      Emar→Carchemish, Carchemish→Hattusa, Hattusa→Tarsus, Tarsus→Ugarit, Miletus→Rhodes,
      Wilusa→Rhodes or Wilusa→Miletus.
- [ ] Each new leg draws one to two scenes from an authored deck: its own archetypes and
      variants, its own landfall, and its own weather and patrol placement. No leg is a
      loading screen and none reuses another leg's deck unchanged.
- [ ] The `route.kadesh-hattusa` requirement names the Carchemish court. With Carchemish a
      destination, the requirement is met by a place the player can reach; it may not point at
      a court that has no destination.
- [ ] `pnpm road:audit`, `pnpm explore:audit` and `pnpm map:accuracy` pass at 1280 and 768
      with the new legs.

### M9l-T03 — Destinations, goods and cargo

- [ ] Each new destination owns the five pools — arrival, market, harbor, temple, evening —
      with at least one beat each, written for that town, and no template echo.
- [ ] Market rows and goods suit each place: Carchemish timber, grain and the Euphrates toll;
      Aleppo wool, wine and pilgrimage oil; Tarsus horses, cloth and Cilician copper; Miletus
      oil, pottery and Aegean trade; Wilusa wool, horses and the northern road.
- [ ] **Tin seeds for Act II's cargo.** Carchemish and Tarsus carry the first sight of tin
      moving east to west, and one person says where it comes from. The seed is a mention, not
      a contract: no Act II flag is written in Act I.
- [ ] Each new destination is a place mark on the world chart, with a phase table entry that
      matches `00-timeline.md`; no activity exists in a phase where the place is gone.

### M9l-T04 — Cast, dialogue and threads

- [ ] Two to three recurring people per new city, each with a want, a pressure and a
      through-line recorded in `docs/design/cast-threads.md`.
- [ ] One side thread per new city, connected to the main thread _A Borrowed Name_: a person
      who can testify to the dead son, a road that delays the bag, a court that can open the
      Mycenae road. Each may change what the gate asks; none may stand in for it.
- [ ] Dialogue cards for every new speaker, with node ids, choice ids and the effects the
      answers carry. No card without a scene that proposes it and a scene that closes it.
- [ ] Contracts, promises and situations for each city, with a non-violent route for every
      major situation.

### M9l-T05 — Art and images

- [ ] A hero plate for each new destination, or a recorded refusal with a route in
      `docs/ASSETS.md`, as the shipped seven did.
- [ ] Place art for the new texture nodes: gate, temple, market, harbor, workshop, ford.
- [ ] Portraits for the new recurring cast, beat art for the arrival and the main-thread
      scenes, local water, and an audio owner for each new place.
- [ ] `pnpm asset:check` and the art budget pass; no plate is reused for two cities.

### M9l-T06 — Copy

- [ ] Destination copy inside the CONTENT §4 budget: the place reading, the arrival, the five
      pools, the codex entries, the journal entries and the rumors.
- [ ] Codex entries unlock only after the scene or line that teaches them, and every factual
      line carries a status.
- [ ] Every reference to a ruler, a past war or a toll follows M9k's rules: a speaker with a
      reason, one or two sentences, no hindsight.
- [ ] Ambient lines at the new gates, markets, temples and harbors, and at least one place
      event per city. No long beat, no template echo; `pnpm prose:lint` and
      `pnpm story:audit` pass.

### M9l-T07 — Knossos corrected

- [ ] Rewrite `docs/design/dossiers/knossos.md`: the palace and its Linear B archive belong to
      the century before Act I, and the final destruction is dated c. 1370–1350 BCE (debated).
      By c. 1230 Knossos is a town around a ruin with a local lord, not a working palace.
- [ ] Rewrite the Knossos content so no scene presents a living palace archive: the palace is
      a ruin, a memory, or a source of old clay. Art that shows a working palace is replaced.
- [ ] The date status is `unresolved` where the sources disagree, and the copy does not settle
      it.

### M9l-T08 — Gate C and the slate

- [ ] `M9-M19-production-waves.md` Gate C reads fifteen destinations, and the Act I paragraph
      names the five.
- [ ] `pnpm content:coverage`, `pnpm content:continuity`, `pnpm card:check` and
      `pnpm story:check` pass with the larger act.
- [ ] A persona run completes Act I through its main thread with fifteen destinations
      reachable, and the act's length is measured again.

## Acceptance

- [ ] Fifteen Act I destinations exist, each with a dossier, a phase table and five pools.
- [ ] Every new leg has its own deck, landfall and placement rules.
- [ ] Each new city has two to three recurring people, one side thread, dialogue cards, a hero
      plate or a recorded refusal, place art, portraits, codex, journal, rumors and market
      goods.
- [ ] Tin appears as a mention in Carchemish and Tarsus and writes no Act II flag.
- [ ] Carchemish is reachable, and no route requirement names a court without a destination.
- [ ] Knossos is a post-palace town in every scene, in its dossier and in its art.
- [ ] Wilusa carries the Alaksandu treaty as its Hittite evidence and does not foreshadow the
      Trojan War.
- [ ] Every new historical claim has a status and a source.
- [ ] `pnpm check` passes.
