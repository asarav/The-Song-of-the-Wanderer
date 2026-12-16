---
status: draft
---

# Storyline review — the shapes that repeat

Source: `writing-guardrails.md` §1–§6, `clarity-rubric.md`, `copy-review.md`,
`threads-and-climaxes.md` §1–§2b, `dialogue-audit.md`. Read against the content at `8e31260` and
the browser pass in `docs/playtests/agent/2026-12-13-browser-pass/`.

This page is the single record of what the 2026-12-13 storyline audit found. Each finding is
stated once, under the family it belongs to. The work it calls for is queued in
`docs/milestones/M9o-story-shape.md`, and this page carries no second copy of that queue.

## Verdict

The line-level prose is the strongest thing in the build. It is short, concrete and specific: a
woman counts five shekels twice, a driver says "You did not have to stand there… I know", a clerk
turns the tablet a little so you cannot read it. Almost no sentence needs rewriting.

Read with the clarity pass of the same day: `docs/design/clarity-review-2026-12-13.md` found 91 lines
that make a reader stop on the way to a choice. The voice is not the fault there; the reading of an
action is. Those lines are applied under `M9o-T19`, which is closed, and the two records do not repeat each
other.

What is not simple is the **shape**. Five habits repeat across the pack:

1. **One scene shape, told many times.** Nine regional arcs come from one template, and their beat
   titles are copies of each other.
2. **Endings that report instead of happening.** An arc's last node repeats its own summary and asks
   the player for nothing.
3. **The same refusal, in every mouth.** Hannu, Sibtu and Tiro share one flat sentence and two
   formulas; the careworn professional who will not look up is the pack's only stage direction.
4. **One road choice.** The road asks for silver or health on almost every encounter, and both
   answers land on the same sentence.
5. **The rules read aloud.** Crime, contracts and one codex page tell the player the numbers and the
   mechanics instead of showing a person.

The fix is not more prose. It is fewer shapes, one decision per scene, and one thing lost at the
end of each thread.

## What was read

| Family                                 | Files                                                                               | Findings | State                                                          |
| -------------------------------------- | ----------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------- |
| Act I main thread and its cards        | seven `dlg.act1.*` scenes, `stories/a-borrowed-name.md`, five cards                 | A1–A10   | read whole, line by line                                       |
| Nine regional arcs and their endings   | `arcs/*.json`, eight ending scenes                                                  | B1–B8    | read whole, endings compared with their arc files              |
| Twenty road decks                      | `dlg.road.*`, `evt.act1.road-ambush`                                                | C1–C8    | read whole; counts measured over the decks                     |
| Systems copy                           | `crimes/*`, the honour gate and deeds, `wilds/tomb`, offer UI strings, `forfeit.ts` | E1–E6    | read whole                                                     |
| Reading surfaces                       | nine journal entries, twelve codex pages, four rumours, `cards.json`                | F1–F8    | read whole                                                     |
| Voices across the pack (cross-cutting) | the three families above                                                            | D1–D3    | measured by search over the whole pack                         |
| Action and negation (cross-cutting)    | every dialogue file                                                                 | G1       | measured by search; the sweep is tabulated in the rebuild page |

Counts in C4, D2 and E1 come from a search of the whole pack, not from reading every file.

Not yet audited, and queued as audits rather than rewrites in `M9o-T11` to `M9o-T14`: the
epilogues, the wild-place interiors beyond the tomb, the remaining contract texts, and the dialogue
files outside these families.

## Method

Each thread was read whole, then line by line, against seven tests.

| Test            | Question                                                            | Rule           |
| --------------- | ------------------------------------------------------------------- | -------------- |
| One want        | Who wants what, in one sentence a person would say?                 | guardrails §6  |
| Removal test    | Delete every amount. Does the scene still stand?                    | guardrails §1  |
| Short beat      | Is any beat over five sentences?                                    | guardrails §3  |
| The answer acts | Does each answer say what the traveller does, and change something? | clarity 3      |
| One voice       | Could this line be moved to another speaker unnoticed?              | guardrails §5  |
| Size            | Does the thread end on an event of its own size?                    | threads §1–2   |
| Loss            | Can the player say who lost what?                                   | threads rule 9 |

## A. The Act I main thread

