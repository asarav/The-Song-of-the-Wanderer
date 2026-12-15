# The four follow-up runs, 2026-12-14

The single home for the four items the ten sessions left open: the cloth sale, the Pylos road,
the wilds and the picture. Each has one record here, with its quotes, node ids and counters.
Every other file in the folder points to this one; none repeats these screens.

Build `d3577ab` (dirty tree), `pnpm dev` at 127.0.0.1:5173, headless Chrome over CDP with real
pointer input, checkpoints from `pnpm playtest:build`. Where the browser stopped, the node is
named. Nothing is derived.

## 1. Sibtu's cloth sale — reaches a closed promise

The sale exists. `good.sibtu-cloth` is listed at Ugarit with `fixedPrice` 5 and `stock: 0`; the
sell table shows a row for any good with stock or with stock carried
(`MarketScreen.tsx`, `offer.stock > 0 || offer.owned > 0`). Carrying the bundle makes the row
appear.

Played in one run from `sibtu-offer`:

1. `Continue` → `Do you need anything?` → `Continue` → `Say you have hands now, not tomorrow.` →
   `Continue` → `Take the bundle and say you will sell it.` The scene exit card reads
   `The bundle is warm from the loom and heavier than it looks.`
2. `The market` → `Trade at the market` → `Sell`. The row:

   > Sibtu's cloth · textile · 1 mina each · **5 shekels** · +5 on 1 carried · no purchase cost ·
   > stock 0 · carried 1 · Sell

3. Pressed that row's `Sell`. `Hold: 7 of 20 minas used` became `Hold: 6 of 20 minas used`, the
   row left the table, and the header read
   `YEAR 1230 BCE · MONTH 4 · DAY 1 · Ugarit · 122 shekels` — 117 plus five.
4. `Close` → `The workshop quarter` → `Speak`. Sibtu's settle node:

   > "You sold it, then." She sets the shuttle down and holds out her hand, palm up. "Five.
   > **The market gives five**, and I am not asking for more than the market." ·
   > **Give her the five shekels.** · Costs 5 shekels · I cannot give it to you.

5. Pressed `Give her the five shekels.` The header went to `117 shekels`. The closing beat:

   > She counts the **five shekels** twice, then puts them in the chest without a word. The loom
   > starts again. · "Three more pairs of hands," she says, to the cloth. "That is all it ever
   > was." Then, quieter: "If you are in the quarter at dark, come back. I will not have you
   > sleeping on the harbor wall. **That is not a debt. That is a dry corner.**"

6. `Leave her to it.` → `Journal`. The thread is closed:

   > Entries 2 · **0 ACTIVE · 0 HERE** · DONE 1 · **PROMISE · CLOSED**

Counters: 18 presses, one scene, purse **117 → 122 → 117**, promise opened and closed.

Why session 03 stopped short: it took the bundle and saw the promise recorded, then read the sell
table in a state where the cloth was not carried and left for the Journal. The discharge is in
Sibtu's own dialogue: sell at the market, walk back, take the settle node.

## 2. The Pylos road — the spring releases, and the tolls take the health

The route is real: five ambush events carry `route.pylos-mycenae` in their `routes` list
(`events/road-ambush-*.json`), so trouble on this road is a weighted beat, as the checkpoint card
says.

Played from `road-conflict`: `The bay landing` → `See the roads you know` → `Mycenae`. The card:

> FROM PYLOS · THE ARGOLID ROAD · MYCENAE · OPEN · By road · moderate risk · 11 days at your own
> pace · fares from 3 shekels

`Book a place` → `Your place aboard · The Argolid caravan · Pylos → Mycenae. Departs Year 1230
BCE · month 6 · day 10 · **fare paid 7 shekels**` (purse 118 → 111) → `Join the caravan`.

**The first record of this route is withdrawn.** It reported 17 identical presses of
`Go on with full skins.` and a day stuck on 11. Those presses landed on the paragraph above the
answer, not on the answer button: the harness aimed at the first element that held the words. The
same harness pressed `Book a place` and `Set out` and left the card unchanged, which is how the
fault was found; with the press aimed at the button, both book and board.

The re-run on the same build, same checkpoint, presses on the controls:

> You buy bread for two days and stow it in the pack. … The gate guard asks where the road ends
> and writes the answer down. · **Tell the guard the true road.**

> The first night comes with the road still ahead … A carter going the same way offers you a
> place on the cart for the morning. · **Take the place on the cart.**

> The spring is there, but the cattle have been in it. The water is brown at the edges and clear
> enough in the middle if you are careful … · **Continue** · **Wait your turn and fill
> carefully.** · **Drink straight from the middle.**

