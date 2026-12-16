---
status: draft
---

# The Act I threads, rebuilt

This page is the redesign, not the audit. It takes the seven threads the review found unsound (B1,
B2, B5) and gives each one a spine a player can follow with no prior reading: who wants what,
what stands in the way, the one fact the player is told before choosing, and two or three actions
that each change something. The audit findings stay in
`docs/design/storyline-review-2026-12-13.md`; this page does not repeat them.

It also sets the rule that killed the last version: **a choice must be something the player can
picture themselves doing, and it must follow from the sentence just read.**

## Why the shipped threads fail

Three faults, each with a real line.

1. **The scene asks about something the player has not been told.** `dlg.ugarit.belet.temple:greet`
   offers four answers — "I will answer to the name this city gives me." / "I am a traveler. The
   lamp does not name me." / "Tell me what the temple means by a name." / "I do not know yet." — to
   a woman who has just asked whether you came to look or to buy. The question being answered is
   the protagonist's mystery, which the scene has not raised. A player picks at random.
2. **Answers that cannot follow from the moment.** `dlg.ugarit.sibtu.arc:choice` sets "Stand in the
   workshop door and refuse." beside "Bring the neighbors in and count the weave." and both end in
   the same `settled` scene, where the man takes his rope and goes. `dlg.byblos.abiram.meet` gives
   three openers that all land on the same `offer` node. A refusal that produces the proof is not a
   choice; it is a button.
3. **A mechanic named before it can mean anything.** `dlg.cyprus.kinyras.meeting:share` sells "one
   fifth of the copper" and "a right to be counted" in the same breath, and nothing in the yard
   shows what being counted does. `dlg.cyprus.kinyras.meeting:seal` ends on "Tell the gate the
   count is short", a sentence with no consequence the player can see.

The common cause is order. The shipped scenes introduce the complication before the want, and the
want before the person. Rebuild each thread as: person → want → obstacle → one fact → action.

## The rules for a rebuilt thread

1. **One want, said by the person, in the first three lines.** Not the institution, not the custom.
2. **One obstacle, physical.** A man with a rope, a clerk with a stylus, a brother who stopped
   writing. Not a reputation, not a count.
3. **One fact before every choice.** If the choice depends on a rule of this world, a person says
   the rule in one sentence first. The lexicography, the politics and the mystery go to the codex.
4. **Two or three actions, each with a different consequence.** Two answers are enough. Five are a
   sign the writer could not decide.
5. **No answer that only asks.** A question may be one answer among actions; it may not be three.
6. **The person chooses last, or the player loses something.** Every ending either hands the
   decision to a named person or costs the traveller a name, a place or a friendship.
7. **The label is a verb, in the traveller's voice, and names the object.** "Count the weave where
   the neighbours can see it." Not "Assert the pattern." Not "Stand in the court until the steward
   agrees to a copy."

## The seven threads

### 1. Sibtu's cloth — `arc.ugarit.sibtu-house`

**Now.** A household's man arrives with two neighbours and a rope. The player may bring the
neighbours in to count the weave, buy the bolt, stand in the door and refuse, let the man take the
cloth, or walk off. Three of the five land on one `settled` scene, and the refusal is one of them;
nothing on screen says who the household is or why the woman is inside.

**Rebuilt.** Sibtu took in a weaver whose cloth a household says she stole. The quarter will close
its doors to a workshop that keeps another house's goods. Sibtu will not give the woman up, and she
will not pay for what she believes is hers.

- _Want:_ "Let the quarter see whose pattern this is, without paying a thief's price for it."
- _Obstacle:_ the household's man, two neighbours, and a rope.
- _Told first:_ the pattern is cut in the workshop's count, and the household's weights are on the
  bolt. One neighbour has already looked at both.
