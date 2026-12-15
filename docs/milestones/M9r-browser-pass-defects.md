# M9r — defects from the ten-playstyle browser pass

Straight from `docs/playtests/agent/2026-12-14-ten-playstyles/`, build `d3577ab`, 2026-12-14.
Each task names the finding it closes. The evidence, with its quotes and node ids, lives in that
folder: findings in `12-findings.md`, the four follow-up runs in `13-open-items.md`, the layout
faults in `13-open-items.md` §4. Nothing here is a design opinion.

## Status

| Task | Defect                               | Evidence                        | Status                                                 |
| ---- | ------------------------------------ | ------------------------------- | ------------------------------------------------------ |
| T1   | Road journey stalls at the spring    | F5, §2                          | closed: withdrawn, a harness fault                     |
| T2   | Wild tomb pays every press           | F6, §3                          | closed: one gather a day, tested                       |
| T3   | Theft pays every press               | F4, `08-tarek.md`               | closed: one attempt a day, seen in the app             |
| T4   | Priced answers loop without charging | F2, `05-nadia.md`, `09-ilse.md` | closed: all three answers charge and move (2026-12-15) |
| T5   | Six layout faults                    | §4, faults 1–7                  | closed: repaired and re-captured; 6 blocked            |
| T6   | Control text loses the letter "s"    | §4, the accessibility note      | closed: the extraction, not the page                   |
| T7   | Cloth sale, ledger and crossing      | §1, `06-orhan.md`               | closed by evidence                                     |

## The work

### T1 — closed: the road leaves the spring

`dlg.road.water` → `spring-filled` offers `Go on with full skins.` (`water-after-spring-filled`,
`next: null`). The pass recorded 17 presses that returned the same node with the day stuck on 11.

On the same build, same checkpoint, with the press aimed at the answer button, the answer lands:
day 11 → 12, the ford opens, `Wade past them. Costs 1 health` takes the health it prints, and the
watched road opens at day 15. The four beats and both tolls are quoted in `13-open-items.md` §2.

Cause of the false block: the harness aimed at the first element that held the words, and on a
scene screen the narrative paragraph holds them above the answer. The same aim left `Book a place`
and `Set out` dead at the Pylos card, which is how the fault was found. Two harness rules now sit
in the folder's method note (`00-index.md`).

No code change. The acceptance test the first draft asked for is not needed: the engine is
unchanged and already proven to end the scene.

**Replacement note, for the record:** the leg gives coin-or-health parleys, opens no conflict, and
no `road-ambush` event drew. A road fight is still unplayed.

### T2 — one gather a day, per wild place

A wild action paid its full yield on every press: 3 shekels or 3–4 Food plus a measure of
`good.sibtu-cloth`, three presses in a row.

The rule now: a place gives one day's gather. The day is kept in `player.flags['wild.day:<place>']`,
which the save already carries, so no field, no migration. The second press in the same day returns
`You have taken what this place gives today. Come back when the light changes.`
(`src/engine/kernel/reduce.ts`, `wildAction`).

Test: `src/content/wild-reach.test.ts` — "gives one gather a day, and says so on the second press".
The forage-then-hunt case now advances the day it needs. `pnpm wild:check`: 6 wild places, 12
variants, 0 problems.

Seen on `127.0.0.1:5173` with `pnpm dev`, at `Cyprus — arrival`: `The bench tomb` → `Go in` (`wild.tomb`)
→ `Mine` gives `You take 3 shekels, 1 measure of Sibtu's cloth.` (91 → 94 shekels), and the second
`Mine` reads `You have taken what this place gives today. Come back when the light changes.` with
the purse flat at 94. The run is in `13-open-items.md` §3.

Open, and deliberately not done here: the cloth is still generic loot from a tomb. Whether a plot
item may drop from a wild place is a content decision, not a repair.

### T3 — one attempt a day, with the actress's own sentence

`Take from the stall` paid 3 shekels on every press.

The rule now: a crime pays once a day. The day is kept in `player.flags['crime.day:<crime>']`; the
refusal is the crime's own authored line, a new optional `repeat` field on the crime schema
(`src/engine/crime/schema.ts`), written for `market-steal.json` as:

> The broker has his eyes on the stall now, and the scale hand has stopped counting. Not twice in
> one day.

A crime with no `repeat` line falls back to `Not twice in one day, with the square watching.`

Seen in the app at `Ugarit — grain bought`: `The market` → `Take from the stall` gives
`Take from the stall: 3 shekels. No one raised a hand.`, purse 109 → 112; the second press shows the
refusal above and the purse stays 112.

Test: `src/engine/crime/engine.test.ts` — "allows one attempt a day, and the second finds the stall
watched", which also checks that the next day pays again. `pnpm crime:audit`: 3 crimes, 5
conflicts, 0 problems.

Open, and not this task: the witnessed theft opens a guard conflict the same day, so a player who
steals once still has an answer to face. That path is unchanged.

### T4 — closed: all three priced answers charge and move

`Walk through them. Costs 1 health` and `Wade past them. Costs 1 health` both took the health they
print (`3/8` → `2/8` → `1/8`, §2). The ford also prints `Pay the ford. Costs 2 shekels`, unplayed.

The two sea scenes in `05-nadia.md` and the gate queue in `09-ilse.md` were not re-run in this
pass, and were repaired on 2026-12-15 by fixing the answers themselves: `Take the steering oar and
bring her round.` carries `health: -1` and moves to `after`
(`dialogue/road-sea-help-man-overboard.json`); `Take an oar.` carries `health: -1` and moves to
`after-headwind` (`dialogue/road-weather.json`); `Read the tablet yourself.` grants its Ugaritic
experience and moves to `read-it` (`dialogue/ugarit-gate-queue.json`). The rule over every
dialogue is held by `src/content/priced-answers.test.ts` (3 cases): an answer that prints
`Costs N health` spends it, and a self-looping answer must change the state. M9q-T27 is ticked.

### T5 — closed: six faults repaired, the seventh blocked

Faults 1–7 are numbered once, in `13-open-items.md` §4. That table is the record: one row per fault,
with the element, what was wrong, what the screen now does, and the after capture. This task does
not repeat it.

Faults 1, 2, 3, 4, 5 and 7 are repaired as screen changes in `shell.css`, `map.css`,
`ground.css`, `market.css` and `MarketScreen.tsx`, and re-viewed at 1280 × 800 and 1440 × 900. The
captures are `after-*` in that folder's `captures/`.

The layout budgets and approved pages the repairs touch belong to this milestone's own gate, so
they were re-run and hold at the new numbers: `pnpm ui:check` reports `15 places, 21 roads, 0
problems` across 360/768/1280/1920/3840, and `pnpm bench:check` reports `0 problems (12 benchmark
pages)` with no page snapshot changed.

Fault 6 stays open as a named blocker: the `sibtu-settled` checkpoint loads after the settle, so
the stale answer cannot be photographed from any checkpoint. It needs a session that starts at
`sibtu-offer`, and that is a replay, not a repair.

### T6 — closed: the DOM holds the "s"

The missing letter was in the harness's own text cleaning, which the second driver did not do. The
button text read character by character:

```
LABELS: … | - :: Pass a day | - :: Rest three days |   Close :: U+d7
```

"Pass a day" is complete, and `Close` is `×` (U+00D7). A screen reader reads the control correctly.
No fault, no change.

### T7 — closed by evidence

The cloth sale pays five and the promise closes (`13-open-items.md` §1); the ledger after a
delivery reads `completed · paid` (`06-orhan.md`); the crossing books, boards, lands and resumes
(`05-nadia.md`). No work.

## The close-out

The gather was witnessed at `127.0.0.1:5173`. The gate is green: `pnpm check` passes every gate
(53/53, exit 0), after the layout repairs and three additive fixes to the other process's
uncommitted work (JSON formatting, one locale string, one ordering test for `visitPlace`). The run,
its date and duration, the fixes and the earlier 49/53 record with its line-by-line proof for
`src/ui/audio.ts` and `src/engine/kernel/visitPlace.test.ts` are `13-open-items.md` §5.

## What this milestone does not do

It does not change the playtest reports. They are the record of what the build did on 2026-12-14,
and they keep their quotes after these fixes ship; the two repairs carry one line each saying so.
