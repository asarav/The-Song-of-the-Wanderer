# Findings — every note from round 2, by quality

> **Historical snapshot (2026-12-07).** This file records what the build did at the played
> fingerprint. It is not the current status. The eight findings left open after the top-ten
> pass — N10, N12, N15, N17, N42, N48, N50 and N51 — were fixed or retired on 2026-12-08;
> see `docs/playtests/act1-r2-remediation-reaudit-2026-12-08.md`. Read "still present" below
> as the state at that date, not as an open defect today.

**Session type: agent session (not human evidence).**
Seeds: `fig-and-flax-71` (gentle, S1/S2/S4), `tamarisk-and-tin-83` and `emar-feast-59` (gentle, S3,
both Emar orderings) and `salt-marsh-94` (perilous, S5); the spine from S4 on was resumed from the authored
`scenario-m9-act1-kadesh-arrival` baseline. Each item names the session that saw it
(S1 `01`, S2 `02`, S3 `03`, S4 `04`, S5 `05`, S6 `06`). Verdicts are in `08-validity.md`; this file is the
raw list in the rubric's five qualities, plus the two explicit lists the plan asked for.

Ids are stable: **N** = note, **St** = streamline. Round-1 ids (B1–B26, friction 1–15, D1) are used
only in `08-validity.md`.

---

## Clear — could I say what I was doing, why, what changed, what it cost?

- **N1 An inland city cannot start a journey from its own chart.** At Hattusa all four marks (citadel
  gate, lower market, tablet house, temple court) offer _Speak_ and, at the market, _Trade_; **not
  one offers _Choose a road on the map_**. The only way on is the world chart — a control the player
  has no reason to look for while standing in a city. (S4)
- **N2 The own-pace "Take passage" button is inert on any route that also has scheduled services.**
  Kadesh (S2) and Hattusa→Rhodes (S4): the button is enabled, labelled "DEFAULT", and does nothing
  when clicked. The reducer rejects the travel ("Take a place aboard before you travel.") and the
  store discards the rejection, so the click is silent. (S2, S4)
- **N3 "Board the boat" on land roads.** Hattusa→Rhodes (a road, HIGH RISK), Kadesh caravan,
  Pylos→Mycenae caravan all board with a button that says **Board the boat**. (S2, S4)
- **N4 The wrong operator on a Greek road.** Pylos→Mycenae's scheduled passage is operated by
  **"THE COURT AT CARCHEMISH"** — a Hittite viceroy's court in Syria running an Argolid caravan. The
  same name runs the Hattusa→Rhodes carrier and the Kadesh caravan. (S4)
- **N5 The map key is the same eight Ugarit shapes at every port.** Cyprus, Byblos, Kadesh, Hattusa
  and Mycenae all print "Market canopy · harbor mole · palace tower · temple pair · archive shelves ·
  workshop chimney · high-city terraces · quarter cluster" beneath charts that have four marks. (S2,
  S4, S6)
- **N6 Two different distances for one road.** The world card says "**1 days from Hattusa**" for
  Rhodes; the Roads sheet for the same pair says "16 days at your own pace". (S4)
- **N7 "Rest three days" is free, full-heals and costs no provisions.** Cyprus day 5: health 3 → 8 for
  nothing. Pylos 126→129: 3 → 8. Kadesh 20→23: 3 → 8. There is no price, no food, no water and no
  risk. (S2, S4)
- **N8 Grain bought at market does not restore a Food day.** Cyprus: 2 copper + 1 grain for 20
  shekels, Food stayed at 4. (S2)
- **N9 No port reached offers a way to buy food or water.** Six ports, three crossing departures, and
  the only supply changes in the act came from two road scenes (`road-water` +3, `road-people` −1).
  A traveller can finish at 29 shekels with Water 0 and nothing to spend on it. (S2, S4)
- **N10 The Journal records almost nothing.** At the end of the spine (8 ports, 137 days): **2
  entries** — "The next road" (the curtain) and "A night at anchor". The honest run had 4 by day 23.
  No entry for Byblos, Rhodes, Knossos or Pylos. (S2, S4)
- **N11 The Conversation tab is deliberately ephemeral.** Its own copy: "It clears when you leave the
  page and is not kept in your saved journey." Read the scene you just played and navigate away, and
  it is gone. (S4, S6)
- **N12 Arrivals are silent.** Rhodes, Knossos and Pylos land the player on the world chart with no
  scene, no line and no orientation. Ugarit, Cyprus, Byblos and Mycenae do speak. (S4)
