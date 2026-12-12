# 28 — Act I length check: how long is the act when it is played?

The packs hold 66,785 words of Act I copy. That number says how much was written, not how long the
act is. This report gives what a played path costs, from **one continuous run from the title screen to
the curtain**. It separates three kinds of figure:

- **measured** — read off that run in the real browser, or printed by a repo tool;
- **derived** — arithmetic on measured numbers, with the rule stated;
- **unmeasured** — nothing here measures it, with the reason given. No estimate is passed off as a
  measurement.

## The continuous run

| Field                  | Value                                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| Browser                | headless Chrome 158.0.8127.108 driven over CDP, 1280×800, one page, not reloaded after the title |
| Build                  | `pnpm exec vite --port 5178 --host 127.0.0.1 --strictPort`, dev server                           |
| Seed                   | `len-act1-005` — `grep -rl` over `src tools content` returned 0 files before the run             |
| Persona                | prologue notice "The road and the people on it"; difficulty at the default                       |
| Start                  | the click on **Begin a journey** on the title screen                                             |
| End                    | Mycenae, after the curtain card "Act I is complete; the roads stay open. The Nile is next."      |
| No checkpoint, no jump | the run never loaded a save and never skipped a screen; every scene was clicked through          |

### Measured on that run

Every row carries its own label. **measured** means read off this run in the browser. **derived**
means arithmetic on measured numbers, with the rule in the row.

| Figure                          | Value                                                       | Label    | How it was measured                                                                                                                        |
| ------------------------------- | ----------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Wall clock, title to curtain    | **506.1 s** (8 min 26 s)                                    | measured | timestamps in the click log: _Begin a journey_ to the last logged event                                                                    |
| Time inside the run's own waits | **440.3 s**                                                 | derived  | sum of every gap of 3 s or less between logged events, which removes the operator's pauses between commands                                |
| Clicks of any kind              | **476**                                                     | measured | every click the driver made that hit an element                                                                                            |
| Clicks on a choice              | **118**                                                     | measured | 115 taken from a scene's choice list by the driver, 3 typed by hand (the prologue notice, the gate line, _Keep walking_)                   |
| Distinct screens entered        | **448**                                                     | measured | successive rendered screens whose text differed from the one before                                                                        |
| Story screens                   | **201**                                                     | measured | screens that render a scene card or a conversation                                                                                         |
| Words shown, story screens      | **18,534**                                                  | measured | the rendered text of those 201 screens, with the header, navigation and map lines removed; body text including the header was 27,030 words |
| Words per story screen          | 92.2                                                        | derived  | 18,534 ÷ 201                                                                                                                               |
| Destinations stood in           | **9 of 10**                                                 | measured | Ugarit, The Cypriot harbor, Byblos, Kadesh, Hattusa, Rhodes, Knossos, Pylos, Mycenae; Emar was not entered                                 |
| Legs travelled                  | **8**                                                       | measured | Ugarit → Cyprus → Byblos → Kadesh → Hattusa → Rhodes → Knossos → Pylos → Mycenae, each booked and boarded                                  |
| Curtain line                    | "Act I is complete; the roads stay open. The Nile is next." | measured | read on screen at Mycenae                                                                                                                  |
| End state                       | 10 shekels, health 2/8, food 0, water 0                     | measured | header at the curtain                                                                                                                      |

### The purse-and-health wall was played through, not around

An earlier attempt stopped at Cyprus with 22 shekels and health 3/8. This run went through that wall
by working before it sailed. At Ugarit it worked the quay (3 shekels and 1 health a day), drew water
(free, one skin a day), bought food (2 shekels a day) and rested (3 days, heals 6, costs 2 food and 2
water) until it left with **114 shekels**. It then ran the whole route on that purse, topping up at
each harbour.

The labour is part of the act's length: **106 of the 476 clicks (22 %) were work, rest, water, food or
a passed day** — 31 work days, 11 rests, 24 food buys, 20 water draws, 20 passed days. Kadesh,
Hattusa and Knossos have no quay and no wage, so the run could not earn there and arrived short at
each.

### Reading time

At **200 words a minute**, 18,534 words are **92.7 minutes** of reading (derived: 18,534 ÷ 200). Add
decision time and the act is a long evening, not a sitting. The 506 s the run took is a machine's
pace: the driver does not read, so it does not measure playtime.

