# Plan completion audit — Act I branch coverage

**Date:** 2026-12-07
**Session type:** agent session (not human evidence)
**Played against:** `a22f689` (every session in this folder).
**Audited at:** HEAD `a6a40c2` — see §2, the tree moved 453 files under these citations.
**Scope:** the five phases of the approved coverage plan, matched to what exists on disk. No playtest was
re-run for this audit; nothing was re-classified, and no uncrossed branch is claimed as crossed.

---

## 1. Phase by phase

| Phase                      | What the plan asked for                                                                                                                                                                      | Where it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Status                                                                                                                                                                                                                                                                                  |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0. Baseline**            | branch, HEAD, tree hash; whether `src/**` moved since 2026-12-06; B17 retest; dev-server health; `playtest:build --list`                                                                     | Main report §1 ("What was actually played") and §9's baseline block; B17's retest and downgrade are in §11                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | **Done**, with one correction: the "no move since 2026-12-06" answer was true at `a22f689` and is **no longer true at HEAD** (§2)                                                                                                                                                       |
| **1. Branch map**          | one ID per branch node, where reachable from, the mark that proves it, a reachability class per row, built from the content data                                                             | `2026-12-06-act1-branch-map.md` §1 arcs (8 / 25 beats), §2 promises (9 × 3 outcomes), §3 contracts (11 × 3 fates), §4 routes (9 × modes + services), §5 world branches, §6 the 12 `hiddenWhenUnavailable` gates, §7 Phase-2 yields, §9 Phase-3 yields                                                                                                                                                                                                                                                                                                                                                                                                                                                       | **Done.** 124 table rows; classes are `crossed` / `blocked[code]` / `cost` / `no path (content)` / `not in this build`; `grep -c unknown` on the map is **0** — every row resolved _at that tree_, not by guess                                                                         |
| **2. Checkpoint sessions** | all 13 checkpoints played forward past their decision, each with its own report, session-type header, seed + checkpoint ID; four named contrast pairs                                        | 13 files — `helper-sibtu-offer`, `helper-sibtu-paid`, `helper-sibtu-kept`, `helper-palace-errand`, `helper-palace-seal`, `curious-crossing-journey`, `curious-cyprus-arrival`, `curious-cyprus-letter`, `curious-sibtu-news`, `trader-cyprus-counter`, `trader-cyprus-market`, `trader-ugarit-arrival`, `trader-ugarit-market`; folded into main report §13 and map §7                                                                                                                                                                                                                                                                                                                                      | **Done.** All 13 carry `Session type: agent session (not human evidence)` and their checkpoint ID. Contrast pairs: Sibtu paid/kept, news delivered/not (a B23 dead end, recorded as one), Kinyras counter-offer accepted/refused, errand accepted/refused                               |
| **3. Hand runs**           | fresh seeds (never `run01`–`run03`); Emar, Byblos, Kadesh arcs; Perilous beside a gentle comparison of the first decision; the untraced aim paths; one witnessed crime and one honor refusal | `hand-emar-E2` (seed `phase3-emar-21`, `a22f689`), **`hand-emar-E4` (seed `shekel-and-dust-47`, HEAD `9ae81a7`, the refuse branch and B21's compliant evidence), `hand-emar-E5` (seed `barley-and-rain-58`, HEAD `9ae81a7`, the tell/settled half plus two Emar market branches), `hand-emar-E3` (seed `phase3-emar-22` — inside the excluded family, kept as a second observation only)**, `hand-gentle-aims-G1` + `hand-emar-E1` + `hand-byblos-B1` + `hand-kadesh-K1` (one journey, seed `phase3-emar-11`, run as four reports), `hand-perilous-P1` (seed `phase3-perilous-11`, with the gentle/perilous first-decision table against G1), `hand-crime-honor-C1` (fresh start, gentle, `phase3-emar-11`) | **Partly done, and the part that is not is in §4.** Emar: **entered as an arc and crossed** on a fresh seed. Byblos/Kadesh: attempted, classed `cost`, no arc entered. Perilous: played and compared. Aims: traced in G1. Crime/honor: attempted, nothing earned — B19 stays unverified |
| **4. Unreachable ledger**  | its own section; every uncrossed branch with ID, class, one-sentence reason and what would make it reachable                                                                                 | Main report **§10 "The unreachable ledger"**, 4-column table (Branch / Class / Why / What would reach it), struck rows showing what moved out after being crossed, plus the separate "no path at all" group for `evt.cyprus.arrival-news`, `conflict.halys` and the `act1.seen.kadesh` gate                                                                                                                                                                                                                                                                                                                                                                                                                 | **Done**, in the requested form. Reasons are one sentence each and name the producing cause (`director.ts`, a missing checkpoint, distance and purse)                                                                                                                                   |
| **5. Triage**              | every new bug to the code, marked valid / overstated / not a bug / unverified, with file and line, only after a second look                                                                  | Main report §8 (first-pass triage of B1–B16), §11 (B17–B22 with bases), §14's triage table (B25, B26, the withdrawn harbour report, the zero-water arrival); map §8 and §10                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | **Done.** The harbour non-bug is explicitly withdrawn with the handler line that disproves it                                                                                                                                                                                           |

---

## 2. The citations moved: `a22f689` → `a6a40c2`

`git diff --stat a22f689..HEAD -- src/` = **453 files changed, +20,887 / −9,196**. That includes the M9
landing commit (`f10c55f`) and `ui: hold the place link during a scene` (`a6a40c2`). Everything in this
folder was written against the older tree, so the citations were re-read at HEAD and corrected where they
had drifted:

| Cited                         | Was                   | At HEAD                                                                                                                                                                                                                                                                                                | Where it lives                                                                  |
| ----------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Harbour hint                  | `App.tsx:1496`        | **`App.tsx:1500`**                                                                                                                                                                                                                                                                                     | map §10, main report §14/§15, verdict §8                                        |
| Empty Roads copy              | `App.tsx:3481`        | **`App.tsx:3483`**                                                                                                                                                                                                                                                                                     | map §10                                                                         |
| Harbour button handler        | `App.tsx:3491-3498`   | **`visitPlace(harbour.id)` at `App.tsx:3494`**                                                                                                                                                                                                                                                         | map §10                                                                         |
| Threads ledger                | —                     | **`App.tsx:4111` tab, note `:4126-4127`, "At this port" `:4134-4147`, "All threads" `:4152-4165`**                                                                                                                                                                                                     | verdict §8                                                                      |
| `deriveThreads`               | —                     | **`threads.ts:56`**; promise rows `:97-120` with `Due …` from `promise.dueDay`                                                                                                                                                                                                                         | verdict §8                                                                      |
| B22 (arc threads never close) | `threads.ts:145`      | **`threads.ts:142`** — `state: runtime.stranded ? 'lost' : 'open'`, no closed state for an arc (the file grew, the claim did not)                                                                                                                                                                      | main report §11                                                                 |
| B21 (second beat consumed)    | `director.ts:181-200` | **`director.ts:171-198`** — rewritten: `runDirector` resolves a presented beat's next step through a `transitioned` set and skips that arc for the rest of the pass. **Settled by observation in E4 and E5**: the closing scene plays two day-passes late on **both** halves (`refused` and `settled`) | main report §10/§11; `2026-12-07-hand-emar-E4.md`, `2026-12-07-hand-emar-E5.md` |

**B21 is no longer `[unverified at HEAD]`.** **E4 (seed `shekel-and-dust-47`, HEAD `9ae81a7`, outside
`run01`–`run03` and outside `phase3-*`) ran the branch through the browser: refusal resolved day 16, arc
`refused` offscreen with no scene on the pass to 17, `dlg.emar.temple-count.refused` presented on the pass to
18, and the promise closed `broken` at `closedDay: 18`.** E3 (`phase3-emar-22`, `a6a40c2`) saw the same at
days 24 → 26 but its seed is inside the excluded family, so it is a second observation, not the evidence.
The verdict is **valid, downgraded to a deferred closing scene** — the mechanism is the `transitioned`
exclusion in `director.ts:171-198`. Still open only in the sense that a player who leaves ends the act
without its closing scene. The same
`[unverified]` tag now applies to **B19** (never earned) and **B25** (the `:5173` blank-render, never
confirmed as more than a dev artefact).

---

## 3. Honesty check on the ledger

- **Nothing crossed is claimed twice.** Where a row was crossed after the ledger was written, it is struck
  with the seed and the mark that crossed it, not deleted: `arc.emar.temple-count/refused`,
  `arc.ugarit.sibtu-house/refused`, `arc.cyprus.kinyras-share`, `arc.ugarit.hannu-gate/*`, the four
  checkpoints that were never played, and the copper haggle.
- **"No path at all" keeps its own group** and is not counted against coverage: `conflict.halys` has no
  route in the Act I network; `evt.cyprus.arrival-news` has no refused side because it is effects-only;
  the `act1.seen.kadesh` requirement is a two-region detour for one beat.
- **No branch is claimed from its code existing.** Every `crossed` row names a flag, a ledger mark or a
  save value: `met.tiro`, `route.ugarit-emar`, `emar.temple-count-carried`, `emar.count-silent`,
  `told.road-family-water`, `testified.parcel-sealed`, `paid.toll.gate`, `law.fine-paid`.
- **`unknown` = 0 is a point-in-time statement**, at `a22f689`. It means every row was resolved by playing
  or by reading its condition _on that tree_; it is not a claim about HEAD.

## 4. What is plainly not done

Written here rather than smoothed over, as the plan requires:

1. **Byblos and Kadesh arcs were never entered.** Class `cost`: 2 and 3 crossings out, on a purse that
   cannot reach them from a fresh start in one session. `B1` and `K1` are attempts, superseded by `E2` for
   Emar; the Byblos resolve also needs `act1.seen.kadesh`, so it is a two-region detour. Reachable with
   ~1 h per ring, or with checkpoints that do not exist in the 13.
2. **Contracts: 0 of 11 completed, failed or abandoned.** No checkpoint holds an accepted contract with the
   purse to finish one; `grain-palace` from `palace-errand` is the closest.
3. **9 of 11 checkpoint-adjacent branches left to `cost`** — the ledger names each, and "not attempted
   because it would take another hour" is written as exactly that.
4. **B19 (crime/honor) unverified.** C1 attempted a theft and an honor refusal; no witness, no honor deed,
   no mark. The mark that would prove the branch was never earned, so the branch stays uncrossed.
5. **12 `hiddenWhenUnavailable` gates not each exercised.** The map lists all 12 with their condition; only
   the ones on the played dialogues were seen.
6. **Perilous: first decision only.** P1 played the landing and the first decision and compared it with G1;
   the difficulty was not played through an act.
7. **Aim paths: one aim.** G1 traced the aim path it chose; the other aim branches are class `cost`.
8. **B19 and B25 are unverified at HEAD** (§2), and they stay `unverified` rather than cleared: B19's
   gate is `src/content/packs/slice/events/ugarit-day-law.json:16` (any journal entry accuses the player),
   and no run has produced a crime the market sheet can commit; B25 is a dev-server observation with no
   code line (`:5173` blank `#root`), and both E4 and E5 ran on fresh `:5177` servers with no blank frame.
   B21 is observed at HEAD on compliant seeds (E4 refuse, **E5 tell**) and downgraded to a deferred closing
   scene — **both halves now play, two day-passes late**. Still open: a re-run of the _other_ arcs' second
   beats, which are all still recorded from `a22f689`.

## 5. Verification record

- `grep -c unknown 2026-12-06-act1-branch-map.md` → **0**
- `grep -l "Session type: agent session (not human evidence)" docs/playtests/agent/*.md` → **22 files**
  (13 checkpoint reports + 8 hand runs, E3 added + the map + the main report)
- `git status --porcelain` at close → only files under `docs/playtests/agent/`; nothing under `src/**`,
  `src/content/**`, `tools/**`, tests or config
- HEAD at close → `a6a40c2`, **not** moved by this pass; no commits, no pushes
- No scratch files left in the repo; no screenshots in the repo (all captures went to the system temp folder
  and were removed)

## 6. Post-audit recheck (2026-12-07, Plan v12 tree)

- **B21 is verified present on both halves, with a documented deferral.** `m9-arc-emar-count-refused`
  replays the refusal, runs the director, presents the `refused` beat, answers it and ends with
  `narrative.pending: null`; E4 saw it on screen at `closedDay: 18`. E5 then crossed the settle half on
  a fresh seed: the `settled` beat stayed `offscreen` on the pass to day 17 and its scene presented on
  the pass to day 18, closing `promise.emar.count` as `settled`. The prior audit's `[unverified at HEAD]`
  tag was correct at the time; what remains is the two-day-pass deferral, not a lost scene.
- **B22 was still present and is fixed.** `deriveThreads` had no closed/failed state for an arc.
  It now reads the arc's authored resolution/failure beat, and `thread-ledger.test.ts` covers both.
- **B19/B25 remain unverified**, and the coverage limits in §4 are unchanged. This audit still does
  not claim the old sessions crossed them, and it is not a Plan v12 playthrough record.
- **The act-curtain and grant-acknowledgement findings are closed at the closeout tree.** First arrival
  at Mycenae presents `dlg.act1.curtain` at `act.mycena.gate`, with two endings and their journals;
  `unlockRoute` now emits `RouteLearned`, and the store shows the learned road. The evidence and
  fixtures are in `docs/playtests/plan-v12-reaudit-2026-12-07.md`; neither is claimed as a Plan v12 gate.
