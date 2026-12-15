# M9–M19 — Production waves

**Status:** M9d–M9i complete; M10 active; M11–M19 future · **Depends on:** M8

Directional plan for everything after Gate B (M8). These milestones are specified here
and split into individual files at the start of each wave, so late content is planned
with the knowledge gained earlier.

**Rule:** do not author region content before its dossiers exist and its phase table is
approved. Do not start a region milestone until the previous one passes Gate C.

## Common deliverables per region milestone (M9–M14)

Every region milestone delivers its **full chronology**, not just an opening state:

1. **Pack** — manifest, dependencies, region and destination entities.
2. **Dossiers** — one per destination, ten sections, evidence ledger, bibliography.
3. **Phase table** — start state through the region's end state, with dates.
4. **World-event hooks** — what enters the region, when, and how it is felt locally.
5. **Destinations** — 4–6 per region; activities for every phase they exist in.
6. **Cast** — 4–6 major, 10–15 recurring, 20–40 local; briefs and itineraries.
7. **Arcs** — one per major character, with resolution and failure states.
8. **Languages** — family, script, tiers, learning path, interpreters, mutual
   intelligibility.
9. **Factions** — institutions, interests, obligations, conflicts, control.
10. **Economy** — regional goods, production/consumption, price bands, contracts.
11. **Routes** — regional network plus joints to neighboring regions; authored distance,
    pace, decks, gates and closures. No route requirements and no required checkpoint.
12. **Storylets** — arrival, market, route-deck and place day/night pools; no fixed road
    script.
13. **Knowledge plan** — what can be learned, from whom, how it distorts.
14. **Geography** — region coast, river, terrain, lakes/seas, roads, place marks, local
    water, distance scale and fog grid pass `map:accuracy` and render at both widths.
15. **Scenarios and coverage** — one scenario per major arc; coverage report clean.
16. **Historical review** — provenance and reviewer recorded.
17. **Situations** — each major arc includes at least one situation with two or three
    routes and one non-violent route; additional situations as the story needs; no
    per-region quota. Situations support deferral or state a deadline.
18. **Road loop** — each region's routes declare distance, modes, legs, authored
    encounter decks and repeatable archetypes with location variants. Health, Food and
    Water are visible; grain is last-resort cargo opened only when Food is short, with a
    spoken transition. No tactical combat.
19. **Thread ledger** — a derived view over contracts, arcs, promises, obligations and
    situations, with one line of what next, a giver, a return place and the last change.
    No saved quest object, objective list or marker.
20. **City encounters** — day/night events selected by story beat and place, using the
    same route grammar and the place's own art.
21. **Scale and access check** — the region adds its measured pack weight, save size and
    route volume to the M14b gate, and its surfaces to the M14c accessibility and
    localisation checks.

### Content budget per region

| Item                 | Budget              |
| -------------------- | ------------------- |
| Destinations         | 4–6                 |
| Major characters     | 4–6                 |
| Recurring characters | 10–15               |
| Local characters     | 20–40               |
| Events and storylets | 80–150              |
| Dialogue             | 15,000–25,000 words |
| Journal/codex        | 4,000–8,000 words   |

Exceeding the budget is allowed only with a written reason in the milestone file and a
corresponding cut elsewhere.

## The act break

Every act hands over to the next on an **act break**: a read-only passage in the prologue's
form, one beat beside its own plate, with a Continue control and dots, and no new choice.
`docs/design/act-break.md` holds the shape and
[ADR-0102](../DECISIONS/ADR-0102-an-act-break-hands-over-to-the-next-act.md) the decision.
The act break says four things in order: what the traveller did, what they carry, what the
world did in the skip, and the land, ruler and quarrel the next act turns to. It reads
knowledge only and claims no future, and its historical lines carry provenance.

| Act break        | Authored in                 | Owes                                                           |
| ---------------- | --------------------------- | -------------------------------------------------------------- |
| Prologue → Act I | shipped (`src/ui/title.ts`) | —                                                              |
| Act I → Act II   | M9, with M10's dossiers     | the Nile, the Hittite court and the war east of the Levant     |
| Act II → Act III | M15                         | the courts' standing after the cargo, and the roads still open |
| Act III → Act IV | M16                         | what stands after the collapse, region by region               |
| Act IV → Act V   | M16b                        | the smaller world and the generations that carry it            |
| Act V → epilogue | M17                         | what the traveller leaves                                      |