**Why 200 words a minute.** It is the basis this project already used for the 66,785-word figure, so
the two numbers stay comparable. It is also the conservative end of silent reading speeds for dense
literary prose (200–260 wpm is the usual range for fiction). **This is an assumption, not a
measurement.** No person read the path with a stopwatch.

### Secondary evidence: two legs captured screen by screen

Before the continuous run, two legs were played and their scene text captured in full. They are kept
only as a cross-check on the words-per-screen rate; they are **not** added to the run above.

| Leg                                                 | Wall clock | Scene screens | Choice clicks | Words shown | Words per screen |
| --------------------------------------------------- | ---------- | ------------- | ------------- | ----------- | ---------------- |
| Ugarit title → Cyprus arrival (seed `len-act1-001`) | 62.1 s     | 51            | 16            | 3,785       | 74.2             |
| Pylos → Mycenae → curtain (resumed `road-conflict`) | 36.5 s     | 29            | 15            | 1,838       | 63.4             |

Both figures are **measured**. Their lower words per screen fits their decks, which are shorter than
the prologue and the arrival cards of the continuous run.

## How much of Act I one path touches

| Quantity                                 | Figure     | Source                                                      |
| ---------------------------------------- | ---------- | ----------------------------------------------------------- |
| Destinations in the packs                | 10         | `pnpm content:coverage` — measured                          |
| Destinations the continuous run stood in | 9          | the run's log — measured                                    |
| Destinations it did not enter            | 1 (Emar)   | derived from the route it took                              |
| Words shown on the run                   | 18,534     | the run's rendered screens — measured                       |
| Share of the 66,785-word pack total      | **27.7 %** | derived (18,534 ÷ 66,785)                                   |
| Choice answers a path can take           | 118 of 964 | derived from the run's choice clicks and `pnpm copy:review` |

So one full title→curtain path reads about **a quarter** of the pack. The other three quarters are
branch text, other destinations and scenes this route never met.

## Per-destination text and pools

Pool counts are printed by `pnpm storylet:matrix` (measured). Intro words are counted from
`destinations/<id>.json` (measured). **Total player-facing words per destination is unmeasured**: no
tool attributes dialogue and event text to a destination. My own attempt attributed 9,077 of the
66,785 words, so the rule is not trustworthy and is not used here.

| Destination        | Intro words | arrival | market | harbor | temple | evening | Total text |
| ------------------ | ----------- | ------- | ------ | ------ | ------ | ------- | ---------- |
| Ugarit             | 540         | 1       | 5      | 2      | 2      | 3       | unmeasured |
| The Cypriot harbor | 363         | 1       | 2      | 2      | 2      | 3       | unmeasured |
| Emar               | 379         | 1       | 2      | 1      | 1      | 2       | unmeasured |
| Byblos             | 298         | 1       | 2      | 1      | 1      | 2       | unmeasured |
| Kadesh             | 267         | 1       | 1      | 1      | 1      | 1       | unmeasured |
| Hattusa            | 259         | 1       | 2      | 1      | 1      | 1       | unmeasured |
| Rhodes             | 252         | 1       | 1      | 1      | 1      | 1       | unmeasured |
| Knossos            | 251         | 1       | 1      | 1      | 1      | 1       | unmeasured |
| Pylos              | 278         | 1       | 1      | 1      | 1      | 1       | unmeasured |
| Mycenae            | 274         | 1       | 1      | 1      | 1      | 1       | unmeasured |

The run stood in all of these but Emar. Totals from the same tool: **120 storylets, 52 road
encounters, 226 scenarios**.

**Reconciling the 9-of-10 result with the table.** The table lists ten destinations and gives each one
a pool, so all ten are reachable content. The run stood in nine because Emar is reached by
`route.ugarit-emar`, the inland road taken from Ugarit after Amnit's meeting, and the run took the
Cyprus crossing instead. Emar is therefore reachable but not required: the curtain road runs
Ugarit → Cyprus → Byblos → Kadesh → Hattusa → Rhodes → Knossos → Pylos → Mycenae and never asks for
the inland road. The nil in the run is a route choice, not a missing destination, and this report does
not claim Emar is unreachable.

