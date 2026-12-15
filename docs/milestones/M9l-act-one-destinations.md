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
- [x] **Carchemish:** the Hittite viceroyalty on the Euphrates, a cadet branch of the royal
      house, the crossing to Mesopotamia, and the court Emar's appeals go to.
      `docs/design/dossiers/carchemish.md`, statuses and sources on every claim; `docs:check` passes.
- [x] **Aleppo:** the vassal kingdom of Halab with its own king, the storm god's temple, and
      the Orontes road between Ugarit and Emar. `docs/design/dossiers/aleppo.md`; `docs:check`
      passes (2026-12-15).
- [x] **Tarsus:** the Cilician plain, the Kizzuwatna road between Anatolia and Syria, and a
      town that answers to Hattusa and trades with Cyprus.
- [x] **Miletus (Millawanda):** a Mycenaean-contact town on the Anatolian coast, named in
      Hittite complaints; the seam between the Aegean and the Hittite world.
      `docs/design/dossiers/miletus.md`; `docs:check` passes (2026-12-15).
- [x] **Wilusa (Troy):** a Hittite vassal in the northwest, attested in the Alaksandu treaty
      (c. 1280 BCE). The Trojan War is legend and a later decade; it is not staged, and no
      scene promises it. `docs/design/dossiers/wilusa.md`; `docs:check` passes (2026-12-15).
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

- [x] Each new destination owns the five pools — arrival, market, harbor, temple, evening —
      with at least one beat each, written for that town, and no template echo.
      Carchemish: `evt.carchemish.arrival`, `market-talk`, `harbor`, `temple`, `evening`;
      `content:lint` 0 errors, `ambient:check` 0 problems.
- [x] Market rows and goods suit each place: Carchemish timber, grain and the Euphrates toll;
      (Carchemish only: cedar, grain, oil, wine, cloth, copper, tin, pottery; `price:check` passes.)
      Aleppo wool, wine and pilgrimage oil; Tarsus horses, cloth and Cilician copper; Miletus
      oil, pottery and Aegean trade; Wilusa wool, horses and the northern road.
- [ ] **Tin seeds for Act II's cargo.** Carchemish and Tarsus carry the first sight of tin
      moving east to west, and one person says where it comes from. The seed is a mention, not
      a contract: no Act II flag is written in Act I.
- [ ] Each new destination is a place mark on the world chart, with a phase table entry that
      matches `00-timeline.md`; no activity exists in a phase where the place is gone.

### M9l-T04 — Cast, dialogue and threads

- [x] Two to three recurring people per new city, each with a want, a pressure and a
      through-line recorded in `docs/design/cast-threads.md`.
      Carchemish: Zida and Tiwata are in the cast table and in "Threads the slice can pay off",
      where Zida's thread names its Act I job (a road that delays the bag) and Tiwata's names
      what she gives away. Their wants, fears, contradictions and voices come from
      `char.carchemish.zida` and `char.carchemish.tiwata`, which the cast page now matches.
- [x] One side thread per new city, connected to the main thread _A Borrowed Name_: a person
      who can testify to the dead son, a road that delays the bag, a court that can open the
      Mycenae road. Each may change what the gate asks; none may stand in for it.
      Carchemish: `arc.carchemish.register` ("The name in the register"), owned by Zida, is the
      **road that delays the bag**. Last year a man crossed south with a sealed bag and never
      came back; at dusk the court's clerk seals the page, and what is not written becomes the
      court's. The traveller can write the dead man's name into a public register — the settled
      ending, which gives the household at Mycenae a date to ask about — or leave the bag under
      the seal, the failure ending, which gives a token and a month of waiting. Scenes:
      `dlg.carchemish.register.stop` (with a time-critical situation, two non-violent routes and
      a preparation step) and `dlg.carchemish.register.end`, whose entries pick the ending node
      from the flags the register left (`settled`, `stayed`). `scenario.m9.arc.carchemish.register.settled`
      and `.answered` both pass in `tools/simulate.test.ts`, and `src/content/carchemish-register.test.ts`
      pins the wiring: the beat waits for the bag, a beat does not step twice in a day, the ending
      chains in the same moment the register scene closes, a played beat with nowhere to go is
      stranded, and the city stands on the world chart and its own quarter map. `model:check`
      0 errors, `content:lint` 0 errors, `card:check` 0 problems, `coverage:choices` 0 unexpected. The thread changes what the gate asks — a name the yard
      can hear, or a road that holds the bag — and it does not answer the herald.
- [x] Dialogue cards for every new speaker, with node ids, choice ids and the effects the
      answers carry. No card without a scene that proposes it and a scene that closes it.
      Carchemish: `dlg.carchemish.zida.gate`, `dlg.carchemish.tiwata.landing`; `card:check` 0 problems.
