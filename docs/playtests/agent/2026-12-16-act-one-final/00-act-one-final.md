# Act I final browser pass — 2026-12-16

**Session type: agent session (not human evidence).**

**Tree:** local `main` from `7ae7e98` plus the 2026-12-16 Act I gap repair, copy/transition
pass and final playtest work.
**Seed:** `act-one-final-2026-12-16` for the main run; named seeds per scene for the
people, pressure and UI runs.
**Main run:** default Wanderer from Ugarit, day 0, 37 shekels, health 8. It ends at
`dest.mycena` on day 328 (month 11, day 29), 25 shekels, health 4, with
`act1.curtain`, `act1.ending.people`, `act1.ambush.road` and `act1.lion.road` all set.
The bag promise `promise.act1.bag` is settled on day 318.
**Widths:** 360×800, 768×800 and 1280×800.
**Captures:** `captures/` (title, all 23 main-run phases, ending card, 18 people/arcs
screens, 15 mid-scene people screens, pressure run, UI/night/evening and enlarged text).
**Logs:** `logs/full-run.json`, `logs/people-arcs.json`, `logs/low-purse.json`,
`logs/ui-pass.json`.

## What was run

The real app was served by Vite and driven in headless Chrome through the real store and
real content index. Every capture was taken from the real DOM at the stated width.

1. **Full fifteen-destination main-thread run.** Fresh default Wanderer, every destination
   visited through the real map/road flow, the dying-man thread carried from Ugarit, the
   bag taken to Mycenae, and the Act I curtain reached. The phase list is:
   `opening > dying-man > arrive-dest.aleppo > arrive-dest.emar >
arrive-dest.carchemish > arrive-dest.hattusa > arrive-dest.tarsus >
arrive-dest.ugarit > arrive-dest.cyprus > arrive-dest.byblos >
arrive-dest.kadesh > arrive-dest.hattusa > arrive-dest.wilusa >
arrive-dest.miletus > arrive-dest.rhodes > arrive-dest.knossos >
arrive-dest.pylos > arrive-dest.mycena > mycena-door > mycena-borrowed-life >
mycena-season > mycena-naming > mycena-curtain`.
   All 15 destinations are in `knownDestinations` and were visited. The road ambush and
   the lion road event both fired on the way. After the final scene the Act I complete
   card showed real counts: month 11 day 29, 25 shekels, 2 threads closed or failed.
2. **People, arcs and copy run.** 18 checks: Sibtu cloth, Ada bench, Belet, Kinyras, Amnit,
   Byblos cedar debt, Kadesh oath, Emar count, Hannu gate, Carchemish register, Carchemish
   ferry, Tarsus tin, Miletus spring, Wilusa oath, Aleppo wool, Kore, Echephron and
   Klymenos. A mid-scene capture was taken for each of the 15 authored scenarios, plus the
   closing-step capture for each.
3. **Low-purse / pressure run.** 13 steps: work on an empty purse, answer the night watch,
   buy food and water, cross the market place card, rest at the inn (and answer the gate
   queue), steal from the market stall, enter the Aleppo cave and mine it, open and finish
   a forced road ambush, leave the conflict, and save/resume mid-scene at Sibtu.
4. **UI and night/evening pass.** Pylos day pass with the temple and evening storylets in
   the day note, map place card, journal, harbour place card, and enlarged text at all
   three widths. Layout probes recorded `scrollWidth`, off-viewport controls and the day
   note rectangle at each width.

## Fixes made before and during this pass

1. **Ada's smithy question was stale.** The hub choice now asks what the bench needs this
   morning. `src/content/act-one-copy.test.ts` checks that the Ada counsel ask and the hub
   question agree and do not name a morning before Ada names one.
2. **Sibtu's stale counsel line after settlement.** `CounselSchema` now has an optional
   `when` condition. `deriveScene` hides the counsel answer when the condition is unmet,
   and the counsel choice handler rejects a stale press. Sibtu's counsel is gated on
   `sibtu.cloth-settled`. Tests cover a met condition, an unmet condition, a rejected
   press, and both `after-cloth` / `after-cloth-kept` after settlement.
3. **Storylet prose never reached the screen.** Scene-less storylets now carry their
   authored `title` and `description` into the day/evening note. The note stays until
   dismissed or until the next command, so there is no flash. Scene storylets are not
   duplicated. A title-only storylet renders no blank line. Engine/store and rendered UI
   tests cover Pylos's temple and evening storylets.
4. **The day note was clipped and dark-on-dark.** It was left-anchored at 50% of the
   viewport without a horizontal translate, and its inherited text colour was the dark
   `--parchment` value on the night background. It is now centred, responsive, scrollable
   when tall, above the map HUD, and uses the light `--cream` text. The storylet
   descriptions are readable at 360, 768 and 1280.
5. **Outcome toasts were dark-on-dark or hidden behind the scene stage.** `.feedback` now
   uses the light `--cream` text in the atlas and scene views, and the scene toast sits at
   `z-index: 120` above the stage. The same contrast fix was applied to the map reveal
   banner and the skip link.
6. **The Act I naming close had no authored reply.** Both `go-down-to-the-harbor` endings
   in `dlg.act1.naming` now give a plain closing line instead of the generic
   "You end the conversation."
7. **Enlarged text clipped the Settings tab at 360.** Under the narrow breakpoint the top
   navigation now wraps instead of forcing one row. The enlarged-text probe at 360 shows
   no off-viewport controls and no horizontal overflow.
8. **Pressure-run pending scenes.** The runner now answers the night-watch and gate-queue
   scenes before the next day action. The run confirms visible costs and rewards: work
   shows pay and health in the sticky note, theft shows the 3-shekel payoff, the cave mine
   shows the 3-shekel payoff, and the road conflict can be started and brought to a
   peaceful end before leaving it.

## Checks and results

- Focused tests: `pnpm -s vitest run src/content/act-one-copy.test.ts
src/engine/narrative/dialogue.test.ts src/store/gameStore.test.ts
src/ui/App.render.test.tsx` — 4 files, 112 tests passed.
- Live UI probes: all widths report `overflowX: false` and no off-viewport controls,
  including the 360 enlarged-text case. The day note rectangle is inside the viewport at
  360, 768 and 1280.
- Full gate, docs, format, art and escort checks: recorded in the handoff entry in
  `docs/WORKLOG.md`.
- G37 evidence re-run: `pnpm -s vitest run src/content/arrival-openings.test.ts`.
- Escort fast path re-run: `pnpm escort:gate:fast`.

## Limits

- This is agent evidence, not human evidence. The human Act I play session, copy read,
  art sign-off, local-water art and audio owner sign-off stay open.
- The main run uses the deterministic store and the real app at the real widths; it is not
  a hand-driven human session. The full gate and UI flow test remain the regression net.
- The people/arcs captures read the first beat of most authored scenes. Not every choice
  branch in those chains was captured. `pnpm ui:tour` covers every authored dialogue beat
  and choice at four widths.
- No new art repaint ran in this pass. The 35 city/Knossos/Sibtu plates with named
  residuals keep their recorded status.
- Many terminal choices still use the engine's generic "You end the conversation." closing
  reply when the choice has no authored `outcome`. The terminal choices changed for the
  Act I naming close now show a specific reply. The generic reply is unchanged elsewhere.
