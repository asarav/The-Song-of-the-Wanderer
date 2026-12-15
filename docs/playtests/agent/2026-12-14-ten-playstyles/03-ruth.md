# Session 03 — Ruth, care worker, 2026-12-14

- **Persona:** care worker; keeps promises, helps strangers.
- **Build:** `d3577ab` (dirty tree) · **Seed:** `slice-sibtu-paid-001` · **Start checkpoint:**
  `sibtu-offer` — card: "Sibtu's first conversation is open; choose the work-and-cloth branch."
  It opens on Ugarit, **month 4 · day 1 (day 90 of the year), 117 shekels**, with Sibtu at the
  loom waiting for an answer. Card and save agree.
- **Mechanism:** browser — headless Chrome over CDP, **real pointer input** at the control's
  screen centre, and `Continue` for the scene's exit card.
- **Session type:** agent session
- **Presses:** 7 — `Continue`, four answers, `Journal`, the thread — with the screens read
  between them.

## Story of the session

Sibtu is at the loom with the shuttle in her hand and opens with a test: sit, if you can sit
without being asked twice. She has three more pairs of hands and no flax, and says that is the
whole of her news. Ruth said she was not from the city, and Sibtu answered with the husband who
stayed inland two months ago: "He is not dead. I would know. I would have been told, and the
person who told me would have enjoyed it." Ruth asked nothing more, and the offer became
tomorrow, "when I have not yet decided to be proud." She answered that she had hands now, not
tomorrow, and Sibtu set the shuttle down and gave her a bundle: sell it at the market, what it
fetches is what she is owed, and do not tell the quarter she gave it away easy. The map note
opened a debt, and the Journal holds it as an open promise with one action, "Settle it with
Sibtu."

## Quoted screens

The opening speech:

> Sibtu speaks · SIBTU · Sibtu is at the loom with the shuttle in her hand. "You are the one
> from the harbor. Sit, if you can sit without being asked twice." · **Continue**

Her news, and the answer set:

> The loom takes up most of the room. Two children are sorting wool by color, badly, and one of
> them is winning the sorting. The smaller one coughs into the fleece and keeps sorting.
> "Three more pairs of hands and no flax to spin," Sibtu says, to the shuttle. "That is the whole
> of my news." · **Ask what she needs done, without making her say it twice.** · …

The deferral, then the reversal:

> "Tomorrow. Ask me tomorrow, when the children are out and I can say it without them hearing."
> She looks at the loom, not at you. "And come in the morning, when I have not yet decided to be
> proud." · She lifts the shuttle, and the conversation is over.

> "Now, then." She sets the shuttle down and lifts a bundle from under the loom. · "Sell it at
> the market. What it fetches is what I am owed, and the rest is yours for the carrying. Do not
> tell the quarter I gave it to you easy."

The map note and the Journal thread:

> Debt opened — you owe Sibtu: Five shekels for Sibtu's cloth, once it is sold. It is in your
> journal.

> JOURNAL · Threads1 · Entries1 · Codex · Conversation4 · 1 ACTIVE · 1 HERE ·
> **Five shekels for Sibtu's cloth, once it is sold** · OPEN · Settle it with Sibtu. ·
> At this place · Sibtu · PROMISE · OPEN · You can answer this here.

## Step log

1. **Step 1 — the loom, day 1, 117 shekels.** Saw: Sibtu waiting, one `Continue`. No reading
   needed — nothing to ask. Pressed `Continue`.
2. **Step 2 — her news.** Saw: the loom, two children sorting wool, one coughing, "three more
   pairs of hands and no flax to spin". Meaning: she needs help and will not ask for it.
   What follows: ask, or answer the personal question. Prediction: a direct question gets a
   deferral. Choice: `You are not from the city.` Objection: the scene offers no "help her"
   answer yet, only conversation. Feeling: the room is small and the work is not being done.
3. **Step 3 — the husband.** Saw: inland, a bad year, a cousin with a roof, the husband who
   stayed to bring the last of it. "He is not dead. I would know." Meaning: the real need is
   news, not cloth. Prediction: pressing for more will be refused gently. Choice:
   `Ask nothing more.` Learned: the game lets the player stop asking.
4. **Step 4 — tomorrow.** Saw: "Ask me tomorrow, when the children are out… and come in the
   morning, when I have not yet decided to be proud." Meaning: the offer is real and deferred.
   Choice: `Say you have hands now, not tomorrow.` Objection: this reads as pushing a woman who
   asked for time — and it works.
5. **Step 5 — the bundle.** Saw: "Now, then." The bundle, the instruction to sell it, and the
   warning not to tell the quarter. Meaning: I am carrying her debt as goods. Meters: purse 117,
   unchanged. Choice: `Take the bundle and say you will sell it.` Learned: the promise is five
   shekels, fixed, once it is sold.
6. **Step 6 — the map note.** Saw: `Debt opened — you owe Sibtu: Five shekels for Sibtu's cloth,
once it is sold. It is in your journal.` No reading needed — nothing to ask.
7. **Step 7 — the Journal.** Saw: `Threads1`, one ACTIVE, one HERE, `PROMISE · OPEN`,
   `Settle it with Sibtu.`, `At this place · Sibtu`, `You can answer this here.` Meaning: the
   promise is tracked, and it can be settled where she is.

## Friction

| Where   | What the player was trying to do | What cost time or confidence                                                                                                                |
| ------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Loom    | Offer help                       | The first answer set has no "help" verb; help arrives only through the conversation                                                         |
| Bundle  | Sell the cloth                   | The cloth is not in the market's sell table (all rows show carried 0), so the "sell it at the market" instruction has no visible action yet |
| Journal | Settle the promise               | The thread says "You can answer this here"; the action was not pressed in this session                                                      |

## Bugs

**None claimed.** An earlier pass recorded this checkpoint as opening nothing; that was a
harness fault (the check looked for a choice button or a day-pass, and this scene opens on a
single `Continue`). It is withdrawn in `12-findings.md`.

## Outcome counters

- Purse 117, unchanged. Days 0. Scenes 1. Promises 1 open (`PROMISE · OPEN`), at the point
  this session stopped.
- Standing, deeds, health and deaths: **not observed** — the Journal does not print honor.
- Where it stopped: the Journal thread for Sibtu's cloth, with the promise open.

## Verdict

The care worker's playstyle **works and is the strongest scene of the pass**: a refusal is
gentle, the deferral is offered honestly, pressing past it changes the outcome, and the promise
is recorded with a place and an action. The sale and the settle that follow are played in
`13-open-items.md` §1.

## Follow-up

The sale of the cloth, and the settle that closes the promise, were played in a later run on
the same build. Record: `13-open-items.md` §1.
