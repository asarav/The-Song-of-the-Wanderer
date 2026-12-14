# 26 — Prose and language review

One reader's pass over the Act I copy, with an eye for prose, dialogue and wording rather than
mechanics. Nothing was fixed. Every finding below names the text, the file, and how I found it.

## What I did

| Method                                                      | Cover                                                                                                                                                            |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Read the content directly                                   | every dialogue, event, ambient line, destination intro, journal entry, codex entry, contract, epilogue power, crime, wild variant in `src/content/packs/slice`   |
| `pnpm playtest:review --persona curious`                    | a replay of four scenarios: `slice-ugarit-day`, `slice-recurring`, `slice-cyprus-return`, `slice-palace-errand` — 10 to 23 scenes each, with the buttons pressed |
| `pnpm copy:review`, `pnpm prose:lint`, `pnpm clarity:audit` | 0 errors; 4 copy warnings, 1 clarity warning                                                                                                                     |
| Counts I ran myself                                         | repeated n-grams, repeated choice labels, shared node ids, quote style, gesture counts                                                                           |
| On-screen text from this thread's captures                  | the Rhodes, Knossos and Pylos scenes, markets and day cards                                                                                                      |

I did not read the copy aloud, and I am not a native reader of Bronze Age idiom. Where a line might
be deliberate, I say so rather than calling it a fault.

## The finding that matters most: seven meetings, one script

Seven characters open their scene the same way, with the same six-node graph under it.

| Scene              | File                               | Opening                                                                                                                                | The three buttons                                                                                         |
| ------------------ | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Nebet, Byblos      | `dialogues/byblos-nebet.json`      | "Cedar dust has settled into the joints of the terrace paving. Nebet kneels at a low bench with two counts open before her…"           | Ask which count is wrong · Offer to carry the temple's copy · Say the audit is not your work              |
| Kupanta, Hattusa   | `dialogues/hattusa-kupanta.json`   | "The tablet house smells of wet clay and cold stone. Kupanta holds a drying tablet flat in both hands…"                                | Ask what the correction changes · Offer to hear the line read aloud · Say a scribe's quarrel is not yours |
| Ahat-milku, Kadesh | `dialogues/kadesh-ahat-milku.json` | "The Orontes is low enough to show the ford's stones. Ahat-milku stands in the shallows with a jar on one hip and a notched tally…"    | Ask which mark came first · Offer to carry her complaint · Say you are only crossing                      |
| Kore, Knossos      | `dialogues/knossos-kore.json`      | "Fleeces are stacked to the ceiling of the wool room… Kore stands at a sloping board with a notched tally in one hand."                | Ask where the two fleeces went · Offer to walk the fold · Say the palace count is not your work           |
| Klymenos, Mycenae  | `dialogues/mycena-klymenos.json`   | "The Lion Gate throws a long shadow across the ramp. Klymenos stands in it with a pair of tally tags in one hand."                     | Ask why the gate needs a name · Offer to stand for the caravan · Say the caravan is not my affair         |
| Echephron, Pylos   | `dialogues/pylos-echephron.json`   | "The record room is cool and smells of cedar boxes. Echephron has three tablets open on the table and a fourth propped against a jar." | Ask which name is false · Offer to name the man you saw · Say you did not watch the landing               |
| Iason, Rhodes      | `dialogues/rhodes-iason.json`      | "The ropewalk is loud with tar and hemp. Iason walks the length of a new cable with a coil over one arm."                              | Ask what the manifest gets wrong · Offer to look at the load · Say the cargo is his problem               |

The graph underneath is literally the same: all seven carry nodes with the **same ids** —
`ask-what-is-wrong`, `offer-a-hand`, `say-you-are-passing`, `name-a-price`, `take-the-count`,
`leave-it`, `go-on`. I found them by indexing every choice id in the 108 dialogue files and
counting the files that share one.

The shape, seven times out of seven:

1. a place's smell or sound in one sentence;
2. the character at work, holding **two objects** (a tally, a tablet, a jar, a coil) and making one
   small gesture of care before speaking;
3. one quoted sentence naming a **counted discrepancy** (twelve jars, forty fleeces, two ships, one
   wind) with the number **in bold**;
4. three buttons: ask the factual question · offer physical help · decline politely;
5. a price, a count taken, or a walk away;
6. one closing line, then **Go on**.

Each scene is good. Together they are a template, and a player who meets Kore after Echephron will
feel it before they can name it. This is the one thing I would change. Keep the shape for two or
three meetings, then break it: open on the middle of an argument, or on the character refusing to
speak, or on the player arriving after the count has already been settled.

## The six arcs end with the same two buttons

`Carry the day with you.` and `Let the day close.` are the last pair at all **twelve** arc endings —
Belet, Hannu, Sibtu, Teshub, Abiram and Kinyras, each in a `settled` and a `refused` file. The
outcome of the first is the button again: `You carry the day with you.` (12 files).

The last beat of `ugarit-belet-settled.json` is the shape of all six:

> The name was copied out and the hymn changed without a public quarrel.
> **Carry the day with you.** → You carry the day with you.

A button that repeats its own outcome tells the player nothing. The scene before it is specific and
good; the close is a stamp. Six different endings deserve six different last sentences — the arc is
where the game has earned one.

## Reused gestures: the busy-hands dictionary is three entries deep

| Phrase               | Occurrences |
| -------------------- | ----------- |
| "does not look up"   | 31          |
| "without looking up" | 5           |
| "sets … down and"    | 10          |
| "twice" (any form)   | 29 files    |

Amnit, the toll clerk, Ada and half the road all "do not look up". The gesture is
right for a working harbour; used 36 times it stops describing a person and starts describing the
author. Three or four alternatives would fix it: hands still, a tool set down, a look at the door, a
reply given to the object instead of the player.

## One real copy defect: a missing full stop in an ambient line

`src/content/packs/slice/ambient/act1.aegean-palace.night.bay-water.json`

> "Water moves in the bay A broom scrapes stone behind the wall."

Two sentences, one full stop, no break between them. It is player-facing: `src/ui/PlaceCard.tsx:156-159`
renders the day's ambient line inside the place sheet's **"Today at {place}"** fold. This is the
night line for Rhodes, Knossos, Pylos and Mycenae, so it is the line a player reads when they open
the sheet after dark. `prose:lint` and `copy:review` both pass it, so neither tool looks for a
sentence boundary joined without punctuation.

I checked the other 73 ambient files and 143 event files for the same fault by scanning for a
lowercase word followed by a lone capital word. This is the only one.

## Choice voice is mixed, and the first list a player meets is the example