**A1 — The borrowed day is a list, not a scene.** `dlg.act1.borrowed-life:work`. After mending the
press, bringing the bread and filling the jar, the text still reads "The press leaks at the seam.
The bread is in the oven and the oven is too hot. The water jar is cracked at the neck." Three
answers spend a resource and return to the same node. _Test:_ the answer acts. _Rewrite:_ one
returned line per job — "The seam holds and the lever runs true. Your hands are split across the
palms, and Alkmene has seen them and says nothing." / "The loaf comes out with the crust whole, and
the yard smells of it." / "The jar comes back full, and someone has filled the crack at the neck
with wax before you got there." The defect is filed and played as playtest **R3**; this page adds
the shape and the replacement, not the report.

**A2 — Two rewards go to people who cannot see them.** The bread moves Theano, who is behind the
cloth in bed; the jar moves Kleitos, who is at the gate. _Test:_ numbers are records; the scene must
show the change in a face. _Rewrite:_ the bread is eaten in the yard by Alkmene; the jar is taken
off the traveller's shoulder at the gate by Kleitos, who does not ask.

**A3 — A choice no player can see.** `walk-to-the-tomb` needs Iphigenia's regard at 1 or more, but
regard starts empty and the only points that raise it come after the hub. The answer is hidden when
unavailable, so the plan's "four small works" is three in every run. _Rewrite:_ drop the condition,
or gate on `act1.house.borrowed` and let her ask: "Iphigenia is at the gate with a bowl of barley
and does not say where she is going. Take the path with her."

**A4 — One aftermath for three endings, false in two.** `dlg.act1.naming:after` reads "The house is
quiet in a way it has not been all season… Iphigenia does not look at you across the table", but the
refused branch has already sent her to her father's gate and the taken branch keeps her away from
the table. "Whatever the yard has decided" refuses the decision the scene just made. _Rewrite:_
three short nodes. Taken: "The house is loud until the second watch. Iphigenia does not come to the
table, and Kleitos stands at the gate." Refused: "The room behind the press is empty and the peg has
no coat on it. Alkmene sits with her back to the door." Silent: "The press is covered with a cloth
and nobody has swept the yard."

**A5 — The same opening image three times, and a coat that does not match.** `night-refused` "The
house is quiet that night", `night-silent` "The yard is quiet in a way this house has not been quiet
before", `after` "The house is quiet in a way it has not been all season". In `door:room` the coat
"is the one from the bag, in a different cloth", though the bag held a folded coat. _Rewrite:_ one
object per night — the open chest and the empty peg; the swept yard and the covered press; the made
bed and the open door. For the coat: "The coat on the peg is cut like the one in the bag and newer.
He had two."

**A6 — The cloth is tied twice.** Playtest **R6**; the replacement is here. `dlg.act1.season:end`
"Alkmene closes her eyes and ties the cloth herself", then the answer "Take the cloth and finish
it." _Rewrite:_ "Alkmene closes her mother's eyes and holds the cloth out to you without looking
up."

**A7 — The act decides the same thing twice.** `naming:after` offers "Name what you are carrying"
and "Leave the names for the road" into `people` / `road`; `dlg.act1.curtain` offers the same two
labels into `kept` / `going`, with different prose for the same choice. `threads-and-climaxes` §5
says the curtain's two answers _become_ the gate's choices; the naming made them, and the second
asking is the leftover. _Rewrite:_ one owner. `after` ends on "Go down to the harbor" and schedules
the curtain; the curtain becomes one closing beat with one answer, and names what the traveller
carries in three sentences chosen by the gate flag. **Open decision O1.**

**A8 — Refusing the dying man cancels the act, not the errand.** `dlg.act1.dying-man:refused` "Leave
him to the road" ends with no bag, no door and no scheduled scene, and `main.act1.*` is written only
in `act1-naming`, so that run never writes the gate and finishes on the generic curtain. Refusal is
allowed; a refused thread still owes a climax. _Rewrite:_ let the refusal cost the door, not the
act. "The gate guard hears the story and takes the bag himself. He does not offer you the road up.
You follow it anyway." Then schedule the door with `act1.bag.refused`, and open Alkmene with "You
carried it as far as the gate. Come in and tell me the rest." **Open decision O2.**

**A9 — Three lines explain the writing.** "He talks because dying men talk, and he has been saving
the words" (the device, explained); "She says it plainly, and does not dress it up" (the prose,
praised); "You name them to yourself without turning it into a tally" (the rule, assured).
_Rewrite:_ "He has been saving the words." Delete the second. "You name them one at a time: the
porter, the mother, the friend at the gate."

