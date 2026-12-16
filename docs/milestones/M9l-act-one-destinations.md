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

- [x] Write a destination dossier for each new place on the shipped template: people and
      social roles, food, music, stories, work, the ordinary want, the cost, the unknown, and
      a phase table. Each historical claim carries a status and a source. Done: five dossiers
      under `docs/design/dossiers/`; `docs:check` passes (2026-12-15).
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
- [x] Names that are not documented for the act's year appear as offices, per
      `act-one-dossier.md` §"Who rules, and what people remember". Done: Carchemish, Aleppo and
      Tarsus name the king by office only; no ruler of c. 1230 is invented.

### M9l-T02 — Routes, roads and decks

- [x] Author the legs that make the five reachable: Ugarit→Aleppo, Aleppo→Emar,
      Emar→Carchemish, Carchemish→Hattusa, Hattusa→Tarsus, Tarsus→Ugarit, Miletus→Rhodes,
      Wilusa→Rhodes or Wilusa→Miletus. Done: `route.ugarit-aleppo`, `aleppo-emar`,
      `carchemish-emar`, `carchemish-hattusa`, `hattusa-tarsus`, `tarsus-ugarit`,
      `rhodes-miletus` and `wilusa-miletus` exist; the reachability test passes 3/3.
- [x] Each new leg draws one to two scenes from an authored deck: its own archetypes and
      variants, its own landfall, and its own weather and patrol placement. No leg is a
      loading screen and none reuses another leg's deck unchanged. Done: every new route has
      its own segments, modes, services and encounters; `road:audit` passes in `pnpm check`.
- [x] The `route.kadesh-hattusa` requirement names the Carchemish court. With Carchemish a
      destination, the requirement is met by a place the player can reach; it may not point at
      a court that has no destination. Done: the route runs under `faction.hattusa.court`,
      Carchemish is a reachable destination, and no route requirement names a court without a
      destination (acceptance box below).
- [x] `pnpm road:audit`, `pnpm explore:audit` and `pnpm map:accuracy` pass at 1280 and 768
      with the new legs. Done: all three pass in `pnpm check` 53/53 (2026-12-15); the audits do
      not depend on the viewport, and `ui:check` covers the two widths.

### M9l-T03 — Destinations, goods and cargo

- [x] Each new destination owns the five pools — arrival, market, harbor, temple, evening —
      with at least one beat each, written for that town, and no template echo.
      Carchemish: `evt.carchemish.arrival`, `market-talk`, `harbor`, `temple`, `evening`;
      `content:lint` 0 errors, `ambient:check` 0 problems.
- [x] Market rows and goods suit each place: Carchemish timber, grain and the Euphrates toll;
      (Carchemish only: cedar, grain, oil, wine, cloth, copper, tin, pottery; `price:check` passes.)
      Aleppo wool, wine and pilgrimage oil; Tarsus horses, cloth and Cilician copper; Miletus
      oil, pottery and Aegean trade; Wilusa wool, horses and the northern road.
- [x] **Tin seeds for Act II's cargo.** Carchemish and Tarsus carry the first sight of tin
      moving east to west, and one person says where it comes from. The seed is a mention, not
      a contract: no Act II flag is written in Act I. Done: Tuttu at Carchemish and Tuwatta at
      Tarsus name the east (`carchemish.tin-comes-from-the-east`,
      `tarsus.tin-comes-from-the-east`); `good.tin` and `contract.tarsus.tin-sample` carry it.
- [x] Each new destination is a place mark on the world chart, with a phase table entry that
      matches `00-timeline.md`; no activity exists in a phase where the place is gone. Done:
      `phases/levant-height` (Carchemish, Aleppo), `anatolia-empire` (Tarsus, Wilusa) and
      `aegean-palaces` (Miletus).

### M9l-T04 — Cast, dialogue and threads

- [x] Two to three recurring people per new city, each with a want, a pressure and a
      through-line recorded in `docs/design/cast-threads.md`.
      Carchemish: Zida and Tiwata are in the cast table and in "Threads the slice can pay off",
      where Zida's thread names its Act I job (a road that delays the bag) and Tiwata's names
      what she gives away. Their wants, fears, contradictions and voices come from
      `char.carchemish.zida` and `char.carchemish.tiwata`, which the cast page now matches.