- _Actions:_ **"Hold the bolt up where the lane can see the pattern."** (the count is public; the
  man takes his rope away; Sibtu owes the neighbour who spoke, not you) · **"Pay him for the cloth
  and keep the woman working."** (the loom keeps its bolt; Sibtu does not thank you, and the
  woman knows what she cost) · **"Stand in the doorway and let Sibtu choose."** (she chooses to
  fight, and loses the quarter's goodwill, not the cloth).
- _Loss:_ the settled ending costs Sibtu the neighbour's favour; the paid ending costs the
  traveller her trust. She says which, in one line.
- _Keep:_ the loom, the children, the shuttle cut with her teeth. _Cut:_ "block the door" as a
  separate answer, and the three-way settle.

### 2. Hannu's gate — `arc.ugarit.hannu-gate`

**Now.** The opening gives five answers, three of which need an item the player may not carry. The
good part — a carrier who does not open what he carries — is buried under the list.

**Rebuilt.** Hannu needs a man to carry a sealed tablet across the harbor without opening it, and he
will not say why at the gate. He tests one thing: whether you ask what is in it.

- _Want:_ "A man who can carry a thing from one gate to another without opening it."
- _Obstacle:_ his own board, and the clerk who writes what he says.
- _Told first:_ opening a palace seal makes the carrier's name the story, and the gate keeps two
  books.
- _Actions:_ **"Take the tablet and leave the seal whole."** (he gives you the errand and the second
  hour) · **"Ask what is written in it."** (he tells you one true sentence, and writes your name
  beside the answer) · **"Say you carry nothing for the gate."** (you keep your name out of the
  book, and the errand goes to someone else).
- _Loss:_ taking it costs the freedom to open it; asking costs his trust; refusing costs the road
  he would have opened.
- _Keep:_ the board turned a little, the smoked lamp, "the wall has ears and the wall does not pay
  for them." _Cut:_ the five-answer opening and "Remember it", which records nothing.

### 3. Belet's hymn — `arc.ugarit.belet-votive`

**Now.** The first screen asks the player to answer a question about their own name that the scene
never asked. The temple's rule — a copied line belongs to the temple — arrives after the choice
that needs it.

**Rebuilt.** Belet's sister sang a line with a name in it that the temple wants written down. A
written line belongs to the temple; a sung line belongs to the singer. Belet has one evening to
choose.

- _Want:_ "Let my sister's name be sung once in this court without giving it away."
- _Obstacle:_ the steward, the wax board, and a scribe who has already cut the first line.
- _Told first:_ once the line is copied, the choir sings the copy and the singer is not needed.
- _Actions:_ **"Sing the line now, before he writes it."** (the court hears it in her voice; the
  steward writes her name in the margin, and she keeps the song but loses the feast) · **"Let him
  copy it and keep her seat."** (the name survives in the temple text; she does not sing it again)
  · **"Carry the written line to the palace yourself."** (a promise that returns in Act II; the
  temple learns who took it).
- _Loss:_ every answer takes one of the two: the song, the seat, or the quiet.
- _Keep:_ "Names are not only names. If they were, I would be out of work." _Cut:_ the four-answer
  greeting about the traveller's name; the mystery stays in the codex and in the hymn, unasked.

### 4. Kinyras's count — `arc.cyprus.kinyras-share`

**Now.** A share and a seal are sold in numbers the player cannot spend, and the seal's payoff is a
sentence to a gate that never hears it.

**Rebuilt.** Kinyras's own man is skimming the yard's copper, and Kinyras knows it. He wants the
count believed without saying so in front of the boy who writes the tally.

- _Want:_ "Let the count be believed without my man's name in it."
- _Obstacle:_ the tally stick, the boy, and the gate's own count.
- _Told first:_ the gate counts copper again at the wall, and a short count is charged to the yard,
  not to the man who carried it.
- _Actions:_ **"Weigh the ingots yourself and write the count beside his."** (the yard's count is
  short in two hands; the boy sees it; Kinyras keeps his man and owes you) · **"Carry his word to
  the gate."** (the gate takes his count; the shortfall is found later, and your name is on the
  load) · **"Buy the share and say nothing."** (you are on the manifest, and the short count is
  yours to explain).