- **N13 The act ends without saying so.** The curtain closes through the _THE MOMENT CLOSES_ band
  ("Now: Mycenae") and returns to an ordinary map. Nothing says Act I is complete; Mycenae offers no
  road out; the next act does not exist. A player cannot distinguish "finished" from "stuck". (S4)
- **N14 The curtain recounts a journey the player may not have made.** The recap names **Emar** in
  every run; ending A names "the harbor clerk who trusted you with a letter, the smith whose copper
  share is still not settled, **the woman in Emar** who set her tablet face down". This save had no
  letter, no copper share and no Emar. (S4)
- **N15 Water reaches 0 mid-leg with no event.** Perilous leg: water 5 → 1 at boarding, 0 before
  arrival, no thirst line, no `aff.thirst`, no damage. The THIRSTY chip appears on the map, not in
  the scene. (S5)
- **N16 "fares from 1 shekel" points into a closed drawer.** The Cyprus Roads header quotes the
  cheapest fare, which belongs to _The port's errand_ inside the collapsed **Other passages (2)** —
  a passage that is disabled for this cargo ("Your cargo is too heavy; it takes 4 minas"). (S5)
- **N17 The gate's 3 shekels buys nothing over saying nothing.** Gentle: declare, −3. Perilous: say
  nothing, ±0, and Hannu's line is _better_ ("a problem, not a crime"). No search, no fine, no flag
  difference that shows on screen. (S1, S5)
- **N18 A road is learned but its days are not.** Tiro's scene and the Roads row state the fare; the
  passage cards never state their own day count, so "3 days fastest · fares from 8" is the only
  duration on screen and it belongs to a different way of going. (S1, S5)
- **N19 Country arrive/depart state is invisible on the world chart.** _On foot_ / _By boat_ pills sit
  in the toolbar with no label of what they filter; two route labels ("11 days", "13 days") belong to
  neither pill obviously. (S4)
- **N52 Taking the wool credit first hides the feast-measure contract for good.** At Emar the broker's
  first visit offers both "Ask for the measure on credit" and "Ask whether the temple needs a measure
  carried". Taking the credit ends the scene; every later visit opens at the credit node (content
  `entries` on flag `emar.wool-credit`), which has no path back to the errand. Tested both ways: with
  the credit taken first the job never appears again (reward 7, deadline 3 days, unreachable); with no
  credit taken the job is offered, taken, completed for +7 and closed. (S3)
- **N53 The inland road unlocks silently.** Tiro's "What about the road inland?" → "Then I will ask
  about it when the caravan is full." adds `route.ugarit-emar`, and no band, toast or rail line says
  so; only opening the Roads sheet proves it. The Cyprus crossing announces itself the same way it
  did before; this route does not. (S3)
- **N59 The inland road dies to a booking.** Tiro's _I can work aboard, if there is work_ → _Be there
  before the gulls._ sets `tiro.passage`; after that every visit opens at `again-booked` ("…if you are
  ready to sail, you sail"), whose choices never include _What about the road inland?_. The inland road
  can then never be unlocked on that save, and with it Emar. Taking _What will it cost?_ → _I will think
  on it_ instead sets `met.tiro` without booking, so the next visit offers the inland choice. (S3)
- **N57 Closed threads still give orders.** A CLOSED thread's detail panel reads "WHERE IT STANDS —
  Settle it with Bēlessunu" and "LAST CHANGE — Opened … month 1 · day 15": finished rows still tell
  the player to settle them, and the closing date is labelled "Opened". (S3)

## Exciting — peaks, lows, risk, whether a choice can cost anything

- **N20 The best moment in the round is S1's man overboard.** _Take the steering oar… Costs 1 health_,
  and then "The man who went over sits wrapped in a sail, and the crew step around him." Cost, risk,
  outcome in three beats. Reproduced on perilous, where at 2/8 health I refused it. (S1, S5)
- **N21 Second best: Hannu at the gate** — "A man who will not give a name gives me a problem, not a
  crime." (S5)
- **N22 Third: the curtain's prose**, especially ending B's "You have not seen the Nile mouth… That is
  reason enough." (S4)
- **N23 Nothing can be lost.** Over the spine I spent 39 shekels on fares, healed 15 points of health
  for free, and finished at 5/8 with 29 shekels. No road option, no patrol, no debt and no gate ever
  threatened the plan. The only losses were the ones I chose to take. (S4, S5)
- **N24 The road's four "costly" choices mostly cost only health and buy only text.** Pump, oar, rope,
  scoop: each −1 health, and two of them close on "the road goes on the same either way". (S4)
- **N25 Death, failure and rescue are absent.** Nothing in the act can end a run; health 2 at sea is
  survivable indefinitely, and rest is free at every port. (S4, S5)
- **N60 The contract card is the best-organised screen in the build.** "CONTRACT · OPEN — A MEASURE
  FOR THE FEAST — WHAT NEXT 1 × Grain to Emar for Bēlessunu — GIVEN BY Šaggar-abu — RETURN TO Emar ·
  you are here — LAST CHANGE Accepted … day 15. Due … day 18." It states the goal, the giver, the
  place and the date; set against the arc recap it is a different standard of care. It does not state
  the reward or the penalty, though the purse moves by exactly the reward. (S3)
- **N58 Emar's gate and hearing are the best scenes in the round.** "The shekel is not the peace. The
  peace is that the guard does not have to decide what you are."; "A short count is not a theft anyone
  can name. That is what makes it useful."; and the hearing itself — two tablets on a bench, eight
  measures of grain, a clerk's wet stylus. The tell branch has a real stake and a real cost on the
  other side of the choice. (S3)

## Addicting — did I want the next press, and where did the loop stall

- **N26 What pulled:** the day counter; the next port's people (Tiro, Hannu, the woman with the empty
  jar); the two thread rows in the Journal; and the curtain, which I knew was at the end of the road.