An act break is written after the next act's dossiers exist and before that act is
playable. No act opens on a summary of the act the player just played, and the act break is
the only handover: the act's closing card moves into it.

---

## M9 — Act I: The Connected World (Eastern Mediterranean)

**Goal:** make the opening region a real act: a functioning network with visible
tensions, before the collapse.

**Destinations (candidates, to be researched):** Mycenae, Pylos or Tiryns, Knossos or
Chania, Hattusa, Ugarit (expanded inland ties), Byblos, a Canaanite inland town, Enkomi
or Kition on Cyprus, a Rhodes or coastal Anatolian stop. **The five added by M9l (shipped on
`main` 2026-12-15):** Carchemish, Aleppo, Tarsus, Miletus (Millawanda) and Wilusa (Troy).

**Languages:** Mycenaean Greek (Linear B), Hittite, Ugaritic, Akkadian, Canaanite
dialects, Hurrian where appropriate.

**Factions:** palace administrations, temple institutions, merchant houses, Hittite
court, harbor authorities, craft communities.

**Economy:** copper, tin, bronze objects, textiles, olive oil, wine, grain, timber,
silver, pottery, aromatics.

**Routes:** Aegean sea lanes, Anatolian overland, Levantine coast, Cyprus crossroads.

**Act I main thread:** _A Borrowed Name_ — a dying man asks a stranger to take his bag home,
and his household asks the stranger to be him. It ends with the son's name read aloud in the
Mycenae yard and three answers: take the name, say he is dead, or say nothing
(`ADR-0094`, `docs/design/threads-and-climaxes.md` §4). Scoped as **M9j**. The act advances
only through its gate flags, `main.act1.name-taken`, `-name-refused` and `-name-silent`, and
each gives something and takes something.

**Act I side threads:** reputation across courts; a merchant network that spans three ports;
a craft family displaced by palace demand; first rumors of routes east and south; the
protagonist's local names begin to diverge. Each may change what the gate asks of the
traveller; none may stand in for it.

**Act I world references:** each region names the world it lives in — a ruler, a past war, a
noble's claim, or the reason a toll or border exists — in one or two lines from a speaker who
cares (`docs/design/act-one-dossier.md` §"Who rules, and what people remember"). Scoped as
**M9k**. No narrator, no lecture, no hindsight.

**Act I → Act II act break:** the act closes on the act break that hands Act II its world
(`docs/design/act-break.md`, ADR-0102). It lands with M10's dossiers, because its cards
name Egypt's court, the Hittite king and the war between Assyria and Babylon. The current
closing card — day, purse and threads — is folded into it, not kept beside it.

**Writing guardrails:** every act's copy is held by the rules in
`docs/design/writing-guardrails.md`: no ledger framing in a line or in a story plan, history
that does not bend, short main-thread beats in every act, earned access, one voice per speaker,
a story with one human want and one value, and a card that carries its proof. The gates are
`prose:ledger`, `prose:hindsight`, `prose:beats`, `history:claims` and `story:check`, all in
`pnpm check`; the implementation and its open tasks are **M9n**. What the gates cannot see — nine
arcs sharing one shape, endings that restate themselves, one road choice repeated — is read in
`docs/design/storyline-review-2026-12-13.md` and rewritten under **M9o**.

**Exit (Gate C):** fifteen destinations (raised 2026-12-12 by M9l: Carchemish, Aleppo,
Tarsus, Miletus and Wilusa join the ten), two language families, one regional arc with three
outcomes, a full travel chain from Ugarit to the Aegean, and a persona run that completes
Act I **through its main thread** (revised 2026-12-12 by ADR-0094; the earlier exit asked
for a run without the main mystery, which left the act with nothing to end on). At least one confrontation and one deferrable situation
are playable; each major situation has a non-violent route. The road has authored legs,
repeatable location variants, visible health/food/water and at least one resupply choice;
the Thread ledger answers what is open and where to return.

### M9b — The road and the threads (Gate C revision)