**A10 — A documented promise the scenes do not keep.** The story plan's reader section promises the
betrothal is said plainly before the choice that depends on it; no scene says it. Only Alkimos's
roadside line about her father comes close. _Rewrite:_ one sentence of Alkmene's at the door: "Her
father will take her back the day this house is off the roll."

**What to protect.** The ask at the door is one want in one sentence ("Stay until she is gone, then
go, and I will not stop you"). Grief is housekeeping: "She puts the cup down on the threshold stone
and stands up, and her hands are steady." Every beat turns on an object with someone's hands on it.
The three gate answers are distinct in kind — claim it, refuse it, refuse to answer — and each moves
a different person. That is the shape every climax should copy.

## B. The nine regional arcs

The designs that replace this section's faults are in `docs/design/act-one-threads-rebuilt.md`: one
spine per thread, the fact the player is told before each choice, and two or three actions that each
change something. B1–B8 below stay as the diagnosis and the finding ids.

**B1 — Nine arcs, one arc.** `ugarit-sibtu-house`, `ugarit-belet-votive`, `ugarit-hannu-gate` and
`cyprus-kinyras-share` use the same node ids (`open` / `choice` / `settled` / `refused`), the same
three route families (speech, silver, force) and the same closing strings: "Leave before the choice
is made.", "Leave it settled.", "Leave anyway.". Beat titles are copied between arcs: "Settled in
the open" ×4, "Given way" ×4, "The choice before the room" ×3, "The count is public" ×2, "The price
of silence" ×2. _Test:_ one causal line. A scene that would work in any town is not yet written.
_Rewrite:_ one decision grammar per arc, not one grammar with four nouns. Sibtu's is the best of the
four — keep it as the reference. Hannu's is about being read aloud, so put the envoy in the room.
Kinyras's is a partnership, so the choice is about the partner, not the seal. **Open decision O3.**

**B2 — Three arcs are the same premise: two written numbers disagree.** `byblos-cedar-debt` keeps
"two tallies for one cargo"; `kadesh-oath` has "the same jar … with two different counts";
`emar-temple-count` sets "the temple's count against the palace's copy". With the Carchemish
register, four of nine arcs make a document the subject. _Test:_ the removal test. Delete the sums
and Byblos and Kadesh have no scene left. _Rewrite:_ keep Emar and the register, because a person's
voice carries both ("Let Bēlessunu give the count in her own voice" is the best answer in the set).
Byblos becomes a name: the tally says the cedar came from a grove that burned, and what Abiram buys
is that nobody asks. Kadesh becomes a witness: one man's word against a caravan hand's, and the
officer must decide who is believed. **Open decision O3.**

**B3 — Seven of nine good endings take nothing.** Hannu, Sibtu, Belet, Kinyras, Emar, Kadesh and
Amnit all return to the same state with a warmer face. _Test:_ loss. _Rewrite, one each:_ Hannu
loses the envoy's good word; Sibtu loses a morning of the workshop's work and the quarter's ease;
Kinyras loses the partner's trust; Emar puts Bēlessunu in a clerk's debt who now knows her name;
Kadesh costs the officer a line he cannot unwrite.

**B4 — Every ending restates its arc's summary.** The last node of `dlg.ugarit.sibtu.settled` reads
"The weave was counted in public, and the woman stayed." The arc's own resolution reads "The weave
was counted in public and the woman stayed." One sentence, two files, and the only action left is
"Let the day close." _Rewrite:_ cut the summary node and end on one thing a named person does, with
a cost: Sibtu cuts the first length off the new warp and gives it to the woman in front of the
neighbours, and the traveller is now known as hers. Kinyras breaks the seal himself and puts the
partner's name back on the board with his own hand, and the clerk writes the traveller down as a
witness.

**B5 — Belet's good ending contradicts its own arc.** The arc says the name "was copied out and the
hymn changed without a public quarrel"; `dlg.ugarit.belet.settled` says "The last line of the hymn
is the old one" and closes on "sung as it was written" — the failure text. Both endings land on the
same sentence, and this arc carries the protagonist's mystery, so the muddle is expensive.
_Rewrite:_ settled — the new line is sung once, badly, and the court pretends not to hear it.
Refused — the old line, and Belet's hands are steady. One sentence each that fits only its node.

**B6 — Two endings exist for one arc.** The arc scenes carry inline `settled` / `refused` nodes, and
separate ending dialogues are scheduled as well (`next: "settled"` → `dlg.ugarit.sibtu.settled`).
They tell different stories: inline "The neighbors count the weave at the door… She thanks the
loom", file "The loom starts again before you are out of the yard." A player sees one or the other
by route. _Rewrite:_ keep the inline node and point the arc at it; delete the parallel file.

**B7 — Five walk-aways say the same four words and cost nothing.** "Leave before the choice is
made." / "Leave it settled." / "Leave anyway." / "Take the road." _Rewrite:_ each walk-away returns
later. Byblos: the porters are met again at the ford, and they have been paid. Sibtu: the
household's man comes back with the rope and a neighbour who will swear for him.

**B8 — Design vocabulary has leaked into player copy.** `byblos-cedar-debt` stakes: "A brother, a
temple audit and the name on a road contract." `kadesh-oath`: "A hand's pay, a license…"
`amnit-ledger`: "Her household's credit." _Rewrite:_ "A brother, a temple clerk counting jars, and
the name on the road's toll list." / "A hand's pay, a written leave to cross, and the officer's
record." / "Whether her name still buys a night in a yard she cannot reach."

**What to protect.** `dlg.cyprus.amnit.ledger-settled` gives three tones for one collection —
witness, force, silver — each with different regard and a question worth asking ("A witness is not a
creditor"). `dlg.carchemish.register.end` is the only ending pair that differs in kind: one writes a
public entry, one takes a token and waits. Both are the model for the rewrite.

## C. The road

**C1 — The road makes one choice, twenty-nine times.** `road-ambush` (five nodes), `road-enforcer`
(×3), `road-faction-boat` (×3), `road-patrol` (×3) and `road-toll` (×3) all set "hand over one or two
shekels" against "take one health". _Test:_ the removal test; nothing survives it. _Rewrite:_ each
variant gets a want that is not money and an answer that is neither coin nor bruise. Worked example,
`narrows`: the four men are the village's road-wardens, and the oldest says the last caravan cut the
bank and took the field with it. Answers: "Ask who cut the bank" (learn the caravan was a house
boat's, and the next toll post will know your face); "Take a spade and help them cut the water back"
(−1 health, and they name you at the ford downstream); "Walk through them" (−1 health, no name).
Three variants, not five.

**C2 — Both branches land on one sentence.** In all five `road-ambush` nodes, the three
`road-enforcer`, `road-weather` and `road-wreckage` decks, and the patrol and sea-help decks, the help
and refuse answers share one `after` node. `road-weather:squall` bails or holds a rope, and both are
followed by "The master stops shouting your name." _Test:_ the causal line; a choice that joins
before the next sentence is a mood. _Rewrite:_ one different sentence per branch, same closing
image. Help: "The master stops shouting. He gives you the bailer's place and does not take it back."
Refuse: "The master stops shouting at you and starts shouting at the boy who should have held the
rope."

**C3 — Thirty answers only narrate the answer.** "Take the steering oar and bring her round." →
"You take the steering oar and bring her round." Nothing is added. _Test:_ economy. _Rewrite:_ same
node — "You take the oar. The boy comes up on the wrong side of the hull and the man at the sail
stops shouting at you."

**C4 — Thirty-four buttons leave the scene, and one node is only its button.** `road-toll:after` is
the text "The road goes on." with the answer "Go on." "Go on." appears eight times; nine labels are
duplicated. _Rewrite:_ end the branch node on its own last paragraph; where a button must stay, let
it carry the next thing — "Take the south road", "Wait for the light to go out". `road-toll:after`:
"The boy writes your name under the others and the road is open."

**C5 — The honest answer is free and the costly one pays the same.** `road-cargo:shifted-load` tests
the knot: retying costs a health, and showing the knot costs nothing and loses nothing.
`road-people:driver-parcel` and `road-quiet:night-watch` repeat the shape. _Test:_ the value a person
will not trade. _Rewrite:_ the knot is not accepted — "He looks at it and does not tie it. 'That is
a sailor's knot. The oxen do not care about the sea.'" Then the retie is the road, and the knot can
be taught afterwards; the driver practising it on the empty air is already the best line in the
deck.

**C6 — Three continuity slips.** `road-patrol:river-warden` opens on foot at a ford and closes with
"lets the boat go on… the current takes you around the bend". `evt.act1.road-ambush` says "Two men
stand where the road narrows" and `dlg.road.ambush:narrows` stages four with a spear.
`road-people:after-starving` says the family "have stopped asking" after a scene where nobody asked;
`after-lost` invents a crowd; `road-wreckage:after-cargo` says the bales fall behind after the player
took one. _Rewrite:_ the warden steps out of the shallows and marks his stick; the event line says
"Men are standing in the narrows, and one of them has a spear he does not raise"; the woman is still
sitting with the mat when the road turns.

**C7 — The quiet deck pays one prize three times.** A light at sea, a rope on rock and a windless day
all end on "gives you the place by the steering oar, where the light is behind you", and all three
write the same journal entry. _Rewrite:_ one reward each: the light gives a landmark the deck can use
at the next landfall; the rope gives the master's regard; the calm gives the rowers' count in their
own words. Rename the shared answer per branch.

**C8 — The unnamed chorus and the negation tic.** "the master" appears 32 times in 4,227 words, and
the crew exists to react ("the crew make room for you", "the crew do not ask"). Twenty-eight "does
not / did not" in 91 nodes; "He does not look up" three times; seven nodes whose only character beat
is silence. _Rewrite:_ name four road people across the deck — a carter, a cook, a boy, a gate clerk
— and give each one want. Silence becomes an act: a hand on a tablet, a door held open.

## D. Voices across the pack

This finding cuts across families A to C. It is filed once, here, because the fault is one shared
habit rather than three separate ones.

**D1 — Three keepers, one voice.** Hannu "I am not asking twice"; Sibtu "Take it now, and do not make
me ask twice" and "Sit, if you can sit without being asked twice"; Tiro "I am not your father and I
will not wait on your breakfast". The closing formula is shared too: "That is the whole of the
thing" (Hannu) and "That is the whole of my news" (Sibtu). _Test:_ one voice. _Rewrite by habit, not
adjective:_

| Speaker | Hands                      | Never says                | New line for the shared formula        |
| ------- | -------------------------- | ------------------------- | -------------------------------------- |
| Hannu   | turns the board, counts    | never repeats a number    | "I have written it. It stays written." |
| Tiro    | works the same splice      | never asks a question     | "The boat is not waiting on the wind." |
| Sibtu   | cuts thread with her teeth | never names a price twice | "The loom does not stop for this."     |

Then remove the formulas from the pack: "ask twice" in `cyprus-enkomi-news` and `ugarit-sibtu-ask`,
"the whole of" in seven files.

**D2 — One stage direction for every speaker.** Measured over the pack: "does not look up / stop /
turn" 53 uses in 36 files; "twice" 89 uses in 65; "turns the board" 18 uses in 9 — three times in
Hannu's own graph. The careworn professional who will not meet your eye is the only gesture the
slice owns. _Rewrite:_ one tic per speaker, once per scene. Hannu keeps the board, the toll clerk
gets the wet brush, Sibtu the shuttle, Tiro the rope.

**D3 — The goodbye that carries another place's door.** `dlg.kadesh.ahat-milku:close` gives "The ford
was here before the officer… Tell the gate what you saw", then four answers about a postern: the
porter's load, your name, six shekels, three nights on the wall. It is a place jump with no mark, and
it contradicts her own "I do not want coin". _Rewrite:_ move the four answers to a north gate node
and leave one pointer here.

## E. Systems copy

**E1 — A murder is priced below a cloth.** `crimes/night-murder.json`: "A knife in a lane of the high
city, where the walls keep the sound in." Payoff: "2 shekels." The market theft pays three. _Test:_
removal. Nothing stands. _Rewrite:_ "A man comes out of the wine shop alone and turns into the lane
where the wall is highest. The quarter's tax tally is in a wallet at his belt." The payoff is the
tally and a clerk who will look for it. **Widest single change: stop pricing crimes.** Give each
crime a thing taken and a person who will miss it; the number appears afterwards, in the purse.

**E2 — Crime is filed under two names, one of them wrong.** `PlaceCard.tsx` heads the list "Other
work" with the sentence in a tooltip; `SceneScreen.tsx` calls the same content "Crimes here" with a
button that says "Attempt it". _Rewrite:_ one heading ("What you could take"), the authored sentence
visible under it, and a button that names the act ("Take the cloth").

**E3 — The rules are read aloud in the market.** `market-steal.json`: "Three shekels if the crowd is
thick; if the market is empty, you still take it and get nothing." _Rewrite:_ "The broker is
counting a stack of cloth and has counted it twice. Nobody is watching the end of the stall." The
payoff is shown by the interface, not narrated.

**E4 — Restitution is not restitution.** The six-shekel answer at the postern runs the honour gate
with `escape: restitution`, but nothing was taken. And the porter's load answer reads "Take the
porter's load while the watch looks elsewhere" then "The watch saw the hand you lent." _Rewrite:_
make the six shekels the porter's loss so the word is true, or rename the escape; drop the clause so
the outcome is "The watch let it happen, and saw you do it."

**E5 — The wilds pay in a coin that does not exist.** `wilds/tomb.json` yields "good.sibtu-cloth" —
Sibtu's own bundle, in a Cypriot grave — and its variant mentions "loose coins have slipped behind
the bench". Coinage is seventh-century. _Rewrite:_ "loose pieces of silver", and either a distinct
tomb cloth or a deliberate Ugarit mark that pays off her arc once.

_Closed 2026-12-16 (M9o-T08, E5). The tomb and ruin now pay the generic `good.textile` ("Wool
cloth"), not Sibtu's bundle. The sealed tomb keeps its line about a folded cloth with a trader's
mark from Ugarit, and the robbed tomb's line reads "loose pieces of silver". The other four wild
places have no cloth goods, and no wild place names coins. `src/content/wild-reach.test.ts` pins
the loot and the copy._

**E6 — One sentence, three owners.** The forfeit is stated in `forfeit.ts` ("Decline it and forfeit 6
shekels."), on the answer, and in the Record (the last is deliberate, ADR-0092). _Rewrite:_ one
string, one owner — "If you take it and do not finish, you owe Amnit 6 shekels."

**What to protect.** `road-wreckage` earns its place: "You do not look at his face while you do it,
and you are aware of not looking." The courier's tablet is a person's last errand. Ahat-milku's "I
do not want coin" and the unreadable clause are the rule working.

## F. Reading surfaces

**F1 — The bag entry retells the wrong scene.** `journal.act1.bag` repeats the dying man's four
speeches nearly word for word and says nothing about what the bag held: the pot of honey, the letter
that stops mid-line, "Tell her I tried", the porter who learned his letters from the old woman.
_Rewrite:_ keep its one original line ("I have carried grain and letters for money. This is the
first thing anyone has asked me to carry for nothing.") and put the bag's contents in its place.

**F2 — The curtain writes the same beat twice, differently.** `journal.act1.curtain-people` counts "a
clerk… a yard… a court"; the scene's `people` node counts "a mother, a betrothed, a friend who kept a
secret". `curtain-road` changes one word of the scene's best line ("a way of carrying them" becomes
"a way of keeping them"). _Rewrite:_ move both entries to the ending nodes and give each one job the
scene does not do. `curtain-road`: "The sea past the harbor is gray and open. I have not seen the
Nile mouth, and no one here can tell me what is on the other side of it."

**F3 — One entry for two opposite answers.** `journal.act1.house` is written by both door answers,
and its text belongs to one ("I am in her son's room"). It also invents a cup on a shelf while the
scene has one uncanny object, the coat in another cloth. _Rewrite:_ two entries, each ending on the
answer; keep the coat.

**F4 — Two codex pages carry one paragraph.** `codex.emar` and `codex.carchemish` both explain the
temple count against the palace copy. `codex.shekel` and `codex.mina` both give 50 or 60 to the mina
and 3,000 to the talent. _Rewrite:_ keep the count at Emar, and give Carchemish the register, the
toll paid twice and the king's son who hears appeals. Keep the arithmetic in `shekel` and the loads
in `mina`.

**F5 — Two codex pages are manuals.** `codex.akkadian` is titled "the language of the ledger" and
says it "improves the price you are offered" — a tooltip. `codex.names` repeats one disclaimer three
ways ("a reading offered in this codex and never spoken by anyone here", "not a translation table",
"not one name in three costumes"). _Rewrite:_ "The scribes' tongue" and "A merchant from the Levant
and a merchant from the Euphrates may share no household tongue and still write to each other in
Akkadian." For the names, keep one sentence of disclaimer and half the words.

**F6 — Six return promises without an address.** `belet-deferred`, `hannu-deferred`,
`kinyras-deferred`, `sibtu-deferred`, `teshub-deferred` and `abiram-deferred` all say only that the
thread is open; none names a day, a place or a person, and all six reuse `art.land.levant`.
`amnit-collection-deferred` shows the pattern: "**She will be there until the evening tide.**"
_Rewrite:_ one actionable fact in bold and one plate each.

**F7 — The cards speak in two registers.** Act I cards are sentences ("That the palace and not the
house grants the name…"); older cards are lowercase clauses with semicolons ("the count is the
language; a fair price is one you can repeat") and two describe the design rather than the world
("the fare is the scene"). `dlg.act1.curtain` is the only card without a full stop, and its "Who
speaks" lists "the names the road has left owing" — not a person. _Rewrite:_ one form for all cards:
a capitalised sentence, one idea, no semicolon.

**F8 — Three journal lines count in a clerk's voice.** "The return was counted in silver, not
promises." / "It is not a payment and it is not counted against the five." / "The court kept the
river" (no referent for the river). _Rewrite:_ "She marked the tally, turned the board so the room
could see, and said the share was mine." / "She has given me a dry corner of the workshop to sleep
in, and she has not mentioned it since." / "Bēlessunu did not move from her seat, and the court did
not move from the gate."

### Facts said twice

| Fact                                                   | First                         | Again                                       |
| ------------------------------------------------------ | ----------------------------- | ------------------------------------------- |
| Alkmene will not cry; the grandmother must not be told | `dlg.act1.dying-man:meet`     | `journal.act1.bag`                          |
| A road carries the names                               | `dlg.act1.naming:road`        | `journal.act1.curtain-road`                 |
| What the traveller carries                             | `journal.act1.curtain-people` | `dlg.act1.naming:people`, with another list |
| The temple count against the palace copy               | `codex.emar`                  | `codex.carchemish`                          |
| 50 or 60 to the mina; 3,000 to the talent              | `codex.shekel`                | `codex.mina`                                |
| Grain is dear and the inland road slow                 | `journal.slice.rumour`        | `rumor.levant.grain-anxiety`                |

### Cut, do not rewrite

`journal.act1.curtain-people` (the `people` node says it better, and differently);
`rumor.levant.grain-anxiety` (the market already says it); `codex.mina` (its one unique fact, a
copper ingot is four minas, belongs in `shekel`).

## G. Action and negation

**G1 — People are described by what they do not do.** The pack leans on the negative beat: a
character is introduced, answered or dismissed with "does not look up", "does not stop", "did not
ask", "did not answer", "neither do you". The reader learns nothing and the scene loses a person.
Measured over the dialogue packs: **353** instances of "did / does / do not + verb", 53 of "does not
look up, stop or turn" in 36 files, and six of "does not stop" in `ugarit-sibtu-ask` alone.

The rule, and the tests that follow from it: a person may refuse, withhold or keep still, and then
the not-doing is the event — "He puts one finger on the seal and leaves it there until you look
away." Otherwise the line says what the person does. A character who is only not-doing is not in
the room.

The worst instances and a replacement for each are tabulated in
`docs/design/act-one-threads-rebuilt.md` under "People who do nothing"; the sweep is `M9o-T16` and
the gate it adds is described there, not here.

## Where each finding is fixed

The queue, its order and its size live in `docs/milestones/M9o-story-shape.md`. This table only says
which task owns which finding, so no work is written down twice.

| Finding                                                                       | Task                                    |
| ----------------------------------------------------------------------------- | --------------------------------------- |
| A1–A6, A9, A10                                                                | `M9o-T01`                               |
| A7                                                                            | `M9o-T02`, after **O1**                 |
| A8                                                                            | `M9o-T03`, after **O2**                 |
| B3, B4, B6                                                                    | `M9o-T04`                               |
| B1, B2, B5, B7, B8                                                            | `M9o-T05`, designed in the rebuild page |
| G1                                                                            | `M9o-T16`                               |
| The 91 line-level clarity rows (see `clarity-review-2026-12-13.md`)           | `M9o-T19`, closed                       |
| C1, C2, C5, C6, C7, C8                                                        | `M9o-T06`                               |
| C3, C4                                                                        | `M9o-T10`                               |
| D1–D3                                                                         | `M9o-T07`                               |
| E1–E6                                                                         | `M9o-T08`                               |
| F1–F8                                                                         | `M9o-T09`                               |
| Not yet read: epilogues, wild interiors, remaining contracts, other dialogues | `M9o-T11`–`M9o-T14`                     |

## Three gates worth adding

1. **Ending is not summary.** `model:check` compares a `*-settled` / `*-refused` scene's last beat
   with the arc's resolution and failure text and fails on a match.
2. **One tic per speaker per scene.** `prose:lint` holds a per-speaker list of stage directions and
   fails the second use in one dialogue.
3. **No echo answer.** `prose:lint` fails an outcome built from its answer's own words.

## Open decisions

Two findings change what a thread is, not only what it says. Each needs your sign-off; neither
blocks the other tasks, which can start now. A third, O3, was answered by your direction to rewrite
the threads, and its design is in `docs/design/act-one-threads-rebuilt.md`.

**O1 — Does the curtain ask the naming's question a second time?** (Finding A7.) The yard already
decides; the curtain repeats it in the same words. _Recommendation: cut the second question._ Keep
the curtain, but as one closing beat with one answer, naming what the traveller carries in three
sentences chosen by the gate flag. It makes the act end on the decision the player made, not on a
second request for the same answer. _If you keep it:_ the curtain needs its own question, different
from the naming's, or the two scenes must say why the road asks again.

**O2 — Does a refused dying man still reach the house?** (Finding A8.) Today a refusal ends the act
before its climax, so that run never writes `main.act1.*`. _Recommendation: yes, give him the road._
The refusal then costs the welcome, not the act: the gate guard takes the bag, and Alkmene opens the
door on a traveller who carried it as far as the gate. _If you refuse:_ the refusal must reach a
different climax of its own, or the act has a hole where a choice is.

**O3 — Do seven arcs leave the public-account scene?** (Findings B1, B2 and B5.) **Answered: yes.**
You asked for the threads to be rewritten rather than kept, so the seven are redesigned in
`docs/design/act-one-threads-rebuilt.md`: each has one want, one physical obstacle, the fact the
player is told before choosing, and two or three actions that each change something. Byblos becomes
a letter about a brother, Kadesh a testimony at a ford, Belet a choice between the song and the seat;
Emar and the Carchemish register keep their shape with one legibility fix each. Nothing else waits
on this answer.

Answer O1 and O2 whenever you like. Work starts on `M9o-T01`, `T07`, `T09` and the seven rebuilds in
`M9o-T05`, which need no decision.

## Already filed elsewhere

This page does not re-file what the project already holds. It points, and it adds only what the
earlier records do not have — the shape, the measurement and a written replacement.

| Item                                      | Where it lives                                                                      | What this page adds                                               |
| ----------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| R3, the borrowed-life jobs give no answer | `docs/playtests/agent/2026-12-13-browser-pass/05-issues.md`                         | A1: the returned line for each job and the witnesses              |
| R6, the cloth is tied twice               | same file, R6                                                                       | A6: the replacement sentence                                      |
| The four card answers                     | `M9n-T06`, still open                                                               | F7: one card form, and the two cards that describe the design     |
| The 2026-12-09 prose review's findings    | `docs/playtests/agent/2026-12-09-act1-branch-sweep/26-prose-and-language-review.md` | Only findings it did not name; nothing here repeats a closed item |

## What this page does not do

No content was changed. No gate was weakened. The playtest defects R1–R13 stay where they were
filed. The four families at the end of "What was read" are audits still to come, not passes; their
findings will be added here, under their own letters, when they are read.

## Status after the rebuild (2026-12-13)

B1, B2, B5 and G1 are closed in the content. G1 is closed everywhere, and the sweep's totals, its
whitelist and the surfaces the rule reads are in `docs/design/act-one-threads-rebuilt.md` §"The sweep is
done". The file and node evidence for the rebuild is in the same page, §"What shipped". O1 and O2 are decided above. The single-answer
audit is closed in `M9o-T18`, which owns the count and its reconciliation; the repairs and the six
resolutions are in the WORKLOG entry of 2026-12-13.

## O1 and O2, decided

**O1 — the curtain keeps two answers, and they are two different mornings.** The naming already asks
what the name is worth, so the curtain asks what the traveller does next: "Go down to the harbor and
find who is owed" closes in the lower town, and "Take the road south before the harbor wakes" closes
on the south road. Reason: the act's last choice should change where the traveller goes, and the one
question about the name stays in one place. Implemented in `act1-curtain.json`.

**O2 — a refusal refuses the promise, not the bag.** The dying man pushes the bag across the ground;
the traveller may carry it to the gate unsworn (`act1.bag.refused`, which schedules `evt.act1.bag`
like the promise does) or leave him and the bag. Reason: he asks for a promise, not for a porter, and
the house must stay reachable from both roads or the act has a hole. Implemented in
`act1-dying-man.json`.
