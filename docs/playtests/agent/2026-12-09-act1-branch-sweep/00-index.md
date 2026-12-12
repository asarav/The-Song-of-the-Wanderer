# Act I branch sweep — index and method

**Session type: agent session (not human evidence).** Every session here was played by an agent in
the real browser. It is evidence about the build and about one reader's reactions, not about how
people in general play. No `M4-T01` box may be ticked on the strength of this folder.

- **Date of play:** 2026-12-09 to 2026-12-12, UTC.
- **HEAD at the start of play:** `82a027b` (_perf(gates): measure both a11y widths together and
  raise the remap parallelism_); the tree was clean. Partway through, another sitting committed the
  audit notes and HEAD became `1256a20`, a docs-only commit; the code baseline of every file touched
  by the fixes here is unchanged from `82a027b`.
- **The third sitting (2026-12-12)** played HEAD `f84fa2a` with about **200 uncommitted paths from
  another sitting**: two new routes, the mule-train meeting and contract, the Orontes crossing, four
  departure scenes, `WildPlate`, and edits under `src/ui/*`. That work is the subject of S26–S27, and
  its hot reloads interrupted S25 twice. Nothing here was changed by this folder.
- **This pass changed:** `tools/playtest/checkpoints.json` (data only, **39 checkpoints**) and, in the
  second sitting recorded here, four small player-facing fixes with their evidence: the Journal's
  settled/failed ledger (`src/ui/JournalScreen.tsx` + a DOM test), Bēlessunu's invitation line
  (`emar-belessunu-temple.json`, with the art review re-stamped after viewing the plate), the map key's
  place words (`src/ui/MapSketch.tsx` + `copy.test.ts`), the stale "seven destinations" comment
  (`tools/storylet-matrix.ts`), and the Ugarit quay crime's missing destination
  (`road-rob.json` + a reach test in `src/content/wild-reach.test.ts`). The locale catalog was
  regenerated. Nothing is committed.
- **Dev server:** `pnpm exec vite --port 5178 --host 127.0.0.1 --strictPort`, real Chromium in the
  Desktop preview panel, incognito profile, 1280×800 requested. Captures came back at 1600×900, the
  same scaling confound the 2026-12-07 round recorded.
- **Branch tools run:** `coverage:choices`, `coverage:reach`, `content:coverage`, `storylet:matrix`,
  `playtest:review --persona trader|curious|helper`.

## Scope

Act I only: title → curtain, the ten destinations in the packs. No Egypt, no M10, no post-curtain
content except what the game itself offers.

## Seeds

Grep-verified unused before the runs:

```
grep -rn "clay-and-cumin-31\|copper-and-cumin-46\|barley-and-beeswax-52\|salt-and-sesame-63\|storm-and-sheep-74\|reed-and-raisin-85\|tin-and-thyme-92\|wool-and-water-27\|fig-and-fenugreek-38" src docs tools | wc -l
→ 0
```

| Seed                      | Difficulty | Used for                                       | Status                                         |
| ------------------------- | ---------- | ---------------------------------------------- | ---------------------------------------------- |
| `clay-and-cumin-31`       | gentle     | S1 cold start; S2 trader lens on the same save | played, days 1 (month 1)                       |
| `storm-and-sheep-74`      | perilous   | S5 perilous opening against S1                 | played, opening scene only                     |
| `copper-and-cumin-46`     | —          | S3 trader cycles                               | **not played**, budget                         |
| `barley-and-beeswax-52`   | —          | S8 repeat loop                                 | **not played**, budget                         |
| `salt-and-sesame-63`      | —          | S6 wild places                                 | **not played**, no route reached               |
| `reed-and-raisin-85`      | gentle     | S10 first crossing (booked and sailed)         | played, day 1 → 9                              |
| `tin-and-thyme-92`        | —          | S7 spine travel                                | **not played**; curtain played from checkpoint |
| `wool-and-water-27`       | —          | S4 deadline lapse                              | **not played**, budget                         |
| `fig-and-fenugreek-38`    | —          | second-seed variance                           | **not played**, budget                         |
| `crossing-anchor-55`      | —          | S14 inland-road and Byblos attempts            | played (grep 0 before the run)                 |
| `bearing-tiro-9213`       | —          | S15 inland road to Emar                        | played, Ugarit → Emar day 16                   |
| `provision-aegae-6410`    | —          | S16 Aegean chain attempt                       | played, stopped at Knossos (C31)               |
| `seed-bearing-3117`       | —          | S17 Aegean tail paid by quay work              | played, Hattusa → Mycenae                      |
| `seed-cedar-passage-4207` | —          | S18 Byblos crossing                            | played, Cyprus → Byblos day 14                 |