**Status:** Closed 2026-12-07 — folded into M9f by Plan v12. The fixed-stop road below
is retained as the historical Gate C revision; generated travel replaced it.
**Decision:** ADR-0046

**Goal:** make the journey the second half of the game. A route is a sequence of authored
legs, not a fare and a cutscene. Encounters (marauders, patrols, abandoned cargo, people
who need help, damaged caravans) are authored archetypes with two or three location
variants; they resolve through talk, pay, stand, run, craft or knowledge, never turn-based
combat. The player has one Health bar and Food/Water counted in days; supplies are spent
at leg boundaries, and starvation/thirst are named conditions. A small road-skill set and
existing knacks visibly change the stakes. Contracts, arcs, promises and obligations feed a
derived Thread ledger, not a saved quest log. City day/night encounters use the same
grammar.

**Exit:** the Ugarit–Emar vertical slice runs end to end in the browser; three authored
leg events, one hunt/gather, one skill-scaled stake, one thread deferral and return, and
one world-state variant are visible; the five player questions are answerable from the road
screen; flag-off screens are unchanged; no combat screen or survival meter exists.

### M9 follow-up — Loans and temple depositories (carried from M7-T11)

**Status:** proposal only, not scheduled, and not part of the Gate C exit. The proposal is
[`docs/design/loans-and-temple-depositories.md`](../design/loans-and-temple-depositories.md).
It waits for the T09 object model, an approved proposal, a separate plan, and an ADR for
any new ledger shape. The existing Ugarit temple and cast are the intended scope; no new
region, currency or bank is implied. The six decisions below moved here so they do not sit
as open M7 work.

- [ ] Decide whether a loan is a new player-facing record beside contracts or a reviewed
      contract kind with an explicit money goal; do not widen obligations.
- [ ] Decide whether the first version charges a fixed, disclosed fee or nothing; no
      accruing rate, compounding or background collection, and no passive return on a
      deposit. If a fee is used, the customary benchmark may inform the authored total,
      but the record stores a total, not a live rate.
- [ ] Settle the depository claim against the T09 object model: a pass, an object, or a
      small deposit record, not a second inventory.
- [ ] Author at most one temple loan and one depository in the existing slice; no new
      region, cast or currency.
- [ ] Model institutional failure as an authored closure or suspension with a visible
      consequence, not a bank-run simulation or an interest clock that keeps running.
- [ ] If implemented later: Status visibility, exactly-once failure, save migration and
      deterministic tests are acceptance criteria.

---

## M9i — Foundation hardening

**Goal:** make the completed Plan v12 slice a clean foundation for the region waves.
One supply owner, one owner per UI surface, contract documents that match the schema,
strictness and accessibility in the gate, and tracked source.
**Depends on:** M9d–M9h. **Feeds:** M10. **Status:** closed 2026-12-08; M10 is no longer
blocked by it. The detailed file is
[`M9i-foundation-hardening.md`](M9i-foundation-hardening.md).

**Deliverables:** grain last-resort rule; `DATA_MODEL`/`ARCHITECTURE`/`SCALING` aligned
to the running schema; `App.tsx` split into surface owners; `exactOptionalPropertyTypes`,
`no-console` and contrast/axe enforcement; every save hop in a named fixture; a capture
index; source tracked in `HEAD`.

---

## M10 — Egypt and the Nile

**Goal:** a major region with multiple destinations and layered access to power.
**Depends on:** M9i. **Feeds:** M11.

**Destinations:** Memphis, Thebes, a Delta capital/port, Elephantine or a southern
frontier town, one agricultural Nile settlement.

**Languages:** Late Egyptian; Akkadian for diplomacy; frontier languages.

**Factions:** royal court, temple of Amun, army, provincial governors, frontier garrison,
merchant households.

**Economy:** grain, gold, linen, incense, ivory, horses, chariots, craft goods.

**Unique systems:** river travel with schedules and winds on the M9e/M9f grammar; Nile
provisioning and water stops; grain as last-resort cargo; court audience earned through
relationships, service, language and political judgment; temple festival cycles; tribute
and taxation as narrative pressure.

**Arcs:** a scribe family split between court and province; a soldier returning from the
frontier; a priestess who recognizes a name; a Nubian intermediary navigating two worlds.

