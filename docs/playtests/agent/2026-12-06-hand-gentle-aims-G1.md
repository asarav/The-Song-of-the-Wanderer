# Hand run — gentle, aims (seed `phase3-emar-11`, run G1)

**Session type: agent session (not human evidence).**
**Seed:** `phase3-emar-11` · **Run:** G1 · **Difficulty:** gentle (chosen on the new-journey form)
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd1ad1c4f809c1710f6579b03d5bed3386`.
**App:** a dev server started for this pass on `http://127.0.0.1:5175` (see the environment note
at the end), Chrome 1280×800.
**Purpose:** Phase 3's untraced aim paths, and the gentle half of the gentle/perilous comparison.

## The new-journey form (what the UI says a run is)

```
SEED — The same seed and the same choices tell the same story.
CHOOSE THE ROAD — The story is the same. The purse you land with, your health and the odds
the road asks of you are not.
GENTLE    60 SHEKELS · 8 OF 8 HEALTH
WANDERER  40 SHEKELS · 8 OF 8 HEALTH
PERILOUS  24 SHEKELS · 6 OF 8 HEALTH  — "A thin purse, six health, and a harder road."
```

Typed `phase3-emar-11`, chose **GENTLE**, pressed _Step ashore_.

## What the run did

1. Opening narration to the mole, then the first decision:
   _Go up the hill to the gate._ / _Ask the man with the tally board what oil fetches here._ /
   **"Stand a moment, and name what I am here for."**
2. **Took the aim option** — the path F4 never traced. The scene: "Before the gate, you make
   yourself say it plainly… There is room in a life for one direction before the harbor starts
   spending it for you." Options: _Make the crossing pay._ / _Learn what the scribes write._ /
   _Find a house that will stand for me._
3. Chose **Learn what the scribes write.** → a **second aim** is offered: "One direction is a
   beginning, not a whole life. There is room for one more, if you are honest about it." The
   chart entry for the chosen aim now reads **"That is already the direction you chose."**
4. Chose **Make the crossing pay.** as the second, then _One is enough for now._

## Marks (from the save)

| What       | Value                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------ |
| seed       | `phase3-emar-11`                                                                           |
| difficulty | `gentle`                                                                                   |
| money      | **60**                                                                                     |
| health     | **8/8**                                                                                    |
| flags      | **`aim.letters`, `aim.crossing`**, `arrived.ugarit`                                        |
| journal    | `journal.slice.opening`, **`journal.slice.aim-letters`**, **`journal.slice.aim-crossing`** |

Content: `src/content/packs/slice/dialogues/slice-opening.json:73` (`aim.crossing` + journal)
and `:90` (`aim.letters` + journal).

## What came after, and where it stopped

The gate scene, then the Ugarit chart. Attempting to leave for another town hit a **road gate**:

> **ROADS YOU KNOW** — "You know of no crossings yet. A master at the harbor keeps the passage
> lists, and travelers will tell you where they came from." (`src/ui/App.tsx:3481`)

Opening the harbor panel and pressing its _Go down to the harbor_ control did not open the
harbor page in this session (the panel stayed on the chart). That is recorded as the dead end
of this run rather than worked around.

## Verdict

- **Aim paths: crossed**, with two marks and two journal lines. The second aim is a designed
  offer, not a bug. This is Phase 3's aim deliverable.
- **Every travel branch from this run is `cost`, blocked by the road-knowledge gate**: this
  build will not let a fresh run book any passage until the player has spoken to the harbor
  master, and the harbor page could not be opened in this session.
