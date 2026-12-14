# Act I played by six people — index

**Session type: agent sessions (not human evidence).** Nothing in this folder ticks `M4-T01`,
`M4-T02` or `M4-T05`. Six stated personas played the act in the running app and wrote down what
they thought at each step. The B4 "questions at every step" record makes this folder evidence of
how the act reads, not proof of how people play.

- **Played:** 2026-12-13, 10:45–17:48 (local time). Two sittings for P5; one long sitting each for
  the rest.
- **Build:** HEAD `715c32a` (_docs(plan): scope Act II's Levantine ports and the Cargo_) for every
  session. The tree was dirty — 484 changed paths when the pass started, 507 at the end. While the
  reports were being written the working tree was committed as `cdaa372` (_content: quote anything a
  character says, keep narration plain_), which swept up the first four reports (`03`–`05`, `06b`);
  the rest are uncommitted. No session made that commit and no session changed the build.
- **App:** the repo's own Vite dev server, `http://127.0.0.1:5173`, Chromium in an incognito tab per
  session at 1280 × 800 CSS px. No console errors in any session; the Vite log showed repeated HMR
  updates because the tree was being written while the pass ran.
- **Content:** `pack.slice`. Seeds and checkpoint saves are in each report's header.
- **Reports only.** No content, code or art was changed by any session. The defects are filed in
  `07-issues.md`, not patched.

## The five sessions and the supplementary walk

| File                       | Persona                                                                                                                                                                               | Start                                                                                                                                  | What it covers                                                                                                                                                                                                                                                           | Stopped at / notes                                                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `01-p1-curious-opening.md` | **Mira**, 34, museum educator — curious                                                                                                                                               | Title, seed `cedar-and-fig-77`, Wanderer (the second sitting; the first sitting's two checkpoint jumps were removed from the report)   | The whole prologue, the new-journey form, Ugarit's opening, gate, market, archive, scribe and harbour, the Cyprus crossing and landfall, the bag and its letter, Amnit and Ada at Cyprus, Shipti's inn, the cedar-coast crossing, Byblos, and the Orontes road to Kadesh | **Kadesh, day 26** — no curtain. One unbroken run, no checkpoint; stopped because the work period ended, not because the build blocked |
| `02-p2-trader.md`          | **Deniz**, 41, small importer — trader                                                                                                                                                | `cyprus-market`, `ugarit-arrival`, `mycena-before-curtain`                                                                             | Cyprus copper yard and market, Kinyras' counter, Ugarit prices, grain, Yada's alphabet lesson, the Journal, the curtain's road ending                                                                                                                                    | Act I card. Three checkpoint jumps; purse and date are the saves'                                                                      |
| `03-p3-helper.md`          | **Ruth**, 52, care worker — helper                                                                                                                                                    | `sibtu-offer`, `palace-errand`, `belet-settled`, `cyprus-letter`, `curtain-kept`, `mycena-door`                                        | Sibtu's cloth to a paid ending, the market, the well queue, Hannu's night watch, the Cyprus inn, the Mycenae door and the borrowed life, the curtain's kept ending                                                                                                       | Act I card, kept ending. Two forced reloads                                                                                            |
| `04-p4-newcomer.md`        | **Kai**, 19, student — newcomer                                                                                                                                                       | Title, seed `quick-and-dirty-22`, Wanderer                                                                                             | Prologue, form, opening, gate, market and trade table, world map, roads sheet, Tiro, a day pass that fired the dying man, the bag and the letter                                                                                                                         | On the road to Mycenae. Records the quit point and the moment it turned                                                                |
| `05-p5-time-poor.md`       | **Nadia**, 38, lapsed player, 25 minutes                                                                                                                                              | Title, seed `weeknight-19`, Gentle                                                                                                     | Opening, gate, market, Tiro, a booked passage, the Journal, then a resume the next evening and three days of the crossing                                                                                                                                                | On the crossing, day 3, at the oar                                                                                                     |
| `10-spine-after-kadesh.md` | content record, not a session: Kadesh → Hattusa → Rhodes → Knossos → Pylos → Mycenae → the curtain, read from the pack's node ids. Cited by all five reports; adds no persona verdict | Steps 65–81                                                                                                                            |
| `06b-p6-supplementary.md`  | **Tomas**, 47, caravan master — **supplementary session, not a persona**                                                                                                              | `byblos-road-present`, `kadesh-arrival`, `hattusa-arrival`, `rhodes-arrival`, `knossos-arrival`, `road-conflict`, `carchemish-arrival` | Byblos, Kadesh, Hattusa, Rhodes, Knossos, Pylos and the Argolid road, Carchemish and Zida's register                                                                                                                                                                     | Byblos to Carchemish; no leg on foot in one run                                                                                        |

P1–P3 are the repo's canonical personas, so their answers compare with the 2026-12-11 and
2026-12-09 sessions. P4 and P5 exist to answer the two questions the canonical three cannot: is it
clear to a stranger, and is it worth the time. **The fifth session is the study. The sixth is a
supplementary walk, not a persona.** Five people could not reach Byblos, Kadesh, Hattusa, Rhodes,
Knossos, Pylos and Carchemish, so one supplementary session — a man who cares only about roads, days
and fares — took the destinations the five never reached. Its observations are folded into the
coverage columns below and into `06-act-as-a-whole.md`; its verdicts are not counted among the five
and it is never quoted as a player type.

**The continuous anchor is the report.** A later sitting of the same day started a fresh run with no
checkpoint and no batched advance, and `01` is now that run: the title, every prologue screen, the
form, Ugarit, Cyprus, Byblos and the Orontes road. It reached Kadesh on day 26 and stopped there;
`08-validity.md` §2 says why, and what the stop costs the study. **It did not reach a curtain**, and
no part of this folder claims that it did. The four arcs that were named as unfinished are settled in `06-act-as-a-whole.md` §9 (three are authored with both endings and were never reached; `ada` has no arc entity), and the art keys are counted in `09-image-log.md` (27 shown and judged, 282 sealed but never on screen).

## Coverage

Every act-1 leg was walked at least once. "Played" means the persona entered the place and read its
cards and scenes; "seen" means only a map, a card or a checkpoint description.

| Leg        | Played by          | Notes                                                                                                                                                                                       |
| ---------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ugarit     | P1, P2, P3, P4, P5 | The most-tested place in the act: gate, market, harbour, workshop quarter, temple, archive                                                                                                  |
| Cyprus     | P2, P3, P5         | Copper yard, market, inn, landing; Ada's smithy and the palace seal were not entered                                                                                                        |
| Byblos     | P6, unbroken run   | Landing and market read by both; the Kadesh road was known to the save and could not be booked under P6. The cedar-debt arc was not reached, because the run stopped at Byblos to provision |
| Kadesh     | P6, unbroken run   | Upper ford and Teshub-milku's oath, refused (P6); reached by road on day 26 with no purse and no water (unbroken run)                                                                       |
| Hattusa    | P6                 | Gate, roads, the seaward road booked and begun                                                                                                                                              |
| Rhodes     | P6                 | Market provisioning, the Knossos packet booked and sailed                                                                                                                                   |
| Knossos    | P6                 | Palace court read                                                                                                                                                                           |
| Pylos      | P6                 | Bay landing and the Argolid road; the ambush did not fire                                                                                                                                   |
| Carchemish | P6                 | River gate, Zida's register to a close                                                                                                                                                      |
| Emar       | P1                 | The elders' court and the count, settled by the temple's voice                                                                                                                              |
| Mycenae    | P1, P2, P3         | The door, the borrowed life, the curtain, both endings                                                                                                                                      |

| Arc                        | Ending seen                                                          | By                  |
| -------------------------- | -------------------------------------------------------------------- | ------------------- |
| `arc.ugarit.sibtu-house`   | settled (paid)                                                       | P3                  |
| `arc.emar.temple-count`    | settled (told, in her voice)                                         | P1                  |
| `arc.cyprus.kinyras-share` | the counter opened, not resolved                                     | P2                  |
| `arc.kadesh.oath`          | refused                                                              | P6                  |
| `arc.carchemish.register`  | played to a close                                                    | P6                  |
| `arc.ugarit.hannu-gate`    | night watch only, no errand                                          | P3                  |
| `arc.ugarit.belet-votive`  | **not seen** — the checkpoint had no scene on the stage              | P3                  |
| `arc.byblos.cedar-debt`    | **not reached** — Abiram was not present and the road would not draw | P6                  |
| `arc.amnit.ledger`         | settled: two measures paid to Hannu for 18 shekels                   | P1 (continuous run) |
| `arc.cyprus.ada-smithy`    | entered, the island word learned; no ending yet                      | P1 (continuous run) |

## The act in one paragraph

Act I is at its best when a person with work and something to lose makes a small, exact demand:
Hannu counting three shekels twice, Kinyras counting a stack already counted, Yada selling thirty
signs for five shekels and then asking you not to repeat his praise, Bēlessunu wanting eight
measures said in her own voice. It is at its weakest in the bookkeeping around those scenes: a
Journal that lists an errand nobody offered, a market that tells a trader he cannot judge a price, a
road that is known and will not draw, a curtain card that reports "0 threads closed or failed" and
names the next chapter after a milestone. Four of the five players would come back — for the people, and
for a letter that stops mid-line. None of them would come back for the systems, and two would have
stopped before the first choice if they had not been told to keep going.

## Files

- `01`–`05`, `06b` — one report per persona: header, story, the step log (the body), the objection
  table with the change each player asked for, the image table, the seven verdicts.
- `06-act-as-a-whole.md` — the cross-persona reading: the act's shape, what it teaches, where it
  sags, whether the curtain earns the hours, and the changes the players agree on.
- `07-issues.md` — the routing table: one line per finding, the players who met it, and the one
  owner that files it. The repair itself is written in `docs/milestones/M9q-act-one-playtest-repairs.md`,
  the only place a fix is stated, so no finding is written twice.
- `08-validity.md` — what was really played, what was read, the harness's own defects, and what this
  pass cannot say.
- `09-image-log.md` — every plate met once, with the four image questions, checked against the art
  ledger so a plate already logged as residual is cited, not re-filed.