**Entry:** an authored route chain from the Aegean end of Act I to the Delta, with a known
crossing or a fogged point, an authored landfall and a first Egyptian scene. A taken name in
Act I is borrowed: it is worn into Act II and comes off in an early scene when someone who
knew the son says so out loud.

**Act break:** M10 supplies the dossiers for the Act I → Act II act break, and the act
break is read before the first Egyptian scene. Its cards state who holds Egypt, Hatti and
the land between the rivers now, and never that the world will break.

**Levant ports:** Tyre and Sidon are Act II destinations on the southbound coast, scoped as
**M10b**. They carry their own favour tracks, markets, dye works and ship owners, and they see
the tin pass on its way to a court. Act I's slate stays at fifteen.

**Act II main thread:** _The Cargo_ (`docs/design/threads-and-climaxes.md` §4c). A load of tin
is in the traveller's hands and three courts want it. Work done for a court raises regard,
regard earns the audience, and the delivery decides which court calls the traveller a friend.
The choice is where the tin goes: `main.act2.cargo-egypt`, `-cargo-assyria` or `-cargo-babylon`. The war is real:
the Babylonian war of Adad-šuma-uṣur against Assyria, c. 1210–1200 BCE (`docs/design/00-timeline.md`).
Egypt is not a belligerent, so its ending keeps Egypt out. The war's result is fixed: the cargo
gates carry faction standing into Act III, not a different history. The systems and cast — the
tin entity, regard, the dated deadline, the audience contract, the carter and the old trader —
are **M10c**. Egypt is M10; Assyria and Babylonia are M12. The Act I
curtain promises the Nile; M10 must deliver the bridge, not a menu choice.

**Exit:** five destinations, court access without a single approval meter, Nile travel
distinct from sea travel, at least one Egyptian character who reappears in Nubia, and the
common region deliverables (geography, decks, cast, codex, journal, provenance, art,
audio, situations, scale and access) complete. The detailed task list is
[`M10-egypt.md`](M10-egypt.md).

---

## M11 — Nubia, the Red Sea, and Punt

**Goal:** the southern expansion, with river, desert, and maritime corridors.

**Destinations:** an Egyptian-administered Kushite center (e.g. Amara West or Soleb),
a Middle Nile trading settlement, a desert road stop, a Red Sea coastal port (composite
where evidence is thin), and a Punt-associated coastal destination that stays
geographically unresolved.

**Languages:** Egyptian as administrative lingua franca; local Nile languages researched
per community; Red Sea trade communication.

**Factions:** Egyptian administration, local elites, pastoral communities, river traders,
Red Sea expedition organizers.

**Economy:** gold, ivory, ebony, incense, resins, livestock, exotic animals, craft goods.

**Hard rules:** distinguish Kerma-period history from later Kushite states; do not
backdate Napata or Meroe; do not fix Punt's location; do not assign modern identities.

**Unique systems:** expedition logistics and provisioning through M9e/M9f leg supplies and
authored resupply scenes; river cataracts; desert crossings; tribute and gift exchange;
uncertainty in maps and rumor.

**Exit:** four to five destinations, Punt playable but unresolved, a migration chain from
the Mediterranean to the Nile, and no false certainty in codex or dialogue.

---

## M12 — Mesopotamia and the Iranian plateau

**Goal:** urban commercial and scribal worlds, and the overland bridge east.

**Destinations:** Babylon, Assur, a temple city (e.g. Nippur), Susa, a Zagros caravan town,
a Central Asian oasis or corridor settlement.

**Languages:** Akkadian, Elamite, local Iranian and Central Asian languages, Aramaic only
where the chronology allows.

**Factions:** Kassite court, Assyrian court, temple households, merchant families, Elamite
court, caravan confederations.

**Economy:** textiles, metals, tin, lapis, grain, dates, horses, craft goods.

**Unique systems:** temple and palace archives as knowledge sources; caravan contracts and
Threads; diplomatic letters; the changing balance between regional powers; road decks that
change with drought, war and tribute.

**Exit:** trade chain from the Levant to Central Asia with intermediaries, no direct
Levant–China route, and two competing political centers the player must navigate.

---

## M13 — South Asia

**Goal:** a fully playable, diverse subcontinent — not a single kingdom.