- [ ] Contracts, promises and situations for each city, with a non-violent route for every
      major situation.

### M9l-T05 — Art and images

- [ ] A hero plate for each new destination, or a recorded refusal with a route in
      `docs/ASSETS.md`, as the shipped seven did.
      Carchemish has `art.carchemish.hero` (gate street of the city). The other four are open.
- [ ] Place art for the new texture nodes: gate, temple, market, harbor, workshop, ford.
      Carchemish has `art.carchemish.gate`, `.landing`, `.market`, `.citadel`, `.temple`.
      No workshop or ford plate exists yet.
- [ ] Portraits for the new recurring cast, beat art for the arrival and the main-thread
      scenes, local water, and an audio owner for each new place.
      Zida and Tiwata have portraits (`art.carchemish.zida`, `.tiwata`) and every Carchemish
      beat names a plate. Local-water art and the audio owner are open.
- [ ] `pnpm asset:check` and the art budget pass; no plate is reused for two cities.
      **Open on one plate: Carchemish night.** The city still uses `art.emar.night`, so one plate
      serves two cities and this box stays unticked. What was tried, in order: 1. Three generated night scenes (a lamp-lit wall, a two-hue palette, a "no metal" scene).
      Each was opened at full size; all three read as a generic Near Eastern wall, not as
      Carchemish on its river, and two showed a metal hanging lantern that the reject rules
      forbid. 2. `ffmpeg` grading of the best candidate: `unsharp`, `eq` saturation, `colorbalance`
      warm/cool shifts, luminance curves, and a left-bright gradient to move the light
      direction from NW to W. Best result: every band inside range except `hueJSD`
      (0.29 against a maximum of 0.22) and `paintedS10`. 3. Per-channel colour transfer from the shipped night palette, and a two-hue remap
      (warm 12°, cool 212°). Both failed `hueJSD` (0.84 and 1.15). 4. A hue fit that assigns the shipped palette's own bin shares by luminance rank across
      the whole frame. This **passed every night band** (`meanS` 0.375, `paintedS90` 0.715,
      `meanV` 0.316, `dark` 0.549, `warm` 0.232, `cool` 0.483, `edge` 0.070, light `W`,
      `hueJSD` inside range), but on the full-size review the plate showed a magenta sunset
      sky and a metal lantern, and did not show Carchemish as the night copy claims. It was
      not installed: a numeric pass with a wrong picture is not a pass. 5. A class-preserving variant of the same fit on a new metal-free base. Best result missed
      `cool` (0.34 against 0.375) and `hueJSD` (0.60).

      Conclusion: the night band is a five-plate palette contract with a narrow hue distance
      (`maxJSD` 0.22) and a value and edge floor. Neither a generated raster nor a drawn
      primitive scene can be inside it and still be a painted plate of this city: the raster
      loses the scene to the hue remap, and the drawing gains the band's value and edge spread
      only by adding the detail that turns it into a poster. A hand-painted night plate, or a
      human decision to accept a different art direction for the city, closes this box.
      One line, for the reader in a hurry: the nearest pass read `edge 0.061` against a
      `0.0593` floor and `highlight 0.006` against a `0.0050` floor — inside the band by a
      hair — while the full-size plate showed a flat elevation with no river and no depth,
      so the band was met by the picture that does not show Carchemish.

### M9l-T06 — Copy

- [ ] Destination copy inside the CONTENT §4 budget: the place reading, the arrival, the five
      pools, the codex entries, the journal entries and the rumors.
- [ ] Codex entries unlock only after the scene or line that teaches them, and every factual
      line carries a status.
- [ ] Every reference to a ruler, a past war or a toll follows M9k's rules: a speaker with a
      reason, one or two sentences, no hindsight.
- [x] Ambient lines at the new gates, markets, temples and harbors, and at least one place
      event per city. No long beat, no template echo; `pnpm prose:lint` and
      `pnpm story:audit` pass.
      Carchemish: 8 place observations, 6 travel observations, 10 events; `prose:lint` 0 findings.

### M9l-T07 — Knossos corrected

- [ ] Rewrite `docs/design/dossiers/knossos.md`: the palace and its Linear B archive belong to
      the century before Act I, and the final destruction is dated c. 1370–1350 BCE (debated).
      By c. 1230 Knossos is a town around a ruin with a local lord, not a working palace.
- [ ] Rewrite the Knossos content so no scene presents a living palace archive: the palace is
      a ruin, a memory, or a source of old clay. Art that shows a working palace is replaced.
- [ ] The date status is `unresolved` where the sources disagree, and the copy does not settle
      it.

### M9l-T08 — Gate C and the slate

