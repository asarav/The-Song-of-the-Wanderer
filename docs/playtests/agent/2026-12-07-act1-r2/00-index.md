# Act I playtest, round 2 — index and method

**Session type: agent session (not human evidence).** Everything in this folder was played by an
agent driving the real browser, not by a person. It is evidence about the build, not about how a
human feels playing it.

- **Date of play:** 2026-12-07.
- **HEAD:** `d925ac3`. The served code is the **dirty working tree**, not HEAD.
- **Tree fingerprint at the start of the pass:** `03c8d33335d0a51b125bf284580c587f2a4a22c2`,
  122 dirty paths under `src/`, `src/content/` and `tools/`.
- **Tree fingerprint at the end of the pass:** `1623229df47cdbacb888810cc66e4cfa8a086fdd`,
  237 dirty paths. The tree **changed while I was playing** (a concurrent workstream kept editing
  `src/ui/App.tsx`, `src/ui/reading.tsx`, `src/ui/JournalScreen.tsx` and `src/ui/backdrop.tsx`;
  Vite reported hot updates for all four during the sessions). Findings are dated to the session
  that saw them and are not claimed for HEAD.
- **Dev server:** `pnpm exec vite --port 5178 --host 127.0.0.1 --strictPort`, real Chromium in the
  Desktop preview panel, 1280×800 for play and a 768×800 measurement pass. No headless browser, no
  jsdom, no synthetic engine runs.
- **Typecheck before play:** `pnpm exec tsc --noEmit` **fails** (exit 2) on `tools/art-ownership.ts`
  (four errors from line 829) and `tools/guardrail-audit.ts:29` (`artOwnership` declared, never
  read). Not mine to fix and not caused by this pass; play continued on the dev server, which
  serves fine.

## Seeds

Grep-verified unused before the runs, with the command recorded:

```
grep -rn "fig-and-flax-71\|tamarisk-and-tin-83\|salt-marsh-94\|reed-and-copper-67" src docs tools | wc -l
→ 0
```