## Sessions in this folder

| File                              | Session           | What it holds                                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `02-s1-cold-start.md`             | S1                | Title, 13 prologue beats, the new-journey form, first scene, gate tax, market purchase, first attempt at a road                                                                                                                                                                                                                                                                                          |
| `03-s2-trader.md`                 | S2 (partial)      | The trader lens on the S1 save: gain/loss column, starting-oil curiosity, capacity, no second market                                                                                                                                                                                                                                                                                                     |
| `04-s3-helper-emar.md`            | S3 (resumed)      | Emar: feast-measure contract taken and completed for +7, Journal state, duplicated-looking entries                                                                                                                                                                                                                                                                                                       |
| `05-s4-refusal.md`                | S4 (resumed)      | The same count scene, refusal branch: "It will say the temple agreed", Journal threads still 0                                                                                                                                                                                                                                                                                                           |
| `06-s5-perilous.md`               | S5 (opening)      | Perilous seed: 24 shekels, 6/8 health, the gate-closes-at-dark beat                                                                                                                                                                                                                                                                                                                                      |
| `07-s6-curiosity.md`              | S6 (partial)      | Map key, fogged world, Emar's key mismatch; six wilds and nine route decks not reached                                                                                                                                                                                                                                                                                                                   |
| `08-s7-spine-curtain.md`          | S7 (curtain only) | Both curtain endings from checkpoints; spine travel not played                                                                                                                                                                                                                                                                                                                                           |
| `09-s8-repeat-loop.md`            | S8                | **Not played.** The loop evidence is the S1/S2 pair and the counts in `13-length-and-content.md`                                                                                                                                                                                                                                                                                                         |
| `10-s9-the-hour.md`               | S9                | **Not completed.** Measured segments and the model replace the 60-minute stopwatch                                                                                                                                                                                                                                                                                                                       |
| `15-s10-first-crossing.md`        | S10               | Cold start to a booked and sailed sea leg; failed booking; one buy–carry–sell cycle; C1/C2 withdrawn                                                                                                                                                                                                                                                                                                     |
| `16-s11-resumed-emar.md`          | S11 (resumed)     | Contract close and arc refusal with the fixed Journal; fixed map key and invitation line; crime attempt                                                                                                                                                                                                                                                                                                  |
| `17-s12-resumed-families.md`      | S12 (resumed)     | Byblos arc and screens, second contract fulfilled and lapsed, two crimes, seven arc endings, Kadesh and Hattusa screens                                                                                                                                                                                                                                                                                  |
| `17-…` batches 4–10               | S13–S18           | Three more routes booked and walked, the five-leg chain, the inland road, the Aegean tail by quay work, the Byblos crossing                                                                                                                                                                                                                                                                              |
| `17-…` batch 11 (S19)             | S19               | Four `route.cyprus-byblos` crossings against the three conflict openers: no conflict screen, proof in C32                                                                                                                                                                                                                                                                                                |
| `20-tier-b-debt.md`               | —                 | The verbatim `coverage:choices` list: 189 nodes and 499 answers no scenario takes, each accepted by id                                                                                                                                                                                                                                                                                                   |
| `21-s20-branch-followup.md`       | S20–S24           | Honors (deed, wall debt, paid postern), the Argolid road's two conflicts at 0 health, a contract declined, the Halys crossing, and why the run-over card stays unplayed                                                                                                                                                                                                                                  |
| `22-s25-newcomer.md`              | S25               | A cold start read with no prior knowledge: title, prologue, form, gate, market buy and sell, Tiro's fare, the packet, the crossing, Cyprus, the inn, People/Journal/Cargo, the bench tomb — and the newcomer question log                                                                                                                                                                                |
| `23-s26-orontes-and-new-road.md`  | S26–S27           | The Orontes road end to end (departure, grain, ford, toll clerk, the crossing both ways) and the reachability test for the new coastal road                                                                                                                                                                                                                                                              |
| `24-copy-and-nonsense.md`         | —                 | Nonsense phrases, platitudes, jargon and contradictions, with the exact string, its file and line, and a verdict                                                                                                                                                                                                                                                                                         |
| `26-prose-and-language-review.md` | —                 | The prose itself: seven meetings on one template, twelve arc endings on one button, the gesture tic, the missing full stop in an ambient line, quote-mark drift, and the lines worth keeping as the standard                                                                                                                                                                                             |
| `27-character-arcs.md`            | —                 | The eight arcs against the documented model: one archetype (a hearing), one crisis menu, no windows, flat failure stakes, the reported climax, two arcs sharing one outcome sentence, and the curtain journal naming people the player may not have met                                                                                                                                                  |
| `28-act1-length-check.md`         | L1                | How long Act I is when played: one continuous browser run from the title to the curtain (seed `len-act1-005`, 506 s, 476 clicks, 118 choices, 448 screens, 18,534 words shown across 9 of 10 destinations), with per-destination pools and branch reach, the 200 wpm basis, every figure labelled measured, derived or unmeasured, two earlier legs kept as secondary evidence, and two open arc defects |
| `11-issues.md`                    | —                 | Every issue, severity, reproduction, deduped against N1–N60 and AUD-1–AUD-12                                                                                                                                                                                                                                                                                                                             |
| `12-player-verdict.md`            | —                 | Exciting? Addicting? Friction? Contradictions? With confidence                                                                                                                                                                                                                                                                                                                                           |
| `13-length-and-content.md`        | —                 | The one-hour question: measured minutes, word budget, per-destination counts                                                                                                                                                                                                                                                                                                                             |
| `14-validity.md`                  | —                 | Played vs resumed vs machine-only; confounds; what this pass cannot say                                                                                                                                                                                                                                                                                                                                  |