- _Loss:_ the first costs Kinyras his man's loyalty; the second costs the traveller's name; the
  third costs silver.
- _Keep:_ the boy with the tally stick, "I do not weigh opinions." _Cut:_ "a right to be counted" as
  a mechanic; the share becomes one of three actions, not a tutorial.

### 5. Amnit's collection — `arc.amnit.ledger`

**Now.** The best-shaped thread of the nine: the witness role is explained before it is offered,
the three tones differ, and the money is texture. Two faults only: a node with one answer, and the
escort's fee narrated in the offer.

**Rebuilt.** Keep the spine. Amnit must be seen to collect a debt from a man who will not pay a
messenger. She asks the traveller to stand where he can see them.

- _Fix:_ `dlg.cyprus.amnit:debt` gives one answer. Give two: **"Stand where he can see me."** and
  **"Ask what happens if he still refuses."** (the second costs her patience and teaches the
  consequence before the yard).
- _Fix:_ the escort offer states its price in the offer. Move the sum to the Record and keep the
  sentence: "Her sister went to Cyprus and stopped writing. The house will move her and bring her
  back, and it wants the quarter to see it."

### 6. Abiram's cedar — `arc.byblos.cedar-debt`

**Now.** Three openers, one destination. A tally inside a tally, and a language check that ends the
scene instead of changing it. The brother is the best thing here and he arrives second.

**Rebuilt.** Abiram's brother keeps the ford accounts at Kadesh and has stopped writing. Abiram
wants word of him without the harbor knowing he asked, and he will pay a stranger's name to get it.

- _Want:_ "Tell me my brother is alive, and let nobody in this yard hear me ask."
- _Obstacle:_ a letter he will not read aloud, and a ford where the tally clerk writes names.
- _Told first:_ a name that crosses the ford is written at both ends; the second writing is the one
  that travels.
- _Actions:_ **"Carry the letter and do not open it."** (his terms; you arrive knowing nothing) ·
  **"Open it on the road."** (you learn the brother is not at the ford, and Abiram's name is in the
  letter, not yours) · **"Refuse and tell him the yard already knows he asked."** (he loses the
  quiet he wanted; you keep your name).
- _Loss:_ the first costs the truth; the second costs Abiram's trust; the third costs the road.
- _Keep:_ the saws doing the work of a closed door, the bronze seal in his palm. _Cut:_ the second
  tally as a choice, and the Byblos word, which becomes a codex line.

### 7. Teshub-milku's ford — `arc.kadesh.oath`

**Now.** A merchant, a caravan hand and two lists. The meeting asks whether the player will stand
as a witness, and both answers close the scene, so the hearing has no stake in what the player did.

**Rebuilt.** The officer must decide which man to believe, and he will take a stranger's word
because he has no better. The player decides what that word is.

- _Want:_ "Let the officer write what I saw, not what I was paid to see."
- _Obstacle:_ two lists, one jar, and a porter who loaded it.
- _Told first:_ the jar was sealed at loading, and the seal is broken; whoever broke it decided the
  case before the ford.
- _Actions:_ **"Say you saw the hand load the jar and the seal was whole."** (the hand is believed;
  the merchant loses the pay and remembers your face) · **"Say you saw nothing."** (the officer
  writes that a stranger would not swear, and the hand pays) · **"Say the merchant's man was alone
  with the jars."** (a lie the officer can check at the loading, and does).
- _Loss:_ each testimony costs someone a name at the ford; the officer's line is the loss of the
  man who goes unwritten.
- _Keep:_ "I believe the man with the shorter list. That is not evidence. That is a habit." _Cut:_
  the meet's yes/no witness question, which the arc then asks again.