**Destinations:** a post-urban Indus settlement, a pastoral camp, a northwest trade town,
a Ganges/Yamuna settlement with Painted Gray Ware, a river crossing or pilgrimage site.

**Languages:** Old Indo-Aryan for ritual and some elite contexts; regional languages;
trade communication. Do not treat later Sanskrit literature as a transparent record of
everyday speech.

**Factions:** local lineages and elders, pastoral communities, ritual specialists, craft
and trade groups. Avoid projecting later states or a unified empire.

**Economy:** cattle, horses, grain, textiles, beads, metals, forest products.

**Unique systems:** oral tradition as knowledge transmission; guest hospitality and
lineage obligation; ritual participation; monsoon and river seasonality.

**Hard rules:** the Mature Harappan urban system is already in decline; do not equate
material cultures with textual identities; do not present Vedic traditions as fixed canon.

**Exit:** four to five destinations with distinct ecologies, at least one story heard in
two variants, and no unified political frame imposed on the region.

---

## M14 — China and the Late Shang world

**Goal:** Anyang and the Shang–Zhou transition, through local perspectives.

**Destinations:** Anyang/Yinxu, a royal frontier garrison, a bronze-production settlement,
a Zhou-allied or neighboring polity, an oasis/intermediary stop on the approach.

**Languages:** Old Chinese; oracle-bone script as a scribal/ritual register; interpreters.

**Factions:** Shang royal court, royal lineage, diviners, bronze workshops, frontier
commanders, Zhou coalition.

**Economy:** bronze, jade, horses, millet, grain, silk, shells, captives (handled with
historical care and no gratuitous violence).

**Unique systems:** divination as an authored knowledge source; ritual and court politics;
bronze gift exchange; warfare as backdrop and consequence, never as the core loop.

**Hard rules:** distinguish contemporary Shang evidence from later Zhou accounts; the
transition is not a morality tale; do not let the protagonist cause the conquest.

**Exit:** four destinations, the transition experienced through at least three local
perspectives, and a route chain of intermediaries rather than a direct Mediterranean–
China passage.

---

## M14b — Scale and performance gate

**Goal:** prove the five-region world against the documented load, save, memory and
long-run budgets before M15 adds another state layer.
**Depends on:** M10–M14. **Feeds:** M15. The detailed file is
[`M14b-scale-and-performance.md`](M14b-scale-and-performance.md).

**Exit:** every budget in `SCALING.md` §7 passes on the full authored volume; lazy-loading
or a pack split is chosen from measurement, not aesthetics; the gate includes the scale
measurement.

---

## M14c — Accessibility and localisation readiness

**Goal:** make 200% text, keyboard operation, contrast, string extraction and translation
contracts hold before M15–M17 add their screens and states.
**Depends on:** M14b. **Feeds:** M15–M19. The detailed file is
[`M14c-accessibility-and-localisation.md`](M14c-accessibility-and-localisation.md).

**Exit:** `ui:a11y` covers every current surface at both widths and 200% text with zero
serious findings; no player-facing string lives only in a component; M18 becomes polish,
not a retrofit.

---

## M15 — The Collapse (Act III)

**Goal:** the collapse as authored, regionally varied waves that the player experiences
through people, not exposition — and the reset it works on the traveller's network
([ADR-0056](../DECISIONS/ADR-0056-the-collapse-is-a-reset.md)).

**Window:** c. 1195–1175 BCE, with regional offsets.

**Deliverables:**

- World-event waves per region: Mediterranean destructions, Hattusa's abandonment,
  Ugarit's fall, Mycenaean palace failure, Egypt's survival and exhaustion, Cyprus
  reorientation, Mesopotamian contraction, Nubia/Red Sea comparatively insulated.
- Route closures and risky states with authored reasons, and M9f generated decks that
  change with the wave rather than only closing.
- Destination states: destroyed, abandoned, occupied, refugee-filled, weakened.
- Migration groups with origins, routes, temporary refuges, and later destinations.
- Character fates for every major and recurring character: death, disappearance,
  displacement, survival, or transformation.
- Record-preservation threads: archives, letters, objects, songs.
- Knowledge latency: rumors before effects; contradictory reports.
- Act II build-up and Act III breaking-point scenes, opening on the cargo record: which court
  the traveller stood with (`M10c-T06`), and a carter whose town is on a known side.