The plan's nine sessions are S1–S9. **S8 (three-loop timing) was not played** and **S9 (the
60-minute run) stopped at 14 min 20 s**; both are recorded as owned debt in `09-s8-repeat-loop.md`
and `10-s9-the-hour.md`, and the length question is answered from measured legs in
`13-length-and-content.md` instead of from a stopwatch. S10–S19 are the follow-up sittings that
closed the route, contract, arc, crime and conflict families; S20–S24 (`21-s20-branch-followup.md`,
2026-12-10) played the honors, the decline control and the three road conflicts that the tree now
reaches, and found C34–C38. S25–S27 (`22-…`, `23-…`, 2026-12-12) read the opening with no prior knowledge,
played the Orontes road and entered the first wild place, and recorded C39–C48 plus the copy log in
`24-copy-and-nonsense.md`.

A **fix pass on 2026-12-12** then closed the copy and state defects those sessions logged, and
re-walked the packet, the ford, the tomb and the crossing in the browser at 1280×800. Every id in
`24-copy-and-nonsense.md` now carries a status (fixed with file:line, kept, future, or deferred with
a reason); C40 and C47 were partly withdrawn because re-testing showed the payout line and Shipti's
People entry both exist. C39 stays **open** — the two Ugarit–Byblos routes still have no unlock —
and the unbounded wild gather it exposed is new **C49**, deferred to a balance change. Evidence:
`captures/fix-*.png`.

The same pass left **two red gates, both foreign**: C51 (`tools/art-ownership.test.ts`) and C52 (two
alt assertions in `src/content/m9-t08b-playtest.test.ts`). Run in a throwaway worktree at HEAD, the
art gate **passes** (6/6, "265/265 shipped plates pass"): the committed art and committed lock agree.
The working tree is a 293-plate import in progress — 28 untracked plates, all referenced by
`src/ui/art.ts`, 15 tracked jpgs modified, a staged rename, and a lock last written at 13:54. The
bounded restore of HEAD art plus HEAD lock was executed and made the gate report four stale lines
instead of one, so it was reverted; the tree is as received. Final full run: `2 failed | 201 passed`
files, `3 failed | 3247 passed` tests. The art owner must either finish the import and re-derive, or
revert the import whole — that decision is theirs, not this sweep's.