- **N27 What stalled:** the loop between ports is _open chart → choose passage → book → board → read
  4–5 scenes → rest three days → arrive silently → repeat_. Four times in a row with the same scenes.
  (S4)
- **N28 The Journal is the only screen that made me want to go somewhere**: "The gate errand / Return
  to Ugarit · Hannu" is a reason to spend eleven days going west. Then the eleven days are five
  repeated scenes. (S2, S4)
- **N29 The market's gain column is the one number that made trading feel like trading** ("+18 on 2
  carried · no purchase cost"). It is also the only screen whose arithmetic I trusted. (S2)

## Frictionless — dead ends, misreads, duplicate controls, depth to book, repeated confirmation

- **N30 Booking is deep and then redundant.** Port chart → mark → reading → _Choose a road on the
  map_ → Roads → passage → _Book a place_ → _Board the boat_ (7 controls from the chart), and the
  world chart can do the same in 3 (mark → _Choose a passage_ → _Book a place_). Two different depths
  for one action. (S1, S4)
- **N31 The moment-closes band duplicates the scene and adds a click.** Every scene: last line → band
  repeating it → "Now: <place>" → Continue. (S4, S6)
- **N32 Two close controls and a duplicate card.** × in readings, _Close_ in sheets, and the same
  place text rendered twice (modal over the card). (S6)
- **N33 A scene control inside the Journal.** The Codex tab ends with a **Continue** button that
  belongs to the scene pacer; the same button appeared in the map toolbar after the curtain. (S6)
- **N34 The Roads sheet survives day passes.** Open Roads at Kadesh, press _Rest three days_, and the
  sheet is still open with yesterday's figures. (S2)
- **N35 The pacer cannot be skipped.** Five scenes per crossing, one Continue per beat, no skip.
  (S1, S4, S6)
- **N36 The world chart's marks are hard to hit.** At Rhodes the point under the marker's centre was a
  `<summary>` element, so ordinary clicks toggled a disclosure instead of opening the place; a
  dispatched click worked. (S4 — unverified as player-facing, see `08-validity.md`)
- **N37 "Other passages (2)" did not open on a trusted click**; it opened when set open via DOM. (S5
  — unverified.)
- **N38 Portraits are 36–70 px** in _Who is here_ and in the arrival cards; the design's own rule is
  that a picture takes its column's width. (S1, S5)
- **N54 Unavailable choices disagree about how to be unavailable.** At the market, "Put four shekels
  on the scale" stays enabled after the debt is settled, swallows clicks and never shows its authored
  `unavailableNote` ("The line is four shekels, and it is not yours to pay now."). At the temple, "What
  happens if the count is never entered?" is sometimes a normal enabled choice with no note (when the
  count had already been carried) and sometimes correctly disabled with "You cannot follow where this
  would lead." (a clean visit). The errand's duplicate accept does it right too: "You are already
  carrying this measure." So the pattern is inconsistent rather than absent, which is what makes the
  dead ones read as game-stopping. (S3)
