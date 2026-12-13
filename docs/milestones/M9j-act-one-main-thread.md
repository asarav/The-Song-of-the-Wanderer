# M9j — Act I main thread: A Borrowed Name

**Outcome:** Act I has one main thread a player can name: a dying man asks a stranger to take
his bag home, and his household asks the stranger to be him. The act ends with the son's name
read aloud in the yard and three answers that each give something and take something a player
can name.
**Depends on:** M9i. **Feeds:** M10-T00. **Decision:** ADR-0094.
**Design:** `docs/design/threads-and-climaxes.md` §4.

## Tasks

### M9j-T01 — The dying man and his household

- [x] Author the dying man at a port or on a road, in the first hour of the act. He has a bag
      and not long. He gives the traveller four things to remember: his mother Alkmene, his
      dying grandmother, his betrothed Iphianassa, and his friend Kleitos at the gate.
      **Done:** `evt.act1.dying-man` is scheduled by the Ugarit arrival for the next day and
      stages `dlg.act1.dying-man` beside the road above the harbor. He names Alkmene,
      Theano, Iphigenia and Kleitos in the `names` beat. The betrothed is the shipped
      shrine attendant Iphigenia, upgraded as the household's betrothed, not a new
      "Iphianassa": two near-identical names would read as a mistake, and the shipped cast
      already had the person. Replayed by `scenario.m9j.dying-man`.
- [x] He gives the traveller the bag and dies. The promise is the inciting incident, and it
      must be a scene the player chooses to accept.
      **Done:** `carry-it-home` sets `carries.alkimos-bag` and the man dies in the `dies`
      beat; `he-should-tell-someone-else` refuses and leaves him to the road, and the thread
      then ends at the road-end curtain rather than dead-ending. Both paths replay:
      `scenario.m9j.dying-man` and `scenario.m9j.dying-man-refused`.
- [x] Author the household as people before they appear: the mother, the grandmother, the
      betrothed, the friend. Every one of them is named by the dying man first.
      **Done:** `char.mycena.alkemene`, `char.mycena.theano`, `char.mycena.iphigenia`
      (upgraded), `char.mycena.kleitos` and the dead son `char.mycena.alkimos` exist with
      roles, ties, appearance prose, a portrait plate and provenance, and each is named in
      `dlg.act1.dying-man` before any of them is on stage.
- [x] The names in this milestone are proposals until the Mycenae dossier confirms them.
      **Done:** `docs/design/dossiers/mycena.md` §11 records the household, the betrothal,
      the grave and the naming with the status of each claim; the naming stock of
      `culture.aegean.palace` names Alkmene, Alkimos, Kleitos and Theano as kept exceptions,
      and the dossier records that the household's Theano is not the palace weaving mistress
      still listed as a planned brief in §9.

### M9j-T02 — The journey with the bag

- [x] The traveller learns the son on the way: a letter half written, a gift for his mother
      still wrapped, a porter who says the old woman taught him his letters.
      **Done:** `dlg.act1.bag`: the half-written letter with the scraped line, the gift still
      sealed, and the porter who learned his letters from the old woman at the house below
      the wall. It fires two days after the promise (`schedule` on the dying man's closing
      choice) and replays in `scenario.m9j.dying-man`.
- [x] Amnit, met on the road, says she knew a man of that name who passed through her yard and
      kept every promise he made there. Shipped cast appears without being replaced.
      **Done:** the line lives in Amnit's shipped second appearance, `dlg.cyprus.amnit` in
      the yard where she is already met on the crossing, as a bag-gated answer
      (`ask-about-the-bag`, hidden once asked) that leads to `a-man-from-mycenae`: two
      winters back, a broken cart, her aunt's grain carried uphill for a meal, and "Tell the
      house Amnit of Ugarit remembers him." No new Amnit scene and no second Amnit.
- [x] Sibtu's household and the Ugarit arcs keep their content; they are met on the road and
      at the door, and none of them is scrapped.
      **Done:** no shipped dialogue, arc or household was rewritten by this thread; the
      only shipped files touched are `cyprus-amnit.json` (an added gated answer and node),
      `mycena.json` (a place and three cast members), `ugarit-arrival.json` (one follow-up)
      and `aegean-palace.json` (three kept name exceptions). The full scenario replay runs
      with no failed assertions outside the Act I thread.

### M9j-T03 — The door and the borrowed life

- [x] The mother is at the hearth, praying to the one who leads travellers home, when the
      knock comes. She opens the door, sees the bag and knows. She does not weep in front of a
      stranger. She asks one thing: stay until the old woman is gone.
      **Done:** `evt.mycena.arrival` hands the bag-carrying traveller to `evt.act1.door` →
      `dlg.act1.door`: the hearth prayer, the open door, the bag, no tears, and the ask in
      the `ask` beat ("stay until the old woman is gone", or stay as yourself).