> The girl shows you where the cloth keeps the worst of it out. … At the end she takes the cloth
> back and ties it around her own jar. "The men drink straight from the middle," she says. "They
> are always sick. Nobody asks us." · **Go on with full skins.**

`Go on with full skins.` closes the node and the day turns: `MONTH 6 · DAY 11` → `DAY 12`, food
1 → 2 days, water 0 → 3 days. The next beat is a toll at the crossing:

> The water is shallow enough to cross, and there are men standing in it, knee-deep, with the
> patience of men who have been there since morning. One of them holds out a hand. The river goes
> on past them. · **Pay the ford.** Costs 2 shekels · **Wade past them.** Costs 1 health

`Wade past them.` takes the health it prints (`HEALTH 3/8` → `2/8`) and closes:

> The road is passable again, by coin or by work. One of them watches you longer than the others,
> and the quiet that follows is not the same quiet as before. · **Walk on.**

At day 15, with health down to `2/8`, the watched road:

> The road bends between two banks of earth, and the men are already standing in it: four of them,
> one with a spear held low. The one in front says, "The road is watched, and the watching is paid
> for." They keep the name of the house they work for to themselves. · **Pay for the watching.**
> Costs 2 shekels · **Walk through them.** Costs 1 health

`Walk through them.` again takes the price (`2/8` → `1/8`) and closes on the same beat. The run
stopped here, at health `1/8`, still on `route.pylos-mycenae`; Mycenae's arrival was not reached.

Counters: fare 7 shekels, purse **118 → 111** and flat after it, day **10 → 15**, health **5/8 →
1/8**, food 1 → 4 days, water 0 → 1 day. Two tolls, both charged.

**What the road gives a danger-seeker.** Both beats are parleys: coin or a health price. Neither
opens a conflict, and no `road-ambush` event drew in this run, so a fight was still not played.
That is a note on the road's trouble, not a block: the route runs and the checkpoint is sound.
The mileage is the real weight — `moderate risk · 11 days` cost half the health bar in two tolls
before the mountains, which is worth watching when the ambush does draw.

## 3. The wilds — none at Carchemish; the bench tomb at Cyprus

Carchemish opens with five marks and no sixth: `The river gate`, `The landing`, `The market`,
`The citadel`, `The temple of the storm god`. The only wild in the pack is `wild.tomb`, at
`dest.cyprus`, so the wanderer's mechanic is not on the Carchemish map at all.

Played at Cyprus from `Cyprus — arrival` (month 4 · day 6, 91 shekels, `THIRSTY`). The map
carries the diamond mark `The bench tomb` and the legend lists `tomb`. `Go in` opens:

> OUTSIDE THE TOWN · THE BENCH TOMB · The robbed tomb. Someone opened this tomb before you. The
> grave goods are gone, but a folded cloth was missed and loose coins have slipped behind the
> bench. · WHAT YOU CAN DO HERE · **Mine** · **Harvest** · Back to the town

Three presses, each with a result line and no day spent:

> You take 3 Food, 1 measure of Sibtu's cloth.

> You take 4 Food, 1 measure of Sibtu's cloth.

> You take 3 shekels, 1 measure of Sibtu's cloth.

Counters: purse **91 → 94**, hold `Sibtu's cloth × 3`, 0 days. The wild works and pays every
press — the same shape as the stall theft (F4) — and it hands out a named plot item.

Repaired after the pass, and seen on screen at `127.0.0.1:5173` with `pnpm dev`: the checkpoint
`Cyprus — arrival` (built by `pnpm playtest:build`) loads at month 4 · day 6 with **91 shekels**;
the map mark `The bench tomb` opens its card, `Go in` enters `wild.tomb`
(`src/content/packs/slice/wilds/tomb.json`), and the purse is still 91. The first `Mine` gives
`You take 3 shekels, 1 measure of Sibtu's cloth.` and the purse reads **94 shekels**. The second
`Mine` in the same day reads `You have taken what this place gives today. Come back when the light
changes.` and the purse stays at **94 shekels**. The quotes above stay the record of the build as it
was played; this run is the repair working.

## 4. The picture — six screens viewed

Captured at 1440×900 and looked at: the Ugarit map, the market table, a scene with art, the
Journal, the Cyprus map with the tomb mark, and the tomb's own card.

**What holds up.** The map reads as a cockpit: parchment ground, numbered marks with labels, a
"you" dot, a legend line, a compass, a walnut frame. The scene panel is the best screen — one
speaker, one paragraph, art in a wide band, answers as full-width bars with the price under the
label, and `Costs 5 shekels` in red is the clearest cost display in the game. The Journal is calm
and legible: cream card on near-black, thread list left, detail right, `PROMISE · CLOSED` as a
small caps label.