## The two to keep, with one fix each

### 8. Emar's count — `arc.emar.temple-count`

The clearest thread in the set: two tablets, eight measures, a court, and a person's voice as the
answer. One fault: the king question is a detour that loops back to the start.

- _Fix:_ move the fact into the opening. "The palace's copy goes upriver alone, and the elders hear
  neighbours, not kings." Then two actions: **"Say the temple's count aloud, measure by measure."**
  or **"Let Bēlessunu give the count in her own voice."** Delete the `court` loop.
- _Keep everything else,_ including "Now it is a question with a clerk's name on it."

### 9. The register — `arc.carchemish.register`

The best-built scene in the pack: the rule is stated before the hand goes on the tablet, the two
answers differ in kind, and the ending is a person deciding. Two small fixes.

- _Fix:_ `register` re-explains the columns and returns to `stop`, so "Look at the bag again" is a
  loop with no new information. Cut the second look.
- _Fix:_ the clerk's copy "goes north in the spring" is a promise the player cannot see. Make it
  visible: the copy is laid on the shelf beside the others, in the same hand, and the player can
  name the household it will reach.

### 10. Aleppo's count — `evt.aleppo.wool-count`

Aleppo's local thread is the wool count, and it is one scene rather than an arc. The temple's
steward reads ten bales onto the terrace and eight off; Abdi-milku reads the gate's count of ten
in and ten out; the share was counted twice. The player can ask for both counts, follow the stair,
or leave the square. The settled ending corrects the count in public
(`aleppo.wool-count.settled`); the failure ending leaves it standing (`aleppo.wool-count.left`).
Nine scenarios cover the branches, `journal.aleppo.wool` records the outcome, and
`aleppo.wool-counted-by-bale` is the fact the market teaches. It is not an arc because the count
is settled in one sitting; it is Aleppo's local thread at the same weight as Tarsus's tin sample.

## The choice grammar

These are the rules a writer follows, and a reviewer checks. They come from the Act I main thread,
which already works this way.

1. **Ask one question at a time, and the scene asks it.** If the scene has not raised it, no answer
   may be about it.
2. **Every label names an object and a verb.** "Hold the bolt up where the lane can see the
   pattern." If the object is missing, the label is not ready.
3. **Two or three answers.** A question may be one of them. Never three.
4. **Each answer changes who is in the room, what someone knows, or what the traveller carries.**
   If two answers reach one node with one text, one of them is not an answer.
5. **The fact the choice needs comes before the choice, in a person's mouth.** One sentence.
6. **No answer may require a word the scene has not defined.** "Count", "seal", "ford", "register"
   are defined where they are used. "Share", "appeal", "manifest" are not, so they do not appear as
   choices until something shows them.
7. **The end of a thread is a person deciding.** Not a status, not a summary, not a warm adjective.

## People who do nothing

A separate fault, measured, because it is the one that keeps slipping through review. The pack
leans on negative action: a person is described by what they do not do.

| Measure                              | Count   | Where                                    |
| ------------------------------------ | ------- | ---------------------------------------- |
| "did not / does not / do not + verb" | **353** | every dialogue file                      |
| of those, in a locked-answer reason  | 45      | `unavailableNote` lines: correct, exempt |
| lines of prose with at least one     | 264     | the dialogue packs                       |
| "does not stop"                      | 6       | `ugarit-sibtu-ask` alone                 |
| "does not look up / stop / turn"     | 53      | 36 files                                 |
| "twice"                              | 89      | 65 files                                 |

The worst of them, and what to write instead:

| File and node                               | Now                                                                             | Instead                                                     |
| ------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `dlg.ugarit.sibtu.ask:greet`                | "Sibtu is at the loom and does not stop it."                                    | "Sibtu works the loom while she talks."                     |
| `dlg.ugarit.sibtu.ask:advice-roof`          | "A morning," she says, and does not stop the shuttle.                           | "A morning." The shuttle goes through.                      |
| `dlg.ugarit.sibtu.ask:amends`               | "She ties the cord tighter and does not look up."                               | "She ties the cord tighter and keeps her eyes on the knot." |
| `dlg.ugarit.sibtu.ask:after-cloth`          | "She does not mention the cloth, and neither do you."                           | "The chest is shut and the loom is going."                  |
| `dlg.ugarit.sibtu.ask:kept`                 | "She does not ask why."                                                         | "She sets the shuttle down."                                |
| `dlg.cyprus.amnit:back-to-the-yard`         | "She does not make it a question."                                              | "She says it flatly."                                       |
| `dlg.cyprus.amnit:to-the-yard`              | "She picks up the tally board and does not ask you again."                      | "She picks up the tally board."                             |
| `dlg.byblos.abiram.meet:offer`              | "He does not ask you to promise. He watches your hand close around the tablet." | "He watches your hand close around the tablet."             |
| `dlg.carchemish.zida.gate:given`            | "He does not ask whether the man exists."                                       | "He writes it down without a question."                     |
| `dlg.carchemish.zida.gate:taken-back`       | "He draws a line through the name and does not ask why."                        | "He draws a line through the name."                         |
| `dlg.ugarit.hannu.gate:errand`              | "Not here." He does not look up.                                                | "Not here." He writes.                                      |
| `dlg.act1.season:promised`                  | "She does not thank you. Nobody in this house..."                               | "She goes to the fire and puts the kettle on."              |
| `dlg.ugarit.amnit.meeting:greet`            | "The woman at the scale does not look up."                                      | "The woman at the scale keeps her eyes on the beam."        |
| `dlg.ugarit.amnit.meeting:contract-grain`   | "...and does not look pleased about it."                                        | "Her mouth goes flat."                                      |
| `dlg.ugarit.amnit.meeting:grain-share`      | "Amnit does not move the weight."                                               | "Amnit's hand stays on the beam."                           |
| `dlg.ugarit.amnit.meeting:grain-share-paid` | "She sets the measure on the scale and does not look at you until the beam..."  | "She watches the beam settle, then looks at you."           |
| `dlg.ugarit.amnit.meeting:laughs`           | "She moves a jar off the mat with her foot and does not invite you to sit."     | "She moves a jar off the mat with her foot."                |
| `dlg.ugarit.amnit.meeting:escort-sibtu-why` | "She marks the tally and does not thank you."                                   | "She marks the tally and turns the board away."             |
| `dlg.cyprus.ada.smithy:light`               | "She does not stop working. The hammer comes down..."                           | The hammer comes down, the piece turns, the hammer comes.   |

**The rule.** A person may refuse, withhold or keep still, and then the not-doing is the event: "He
puts one finger on the seal and leaves it there until you look away." Otherwise say what the person
does. A line that says a character did not ask, did not answer, did not look or did not reply has
told the player nothing they can see.

