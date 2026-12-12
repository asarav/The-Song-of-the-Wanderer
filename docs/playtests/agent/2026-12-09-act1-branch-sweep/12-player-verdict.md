# Player verdict — one agent's reactions, with confidence

These are the user's four questions. Each verdict is one agent's, from the sessions in this folder. It
is **not** human evidence, and the confidence says how far it can travel.

## 1. Is it exciting?

**Verdict: promising, in two moments; flat between them. Confidence: medium for the moments, low that
the whole act sustains it.**

- The Emar refusal is the strongest thing in the build: the temple's tablet face down on the bench,
  the clerk walking out with the palace copy, and "It will say the temple agreed." That is a stake, a
  loss and a person, in five sentences. The Journal now keeps it as a failed thread, which makes the
  loss readable after the scene.
- The perilous opening's added line — the gate shuts at dark, sleep on the mole or pay for a rescue —
  changed my first three choices. One sentence did that.
- The gate tax, the market table and the map are well made and not exciting. The prologue is
  confident but long (C14).

## 2. Is the gameplay loop addicting?

**Verdict: one full trade-and-travel cycle holds up; no evidence yet of compulsion. Confidence: medium
for one cycle, low for a second.**

- The pull I felt was "what does Bēlessunu say next" and "what does Cyprus charge for copper", not
  "one more day". Story pull, not day-loop pull.
- The loop is arrive → talk → trade → travel, and this pass completed it once: Ugarit → Cyprus (fare
  14, three days), bought 3 copper for 30, sailed back (fare 8), sold for 39. +9 shekels over two
  crossings, with health falling 8 → 1 and water hitting 0 on the way back. The cost side of the loop
  is real and legible.
- The second cycle is where the evidence stops. One cycle shows the loop closes; it does not show
  that a player wants the third.
- The Journal now keeps settled and failed work (C3/C4 fixed), so the memory that makes a second
  cycle matter exists.

Length, measured: one full trade-and-travel loop costs **14 min 25 s** (S10), and the longest sitting
this sweep walked — the first crossing, the Levant legs and the whole Aegean tail — costs about
**40 minutes** of clicking and reading its scene cards (S15–S18). A run that also follows every arc and
trade contract is **estimated** at 2.5–3.5 hours. That estimate is arithmetic on the word count, not a
measured run. See `13-length-and-content.md`.

## 3. Is there minimal friction?

**Verdict: yes inside the market and the booking sheet; one unsignposted step at the harbor.
Confidence: high for the count, medium for the cause.**

Counted friction in the first 14 minutes:

| Cost                                    | Count                                                    |
| --------------------------------------- | -------------------------------------------------------- |
| Prologue screens before a choice        | 13                                                       |
| Minutes before a choice                 | 4 min 00 s                                               |
| Failed "choose a road" presses          | 0 (C1 not reproduced)                                    |
| Screens returned to with no change      | 1 (the Roads empty state)                                |
| Unnamed duplicate controls              | 0 (both Speak buttons name a person)                     |
| Capacity readouts seen before the cap   | 0                                                        |
| Clicks from cold start to a booked fare | 19 (title, 12 prologue, form, gate, 2 talks, road, book) |

The market and the booking sheet have no friction: one row per good, buy, sell, gain/loss, stock,
carried; one card per passage with fare, days and cargo. The friction is the harbor's empty Roads
sheet, which says a master keeps the lists but not which person to ask (C23).

## 4. Issues, contradictions and gaps

**Verdict: three real contradictions remain, one reach gap, and a large untested tail. Confidence:
high for what was played, high for the machine counts.**

- **Contradictions a player will meet**
  1. Three of the four conflicts can never fire: the road-bandit, wild-lion and Halys openers are
     never drawn on any road (C32).
  2. A land leg boards with a button that says "Board the boat" (C29).
  3. The Aegean tail can end at Mycenae on **1 health and 3 shekels**, with no margin for a bad scene
     roll (C31). All four Aegean ports sold no food, so that state had no way to rest; they now sell
     grain, and the state buys a measure, rests and reaches 3 health (`m9-mycena-margin`). A traveller
     with no silver and no cargo at Mycenae still has no way to earn.
- **Fixed and seen this pass**
  - A finished contract or a failed arc now leaves a thread (C3, C4).
  - Bēlessunu's invitation and the locked question now agree (C5).
  - The map key names the kind of place, so Emar prints "landing" and "seat of power" (C6).
  - The harbor road action opens the chart, and a route can be booked and sailed (C1, C2 withdrawn).
  - The act-end line now comes with an "Act I is complete" card, and the roads stay open (C9).
  - A crime prints its outcome, and the guard conflict opens its scene (C21).
  - The market prints the hold and says what each row still fits (C15).