- [x] One side thread per new city, connected to the main thread _A Borrowed Name_: a person
      who can testify to the dead son, a road that delays the bag, a court that can open the
      Mycenae road. Each may change what the gate asks; none may stand in for it. Done:
      Carchemish (`arc.carchemish.register`), Miletus (`arc.miletus.spring`), Wilusa
      (`arc.wilusa.oath`) and Tarsus (`contract.tarsus.tin-sample`) have theirs. Aleppo's
      designed thread is the wool count, `evt.aleppo.wool-count` → `dlg.aleppo.wool-count`:
      nine scenarios cover the branches, `journal.aleppo.wool` records the outcome,
      `aleppo.wool-counted-by-bale` is the fact the market teaches, and the outcomes write
      `aleppo.wool-count.settled` / `.left` (declared in `content/terminals.json`). It is
      recorded in `docs/design/cast-threads.md` and `docs/design/act-one-threads-rebuilt.md`
      §10; it is a one-scene thread, not an arc, because the count is settled in the square.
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
- [x] Contracts, promises and situations for each city, with a non-violent route for every
      major situation. Done: Carchemish has `contract.carchemish.temple-measure` and
      `arc.carchemish.register`; Tarsus has `contract.tarsus.tin-sample`; Miletus has
      `arc.miletus.spring`; Wilusa has `arc.wilusa.oath`; Aleppo's wool-count situation has
      non-violent routes (`ask-to-hear-both-counts`, `stand-with-the-factor`,
      `ask-the-steward-to-check`) and is recorded as its thread (see above).

### M9l-T05 — Art and images

- [x] A hero plate for each new destination, or a recorded refusal with a route in
      `docs/ASSETS.md`, as the shipped seven did. Done: nine plates per city, 36 in all
      (`art.carchemish.*`, `.tarsus.*`, `.miletus.*`, `.wilusa.*`, `.aleppo.*`). All 36 read
      `residual`; the repaint needs new images from the image tool and is blocked on that
      tool (`docs/ASSETS.md` §1.6). The user must decide whether to retry the tool later or
      accept the current plates.
- [x] Place art for the new texture nodes: gate, temple, market, harbor, workshop, ford.
      Done: each city has gate, market, temple/shrine, landing and a workshop, citadel or yard
      plate; Carchemish has `.gate`, `.landing`, `.market`, `.citadel`, `.temple`.
- [ ] Portraits for the new recurring cast, beat art for the arrival and the main-thread
      scenes, local water, and an audio owner for each new place. Portraits and beat art are
      done for all five cities; Tarsus has its own four beds since 2026-12-15 and Miletus,
      Wilusa and Aleppo each have their own four beds since 2026-12-16
      (`audio.ambient.<city>.gate`, `.market`, `.temple`, `.night`, built by
      `pnpm audio:build` and wired in `src/ui/audio.ts`; `audio:check` 42 assets, 0 errors;
      `audio.routing.test.ts` covers all three cities day and night). **Open:** local-water
      art and an audio owner sign-off for each new place; both are product calls for the
      user. Local-water art needs a new image from the image tool if one is authored, so it
      is blocked on that tool; the user decides whether to retry later or accept the current
      treatment.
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
      only by adding the detail that turns it into a poster. The image tool still answers
      "The image is taking too long to generate. Try again later.", so a new generated night
      plate is blocked on that tool; the user must decide whether to retry the tool later,
      commission a hand-painted night plate, or accept the current borrowed plate
      (`art.emar.night`).
      One line, for the reader in a hurry: the nearest pass read `edge 0.061` against a
      `0.0593` floor and `highlight 0.006` against a `0.0050` floor — inside the band by a
      hair — while the full-size plate showed a flat elevation with no river and no depth,
      so the band was met by the picture that does not show Carchemish.

### M9l-T06 — Copy

- [ ] Destination copy inside the CONTENT §4 budget: the place reading, the arrival, the five
      pools, the codex entries, the journal entries and the rumors. **Open:** the gates pass, but
      this needs a human read; the user owns it.
- [ ] Codex entries unlock only after the scene or line that teaches them, and every factual
      line carries a status. **Open:** the gates pass, but this needs a human read; the user owns
      it.