**Allowed, and why.** Four of the 353 are the event and stay, and the allowlist holds exactly these
four: "She does not weep. She puts the cup down on the threshold stone and stands up, and her hands
are steady" (`dlg.act1.door:known`, grief held); "The old woman does not wake for her evening water"
(a death); "You do not answer" (the traveller's silence is the choice); "Abiram does not shout. He
takes the temple tally, tears it once" (the calm before an act). Each names what happens _instead_, in
the next sentence.

**The gate.** `prose:lint` counts "did / does / do not + verb" in prose lines only, skips
`unavailableNote`, warns over two in one scene, and carries the four allowed lines above in the
allowlist with their reasons. The sweep is `M9o-T16`.

## What changes in the plan

The seven rebuilds replace B1, B2 and B5 as the record of what to write; the review keeps the
diagnosis and the ids. The rewrites are queued as `M9o-T05`, the phrase sweep and its gate as
`M9o-T16`. The three decisions in the review are unaffected: O1 and O2 are about the Act I main
thread, and O3 is answered by this page — you asked for the rewrite, so the arcs are reshaped as
above rather than kept.

## What shipped (2026-12-13)

The rebuild left the page and entered the content. Each row names the file and the nodes that now
carry the thread; the old labels and the shared ending texts are gone.

| Thread                | File                             | What changed                                                                                                                                                                                                                                                                                                                                                     |
| --------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sibtu                 | `ugarit-sibtu-arc.json`          | The lane answers "the cloth is mine" with the pattern, not with a public count. Three roads out of `open` and `stake`: hold the bolt up (`shown`), pay five shekels (`paid`), stand in the door and let her choose (`door`), or step aside (`refused`). Each has its own scene and its own cost. The refusal takes the cloth; the bought bolt can be given back. |
| Belet                 | `ugarit-belet-temple.json`       | The four name answers now answer her line: "If you have come to look" — they were answers to a question the scene never asked. Stances and their effects are unchanged, so the cards still read them.                                                                                                                                                            |
| Amnit                 | `cyprus-amnit.json`              | `debt` had one answer; it now offers a question about the cost (`debt-cost`), and the promise is one of two answers. `answer` gains the wedding (`answer-wedding`); `a-man-from-mycenae` gains silence as a second answer.                                                                                                                                       |
| Abiram                | `byblos-abiram-meet.json`        | The two tallies no longer end on one node: asking what he wants (`price`) and asking about the brother (`brother`) keep their own roads. Refusing the letter has a scene (`refused-errand`, `letter`), and the offer no longer describes what he does not ask.                                                                                                   |
| Teshub-milku          | `kadesh-teshub-meet.json`        | Accepting the witness's place (`sworn`, `saw`) and refusing it (`declined`, `declined-write`) are separate scenes with separate findings; both answers to "will you stand" no longer close the same way.                                                                                                                                                         |
| Kinyras               | `cyprus-kinyras-settled.json`    | The ending records what he tells the yard (`told`) instead of restating the resolution.                                                                                                                                                                                                                                                                          |
| Emar and the register | `emar-*`, `carchemish-gate.json` | `carchemish-gate.json` writes the name without the unasked question.                                                                                                                                                                                                                                                                                             |

The scene graphs in `ugarit-sibtu-arc.json`, `cyprus-kinyras-settled.json`,
`byblos-abiram-settled.json`, `kadesh-teshub-settled.json` and `ugarit-sibtu-settled.json` no longer
end on one button; each ending asks what the traveller does next and answers it in different text.

**O1 and O2 are decided and implemented.** The decision and its reason are recorded once, in
`docs/design/storyline-review-2026-12-13.md` §"O1 and O2, decided"; this page does not repeat them.

**Deferred payoffs are recorded (2026-12-16).** Act I outcomes that remain open for a later
act, and every `promise.*` record with its settling file, are listed in
`docs/design/act-one-deferred-payoffs.md` so a future writer can pay them off without
re-reading the dialogue files. This page's §3 names the concrete example: Belet's written
line carried to the palace returns in Act II.

**The sweep is done.** `prose:lint` counts "did / does / do not + verb" in narration, skips quoted
speech, and fails on any hit outside `NEGATIVE_ACTION_ALLOWED`: 403 found, 399 rewritten, 4 kept with a
one-line reason each, 0 findings. This section owns those totals; every other page points here. The 403
were 353 lines of scene narration in the first pass, 22 reference entries and 28 choice outcome lines
the rule did not read until it was extended. The four kept lines are the held grief at the door, the old
woman's death, the traveller's chosen silence, and Abiram's calm before he tears the tally. The rule
reads dialogue text, choice outcomes, journal, ambient, seasons and the reference pages (codex,
cultures, religions, works, conflicts, destinations, factions, families, routes, arcs, characters,
events).