| Seed                  | Difficulty | Used for                                                                              | Status                                                                                                    |
| --------------------- | ---------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `fig-and-flax-71`     | gentle     | S1/S2/S4 — cold start, Ugarit, Cyprus, Byblos, Kadesh                                 | played, days 1–23                                                                                         |
| `salt-marsh-94`       | perilous   | S5 — opening and one crossing                                                         | played, days 1–5                                                                                          |
| `tamarisk-and-tin-83` | gentle     | S3 run A — Emar, credit taken first (the errand is then lost)                         | played, days 1–16                                                                                         |
| `emar-feast-59`       | gentle     | S3 run B — Emar, errand taken before any credit: contract accepted, completed, closed | played, days 1–15 (plus abandoned attempt B0, which booked Tiro's passage first and lost the inland road) |
| `reed-and-copper-67`  | —          | blind cold-start pass                                                                 | **not played**                                                                                            |

## Sessions in this folder

| File                      | Session | What it holds                                                                                                                                                                                                                                                                                                                                                |
| ------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `01-cold-start.md`        | S1      | Title, prologue length, new-journey form at 1280×800, difficulty cards, gate, harbour, Tiro, Roads, first booking, first crossing                                                                                                                                                                                                                            |
| `02-ugarit-cyprus.md`     | S2      | Cyprus arrival, the room, rest, market buy/sell, Kinyras, Journal (all tabs, filters, search, thread select, Show on map), People, Caravan, Byblos, Kadesh booking                                                                                                                                                                                           |
| `03-emar.md`              | S3      | The elders' caravan and the road deck, the feast-measure contract **taken and completed for +7** and its exact terms, the temple count **tell** through its closing scene with the latency measured (one day-pass), the wool credit taken and paid, and four closed threads in the Journal — plus the two orderings that hide the errand and the inland road |
| `04-act-spine-curtain.md` | S4      | The authored baseline, the spine Hattusa → Rhodes → Knossos → Pylos → Mycenae, and both curtain endings                                                                                                                                                                                                                                                      |
| `05-perilous.md`          | S5      | Perilous opening and one crossing, against S1                                                                                                                                                                                                                                                                                                                |
| `06-visual-sweep.md`      | S6      | 1280 surfaces, 768 measurement, local quarters, sheets, pacer, audio controls                                                                                                                                                                                                                                                                                |
| `07-findings.md`          | —       | Every note, grouped by the five qualities, plus the Streamline and Nothing-meaningful lists                                                                                                                                                                                                                                                                  |
| `08-validity.md`          | —       | Adjudication, prior-findings table (B1–B26, D1, friction 1–15, visual notes, verdict §3/§10.1–10.4), top ten, what I could not judge                                                                                                                                                                                                                         |

Round-1 files are cited, not rewritten:
`../2026-12-06-act1-multi-session-playtest.md`, `../2026-12-07-act1-experience-verdict.md`,
`../2026-12-06-act1-branch-map.md`, `../2026-12-07-hand-emar-E4.md`, `../2026-12-07-hand-emar-E5.md`.

## The authored baseline (the one synthetic state in this pass)

The honest run could not fund the eastern spine (68 shekels at Kadesh after two crossings). Rather
than top up silently, the spine was resumed from the project's own generated state:

- `dist/golden/scenario-m9-act1-kadesh-arrival.json` (produced by `pnpm golden:saves`, 221
  scenarios, 0 problems), envelope `saveVersion 25`, injected into
  `song-of-the-wanderer.autosave.v1` **and** `song-of-the-wanderer.save.v1`.
- Loaded state: **Hattusa, year 1230 BCE month 4 day 14 (calendar day 103), 68 shekels, health 5/8,
  food 4, water 3**, roads `route.kadesh-hattusa` and `route.hattusa-rhodes` known.
- Everything from Hattusa onward in `04-act-spine-curtain.md` is therefore **resumed authored
  state**, not a fresh run. It carries no meeting knowledge for People (Hannu, Tiro and Kinyras are
  absent from that save), which is a property of the baseline, not a game bug — see `08-validity.md`.
- The honest run's own state was backed up in the browser as `sotw.r2.honest-run.v1` and was
  restored for the Journal/People/Caravan checks in `02-ugarit-cyprus.md`.

## Confounds stated up front

1. **I know the content.** I steer by state, skip prose I have read, and I know where the curtain is.
   Where that manufactured flatness — the "book, five Continues, rest, book" loop in
   `04-act-spine-curtain.md` — I say so in the session.
2. **Bulk clicking walks through beats.** A one-sentence beat costs one Continue; a loop that clicks
   Continue four times will read four beats as though they were one screen. Any claim about rhythm
   is therefore about the _authored number of beats_, which I counted, not about felt pace.
3. **Trusted clicks behave oddly in this harness.** `preview_click` (a real mouse click) reported
   success but did nothing on the title screen twice and on "Continue a saved journey" twice; a
   dispatched `click()` worked. That is a harness/timing artefact, not a player-facing bug, and it is
   excluded from findings. Conversely, map marks and the modal `×` required trusted clicks.
4. **The 768 capture came back scaled.** After `preview_resize(768, 800)` the screenshot canvas was
   1536×960 while the DOM reported `innerWidth 768` with no overflow. The 768 judgment in
   `06-visual-sweep.md` therefore rests on measured boxes (`svg 748×409`, key `744` wide, rail 100 px
   tall) plus the composition visible in that capture, not on a pixel-accurate 768 render.
5. **Audio was not heard.** The control, its persisted state and the mute default were exercised; the
   quality of the beds is unavailable to me and is not judged anywhere.
6. **One tree, changing.** The working tree was edited by another workstream during the sessions
   (243 dirty paths at the start of S3 against 122 at the start of the round). Each session header
   repeats the fingerprint at the time it was played.
7. **The tree broke mid-round, then healed.** During the first Emar attempt the dev server returned
   **500** for `/src/ui/art.ts` (`PARSE_ERROR: Unexpected token` at `art.ts:1769:268` — a `.,,`
   inside the bread-seller `alt` string, written by the concurrent workstream) and the app rendered an
   empty `#root`: round 1's B25 with its cause visible, a tree artefact rather than a game defect.
   The workstream's file parsed again before the Emar runs recorded here, so no session in this round
   was played against a broken tree; the blank page is reported in `08` as B25's mechanism only.