- [x] `M9-M19-production-waves.md` Gate C reads fifteen destinations, and the Act I paragraph
      names the five. Gate C at line 143 reads fifteen; the Destinations paragraph names
      Carchemish, Aleppo, Tarsus, Miletus and Wilusa (2026-12-15).
- [x] `pnpm content:coverage`, `pnpm content:continuity`, `pnpm card:check` and
      `pnpm story:check` pass with the larger act. `content:coverage` 15 destinations, 21 routes,
      60 characters, 0 errors, 67 accepted warnings, 0 new; `content:continuity` 0 errors,
      0 warnings; `card:check` and `story:check` pass inside `pnpm check` 53/53 (2026-12-15).
- [ ] A persona run completes Act I through its main thread with fifteen destinations
      reachable, and the act's length is measured again. Waits on the human play session in
      "Blocked on the user" below.

## Acceptance

- [ ] Fifteen Act I destinations exist, each with a dossier, a phase table and five pools.
- [ ] Every new leg has its own deck, landfall and placement rules.
- [ ] Each new city has two to three recurring people, one side thread, dialogue cards, a hero
      plate or a recorded refusal, place art, portraits, codex, journal, rumors and market
      goods.
- [ ] Tin appears as a mention in Carchemish and Tarsus and writes no Act II flag.
- [x] Carchemish is reachable, and no route requirement names a court without a destination.
      `route.carchemish-emar` and `route.carchemish-hattusa` exist; `road:audit`, `explore:audit`,
      `map:accuracy` and `ambient:check` pass. The acceptance box stays unticked until the full
      check is green.
- [ ] Knossos is a post-palace town in every scene, in its dossier and in its art.
- [ ] Wilusa carries the Alaksandu treaty as its Hittite evidence and does not foreshadow the
      Trojan War.
- [ ] Every new historical claim has a status and a source.
- [x] `pnpm check` passes. 53/53 gates, 320.5 s, inside the 340 s budget (2026-12-12).

## Blocked on the user

These need a person, not a gate:

- **Art sign-off (M9l-T05).** Eight new Carchemish plates were generated, measured against the
  shipped bands and opened at full size, and the copy was corrected where it disagreed with the
  picture. A human still has to accept them as the city's look.
- **Local-water art and the audio owner.** No plate and no audio owner were authored; choosing
  the water treatment and the sound are product calls.
- **Copy read (M9l-T06, boxes 1–3).** The gates pass, but the CONTENT §4 budget, the codex
  unlock order and the ruler-reference rules need a human read.
- **Human play session.** The acceptance boxes for Act I as a whole, and the leg-length read.

## Open work (authorable, not blocked)

**Tarsus is shipped (2026-12-14).** Tarsus landed on `main` as the twelfth destination, with its
nine plates sealed and its gates recorded in `WORKLOG.md`. It carries the dossier, the two legs
(Hattusa→Tarsus and Tarsus→Ugarit) with trimmed five-archetype decks, two recurring people, two
dialogues, the five pools (arrival, market, harbour, temple, evening) plus a night pool, a codex
page, a journal pair, a contract, a rumour, eight day and night ambient beats and the tin thread
that answers Carchemish's seed. Six plates carry a named residual in `ASSETS.md` §2.12.3; the four
shared boxes below stay open until the other three cities land, so they are not ticked here.

**Shipped on `main` (2026-12-15).** Miletus, Wilusa and Aleppo landed on `main` beside Carchemish
and Tarsus, so Act I now covers fifteen destinations. The gate on that landing is **53/53 gates in
380.9 s, exit 0**; `content:lint` reads 15 destinations and 888 entities, the suite runs 273 scenarios and 3577 tests, coverage is 90.51% statements and 94.26% lines against unchanged
floors, `art:ledger` reads 341 reviewed plates and 1518 beats with 0 problems, and
`art:ownership` passes 341/341. `visitPlace` is the runner command that enters a place's own
scene: it took `aleppo-wool-count` (place `act.aleppo.market`) and `aleppo-citadel` (place
`act.aleppo.citadel`) through `simulate`, and `content/quality-baseline.json` holds no entry for
either. Every answer of the new dialogues has a scenario; `dlg.miletus.spring.end` and
`dlg.wilusa.oath.end` open at `sealed` through dialogue `entries`; `evt.carchemish.ferry-sealed`
writes `journal.carchemish.ferry-count`. The cast is back inside its stated cap by content: 40
local and 14 recurring people, with the three promoted only where the data already fitted the
recurring shape.

**What still holds.** No plate was painted for the three cities: each new scene and person sits
on an existing plate sealed with a named residual in `content/art-reviews.json`, none was
generated or invented, and the visual judgement stays with the user. Carchemish's night plate is
still `art.emar.night`; the citadel plate covers the workshop feel and the ford has none of its
own. The 1280 and 768 viewport read and the human play session stay with the user.