- [x] The borrowed life: his room, his clothes, his work, his table. The grandmother calls the
      traveller by his name and says, "You have his hands." The betrothed looks too long.
      Kleitos says once that he knows, and then holds his tongue.
      **Done:** `dlg.act1.borrowed-life` — the `morning` beat (his room, his clothes), the
      `evening` beat ("You have his hands… You always had his hands"), the `iphigenia` beat
      (the lamp, the look held), and the `kleitos` beat ("I know… I am not going to say it to
      the yard. Do not make me.").
- [x] Small tests: a meal, a repair, a walk, a favour returned. The player must be able to
      give as well as take.
      **Done:** the `work` hub: mend the press seam, bring the bread out, fill the cracked
      water jar, walk to the grave circle with Iphigenia; each is one-shot, and the hub is
      the way back so no task is repeated.

### M9j-T04 — The season turns

- [x] The grandmother dies, or the wedding comes. The lie has done its work.
      **Done:** `evt.act1.season` → `dlg.act1.season` opens on the household's season with
      the grandmother buried and the wedding named as what the house was holding up; the
      `close` beat now advances three days and hands on to the naming.
- [x] The mother asks the traveller to keep being him for good. The house's place depends on a
      living son. The ask must be a person asking, not a rule.
      **Done:** the `ask` beat is Alkmene asking, with `promise-her` / `refuse-her` as the
      answers; `act1.house.promised` and `act1.house.refused-good` record which one she got,
      and both are declared in `content/terminals.json` for the Act II house thread.
- [x] One rung of the mystery: the household's grave carries a name the traveller has used.
      `fictional`; no source needed.
      **Done:** the `grave` beat: the swept stone, the son's new cutting, and under it an
      older cutting worn to two letters that the traveller has heard before, from a harbor
      clerk, about a stranger who came over water; `ask-what-the-letters-are` sets
      `act1.grave.name`.
- [x] Hints of the divine, each with a mundane reading: the dying man's prayer answered by a
      traveller who heard a voice and needed water; the mother's prayer answered by a knock;
      the grandmother's "You have his hands". Use the shipped `recognitionRules` with
      `claims-divine` and its ambiguity. Never confirm (`02-protagonist.md` §2).
      **Done:** Alkmene carries `alkemene.knock-at-the-hearth` (`basis: ritual`,
      `outcome: claims-divine`) with its ambiguity written out: she prays the same prayer
      whether or not anyone knocks. The dying man's water and the grandmother's hands are
      prose, not mechanics, and nothing in the thread confirms a god.

### M9j-T05 — The gate, and three choices

The household is called into the yard and the son's name is read aloud. Whoever answers to it
owns it.

- [x] `evt.mycena.naming` fires once when the household is called, at `act.mycena.gate`, and
      stages the gate scene. The herald, the mother, Kleitos and the betrothed are present.
      **Done:** `evt.mycena.naming` (`once`, `place: act.mycena.gate`, gated on
      `act1.house.season` and not `act1.curtain`) stages `dlg.act1.naming`; its `cast` is
      Alkmene, Iphigenia and Kleitos, and the herald and palace steward are in the opening
      beat with them. Scheduled by the season's closing choice, `inDays: 0`.
- [x] **Answer to his name** (`main.act1.name-taken`): a home, a mother, a betrothed, a place
      in the household; the lie owns the traveller, the palace calls on him as the son, and
      the mother chooses the lie again every day. The household sends the son south on its
      business, so Act II still travels: his name on the ship's list and a return expected.
      The name is borrowed, not owned: early in Act II someone who knew him hears the voice or
      sees the hands, says so in front of witnesses, and the name comes off
      (`player.identity.localNames`); the traveller is a wanderer again, with the household's
      letters following and a story about him in every port.
      **Done:** the `read` / `i-am-he` answer sets `main.act1.name-taken`, adds "Alkimos" to
      `identity.localNames` for `region.aegean`, grants `pass.mycena.ships-list` ("Alkimos,
      son of Perimos, on the house's place in the southern ship's list") and writes
      `journal.act1.naming-taken`. The Act II removal is M10's scene; the local name and the
      pass are the state it acts on. Replayed by `scenario.m9j.name-taken`.
- [x] **Say he is dead** (`main.act1.name-refused`): the house falls, the mother loses her
      place, the betrothed is sent home. The traveller keeps his own name; Kleitos becomes an
      ally who tells the truth in Act II.
      **Done:** `he-is-dead` → `refused`, with `journal.act1.naming-refused` recording the
      yard taking Alkmene's place, Iphigenia sent home, and Kleitos walking the traveller to
      the gate and promising to say the same thing anywhere. Replayed by
      `scenario.m9j.name-refused`.
- [x] **Say nothing** (`main.act1.name-silent`): the mother must answer alone. If she lies,
      the house stands and she carries it without the traveller, and does not forgive them. If
      she tells the truth, the house falls with dignity. Her door is shut in Act II.
      **Done:** `say-nothing` → `silent`, then `let-her-lie` (`silent-lie`: the house stands,
      "She will not forgive me for it, and I do not ask her to") or `let-her-tell-the-truth`
      (`silent-truth`: the house falls with the yard watching), both writing
      `journal.act1.naming-silent` and `main.act1.silent-lie` / `-truth`. Replayed by
      `scenario.m9j.name-silent-lie` and `scenario.m9j.name-silent-truth`.
- [x] The shipped curtain is rewritten as this scene: "Name what you are carrying" and "Leave
      the names for the road" become two of the three answers.
      `act1.ending.people` / `act1.ending.road` stay as posture; nothing gates on them.
      **Done:** the naming scene's `after` posture choice reuses both shipped answers with
      their shipped journals (`journal.act1.curtain-people`, `-road`) and sets the same
      posture flags. The shipped `dlg.act1.curtain` file is kept as the final scene for a
      traveller who never took the bag: `evt.mycena.arrival` routes them to
      `evt.mycena.road-end` → `dlg.act1.curtain`, so no arrival dead-ends. Nothing gates on
      the posture flags. Both paths replay: the two shipped curtain scenarios and the four
      `m9j` gate scenarios.

### M9j-T06 — Aftermath, and reading forward

- [x] The night after: a door open or shut, a room emptied or kept, a betrothed who will not
      look at the traveller.
      **Done:** the naming `after` beat: the quiet house, the room's door standing open with
      the bed made and nobody having decided whether it is still yours, and Iphigenia not
      looking across the table while Alkmene does not make her. The three journals carry the
      same night from inside.
- [x] In Act II: the mother's door; the betrothed, married to someone else, who recognises the
      traveller; Kleitos, who kept the secret and now needs one kept.
      **Done as hooks, not as scenes:** the four household characters are present at
      `act.mycena.house` with ties and recognition prose, `main.act1.*` and the silent
      variants are terminal flags in `content/terminals.json` for `M10-T00` to read, and the
      naming journals record what the household owes and is owed. The Act II scenes
      themselves are M10-T00's work.
- [x] `main.act1.name-taken`, `-refused` and `-silent` are terminal in `content/terminals.json`
      and are read by `M10-T00`.
      **Done:** all three declared with their reason, next to `main.act1.silent-lie` and
      `main.act1.silent-truth`; `pnpm model:check` reports 0 errors.
- [x] A scenario reaches each outcome from the shipped checkpoints; `pnpm story:audit`,
      `pnpm coverage:choices` and `pnpm model:check` pass.
      **Done:** `scenario.m9j.name-taken`, `.name-refused`, `.name-silent-lie`,
      `.name-silent-truth`, `.dying-man`, `.dying-man-refused` all replay with every action
      accepted and no pending scene; the two shipped curtain scenarios still pass after the
      arrival hand-off. `story:audit` 0 problems, `model:check` 0 errors,
      `coverage:choices` 0 unexpected (the answers this thread's scenarios do not walk are
      baselined with a reason).
- [x] All three outcomes leave the traveller able to sail for the Nile; the gate changes what
      they arrive with, never whether they can leave.
      **Done:** every answer leads to the `after` posture choice and then down to the harbor;
      the taken path adds a ship's-list pass and a local name, the refused and silent paths
      add none. No outcome sets a travel restriction, and the scenarios end at Mycenae with
      nothing pending and the roads open.
- [x] The Mycenae dossier cites the sources for the household, the betrothal, the grave and the
      naming in the yard, with the status of each claim.
      **Done:** `docs/design/dossiers/mycena.md` §11, one row per claim with category and
      source, including the fictional rows that say so.

## Acceptance

- [x] The thread is one sentence: a dying man asks a stranger to take his bag home, and his
      household asks the stranger to be him.
- [x] The player meets the mother, the grandmother, the betrothed and the friend through the
      dying man's words before they appear in person.
- [x] Each of the three answers gives something and takes something a player can name.
- [x] A player can say who lost what, and to whom, at the gate.
- [x] No scene needs a rule explained before it lands.
- [x] All three outcomes leave the Nile reachable.
- [x] `pnpm check` passes, and `docs/STATUS.md` and `docs/WORKLOG.md` are updated.
      **Done:** `pnpm check` is **53/53 gates green** on the tree, including
      `art:ledger --check` (297 reviewed, 0 problems), `story:check`, `card:check`, `coverage`,
      `coverage:choices`, `format:check`, `docs:check`, `locale:check`, `guardrail-audit`,
      `perf:budget` and `simulate:long`; `playtest:review` reports 0 errors. The four people the
      thread introduced have plates, briefs and review verdicts, the six scenes have a story and
      cards, and the older fixtures route around the dying man with `act1.seen.dying-man`.
      STATUS and WORKLOG carry the same result.

## Evidence

- Scenarios: `scenario.m9j.dying-man`, `.dying-man-refused`, `.name-taken`, `.name-refused`,
  `.name-silent-lie`, `.name-silent-truth`, plus the shipped `scenario.m9.act1.curtain` and
  `.curtain.road`.
- `pnpm playtest:review`: every Act I scenario accepted every action, no failed assertions.
- Captures: `docs/playtests/m9j/drop-cap-1280.png`, `docs/playtests/m9j/drop-cap-768.png`
  (the place card's drop cap).
- `pnpm art:ledger --check`: 297 reviewed, 0 problems, 0 missing, 0 stale.