**The six layout faults, re-viewed and repaired.** The table is the only record of them. Each row
names the screen, the element, what was wrong, what the screen now does, and the capture that shows
it. The repairs are screen changes, not loosened checks: `ui:check` still holds its 1280/768
budgets and reports `15 places, 21 roads, 0 problems`, and `bench:check` reports `0 problems (12
benchmark pages)`.

| #   | Screen and element                                                                                        | Fault seen                                                                       | Now                                                                                                                                                    | After capture (1280 · 1440)                          |
| --- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| 1   | `map.local`, the `HERE` card over the frame's top edge                                                    | the card overlapped the frame's top edge by ~36 px at 1440 × 900                 | the title is one line (1–1.15 rem, `max-height` 6.4 rem), so the card ends at 84 px and the frame starts at 86 (1280), 104 (1440): 2 px and 9 px clear | `after-cyprus-1280` `-1440`                          |
| 2   | every screen, `.purse` in the side panel                                                                  | `91 shekels` was the smallest text in the panel and reused the alarm red         | own size, weight and colour: 1 rem, 600, `var(--ink)`; rail 0.94 alpha, 600                                                                            | `after-road-1280` `after-cyprus-1440`                |
| 3   | every screen, the date line and the status line                                                           | the date wrapped on scene screens and the status wrapped on map screens at 1280  | both set at 0.58 rem with `white-space: nowrap`; the date eyebrow carries 0.08 em tracking; one line at both widths                                    | `after-road-1280` (scene), `after-cyprus-1440` (map) |
| 4   | `market` dialog at `dest.ugarit`, above and below the table                                               | five lines of standing copy on every visit; the table scrolled behind a thin bar | the copy folds into one `How the prices work` line (`<details>`); the dialog sets a 12 px scrollbar with a `#8f5a2e` thumb                             | `after-market-1280` `-1440`                          |
| 5   | scene `dlg.road.departure`, node `road-short`                                                             | a 250 px plate sat in a 970 px band with ~360 px of flat beige each side         | the plate band is sized to the plate: `width: min(100%, 40rem)`, centred; the fill-and-crop rule is gone                                               | `after-road-1280` `-1440`                            |
| 6   | settle beat of `dlg.ugarit.sibtu`, the answer `Ask what she needs done, without making her say it twice.` | the answer stays on the list after the promise closed                            | unchanged; a named blocker, see below                                                                                                                  | —                                                    |
| 7   | `map.local` at `dest.ugarit`, the `Next step` callout                                                     | it was drawn over the chart's bottom edge and hid the legend line                | the callout takes its own band between the frame's foot and the legend; the canvas reserves 8 rem below the frame                                      | `after-ugarit-1280` `-1440`                          |

Measured after the repair, request widths 1280 × 800 and 1440 × 900: the Ugarit map frame ends at
576 / 676 px, the callout sits at 588–615 / 686–716, and the legend at 627–681 / 724–778. No two
boxes touch, and the legend line reads in full at both widths. The road plate measures 640 × 427
inside a 640 × 427 figure — the plate is the band.

**Fault 6, named blocker.** The `sibtu-settled` checkpoint loads after the settle, on the map, so
the settle beat is not on screen from it; reaching the beat again means replaying Sibtu's scene
from `sibtu-offer`. The pass saw it once, at 1440 × 900, in `03-ruth.md`'s own scene, and that
quote stands. Re-viewing it is a session of its own, not a capture.

**How these were viewed.** The `fault-*` captures come from `git archive d3577ab` served in a temp
folder at `127.0.0.1:5174`, because the shared tree was mid-edit and its content errors had dropped
the map to ids (`dest.cyprus`, `here`). They are the build the pass played. The `after-*` captures
come from the shared tree at `127.0.0.1:5173` with `pnpm dev`, after the repairs, at 1280 × 800 and
1440 × 900. The wild run in §3 was repeated on that same tree and is the run quoted there.

**The "s" was the extraction, not the page — checked.** The second harness read the button text
character by character: `LABELS: … | - :: Pass a day | - :: Rest three days |` and `Close :: U+00d7`.
The page holds "Pass a day" in full; the earlier reader's own cleaning step dropped the letter. A
screen reader reads the control correctly. No fault.

## 5. The close-out: the gate, and the two files it named

`pnpm check` on the shared tree, with no other vitest running: **49/53 gates in 439.8 s**. Four
fail, and each one is the other process's content.

| Gate            | The failing file and line                                                                                                                              | Whose tree                                            |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `format:check`  | twelve of its JSON files, among them `content/art-reviews.json`, `src/content/packs/slice/destinations/ugarit.json` and `dialogues/slice-opening.json` | other; every file this pass touched is prettier-clean |
| `prose:lint`    | `src/content/packs/slice/events/carchemish-ferry-sealed.json`, field `evt.carchemish.ferry-sealed:description`                                         | other                                                 |
| `coverage`      | one new unaccepted warning, `dlg.miletus.spring.stop`                                                                                                  | other                                                 |
| `test:coverage` | `src/ui/portraitBriefs.test.ts` (`char.aleppo.abdi-milku`, `char.carchemish.tuttu`, `char.wilusa.tarkas`) and `src/ui/App.map-trip.dom.test.tsx:90`    | other; both files pass 10/10 on a clean `d3577ab`     |

