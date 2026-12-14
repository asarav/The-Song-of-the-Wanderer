---
id: a-borrowed-name
status: approved
scenes:
  [
    dlg.act1.dying-man,
    dlg.act1.bag,
    dlg.act1.door,
    dlg.act1.borrowed-life,
    dlg.act1.season,
    dlg.act1.naming,
  ]
characters:
  [
    char.mycena.alkimos,
    char.mycena.alkemene,
    char.mycena.theano,
    char.mycena.kleitos,
    char.mycena.iphigenia,
  ]
---

# a-borrowed-name

A dying man on the road, a bag that has to reach his mother, and a name the
traveller can wear if the house is to keep its place.

## Premise

The last thing a man owns is a name he is about to lose, and the first thing a
stranger is offered at Mycenae is that name. The story is about inheritance without
blood: a household's place in the yard depends on a son who is dead, and the only
person who can stand in his place is the traveller who carried his bag up the road.
The player should leave understanding that a small lie told for a house becomes a
season of work, and that the moment the lie is spoken aloud in the yard it stops
belonging to the person who told it.

## Human want and values

Alkmene wants her house to keep its place without lying to her mother, and she will not sell her son's name cheaply. The value at stake is truth told kindly: the house may lie about who stands in the yard, and it may not lie about who died.

## Reader

The player is a traveller with a bag and no household here. Three facts must be
visible before the choices that depend on them: that a Mycenaean house holds its
place in the palace's count through a man of fighting age (the herald reads the
list, and Alkmene says plainly that the house has no son to answer); that a
betrothal between two houses is a transfer of a girl into another household, not a
romance (Iphigenia is named as betrothed, and Alkmene's fear is that the betrothal
will be withdrawn); and that a name and a place in the list are granted by the
palace, not by the house (the herald writes, the steward watches, the pass exists
only after someone answers to the name).

## Beginning, middle, end

Beginning: on the inland road below Mycenae a dying man asks the traveller to carry
his bag to his mother's house below the lowest gate. The traveller can refuse and
leave him to the road, or promise and take the bag, and either way he dies before
the light goes. Middle: the bag is opened on the way, so the man becomes a name and
a letter and a pot of honey; the mother at the door asks for a lie before she has
heard the news; the traveller decides whether to be her son until the old woman in
the back room is gone, or to stay as a guest; then a season of small work (a
leaking press, bread, the water jar, a walk to the grave) makes the household real,
and the old woman dies. End: Alkmene asks the traveller to be her son for good, the
grave is visited, and at the naming in the yard the herald reads the houses that owe
the palace a man. The traveller answers as Alkimos and takes the name and the place
in the ship's list, refuses and tells the yard the truth, or says nothing and lets
Alkmene answer either way. Each ending closes the thread at the door of the house:
taken, refused, or spoken by someone else.

## Character arcs

Alkimos wants to get home with something to show and knows he will not; he keeps the
promise small enough to be kept (a bag, a letter, a pot of honey) and dies before he
can be refused. He does not change; what changes is who carries him.

Alkmene wants her house to keep its place in the yard and believes a son can be
produced by a lie told in front of the right witnesses; she asks a stranger to be
her son before she has heard how her son died. She gets a season of a household
working, and then has to ask for the lie permanently, or lose the place. She learns
that the traveller is not her son, and chooses what to do with that knowledge in the
yard.

Theano wants her grandson at the door and believes the household's arrangement will
hold until she dies; she holds the traveller's hands and calls him by name without
ever being corrected. She dies before she is told, which is the one mercy the thread
allows.

Kleitos wants the house to keep its place and believes silence is a kindness he can
pay for; he carried the tally board that put Alkimos on the ships list and says
nothing about it until the traveller is inside the house. He keeps the silence,
loses standing with the traveller when the name is taken, and is thanked for it
anyway.

Iphigenia wants to know what she is being married into and believes a household with
no son will still find her a place; she is the one who takes the traveller to the
grave and the one who says no one knows what the letters on the stone say. She gets
a season with a household that works, and a naming that decides whether she stays
in it.

## Causal outline

A man dying on the road cannot carry his own bag, so he asks a stranger, and the
promise is what turns a traveler into an errand. The bag is read on the road, so the
errand arrives at the door with a name and a letter already in it, which is why
Alkmene can ask for the lie at once instead of after a mourning. The old woman is
dying in the back room, so the lie has a deadline and a reason, and the season of
work follows because a household with a borrowed son still has to be fed. The old
woman dies, so Alkmene has to ask for the lie permanently, which is what makes the
naming a decision rather than a formality. The palace counts the houses, so the name
must be answered in public, and the yard — not the house — is where the thread ends.

## Scene outline

- `dlg.act1.dying-man` — the inland road, the dying man and the traveller; objective:
  carry the bag; conflict: he has nothing to pay with and no time; outcome: promise and
  take the bag, or refuse and leave him, and he dies either way.
- `dlg.act1.bag` — a cart and a harbor bench on the road; objective: learn who he was;
  conflict: every way of learning takes something he can no longer defend; outcome: a
  letter read or respected, a gift sealed or opened, a porter's account, the bag
  recorded in the journal.
