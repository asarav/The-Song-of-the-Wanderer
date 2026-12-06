# M9 agent browser preflight — 2026-12-02

**Status:** complete. **Six rendered passes** are recorded (the first before the fixes below,
five after them), then a **second fixing pass** on the same day reproduced, fixed and
verified the five findings left open. This is agent evidence: it does not tick `M8b-T06`,
`T06b` human acceptance or `T08`.

**Build:** Vite dev server on `http://127.0.0.1:5174/` (5173 was occupied), local Chromium
through the Freebuff preview. `HEAD` was `90ed553` with the M9 working tree uncommitted.

## What was played

### Session 1 — title and first arrival (pre-fix)

Seed `m9-browser-1`, Gentle, Ugarit. Title, pre-game world pages, name/road form, Ugarit
arrival and "Go up the hill to the gate." The post-choice scene was not confirmed before
the tab stopped drawing.

### Session 2 — Ugarit to Cyprus, a complete crossing

Seed `m9-browser-2`, Gentle. Market price talk, gate declaration, grain, Tiro's route
unlock, four passages, booking, boarding refused without grain, the crossing's four scenes
(crew's words, patrol, seep, arrival), Shipti, free play. Two new findings here: the recap
card over Roads (finding 5) and the fare prose (finding 6).

### Session 3 — Byblos, Abiram and the caravan north

Literal `\n\n` in every new destination intro (finding 1); no place in Byblos listed
anyone, so Abiram was unreachable (finding 2). After those fixes: cedar quarter, meeting,
two tallies, the caravan, Kadesh at night.

### Session 4 — Kadesh, the ford hearing, deferral and return

The upper ford, Teshub-milku, the hearing, walk-away, the journal's return address, the
return next day, the spoken settlement.

### Session 5 — fresh game, Perilous road, gate branch and temple

Seed `m9-browser-4`. 24 shekels, 6/8 reserve, gate branch without the cargo, temple, Belet
and the Ninshubur exchange.

### Session 6 — checkpoint load: Cyprus arrival and inn

`cyprus-arrival` after correcting its stale step count (finding 9). Shipti's room: 85 → 82
shekels, reserve 4 → 6, day 6 → 7, night, wake, copper yard, Kinyras.

## Findings

| #   | Severity | Finding                                                                                                                                | Status                                                                                                                                                                          |
| --- | -------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | high     | Seven new destination intros contained literal `\n\n`, so the player read backslashes between sentences.                               | **fixed** — intros repaired; `findLiteralEscapeIssues` (content-lint, tests)                                                                                                    |
| 2   | high     | The seven new destinations cast nobody at a place, so every M9 dialogue was unreachable from the place screens.                        | **fixed** — 29 characters placed; `findUnplacedCastIssues`, now also covering phase-state cast and place casts outside the destination cast                                     |
| 3   | high     | Abiram's confrontation stranded off-screen on the first travel day.                                                                    | **fixed** — `moveCharacter` to Kadesh on the `go` choice, beat waits for `act1.seen.kadesh`, `scenario.m9.abiram.road-present`                                                  |
| 4   | high     | The director marked a beat stranded while its scene was on screen.                                                                     | **fixed** — `markStranded` skips `player-present`; unit test                                                                                                                    |
| 5   | medium   | The "moment closes" recap card sat over the next screen as a full-screen modal and swallowed the player's first click.                 | **fixed** — the card is now a panel in the reading column; navigating clears it; no backdrop, no `aria-modal`                                                                   |
| 6   | low      | A passage's prose quoted its asking fare while the fare row showed the price after the road-fare knack.                                | **fixed** — descriptions no longer quote a fare; `findQuotedFareIssues` (content-lint, tests)                                                                                   |
| 7   | low      | Interpreter line read "1 shekels".                                                                                                     | **fixed** — uses `shekels()`, which pluralises; every place screen is scanned for "1 shekels"                                                                                   |
| 8   | low      | At ~816 px the header rail narrowed to 122 px of text and the date broke mid-phrase.                                                   | **fixed** — rail minimum raised to 11.5 rem (143 px of text at 816 px) and header words wrap; `src/ui/layout.test.ts`                                                           |
| 9   | medium   | The `cyprus-arrival` checkpoint replayed 7 of 12 steps and landed mid-crossing.                                                        | **fixed** — 12 steps; the save opens at `dest.cyprus` with `dlg.cyprus.arrival`                                                                                                 |
| 10  | medium   | Off-screen stranding was only proven for Byblos; another destination's beat could still resolve where the player could never reach it. | **fixed** — `src/content/m9-reachability.test.ts` covers all nine destinations (resident faces talk, three idle days strand no arc), and the cast gate covers every destination |

## Second pass — reproduction, fix, verification

Each finding was seen in the running game before it was changed, and seen fixed in the same
tab after a reload.

**5. Recap card.** With the card up over the Inn screen, `document.elementFromPoint` at the
Travel control returned the card, and a click there did nothing. After the change the card
is `position: static` in the reading column, the hit test at the Travel control returns the
nav, and clicking Travel moved the screen to Maps and cleared the card.

**6. Fare prose.** With `knack.road-fare` held at the Cypriot harbor, Roads showed "The
Byblos packet … fare 6 shekels" directly above "Seven shekels buys a place…". After the
change the card reads "fare 6 shekels" and the prose reads "A place for a traveller and
twenty minas of cargo"; a scan of every service card finds no fare in any description.

**7. Plural.** The upper ford at Kadesh showed "Interpreter: Hittite ↔ Akkadian · 1
shekels". It now shows "1 shekel"; Ahat-milku and Nebet are the two fee-1 interpreters.

**8. Header rail.** At 816 px the rail was 163 px wide, leaving 122 px of text; the date
broke across two lines mid-phrase. No element overflowed (`scrollWidth` equalled
`clientWidth` everywhere), so the "clipped first characters" recorded in the first pass was
the preview client's own badge sitting over the first line, not the stylesheet. The defect
worth fixing was the starvation: at 816 px the text column is now 143 px at Default, 161 px
at Large and 179 px at Largest, with no overflowing paragraph. Not tested in other browsers.

**10. Reachability.** `scenario.m9.abiram.road-present` still drives Byblos → talk → book →
travel → arrival and asserts the confrontation is pending with the arc not stranded. The new
test walks all nine destinations: every resident face a place casts opens a scene when
spoken to, and three idle days at any of them leave no arc stranded. Both pass.

## Guardrails added or extended

- `content-lint` — `findQuotedFareIssues`; `findUnplacedCastIssues` extended to phase-state
  cast and to place casts that are not in the destination cast. Tests for each.
- `content-lint` — literal escapes (earlier pass, unchanged).
- `src/content/m9-reachability.test.ts` — per-destination meeting and stranding proof.
- `src/ui/layout.test.ts` — rail minimum, header wrapping, and no full-screen recap card.
- `src/ui/App.render.test.tsx` — the card renders without `aria-modal` or a backdrop; every
  place screen is scanned for "1 shekels".
- `src/store/gameStore.test.ts` — moving screens clears the closing card.
- `src/content/slice-services.test.ts` — a passage description contains no fare.

## What this proves and what it does not

- Proves the title, the pre-game pages, Ugarit from arrival to free play, the market, the
  harbor, route discovery, booking, a full crossing with four scenes and a gated patrol, the
  Cypriot arrival and inn, Byblos and Abiram's meeting, the Kadesh ford, the hearing's
  deferral, return and settlement, the status surfaces, a checkpoint load, and the five
  fixes above in a real Chromium tab.
- Does not prove prose quality (the human's job), the full travel chain in the browser
  (`scenario.m9.act1-road` covers it headlessly), or layouts in browsers other than this one.

**Renderer note:** the earlier blocker — the page stopped drawing with the Freebuff window
covered — did not recur.