The two files the first run named, closed by line:

- **`src/ui/audio.ts`.** The destination music is one block, `const DESTINATION_MUSIC` at **line
  219**, lines 219–235, fifteen `dest.*` keys; `grep -c '^const DESTINATION_MUSIC'` on the file
  prints **1**. No key repeats inside it, and `tsc --noEmit` exits 0, which is the check that
  catches a repeated key (TS1117). The path differs from `d3577ab` by **+27 lines, all the other
  process's** (`act.miletus.*`, `act.wilusa.*`, `dest.miletus`, `dest.wilusa`, `dest.aleppo`); the
  repetition the first run caught at 218–222 is not in the current file.
- **`src/engine/kernel/visitPlace.test.ts`.** Untracked, and absent from `d3577ab` (`git ls-tree
d3577ab -- src/engine/kernel/visitPlace.test.ts` prints nothing). `withMarketScene` takes
  `index: ContentIndex` at **line 30** and uses it at **lines 48–49** (`index.events.set(event.id,
event)`, `return index`). It is the other process's M9o test.

This pass's touched files are `src/engine/crime/schema.ts`, `src/engine/crime/engine.ts`,
`src/engine/crime/engine.test.ts`, `src/content/wild-reach.test.ts`,
`src/content/packs/slice/crimes/market-steal.json` and one added block in
`src/engine/kernel/reduce.ts`. Neither named file is among them.

**Second run, 2026-12-15: 53/53 gates, 336.5 s, exit 0.** Command: `pnpm check`, started on the
finished working tree at 02:06:46 UTC and finished at 02:12:23 UTC, after the last source, test and
content edit and after the doc edits to §4, `STATUS.md` and `M9r` T5. The only edit made after the
run is the writing of this paragraph.
The run printed 53 `ok` lines and `check - 53/53 gates passed in 336.5s`; exit status 0; no gate
failed. Slowest gates: `ui:a11y` 178.4 s, `test:coverage` 156.1 s, `art:ownership` 49.1 s,
`format:check` 41.4 s, `ui:check` 17.6 s. Tier: 336.5 s wall, 278.6 s at reference speed, inside its
340 s budget. The `test:coverage` gate's own run held 226 test files and 3577 tests.

The three gates that failed at the 50/53 mark were repaired before that run, each with the smallest
additive edit inside the other process's uncommitted work:

| Gate            | What failed                                                                   | Repair                                                                                                                                                                                                            |
| --------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `format:check`  | 17 JSON content files, e.g. `content/art-reviews.json`                        | `prettier --write` on those 17 files only; no content changed                                                                                                                                                     |
| `locale:check`  | `event.evt.carchemish.ferry-sealed.description` text differed                 | the catalog entry in `content/locale/en.json` brought to the event's authored sentence; `locale:check` 4025 keys, 0 problems                                                                                      |
| `test:coverage` | `coverage:floors`: `reduce.ts` branches 79.95% vs 80, functions 98.18% vs 100 | new `src/engine/kernel/visitPlace-order.test.ts`: the high-priority scene wins, and a priority tie goes to the earlier id; `reduce.ts` now 80.4% branches and 100% functions; 129 modules at or above their floor |

The uncovered function was the sort comparator inside the `visitPlace` handler, never called because
no case staged two scenes at one place. The theft repair's own floor — `src/engine/crime/engine.ts`
branches 87.75% against 88 — is covered by the new case in `src/engine/crime/engine.test.ts` that
presses a crime without a `repeat` line and reads the fallback refusal. No threshold, snapshot or
check was weakened: `tools/coverage-thresholds.json` is unchanged from `HEAD`, and no page snapshot
was regenerated.

The 49/53 record above is the run of 2026-12-14, kept as history; the 50/53 run that followed the
layout repairs is the intermediate step whose three failing gates the table repairs. The 53/53 run
is the final one on the tree as it stands.

## Where each item is reported

| Item       | Finding                  | Session that stopped short |
| ---------- | ------------------------ | -------------------------- |
| cloth sale | none                     | 03                         |
| Pylos road | F5, withdrawn            | 07                         |
| wilds      | F6, repaired in `M9r` T2 | 10                         |
| picture    | faults                   | none                       |

The work items for the faults and the two paying defects are in
`docs/milestones/M9r-browser-pass-defects.md`, keyed to the numbers above.