- `dlg.act1.door` — the house below the lowest gate; objective: deliver the bag; conflict:
  Alkmene asks for a lie first; outcome: welcomed as a son until Theano dies, or as a
  guest, with a bed behind the press and the next day scheduled.
- `dlg.act1.borrowed-life` — the yard through one day and evening; objective: keep the
  house working; conflict: every kindness costs something and is watched; outcome: four
  small works taken or skipped, Kleitos and Iphigenia at dusk, five days passed.
- `dlg.act1.season` — the back room, the yard and the grave circle; objective: get
  through Theano's death and answer Alkmene; conflict: the house's place rests on a dead
  man; outcome: promise to be him for good or refuse, the grave's letters asked about or
  left, three days passed and the naming scheduled.
- `dlg.act1.naming` — the yard at mid-morning; objective: decide who answers to the name;
  conflict: the herald, the steward and the yard all wait; outcome: take the name, the
  local name and the ship's-list pass; refuse and lose standing with the house; or say
  nothing and let Alkmene lie or tell the truth, then the house at night and the final
  posture at the door.

## Draft

Authored 2026-12-11 and 2026-12-12 against this outline, in
`src/content/packs/slice/dialogues/act1-*.json`, with the events
`evt.act1.dying-man`, `evt.act1.bag`, `evt.act1.borrowed-life`, `evt.act1.season` and
`evt.mycena.naming` chaining them, the journals `journal.act1.bag`,
`journal.act1.house`, `journal.act1.grave` and `journal.act1.naming-*`, and the place
`act.mycena.house`. The scenarios `m9j-dying-man`, `m9j-dying-man-refused`,
`m9j-name-taken`, `m9j-name-refused`, `m9j-name-silent-lie` and `m9j-name-silent-truth`
walk every branch.

## Audit

The six scenes hold to the outline. Two departures, both recorded in the dossier: the
shipped `dlg.act1.curtain` stays as the no-bag finale, so a traveller who never took
the bag still gets an ending at the door, and the naming is written as its own scene
rather than as part of the curtain, because the yard's answer needs the herald present.
The refusal branch in `dlg.act1.dying-man` is shorter than the promise branch by
design: a man who is refused has nothing left to say, and the scene's cost is that the
traveller never learns his name.

## Review

Read 2026-12-12 against `docs/design/dossiers/mycena.md` §11 and the six passing
scenarios. Findings fixed in that pass: the betrothed is the shipped
`char.mycena.iphigenia` rather than a second woman with a similar name; the naming
reuses the shipped posture flags (`main.act1.name-taken`, `.name-refused`,
`.name-silent`) so the journals, the curtain and the terminals agree; the mother has
her own portrait brief so she is not a lookalike of the other Mycenaean women. Open:
the father, `char.mycena.perimos`, is named in the letter and the pass but has no
scene of his own; that belongs to M9l, not this thread.

Recorded 2026-12-14 — agent pass; no human reader is claimed. The four questions are the ones
named in `docs/design/copy-review.md`, which points at `writing-guardrails.md` §§1–4.

- **Removal test.** No amount decides a beat: the bag, the letter and the pot of honey are what
  the traveller is asked for, and `dlg.act1.door:ask` turns on "She must not be told", not on a
  price. Delete the sums and the naming still stands on the herald's line, "Alkimos, son of
  Perimos, of the house below the gate" (`dlg.act1.naming:read`), so money is texture here. The
  one thing that looks like payment, the place in the ship's list, is granted and written down
  (`pass.mycena.ships-list`), never bought.
- **War question.** No battle is staged or changed. The palace wants a man for the ships, and
  the herald reads names rather than outcomes; each answer moves the household's place in the
  yard and Iphigenia's betrothal — `i-am-he`, `he-is-dead`, `say-nothing` — and none of the three
  rewrites a documented event.
- **Sentence count.** The six `dlg.act1.*` scenes keep every beat at five sentences or fewer:
  `dlg.act1.naming:read` is three, and `dlg.act1.door:knock` is three across two paragraphs.
  `pnpm prose:beats` reads 45 main-thread beats at 0 problems, so the gate holds this, not the
  pass.
- **Service that earns the audience.** Nothing buys an audience. The yard decides the name, and
  the only paper is the pass Alkmene grants after a season of work: `dlg.act1.door:i-will-be-him`
  opens the room, and the service is the small work of `dlg.act1.borrowed-life`. `model:check`
  holds the scene contract that says so.

## Endings

- char.mycena.alkimos: dies on the road before the light goes, named or unnamed
  depending on whether the traveller stopped, and carried home as a bag.
- char.mycena.alkemene: keeps her house's place by a son who answers to the name, or
  loses it when the traveller refuses; in the silent branch she chooses to lie or to
  tell the truth herself.
- char.mycena.theano: dies before the sun is over the wall, believing her grandson
  came home, and is buried in the house's own grave.
- char.mycena.kleitos: keeps the silence he was paid in nothing for, loses standing
  with the traveller if the name is taken, and is thanked for the silence either way.
- char.mycena.iphigenia: stays betrothed to a household that has a name in the yard,
  or to one that has told the yard the truth, and is not told which by the traveller.