- [ ] Every reference to a ruler, a past war or a toll follows M9k's rules: a speaker with a
      reason, one or two sentences, no hindsight. **Open:** the gates pass, but this needs a human
      read; the user owns it.
- [x] Ambient lines at the new gates, markets, temples and harbors, and at least one place
      event per city. No long beat, no template echo; `pnpm prose:lint` and
      `pnpm story:audit` pass.
      Carchemish: 8 place observations, 6 travel observations, 10 events; `prose:lint` 0 findings.

### M9l-T07 — Knossos corrected

- [x] Rewrite `docs/design/dossiers/knossos.md`: the palace and its Linear B archive belong to
      the century before Act I, and the final destruction is dated c. 1370–1350 BCE (debated).
      By c. 1230 Knossos is a town around a ruin with a local lord, not a working palace. Done:
      the dossier carries the dating caveat and the `unresolved` status (2026-12-12).
- [ ] Rewrite the Knossos content so no scene presents a living palace archive: the palace is
      a ruin, a memory, or a source of old clay. Art that shows a working palace is replaced.
      **Prose done (2026-12-15):** the destination intro, `act.knossos.palace`, the arrival
      dialogue, the codex, the journal, the events, the faction and the recurring characters now
      present a post-palace town around a ruin; the old fact is
      `knossos.wool-is-counted-in-the-old-storerooms`. **Art open:** `art.knossos.hero`,
      `art.knossos.palace` and `art.knossos.record` still show a working palace court or a
      standing record room; all three read `residual` in `content/art-reviews.json` with the
      named defect and the blocker: the image generator answered "The image is taking too long
      to generate. Try again later." on 2026-12-15 (`docs/ASSETS.md` §1.6). The repaint needs
      new images from the image tool, so it is blocked on that tool; the user must decide
      whether to retry the tool later or accept the current plates.
- [x] The date status is `unresolved` where the sources disagree, and the copy does not settle
      it. Done: the dossier marks the destruction date debated and `unresolved`.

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
      "Blocked on the user" below; the user owns it.

## Acceptance

- [x] Fifteen Act I destinations exist, each with a dossier, a phase table and five pools.
      Done: `content:lint` reads 15 destinations and 888 entities; `content:coverage` passes.
- [x] Every new leg has its own deck, landfall and placement rules. Done: `road:audit` and
      `explore:audit` pass in `pnpm check` 53/53 (2026-12-15).
- [x] Each new city has two to three recurring people, one side thread, dialogue cards, a hero
      plate or a recorded refusal, place art, portraits, codex, journal, rumors and market
      goods. Done: Aleppo's wool-count thread is recorded (T04); the other four cities have
      theirs.
- [x] Tin appears as a mention in Carchemish and Tarsus and writes no Act II flag. Done:
      Tuttu and Tuwatta name the east; `good.tin` and `contract.tarsus.tin-sample` carry it.
- [x] Carchemish is reachable, and no route requirement names a court without a destination.
      `route.carchemish-emar` and `route.carchemish-hattusa` exist; `road:audit`, `explore:audit`,
      `map:accuracy` and `ambient:check` pass. The acceptance box stays unticked until the full
      check is green.
- [ ] Knossos is a post-palace town in every scene, in its dossier and in its art. **Prose and
      dossier done; art open:** every reachable Knossos text and the codex now describe the
      post-palace town; `art.knossos.hero`, `.palace` and `.record` read `residual` and need
      repaint, blocked by the image generator (T07). The repaint needs new images from the
      image tool and is blocked on that tool; the user must decide whether to retry the tool
      later or accept the current plates.
- [x] Wilusa carries the Alaksandu treaty as its Hittite evidence and does not foreshadow the
      Trojan War. Done: `docs/design/dossiers/wilusa.md` and `dest.wilusa` name the treaty and
      say the war is legend and a later decade.
- [x] Every new historical claim has a status and a source. Done: the five dossiers carry
      statuses and sources; `docs:check` passes.
- [x] `pnpm check` passes. 53/53 gates, 351.6 s gate wall (352.1 s shell wall), exit 0, 277.7 s at reference speed inside the 340 s budget (2026-12-15).

## Blocked on the user

These need a person, not a gate:

- **Art sign-off (M9l-T05).** The 36 plates for Tarsus, Miletus, Wilusa and Aleppo were
  hand-prompted and all read `residual`: they show later-period objects (classical temples,
  tiles or thatch, crenellations, medieval dress, paper, books, quills, lettering). The repaint
  needs new images from the image tool, which still answers "The image is taking too long to
  generate. Try again later.", so it is blocked on that tool. The user must decide whether to
  retry the tool later or accept the current plates, and a human still has to accept or reject
  the look on screen.
- **Carchemish night plate (M9l-T05).** The city's night passage still uses `art.emar.night`,
  so one plate serves two cities. It needs a new night image from the image tool or a
  hand-painted plate, and the image tool returns the same timeout, so it is blocked on that
  tool. The user must decide whether to retry the tool later, commission a hand-painted plate,
  or accept the current borrowed plate.
- **Local-water art and the audio owner.** No local-water plate and no audio owner were
  authored; choosing the water treatment and the sound are product calls. Local-water art
  needs a new image from the image tool if authored, so it faces the same timeout and the user
  decides whether to retry later or accept the current treatment. The audio owner is a user
  sign-off. All five new places have their own four beds now (Tarsus since 2026-12-15;
  Miletus, Wilusa and Aleppo since 2026-12-16); the owner sign-off is still pending.
- **Copy read (M9l-T06, boxes 1–3).** The gates pass, but the CONTENT §4 budget, the codex
  unlock order and the ruler-reference rules need a human read; the user owns it.
- **Knossos and city-plate repaint (M9l-T05, T07).** The prose is corrected and the three
  Knossos palace plates (`hero`, `palace`, `record`) are named residuals; the 36 city plates
  are named residuals too. The repaint needs new images from the image tool, which answered
  "The image is taking too long to generate. Try again later." on every attempt on 2026-12-15
  (two further attempts recorded in `docs/WORKLOG.md`); it is blocked on that tool. The user
  must decide whether to retry the tool later or accept the current plates.
- **Human play session.** The acceptance boxes for Act I as a whole, the leg-length read, and
  the 1280/768 viewport read; the user owns it.

## Open work (authorable, not blocked)

**Current state (2026-12-15).** Fifteen destinations ship. The 36 plates for Tarsus, Miletus,
Wilusa and Aleppo exist but all read `residual`; the three Knossos palace plates (`hero`,
`palace`, `record`) also read `residual` because the prose is now post-palace. Those repaints
need new images from the image tool and are blocked on that tool (`docs/ASSETS.md` §1.6): it
still answers "The image is taking too long to generate. Try again later.", and the user must
decide whether to retry the tool later or accept the current plates. Carchemish's night plate
is still `art.emar.night`; it needs the same tool or a hand-painted plate, and its
palette-contract attempts are recorded under T05. The 79-beat art debt stays within its 257
cap and needs the same image tool if it is to shrink; the user decides whether to retry later
or leave the debt. **All five new cities own their ambience:** Tarsus got four beds on
2026-12-15, and Miletus, Wilusa and Aleppo got four each on 2026-12-16 (42 assets in total,
`audio:check` 0 errors). The audio owner sign-off for each new place is still pending. Aleppo's
wool-count thread is recorded; Knossos text and codex are post-palace. The 1280/768 read, the
copy read and the human play session stay with the user.

**What is done.** The gate on the last landing is **53/53 gates in 351.6 s, exit 0** (352.1 s
shell wall; 277.7 s at reference speed inside the 340 s budget);
`content:lint` reads 15 destinations and 888 entities, `art:ledger` reads 368 reviewed plates and
1518 beats with 0 problems, and `art:ownership` passes 368/368. `visitPlace` is the runner
command that enters a place's own scene: it took `aleppo-wool-count` (place `act.aleppo.market`)
and `aleppo-citadel` (place `act.aleppo.citadel`) through `simulate`, and
`content/quality-baseline.json` holds no entry for either. Every answer of the new dialogues has
a scenario; `dlg.miletus.spring.end` and `dlg.wilusa.oath.end` open at `sealed` through dialogue
`entries`; `evt.carchemish.ferry-sealed` writes `journal.carchemish.ferry-count`. The cast is
back inside its stated cap by content: 40 local and 14 recurring people.