The pool columns come from `pnpm storylet:matrix` (measured). The intro words come from counting
`destinations/<id>.json` (measured). The **total text per destination is unmeasured** because no
coverage tool in the repo splits dialogue and event prose by destination.

## Branch reach

| Figure                                | Value                                              | Source                             |
| ------------------------------------- | -------------------------------------------------- | ---------------------------------- |
| Choice answers in the Act I dialogues | 964                                                | `pnpm copy:review` — measured      |
| Answers no scenario takes             | **523** (521 accepted with a reason, 2 unexpected) | `pnpm coverage:choices` — measured |
| Nodes reachable from a save           | **523 of 523**                                     | `pnpm coverage:reach` — measured   |
| Unvisited nodes                       | 199                                                | `pnpm coverage:choices` — measured |
| Choices the continuous run took       | 118                                                | the run's log — measured           |
| Share of the 964 answers              | 12.2 %                                             | derived (118 ÷ 964)                |

The two "unexpected" answers are `dlg.road.toll` `pay-after-asking` and `step-back-from-gate`, both on
the uncommitted `answer-gate` node another sitting added. This pass did not touch them.

## Findings

1. **Act I can be finished from a cold start, but it is a working act.** The run earned its fare with
   the quay wage at four harbours. It left Ugarit with 114 shekels and finished with 10.
2. **The inland stops are where the purse hurts.** Kadesh, Hattusa and Knossos have no quay and no
   work, so a player cannot recover there.
3. **Health reaches zero without ending the act.** The earlier leg arrived at Mycenae at 0 of 8
   health and still completed Act I. Nothing at the curtain checks health.
4. **Emar is not on the road to the curtain.** Nine of ten destinations are on the main route.
5. **Open arc defects, not fixed in this pass** (from `27-character-arcs.md`, by instruction):
   - `arc.byblos.cedar-debt` and `arc.kadesh.oath` carry **identical** resolution and failure text
     ("The count was made public and the road settled without a lie." / "The traveler took the payment
     and let the false count travel.") although the scenes are different.
   - `journal.act1-curtain-people.json` has **no conditions** and names "the harbor clerk with the
     letter", "the smith with the copper share" and "Bēlessunu and her tablet". Emar is optional, so a
     player can reach the curtain without meeting Bēlessunu or carrying Hannu's letter.

## State of the tree after this pass

This pass wrote two files and nothing else: this report and its row in `00-index.md`. Two temporary
driver scripts lived at the repo root while the run was driven and have been deleted.

The tree is **not** clean, and none of the dirt is from this pass. The plan's baseline `82a027b` was
clean; `HEAD` is now `f84fa2a`, fourteen commits later, and 479 paths are modified or untracked:
`src` 162, `public` 156, `docs` 138, `tools` 15, `content` 6, `assets` 2. They come from other
sittings working in the same tree: the only `src` file written during this pass, `src/ui/art.ts`, was
touched at 21:52 by another sitting and again while this report was being written at 22:01. This pass
never opened `src`, `tools` or `content` for writing, and did not revert those files. So the "only
docs changed" condition holds **for this pass's own edits**, not for the whole tree. Nothing was committed, pushed or merged; `HEAD` is still `f84fa2a`.

## What remains unmeasured

- **Human decision time per choice. Unmeasured**, because the driver clicks on a fixed wait and no
  person was timed; it is the difference between 92.7 minutes of reading and a real playtime.
- **Words per destination. Unmeasured**, because no coverage tool attributes dialogue and event prose
  to a destination; my own attempt matched 9,077 of 66,785 words and is not used.
- **The text of the legs this path skipped. Unmeasured**, because Emar's inland road was never
  travelled: the run's 18,534 words cover the nine destinations it stood in and no others, and
  nothing here counts the words on `route.ugarit-emar`.
- **How many of the 523 untried answers one player meets in one run. Unmeasured**, because the run took
  118 choices and no tool maps untried answers onto a single path.
- **Whether a first-time player would choose the working route. Unmeasured**, because that choice is
  the driver's, not a player's; this run worked the quay to clear the purse wall.
- **How the act feels over a real session. Unmeasured**, because one run gives one path and one pace.