- **N56 The count's closing scene plays twice.** After the tell settles the promise at day 15, the
  same `dlg.emar.temple-count.settled` is pending again at day 16 with only _Leave the court._; the
  player has to dismiss a scene whose outcome already happened. (S3)

## Visually appealing — strongest and weakest frames

- **N39 Strongest:** the title; the Journal screen; the Mycenae chart; the curtain's lion-gate plate.
- **N40 The ten quarters are one drawing with ten label sets.** Same octagonal wall, ring road, gates,
  compass, fields and key; only the labels and lit buildings change. (S6)
- **N41 The "you are here" ring is oversized and sits on the label band** at every quarter; labels
  collide with each other, with their marks and with the compass (eight ports listed in `06`). (S6)
- **N42 The world chart reads as a failed render:** a strong diagonal hatch over known and unknown
  ground alike, gigantically outlined labels ("you are here", "Rhodes / port", "The wild country"),
  "The Aegean" clipped at the corner. (S4, S6)
- **N43 The scene reader leaves a wide empty band:** a ~200–440 px picture inside a 1,225 px plate,
  with 500 px of dead space above the choices on the Shipti scene. (S6)
- **N55 The drop cap eats the leading space, at first paint.** Emar's temple reads "**Asmall**
  mudbrick temple…" and the elders' court "**Ashaded** court…" when the description first paints; the
  same court reads "A shaded court" a moment later, and the DOM text always keeps the space. Seen three
  times, always on the first paint. Round 1's B20 was therefore a real fault, not a screenshot
  artefact. (S3)
- **N44 At 768 nothing overflows** (`scrollWidth 768`) and the rail becomes a 100 px horizontal strip
  (an improvement on round 1's 234 px five-row block) — but the key legend drops to ~6 px and the
  Journal's entry column narrows under its illustration. (S6)

## Nothing meaningful — options, rows, values or scenes that change nothing or cannot be read

- **N45 `dlg.road.cargo` tells you it does not matter.** Both branches close on "The sacks are tied
  again, or the cart is left where it is. **The road goes on the same either way.**" The
  _Kneel and scoop… Costs 1 health_ branch charges the health and changes nothing else. (S2, S4)
- **N46 `dlg.road.water` gives four different water scenes one closer.** The spring, the man who
  knows about rain, the ford and their branches all end "The water is behind you, or it is not. The
  road keeps its own count of the day." (S4)
- **N47 "Ask him how he knows about the rain" produces no answer** — the choice returns the same
  closer immediately. (S4)
- **N48 Tiro's "I can work aboard" is worth nothing by its own admission**: "It will not pay your
  passage; the fare is still the fare." (S5)
- **N49 The paid room at Cyprus is a non-choice** beside a free full heal: _Take the room_ is disabled
  at 3 shekels, and _Rest three days_ heals more for nothing. (S2)
- **N50 Five road scenes recur verbatim across routes.** Wreckage with bales, the light off the port
  side, the headwind, the broken water jar, the calm day and the starving family each appeared on two
  to four different crossings in one act, word for word — including the shared closer "the master
  gives you the place by the steering oar". (S1, S4)
- **N51 The Codex and the Journal's empty states are better written than the roads.** "Nothing is
  open. Ask at the gate or in the market." and "A master at the harbor keeps the passage lists" are
  the clearest sentences in the build. (S2, S5)

---

## Streamline

- **St1** One booking depth, not two: let a port's own chart offer its roads (N1, N30).
- **St2** Drop the moment-closes band's repeat of the last line and let its Continue also dismiss the
  scene (N31).
- **St3** One close control for every overlay (N32).
- **St4** Do not render the place card behind the reading (N32).
- **St5** Keep the scene pacer out of the Journal and the map toolbar (N33).
- **St6** Per-passage day counts on the passage cards, so the Roads header is not needed to answer
  "how long" (N18).
- **St7** Four identically-named "Book a place" buttons should name the passage for assistive tech
  (S1).
- **St8** The prologue is **13 Continue presses** plus the form (counted in S3); the form's _Step
  ashore_ could be the last page's own control instead of a second screen (S1, S3).

## Nothing meaningful (short form)

`road-cargo` both branches · `road-water` shared closer · "Ask him how he knows" · Tiro's work-aboard
offer · the paid room at Cyprus · the gate's 3-shekel declaration · rest-three-days vs any paid
recovery · the eight-shape key at ports that have four shapes · the settled wool repayment · the
promise-gated temple question.
