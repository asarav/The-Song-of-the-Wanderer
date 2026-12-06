# M9 — T06b acceptance and T08 session script

**This is a preparation note, not a playtest record.** Nothing here is evidence until a
person runs it and writes the session up as `docs/playtests/human/YYYY-MM-DD-<persona>.md`.
It does not tick `M8b-T06`, `M9-T06b` or `M9-T08`.

## What is waiting for you

| Gate      | What you are judging                                                                       | Where the material is                                                            |
| --------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| `M9-T06b` | Whether the M9 writing is accepted: the three stories, the room review, and the copy notes | `docs/design/stories/m9-*.md`, `docs/design/drafts/room-review-2026-12-01-m9.md` |
| `M9-T07`  | Independent historical review — **blocked**, not yours unless you want to be the reviewer  | `docs/design/drafts/t07-independent-review-blocked-2026-12-02.md`                |
| `M9-T08`  | One consolidated human session and Gate C                                                  | this script                                                                      |

`M9-T07b` (the agent browser preflight) is now complete: six rendered passes, four defects
found and fixed, five open notes. Read
`docs/playtests/agent/2026-12-02-m9-browser-preflight.md` before playing — it tells you what
was already checked so the session can spend its time on prose and judgment.

## Before you start

```bash
pnpm install          # once
pnpm check            # 29/29 gates, 2,269 tests — if this is red, stop and report
pnpm playtest:build   # writes the checkpoint saves the session uses
pnpm dev -- --host 127.0.0.1
```

Open the printed origin. Keep the Freebuff window in the foreground: the preview needs a
drawn surface.

**Record these in the session file:** the seed, `git rev-parse --short HEAD`, the browser
and viewport, and every place the writing made you stop.

## The session (one sitting, about 40–60 minutes)

T08 asks for three Cyprus collection routes, one walk-away and return, the force beat, and
the Act I travel chain. Use checkpoints so the session reaches the branches instead of
replaying the opening.

1. **Open at Ugarit.** `ugarit-arrival` checkpoint, or a fresh game. Read the arrival, take
   the gate, and note whether the gate's three shekels and the market's prices make sense
   without explanation.
2. **Cyprus collection — witness.** Load `cyprus-arrival`, then play Amnit's collection and
   choose the witness route. Judge: does the scene name what you are agreeing to, and does
   the settlement say what changed?
3. **Cyprus collection — silver.** Reload the checkpoint and take the silver route. Judge:
   is the price visible before you commit, and is the consequence legible afterwards?
4. **Cyprus collection — walk away and return.** Reload, leave the collection, sleep, and
   come back. Judge: is the return address plain, and did the journal carry the promise?
5. **The force beat (deferred `M8b-T06`).** Reload and take the force route. Judge: is
   force offered as a cost rather than a free win, and does anyone remember it?
6. **The deferrable hearing.** From the same save, travel to Byblos, meet Abiram in the
   cedar quarter, take the road with him, and at Kadesh walk to the upper ford. Defer
   Teshub-milku's hearing, sleep, return, and settle it by reading the list aloud. Judge:
   did you know where to come back to, and did the ford remember?
7. **The travel chain.** From Kadesh, book north to Hattusa, cross to Rhodes, Knossos,
   Pylos and Mycenae. Judge: does each arrival teach the next road without a map lecture,
   and does anything here touch the main mystery? (Nothing should.)
8. **One clean persona run.** If time allows, a short pass that never opens the mystery:
   arrival → market → one conversation → one booking → arrival.

## The seven questions to answer per session

1. Was the travel loop enjoyable rather than a loading screen?
2. Did trade give you a reason to move?
3. Could you say what each recurring character wanted, and did you want to see them again?
4. Did language read as reward rather than obstruction?
5. Did faction standing ever appear as an opportunity rather than a number on a screen?
6. Did the world feel like a specific place?
7. Did the mystery read as curiosity rather than confusion?

"Not enough evidence" is a valid answer to any of them.

## Fixed since the preflight — report these only if you see them again

All five were fixed and verified in the running game on 2026-12-02
(`docs/playtests/agent/2026-12-02-m9-browser-preflight.md`, "Second pass"):

- The "moment closes" card is no longer a full-screen modal; it sits in the reading column
  and going anywhere clears it, so it cannot eat a click. If a click on a nav button does
  nothing while the card is up, that is a new bug: report it.
- Passage descriptions no longer quote a fare; the fare row states it, at the price your
  road-fare knack gives you. A number in the prose that disagrees with the row is new.
- Interpreter lines pluralise: "1 shekel", not "1 shekels".
- The reading rail is wider at small widths and header words wrap. If the date or place is
  cut at a window edge, say which width.
- The reachability gate now covers all nine destinations: every resident face a place
  casts can be spoken to, and three idle days at any destination strand no arc
  (`src/content/m9-reachability.test.ts`). A face that cannot be reached is new.

## What to write

One file, `docs/playtests/human/2026-12-02-<persona>.md`, using
`.agents/agents/sotw-playtester/references/report-template.md`. Then, and only then:

- tick `M9-T06b` if you accept the writing;
- tick `M8b-T06` and `M9-T08` if the session meets the milestone's T08 checklist;
- record Gate C's last row as met.

If the session fails the prose or the route clarity, write it up as a finding. That is the
gate doing its job, not a failure of the pass.