## Checkpoints

`pnpm playtest:build` **failed at HEAD** before this pass: `cyprus-arrival` asked for 12 steps from a
scenario with 3 commands, and `sibtu-news` for 26 from 19. I repaired those two numbers and added the
six the plan named, all data only: `emar-feast-measure`, `emar-count-settled` (Emar settled),
`emar-count-refused` (Emar refused), `curtain-kept`, `curtain-road` and `hattusa-arrival` (the Kadesh
arrival, renamed by C18 because the scenario travels on to Hattusa). Later sittings added twenty
more entries, data only: `abiram-settled`, `abiram-defer-refuse`, `abiram-deferred`,
`belet-settled`, `hannu-settled`, `sibtu-settled`, `kinyras-settled`, `teshub-settled`,
`contract-grain`, `contract-breach`, `open-contract-grain`, `ada-before-tin`, `kinyras-before-offer`,
`amnit-refuse`, `byblos-road-present`, `kadesh-arrival`, `road-conflict`, `mycena-before-curtain`,
`honor-debt`, `honor-gate`. The build now writes
**39 checkpoints** and exits 0:

```
byblos-road-present  (dest.byblos, day 120)
kadesh-arrival       (dest.kadesh, day 90)
mycena-before-curtain (dest.mycena, day 90)
→ Wrote 39 checkpoints to public/playtests.
```

Every checkpoint is a scenario prefix replayed through the normal runner; no save was hand-edited.
A session that starts from one says **resumed authored state** at the top.

## Correction after the first sitting

The first sitting's headline blocker (C1/C2: "no crossing can be booked") was a **harness artefact**.
The pointer press on "Choose a road on the map" did nothing, and the sheet it had already opened was
read as a harbor reading with one close button. S10 pressed the shipped control with
`element.click()`, saw the Roads sheet, learned the route from Tiro, booked and sailed the leg. C1,
C2 and C16 are withdrawn in `11-issues.md`; the real residue is the sheet's unsignposted first step
(C23).

## The harness no-op

Pointer clicks reported success but changed nothing on: title buttons, the difficulty radio cards,
"Load checkpoint", "Step ashore" on the form, map marks and the market sheet's close. Dispatched
`element.click()` and `form.requestSubmit()` worked. The 2026-12-07 round saw the same on titles and
dialogue. Because the same pattern hits unrelated controls, it is recorded as a **harness artefact**
and is excluded from the issue register, with one exception noted in `11-issues.md` (C19) because a
human should check the difficulty cards on a normal browser.

## The design pass

`25-ui-ux-review.md` is a separate reading of the same build: title, intro, the cockpit screens,
both maps, a scene, the Roads sheet and the road deck, at 1280×800 and again at 1024 and 768 wide,
with the numbers measured in the browser and the controls exercised with trusted mouse and keyboard
input. Its three headline claims were settled by trying to use the controls: the "Largest text loses
choices" reading is **withdrawn** (the choice list is `overflow-y: auto`; one wheel notch or six Tabs
brings the last choice to 648–703 and a real click advances the scene 6→4 choices — the first
reading came from a capture run with hidden scrollbars), the Settings panel scrolls and
`Abandon this journey` is reachable, and the 768-wide cockpit is **confirmed as unreadable but
usable**: the header text overprints (date, place, purse, weather, vitals in one 125px band) while
every nav control still works. Coverage runs from the title to both curtain endings and now covers **all ten destinations**,
including Rhodes, Knossos and Pylos: Pylos from the existing `road-conflict` checkpoint, Rhodes and
Knossos from two new **data-only** checkpoints (`rhodes-arrival` at step 64 and `knossos-arrival` at
step 70 of `m9-act1-road`), added after travel refused — the world map at Pylos marks Rhodes “known
but no open road from here”, and the Knossos mark would not open by mouse click or Enter. Nothing was
fixed; it is a list for the interface owner.
