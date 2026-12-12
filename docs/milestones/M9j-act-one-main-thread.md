# M9j — Act I main thread: A Borrowed Name

**Outcome:** Act I has one main thread a player can name: a dying man asks a stranger to take
his bag home, and his household asks the stranger to be him. The act ends with the son's name
read aloud in the yard and three answers that each give something and take something a player
can name.
**Depends on:** M9i. **Feeds:** M10-T00. **Decision:** ADR-0094.
**Design:** `docs/design/threads-and-climaxes.md` §4.

## Tasks

### M9j-T01 — The dying man and his household

- [ ] Author the dying man at a port or on a road, in the first hour of the act. He has a bag
      and not long. He gives the traveller four things to remember: his mother Alkmene, his
      dying grandmother, his betrothed Iphianassa, and his friend Kleitos at the gate.
- [ ] He gives the traveller the bag and dies. The promise is the inciting incident, and it
      must be a scene the player chooses to accept.
- [ ] Author the household as people before they appear: the mother, the grandmother, the
      betrothed, the friend. Every one of them is named by the dying man first.
- [ ] The names in this milestone are proposals until the Mycenae dossier confirms them.

### M9j-T02 — The journey with the bag

- [ ] The traveller learns the son on the way: a letter half written, a gift for his mother
      still wrapped, a porter who says the old woman taught him his letters.
- [ ] Amnit, met on the road, says she knew a man of that name who passed through her yard and
      kept every promise he made there. Shipped cast appears without being replaced.
- [ ] Sibtu's household and the Ugarit arcs keep their content; they are met on the road and
      at the door, and none of them is scrapped.

### M9j-T03 — The door and the borrowed life

- [ ] The mother is at the hearth, praying to the one who leads travellers home, when the
      knock comes. She opens the door, sees the bag and knows. She does not weep in front of a
      stranger. She asks one thing: stay until the old woman is gone.
- [ ] The borrowed life: his room, his clothes, his work, his table. The grandmother calls the
      traveller by his name and says, "You have his hands." The betrothed looks too long.
      Kleitos says once that he knows, and then holds his tongue.
- [ ] Small tests: a meal, a repair, a walk, a favour returned. The player must be able to
      give as well as take.

### M9j-T04 — The season turns

- [ ] The grandmother dies, or the wedding comes. The lie has done its work.
- [ ] The mother asks the traveller to keep being him for good. The house's place depends on a
      living son. The ask must be a person asking, not a rule.
- [ ] One rung of the mystery: the household's grave carries a name the traveller has used.
      `fictional`; no source needed.
- [ ] Hints of the divine, each with a mundane reading: the dying man's prayer answered by a
      traveller who heard a voice and needed water; the mother's prayer answered by a knock;
      the grandmother's "You have his hands". Use the shipped `recognitionRules` with
      `claims-divine` and its ambiguity. Never confirm (`02-protagonist.md` §2).

### M9j-T05 — The gate, and three choices

The household is called into the yard and the son's name is read aloud. Whoever answers to it
owns it.

- [ ] `evt.mycena.naming` fires once when the household is called, at `act.mycena.gate`, and
      stages the gate scene. The herald, the mother, Kleitos and the betrothed are present.
- [ ] **Answer to his name** (`main.act1.name-taken`): a home, a mother, a betrothed, a place
      in the household; the lie owns the traveller, the palace calls on him as the son, and
      the mother chooses the lie again every day. The household sends the son south on its
      business, so Act II still travels: his name on the ship's list and a return expected.
      The name is borrowed, not owned: early in Act II someone who knew him hears the voice or
      sees the hands, says so in front of witnesses, and the name comes off
      (`player.identity.localNames`); the traveller is a wanderer again, with the household's
      letters following and a story about him in every port.
- [ ] **Say he is dead** (`main.act1.name-refused`): the house falls, the mother loses her
      place, the betrothed is sent home. The traveller keeps his own name; Kleitos becomes an
      ally who tells the truth in Act II.
- [ ] **Say nothing** (`main.act1.name-silent`): the mother must answer alone. If she lies,
      the house stands and she carries it without the traveller, and does not forgive them. If
      she tells the truth, the house falls with dignity. Her door is shut in Act II.
- [ ] The shipped curtain is rewritten as this scene: "Name what you are carrying" and "Leave
      the names for the road" become two of the three answers.
      `act1.ending.people` / `act1.ending.road` stay as posture; nothing gates on them.

### M9j-T06 — Aftermath, and reading forward

- [ ] The night after: a door open or shut, a room emptied or kept, a betrothed who will not
      look at the traveller.
- [ ] In Act II: the mother's door; the betrothed, married to someone else, who recognises the
      traveller; Kleitos, who kept the secret and now needs one kept.
- [ ] `main.act1.name-taken`, `-refused` and `-silent` are terminal in `content/terminals.json`
      and are read by `M10-T00`.
- [ ] A scenario reaches each outcome from the shipped checkpoints; `pnpm story:audit`,
      `pnpm coverage:choices` and `pnpm model:check` pass.
- [ ] All three outcomes leave the traveller able to sail for the Nile; the gate changes what
      they arrive with, never whether they can leave.
- [ ] The Mycenae dossier cites the sources for the household, the betrothal, the grave and
      the naming in the yard, with the status of each claim.

## Acceptance

- [ ] The thread is one sentence: a dying man asks a stranger to take his bag home, and his
      household asks the stranger to be him.
- [ ] The player meets the mother, the grandmother, the betrothed and the friend through the
      dying man's words before they appear in person.
- [ ] Each of the three answers gives something and takes something a player can name.
- [ ] A player can say who lost what, and to whom, at the gate.
- [ ] No scene needs a rule explained before it lands.
- [ ] All three outcomes leave the Nile reachable.
- [ ] `pnpm check` passes, and `docs/STATUS.md` and `docs/WORKLOG.md` are updated.