- The Act II → Act III act break: the four courts' standing after the cargo, the roads
  still open, and the regions Act III will break, with no announcement of what history does
  (`docs/design/act-break.md`, ADR-0102).
- No Act III scene may reverse the war's result to reward a cargo flag.
- The reset: routes close, caravans and crew scatter or are lost, factions re-form,
  relationships must be rebuilt. Stats carry; goods, silver and some relationships
  may be lost.
- A post-collapse fate for every pre-collapse thread: kept, lost or changed.
- The map after: old roads closed, new roads open.

**Hard rules:**

- No single cause. No villain responsible for the collapse.
- The player cannot prevent history wholesale; local outcomes remain changeable.
- Regional timing differs; do not synchronise events for drama.
- Every destroyed place has people who leave, not just ruins.

**Exit (Gate D part 1):** three regions experience the collapse differently; every
recurring character has a fate path; migration chains trace to later appearances; a
persona run reaches Act III without the main narrative blocking on luck.

---

## M16 — The Reaction (Act IV)

**Goal:** rebuild under worse terms, find who is left, and make the first century after
the collapse legible through the people who remained.

**Window:** c. 1175–1120 BCE, with visible time jumps. The longer memory is M16b.

**Deliverables:**

- New political and commercial arrangements: Neo-Hittite centers, Phoenician maritime
  networks where appropriate, Aramaean movements, Third Intermediate Egypt, Kushite
  consolidation at Napata, Neo-Assyrian rise, PGW/early South Asian developments, early
  Zhou.
- New communities founded by refugees; old destinations revisited and changed.
- Descendant generations for major families, with inherited stories, debts, objects, and
  grudges.
- Reworked route networks; some old routes never reopen.
- Local names for the protagonist become more divergent; stories about them mutate.
- Journal support for long gaps and explicit time jumps.
- Acts IV–V main threads: what the protagonist preserved, who they stayed with, and what
  they refused to become.
- The Act III → Act IV act break: what stands in each region after the waves, and the
  courts, peoples and roads Act IV turns to (`docs/design/act-break.md`, ADR-0102).

**Unique systems:** long-jump summaries that are authored, not auto-generated; descendant
recognition; story-variant tracking; changed-place revisits.

**Exit (Gate D part 1):** a generation after the collapse is legible; descendants
recognize the player through authored bases; at least three old locations are revisited
in changed form; no character teleports across generations.

---

## M16b — The Long Memory (Act V)

**Goal:** the smaller, quieter world after the reaction, and the traveller's names
outliving the people who first gave them.

**Window:** c. 1120–1050 BCE, with longer jumps. The detailed file is
[`M16b-the-long-memory.md`](M16b-the-long-memory.md).

**Deliverables:**

- Authored long jumps with visible gaps, not generated summaries.
- Descendant generations with inherited stories, debts, objects and grudges.
- Old locations revisited in materially changed form; some roads never reopen.
- Regional divergence of the protagonist's names and stories.
- Act V threads: what was preserved, who stayed, what the traveller refused to become.
- A mystery stance that can be carried into M17 without confirmation.
- The Act IV → Act V act break: the smaller world, the generations that carry it, and the
  lands and rulers Act V turns to (`docs/design/act-break.md`, ADR-0102).

**Hard rules:** no teleporting across a generation; recognition needs an authored basis;
time jumps show what changed and what was lost.

**Exit (Gate D part 2):** a 100-year jump is legible in one sitting; every major family
has an authored descendant path or a stated end; a persona run reaches Act V without the
main narrative blocking on luck.

---

## M17 — Epilogue and post-ending

**Goal:** endings composed from the journey, with no metaphysical verdict, and the one
epilogue power use ([ADR-0059](../DECISIONS/ADR-0059-one-epilogue-power.md)).

**Deliverables:**

- Ending composition from state: aims, means, relationships, regions visited, languages,
  preserved knowledge, home or movement, faction ties, mystery stance, arc outcomes and
  the ways situations were navigated.
- At least six reachable ending families: Keeper of Names, Friend of Peoples, King's
  Companion, Merchant Beyond the Horizon, The One Who Stayed, The Unremembered Traveler,
  plus Divine Name variations.
