# Findings, 2026-12-14 browser pass

Each finding names the session or follow-up run that shows it. Screens are quoted there, not
here. The two comparison answers live in `11-comparison.md`; the four follow-up runs live in
`13-open-items.md`.

## F1 — checkpoint cards, corrected

Two cards disagreed with the saves they load; both were description faults and both are fixed in
`tools/playtest/checkpoints.json` and rebuilt:

- `ugarit-arrival` said "120 silver"; the save and the screen show 117.
- `crossing-journey` promised "a journey scene is waiting on the boat"; the save holds a paid
  booking to the Cypriot harbor, fare 14, sailing day 90.

The day was never wrong: `calendar.day` 90 is shown as month 4 · day 1. Nothing here limits the
pass.

## F2 — repeats are visible, and two priced answers loop without charging — repaired 2026-12-15

Three loops, quoted in their sessions: the gate queue with Yada (`09-ilse.md`), the man overboard
and the oars (`05-nadia.md`). The gate queue returns six identical answers eleven times. The two
sea scenes print `Costs 1 health` and health stays 5/8 through both. The player sees the repeat;
the game neither closes the door nor charges the price it prints.

**Repaired in M9q-T27 on 2026-12-15.** All three answers now charge and move: `Take the steering
oar and bring her round.` and `Take an oar.` carry `health: -1` and leave their node;
`Read the tablet yourself.` grants its experience and moves to `read-it`. The rule is held by
`src/content/priced-answers.test.ts`.

## F3 — withdrawn

The two checkpoints reported as "no scene and no way out" open and advance by day-pass
(`07-sabine.md`, `10-batu.md`). The earlier report was a harness fault and is not a finding.

## F4 — theft paid every press; repaired

`Take from the stall` on the market card paid 3 shekels a press, nine presses in one session, no
witness, no guard, no refusal, no cooldown (`08-tarek.md`). Honor moved once from "An ordinary
traveler." to "A person to count the goods after."; deeds stayed empty. This is the crime pillar's
hole, not a missing control.

**Repaired in `M9r` T3 and seen working.** At `Ugarit — grain bought`, `The market` →
`Take from the stall` pays once — feedback `Take from the stall: 3 shekels. No one raised a hand.`,
purse 109 → 112 — and the second press is refused in the same day: `The broker has his eyes on
the stall now, and the scale hand has stopped counting. Not twice in one day.`, purse flat at 112.
The sentence is the crime's own `repeat` line in `market-steal.json`, so the reason is authored,
not engine prose.

## F5 — withdrawn: the road leaves the spring

The block was a harness fault. The presses aimed at the first element holding the words, and on
that screen the narrative paragraph holds them above the answer; the press landed on the text.
The same aim left `Book a place` and `Set out` dead, which is what exposed it. With the press on
the button, on the same build and the same checkpoint, the road runs: `Go on with full skins.`
turns `DAY 11` into `DAY 12`, the ford opens, `Wade past them. Costs 1 health` takes the health it
prints (`3/8` → `2/8`), and at day 15 the watched road opens its own parley. Full quotes and
counters: `13-open-items.md` §2.

What the re-run did show is a note, not a defect: both tolls are parleys (pay coin, or pay health),
none open a conflict, and no `road-ambush` event drew. A danger-seeker still has not played a
fight on this road.

## F6 — the wild tomb paid every press; repaired

The bench tomb at Cyprus (`wild.tomb`) offered `Mine` and `Harvest` with no cooldown: three presses
gave 3 Food, 4 Food and 3 shekels, each with 1 measure of Sibtu's cloth; purse 91 → 94, hold
`Sibtu's cloth × 3`, no day spent (`13-open-items.md` §3). It also handed out a named plot item as
generic loot. Same shape as F4.

**Repaired in `M9r` T2, and seen on screen.** At `Cyprus — arrival` on `127.0.0.1:5173` the tomb
mark, `Go in` and the first `Mine` gave `You take 3 shekels, 1 measure of Sibtu's cloth.` (91 → 94);
the second `Mine` in the same day answered `You have taken what this place gives today. Come back
when the light changes.` and the purse stayed at 94. Also covered by
`src/content/wild-reach.test.ts` and `pnpm wild:check`. The full run is `13-open-items.md` §3.

## F7 — what works

The market (02), the contract to delivery and payment with the ledger showing `completed · paid`
(06), the crossing with fares, health costs, landfall and resume (05), the loom scene to a
closed promise (03, `13-open-items.md` §1), the wild at Cyprus (F6), and the reading surfaces:
named speakers, costs on the answers, knowledge gates under the answer that needs them.

## The gate at close

`pnpm check` 49/53 on the shared tree; the four failing gates are all the other process's content.
The count, the file and line of each, and the two files the earlier run named are in
`13-open-items.md` §5.

## Limits

What still limits the pass, and only this:

1. **The picture is looked at, not measured.** Contrast, hit areas and text scaling were judged by
   eye on six screens at 1440×900 and the same screens again at 1280×800. No WCAG pass, no text-size
   sweep, no third width (`13-open-items.md` §4).
2. **No road fight was played.** The route runs and the tolls charge, but the ambush events did not
   draw, so the conflict mechanic on the road is untested by this pass. Marked where it stopped, not
   presented as played.
3. **Carchemish has no wild place.** The wanderer's mechanic exists only at Cyprus in this build;
   whether that is intended scope is a design question, not a playtest one.