- **Gaps**
  - Six wild places and two epilogue powers now have content (commit `42e1aac`), but none was entered
    or taken in play. The honor deeds and their gate do have a caller now (Ahat-milku's closing node,
    and her `postern` answer after the gate opens), but that path was played through `reduce`, not the
    browser (C22).
  - No reachable dead end: `stranded:audit` plays 224,080 states across destination, health,
    purse (0–120), supplies, 33 holds — the empty hold, every good alone, heavy, full-capacity
    and mixed loads — and one day per (season, phase) pair, and finds none where every command
    is refused; the S17 wall at Mycenae (0 silver, no cargo, 1
    health) now escapes by work, grain and rest, then pays the own-pace fare and starts the road
    (`m9-mycena-empty-purse`). The empty-purse case was C31/C34.
  - 187 unvisited nodes and 497 untried answers (C11). No answer is unreachable: the "52" was the
    reach tool ignoring the `sceneNode` opening of generated road variants, fixed in the tool. The
    Hannu letter delivery has a producer again after `coverage:reach` learned to read a contract's
    grants (C10, fixed in the tool).
  - Five of ten destinations — Kadesh, Knossos, Mycenae, Pylos and Rhodes — own a single beat in
    every pool, so a second night there repeats the market or the evening line. All five are
    single-night calls on the homeward legs and no rule asks for a longer stay; the other five stops
    now carry two or more beats (C12, kept).

## 5. The branches added after the first sweep (S20–S24)

The honors, the decline control and the three road conflicts are real now, and each pays something
visible except the honor deed. Four impressions, in order of strength:

- **The road conflicts carry the road.** THE ROAD WATCH is the best thing on the Argolid road: two
  men sharing bread, five ways through (silver, persuade, intimidate, flee, fight), and a persuade
  that costs a health when it fails. A LION AT DUSK reads as a second obstacle rather than a second
  fight, and "Drive it back" is the right verb for it. The Halys crossing is the weakest of the
  three because "Cross the ford" does not move anything (C36): it reads as a button that charges
  health, not as a river that has to be beaten.
- **Zero health is a hole in the fiction.** Walking into a lion fight at 0/8 with no card and no
  change in the road's voice broke the sense that the body matters (C35). On Perilous the run ends;
  on the other two the number is decoration.
- **The honor deed is invisible.** Carrying the porter's load is a good little scene — a hand lent
  while the watch looks elsewhere — and then the Record still says "Nothing yet that anyone would
  remember." The gate's three prices (70 honor, 6 shekels, 3 days) are legible; what the deed earned
  is not (C34).
- **"Set it down" is the right idea with the wrong word.** Declining the palace grain is one
  unlabelled click that costs 4 shekels. The Journal then says FAILED, which is honest; the screen
  where the money leaves says nothing (C38).

## 6. First day, no prior knowledge (S25)

S25 was played cold: no checkpoint, a new seed, and the opening read in order for the first time
(`22-s25-newcomer.md`). The verdicts above were written by a reader who had read the packs; this one
was written by the same agent pretending not to have.

- **The pull is the gate, not the prologue.** Thirteen beats of world before a decision is a long
  wait, and the payoff is a clerk who says "Name. Cargo. And whether you have been in this harbor
  before." That is the first time the game asks the player to be someone, and it is the strongest
  writing in the run.
- **The economy is legible in one screen.** "Seven the jar up the hill" at the tally board and 7 on
  the market row is the whole lesson: a price you were told, a price you can check. It made me want to
  buy low and carry, which is exactly the loop the tagline promises.
- **The game keeps one promise and breaks one in the first hour.** Tiro's "a shekel off the fare"
  becomes 13 instead of 14, seen on the card and paid at the booking. The mole's clerk then takes a
  fourteenth shekel that no screen mentions (C43). The first hour teaches that the game's numbers are
  true; the toll teaches the opposite.
- **The one thing I wanted and could not do was earn.** Hannu says work is the harbor, the market or
  the loom, and the harbor card does offer a day on the quay, but nothing on the first two screens
  says where to stand to earn. I sailed instead, which cost a third of my purse.
- **The interface's nouns cost me more than its rules.** _Caravan_ is a hold. _Record_ is a ledger.
  The Journal's "WHAT NEXT: The choice before the room" is an instruction to a room I had never seen
  (C46), and the bench tomb's "dromos" is a word I had to look up (C41). I understood the systems; I
  stumbled on the labels.
- **The tomb is where the fiction thinned.** A sealed tomb on the town's own map, two verbs with no
  object, and a silent payout of "Sibtu's cloth" — a name I had never met — turned a promising place
  into a button (C40). It is the only screen in five days where I stopped believing the world.
- **On the evidence of one cold run, Act I is a good first hour and a confusing first ten minutes.**
  The confusion is vocabulary, not rules. Fix the six labels in `24-copy-and-nonsense.md` and the
  opening would read clean.

**Dating note.** Sections 4 and 5 call C35 (zero health) and C38 ("Set it down") defects; ADR-0092 has
since closed both, and C36 and C37 with them. The verdicts stand as the reaction to the build that was
played, not as the status of the tree. C42 and C44 are the residues the fixes left behind.

## What a human must still test

1. The difficulty cards with a real mouse, on a normal browser (C19 is harness-suspect).
2. A second full loop: is there a reason to sail again after the copper is sold?
3. Whether the Emar refusal lands as strongly on a reader who has not read this report.
4. A 60-minute run with no knowledge of the content (see `13-length-and-content.md`).
5. A perilous death in play, to see the run-over card where a player meets it (C30 is closed on code
   and capture evidence only; a dead save cannot be resumed, so S24 could not load one).
6. Whether 0 health on wanderer should read as a warning or as an ending (C35) — a design call, not a
   bug fix.
7. Whether the new coastal road was meant to be learnable in Act I (C39) — an author's intent, not a
   tester's call. If it was, one answer in Tiro's dialogue is enough.
8. Whether a wild place is meant to be this thin (C40). One player entering one tomb cannot judge the
   family; five more entries would.