- Regional ending variations: Mediterranean-focused, Nile/southern, eastern, and
  far-eastern perspectives.
- Combined endings; no single final boss or mandatory destination.
- Post-ending travel that reflects the ending and lets remaining personal stories finish.
- Mystery payoff: encounters with apparent gods, contradictory interpretations, and a
  final choice about meaning — never confirmation.
- The Act V → epilogue act break: what the traveller leaves, and the roads that remain
  (`docs/design/act-break.md`, ADR-0102).

**Exit (Gate E):** six endings reachable by different personas and different situation
histories; no ending confirms or denies divinity; post-ending state playable; all major
arcs have a resolvable or deliberately unresolved outcome recorded.

---

## M18 — Presentation, accessibility, and localisation

**Goal:** make the world memorable and the interface usable by more people.
**Depends on:** M14c (the access contract already holds); this wave is final polish and
full audit, not the first accessibility pass.

### M18a — Art and audio

**Art:**

- One unified art direction across all regions, phases, portraits, maps, and events. No
  mixed rendering styles, realism levels, or animation registers.
- Art bible per region: architecture, clothing, materials, landscape, pigments, and the
  shared style anchors from `docs/ASSETS.md`.
- Location illustrations with phase variants where the place changes.
- Character portraits with age, status, travel and reaction/event variants: expression and
  action poses chosen from knowledge-facing relationship and arc state, never world truth.
- Map and route art; event illustrations; UI motifs from period materials.
- Commissioning briefs, asset IDs, placeholder system, review for caricature and style
  drift.
- Wardrobe safety (ADR-0045): women's clothing is opaque and covers the breasts; no
  see-through or clinging fabric, visible nipples or areolae through cloth, or exposed
  female breasts. Men may be bare-chested. Moderate necklines, sleeves and midriffs are
  allowed.

**Music and audio:**

- Regional instrument palettes and performance contexts from research.
- Diegetic music: courtyard songs, ritual chant, work songs, laments.
- A recurring protagonist theme that travels and mutates with cultures.
- Ambience for markets, harbors, workshops, rivers, weather, animals.
- Ambient audio profiles by destination, route, waypoint, season, and phase, with
  diegetic sound and fallback silence.
- Voice policy: subtitles mandatory if voice is used; no claims of authentic melody.

### M18b — Accessibility and UX

**UI/UX:**

- The current surfaces — map cockpit at both depths, the four ledgers, scene, market
  reading, Roads and title — readable at 200% text size. Do not revive the retired
  destination, travel-preparation or port pages from spec §18.1.
- Explain why options are unavailable; compare prices and weight clearly.
- Journal, index, map, and codex support a cast and chronology this large.
- Accessibility: remapping, color independence, reduced motion, dialogue log,
  save-anywhere or frequent autosave.

### M18c — Localisation

- Extraction, glossary, placeholder checks, text-expansion tests.
- Cultural review of translated names and forms of address.
- Translation memory and string ownership, including UI and historical codex.

**Exit (Gate F part 1):** accessibility baseline met; all player text extracted; art and
audio pipelines documented; visual identity distinct per region.

---

## M19 — Release engineering

**Goal:** a stable, shippable build.

**Deliverables:**

- Tauri desktop packaging; Windows first, then platform decisions.
- Steam integration: build upload, cloud saves if supported, achievements if designed,
  store page assets, build branches.
- Save compatibility matrix across all public builds; migration dry runs.
- Performance and memory validation on target hardware.
- Crash reporting and privacy policy.
- Full QA pass: continuity, coverage, reachability, endings, localisation, accessibility.
- Legal and licensing review for art, music, fonts, and historical references.
- Release candidate and rollback plan.

**Exit (Gate F):** release candidate passes the full matrix; saves migrate from every
public build; no blocking continuity or accessibility defects.

---

## Re-planning rule

At the start of each wave, rewrite the relevant milestone files with:

- what the previous wave taught,
- updated content budgets,
- the actual destination list after research,
- risks discovered in playtests,
- any scope cut, with the reason.

The PLAN board is authoritative for order. This file is authoritative for intent. Never
let a stale milestone file override what the current STATUS and playtest evidence say.