964 choice labels, 724 of them unique. Of the 964, 43 open in the first person ("I will bring two
measures.") and one of those sits in the opening list beside imperatives:

> Go up the hill to the gate. · Ask the man with the tally board what oil fetches here. · **Name what I am here for.**

The house style is the bare verb ("Take the room", "Leave her to it", "Pay the clerk"). The 43
first-person labels are not wrong, but they appear without a rule, and the very first screen shows
both. Pick one for button text, or use the first person only where the player is quoting themselves
on purpose.

Two smaller label faults in the same family:

- **"Take the weight off her mat."** (`dialogues/amnit-meeting.json:80` and `:99`) — the action is
  unclear. The sibling button for the same move is "Leave the scale alone.", which is clear.
- **"A stranger also has less reason to come back."** — a whole argument in a button. Buttons
  elsewhere are actions; this one is a thought.

## Refusal is always polite

In all seven meetings the third option is a mild demurral: "the palace count is not your work",
"a scribe's quarrel is not yours", "the cargo is his problem", "say you are only crossing". Nobody
in Act I offers the player a greedy, frightened or rude exit. That narrows the character: a player
who wants to be a hard trader, or a coward, or a bully has no button for it, in the scenes where it
would be most natural. Crime exists, but as a separate action, not as a way to answer a person.

## Typography is mixed inside single files

| Measure                                                       | Count |
| ------------------------------------------------------------- | ----- |
| files with a curly mark (’ ‘ “ ”)                             | 82    |
| files with a straight apostrophe inside a word (`shepherd's`) | 190   |
| files with **both**                                           | 61    |

Example: `dialogues/knossos-kore.json` writes "The shepherd’s tag says forty fleeces" (curly) while
`dialogues/amnit-meeting.json` writes "the yard's price" (straight). One of the two is a house
decision that was never made. Since the packs are JSON and the UI renders plain text, curly
apostrophes are safe to adopt everywhere in one pass; `content/locale/en.json` is generated from
these files, so the same pass should regenerate it.

Spelling is consistent and American: "harbor", "color", "neighbors", "gray" (20 uses) against one
"grey". No "towards", "whilst" or "learnt". That is a real strength — do not let a future pass
drift it.

## Where the prose is at its best

These are the standard. Quote them at anyone who asks what the game sounds like.

- "You have two jars of oil, a purse you can count without opening, and a name this harbor will
  write down before it decides what to make of you." (`slice-opening.json`)
- "A morning, not a favor. A favor would make us even, and I do not want us even." (Amnit)
- "Grain, oil, cloth. Copper comes up from the ships and goes back as copper, which is the only
  honest thing about it." (Amnit)
- "The dues list is the only honest thing in this harbor," he says. "That is why nobody trusts it."
  (Iason, Rhodes)
- "The record is not the truth," he says. "It is what the palace will read." (Echephron, Pylos)
- "There may be one name. There may be none. Each thing asked of you was small and exact."
  (`act1-curtain.json`)
- "**A price is a weight**, and the balance stands on the mat between buyer and seller."
  (`codex/shekel.json`)
- "In 1230 BCE the city is rich, crowded, and ordinary." (`codex/ugarit.json`, which also prints the
  city's own name in Ugaritic: 𐎜𐎂𐎗𐎚)

The register holds. I searched the whole pack for an exclamation mark and found none, and no
"quest", no jokes and no modern idiom in a character's mouth. That restraint is the voice.

## Tool results

- `pnpm prose:lint` — 0 findings.
- `pnpm copy:review` — 0 errors, 4 warnings, all for soft phrasing: "the weight of" ×3
  (`cyprus-amnit`, `journal/sibtu-cloth-kept`, `destinations/ugarit`) and "a kind of"
  (`destinations/cyprus`). Three of the four are literal cargo, so the warning is honest but the
  text is fine.
- `pnpm clarity:audit` — 1 warning, `dlg.ugarit.temple.hymn-short`, beat opens on "She sings the
  short version first…". Belet is the only woman in the scene, so the pronoun has one referent. I
  would allow this one rather than rewrite the beat.

## If you fix three things

1. **Break the meeting template.** Keep the graph, change the entrances of at least four of the
   seven: start inside the argument, or after the count, or with the character saying no.
2. **Write six last lines.** One sentence per arc at the close, and a button that does not restate
   its own outcome.
3. **Fix the ambient line and then add the check.** `Water moves in the bay A broom scrapes stone
behind the wall.` is the only missing full stop in 217 ambient and event files, which means it
   will come back the first time someone writes a two-sentence line in a hurry. A one-line rule in
   `prose:lint` ("two sentences must have a stop between them") pays for itself.

The rest — the gesture tic, the button voice, the quote marks, the polite refusals — is polish with
a clear fix and no risk.

## What I could not judge

- Whether the repetition is a deliberate house voice or a production shortcut. The author knows;
  I do not.
- How the prose feels over five hours rather than one reading pass. A human reader is still the only
  test for that.
- The rendered line breaks. This thread's UI review measured them (about 93 characters at 1280×800
  in the late one-column scenes); I did not re-check them here.
