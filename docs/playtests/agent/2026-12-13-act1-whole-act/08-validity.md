# What this pass is, and is not

## 1. What was really played

Six sessions ran in the real app: the repo's Vite dev server at `http://127.0.0.1:5173`, Chromium in
an incognito tab per persona at 1280 × 800 CSS px, all on HEAD `715c32a`. While the reports were
being written, the working tree was committed as `cdaa372`, which includes the first four reports
(`03`–`05`, `06b`); the other five are uncommitted. That commit is not part of the pass and no
session made it. The build each header names is the build that session played. Every step in every log is a screen the persona
saw, read in order. No session used the scenario runner, the simulator, a save editor or a console
command to skip a scene, and no session used "Skip to the story".

Where a session jumped, it jumped with a checkpoint and said so at the step. The jumps are:

- **P1** — `emar-count-settled` and `curtain-kept`; the opening, the gate, the quarter and the entire
  Emar count were played in the browser. A later sitting began an unbroken run from a new seed; see
  §2.
- **P2** — `cyprus-market`, `ugarit-arrival`, `mycena-before-curtain`. Each jump replaced the purse and
  date with the save's, and the log says so where it matters.
- **P3** — six checkpoints, listed in the report.
- **P6** — seven checkpoints, one per leg.

The act was therefore not walked end to end by any single person. That is the largest gap between
this pass and the approved plan: **P1 was meant to be a continuous anchor from the title to the
curtain, and it is two played stretches plus two jumps.** The plan's coverage rule — every leg walked
at least once, both curtain endings, every arc ending that is reachable — is met across the six
sessions, not by the anchor alone.

## 2. The unbroken run, and where it stands

A second sitting on 2026-12-13 started P1 again, cold, at a new seed, in one incognito tab. Its rule
was stricter than the first sitting's: one press per step, no checkpoint, no script that advances
more than one beat, and a prediction written before each choice. It is the only attempt in this
folder that could satisfy the plan's anchor.

It ran, in order, through the title, all twelve prologue screens, the form, the Ugarit opening and its
two aims, Hannu's gate, the market, Amnit's two scenes, Yada's lesson, the archive, the harbour and
Tiro, the Cyprus crossing, the landfall at the Cypriot harbour, the bag and its letter, Amnit again,
Kinyras, Ada's smithy, Shipti's inn, the promise of the tablet, the cedar-coast crossing, Byblos, and
the Orontes road to Kadesh. It stopped at Kadesh on day 26 with 0 shekels, health 1/8 and water 0.
**It did not reach Hattusa, Rhodes, Knossos, Pylos, Mycenae or a curtain.** The reason is the work
period, not the build: the last screens offered work and a next leg, and nothing there refused a
press. `01-p1-curious-opening.md` is now this run, step by step.

Two faults limit what its tail can say. The build did not draw its plates in that sitting: a scene
image was `loading="lazy"` with no height until its file arrived, so it computed to 1.6 px and was
never fetched (G34). No image in the tail was judged at size for that reason. G34 is now fixed in
`src/ui/ArtPlate.tsx` and proven from a cold load — the prologue plate lays out at 682 × 272 — but the
sitting's plates were met before the fix, so their rows stay unjudged until a walk runs with it.
And the stepper that pressed one control per step hit a duplicated panel at the road watch: a press
by element reference did nothing while a press by screen position advanced the encounter. That is
G32, filed as a finding, and it also means the run was driven by screen position from that point.

Nine findings exist only because of this run: G25 (the archive answers no aim), G26 (the empty
waterskin beside five days of water), G27 (a sea leg repeats the last one's opening), G28 (the inn has
no bed), G29 (a choice about "the morning she named"), G30 (the landfall's only exit), G31 (Amnit
refuses the goods in hand), G32 (the road watch's duplicate panel and its fight verbs) and G33 (a leg
that strands the player with no purse and no water). They are routed in `07-issues.md`.

## 3. Departures from the approved plan

1. **A supplementary session.** Five people could not reach Byblos, Kadesh, Hattusa, Rhodes, Knossos,
   Pylos and Carchemish, so one supplementary walk (Tomas, caravan master) took them. It is not a
   sixth persona: its observations are folded into coverage and the act reading, and its verdicts are
   not counted among the five.
2. **Reading as well as playing.** On two occasions a persona read the scene's text from the page and
   the plate from the ledger entry rather than from a screenshot: the prologue's first two pages
   (P1), and the plates the act never re-showed after a jump. Every image row in `09-image-log.md`
   says how it was judged.

## 4. The harness, and its own defects

These are recorded so that a later reader does not mistake them for product findings.

- **The synthetic click on the title's buttons failed intermittently.** A click by accessibility `uid`
  returned success but did nothing; the same click by role locator worked. This is the behaviour the
  2026-12-09 and 2026-12-13 passes also recorded for map marks. It is filed as **unconfirmed**
  (G14) because four players met it and a keyboard press worked, which is a mixed result, not a
  reproduction.
- **The page reloaded to the title twice** during P3's and P4's sessions, and once during P1's. The
  cause was not visible in the console (only Vite HMR lines). Continue restored the save each time.
  This is why P1's run has two stretches.
- **The tree was being written while the pass ran.** Vite logged repeated hot updates to
  `src/ui/**`. The content under test did not change in the played files, but a state that changed
  under a player is a limit, not a clean build.
- **`pnpm playtest:build` fails at HEAD**: "Checkpoint `sibtu-settled` asks for 10 steps, but
  `m9-arc-sibtu-settled` has only 9." The 46 saves in `public/playtests/` predate the failure and were
  used as they are. G20 files it; the checkpoint states were not regenerated, so a save may not match
  the content of the day it was built.
- **Checkpoint loads land on the title.** The page promises the moment; the app shows the menu. Every
  session that used a checkpoint pressed Continue afterwards, which works.
- **Long page scripts time out** after about ten seconds when a script clicks and waits repeatedly.
  Sessions advanced in short loops and two were cut off mid-scene, leaving the game in a coherent
  place.
- **Advancing prose.** Some steps advanced several beats in one scripted loop (the prologue, the
  curtain, the crossing). The text of each beat was returned and read in order; a human would have
  pressed Continue at the same pace. This is recorded because "every step" in the plan means every
  screen, and the _press_ was sometimes batched.

## 5. What this pass cannot say

- **Nothing about Acts II–V.** They are not playable content in this build.
- **Nothing about widths other than 1280.** No 768, 360 or 3840 pass was made; the reports' size
  complaints are at 1280 only.
- **Nothing about sound.** The sessions ran with sound on by default and no one judged it.
- **Nothing about accessibility.** Keyboard traversal was used only to confirm that the map marks
  open on Enter; no screen-reader pass was made.
- **Nothing about save integrity** beyond P5's one close-and-reopen, which held.
- **Nothing about the plates the act never showed**, which is most of the 331 in the ledger.
- **Nothing about "players will".** Each report is what one stated person met. Six people are not a
  population, and none of them is a human.

## 6. Temporary files

Screenshots were taken in the browser panel and inspected there; none was written into the
repository. No scratch script remains. The only new files are the eleven in this folder, the
milestone `M9q` that now owns the repairs, the README entry and the WORKLOG line.
