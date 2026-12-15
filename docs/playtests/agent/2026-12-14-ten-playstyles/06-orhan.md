# Session 06 — Orhan, contract broker, 2026-12-14

- **Persona:** broker; takes every contract, eats one breach to see the penalty — here he
  delivers one instead, to test the whole path.
- **Build:** `d3577ab` (dirty tree) · **Seed:** `slice-contract-grain` checkpoint state
- **Start checkpoint:** `open-contract-grain` — card: "Resumed with the two-measure palace
  contract accepted and not yet delivered." It opens on Ugarit, month 4 · day 1 (day 90),
  **100 shekels**, and People → Record holds the contract. Card and save agree.
- **Mechanism:** browser — headless Chrome over CDP, **real pointer input**.
- **Session type:** agent session
- **Presses:** 12 — market mark, Trade, two `Buy`, two `Close`, harbour mark, `Speak`, the
  offer answer, `Take the silver`, and the ledger attempt.

## Story of the session

The contract was already accepted when the checkpoint opened: two measures of grain for the
palace, issuer Amnit, 18 shekels, due month 4 · day 13, with a penalty clause the player cannot
read. Orhan bought the two measures at the market for 4 shekels each — 100 → 92 — closed the
panel, and walked to the harbour where Hannu keeps the palace's board. Hannu did not know his
face, and said so: the first two answers were refused with a printed reason. The third offer
worked — "I have two measures of grain for the palace" — and Hannu counted the measures twice,
wrote a mark that is not a name, and paid from a drawer: "Two measures for the palace is
complete: 18 shekels." The purse came back to 110. The delivery path works end to end.

## Quoted screens

The ledger, as the checkpoint opens it (People → Record):

> CONTRACTS · **Two measures for the palace** · Amnit · delivery · **open** ·
> 2 × Grain to Ugarit for Hannu. 18 shekels, due Year 1230 BCE · month 4 · day 13. ·
> A penalty clause is written here in a hand you cannot read. · The forfeit is written in a
> hand you cannot read. · **Set it down**

The market, buying the two measures:

> Grain · food · 2 minas each · your hold fits 5 more · 4 shekels · 30 · 2 · **Buy**
> … Bought 1 grain for 4 shekels. · Hold: 8 of 20 minas used.

Hannu at the harbour, with the refusals printed under them:

> Hannu speaks · HANNU · Hannu remembers faces better than names. Yours is familiar and he
> cannot place it, which is worse than being a stranger. … "If you are selling, the market is up
> the hill. If you are complaining, I am the wrong desk." ·
> **I need the palace's ear.** · Hannu does not know your face well enough to ask you for a
> favor. · **I have a seal.** · You have no seal to show him, and he has already looked at your
> hands. · **I have two measures of grain for the palace.** · **Only passing.** ·
> **Has the palace a letter for Cyprus?**

The delivery:

> He counts the measures twice, then writes a mark beside your name that is not a name. "The
> palace has it," he says. "Do not tell Amnit I counted twice. She will say I do not trust her.
> Then I will have to explain that I do not trust anyone." · The silver comes from a drawer, not
> a purse, and he counts that twice too. · **Take the silver.** ·
> Two measures for the palace is complete: 18 shekels.

Header after the handover: `110 shekels`. The scene exit card reads
`THE MOMENT CLOSES · HANNU · Now: Ugarit · open the quarter`.

The ledger, reopened in the same session after the handover:

> PEOPLE · People 2 · Languages 1 · Factions 0 · Record · Amnit · here now · Regard: neutral ·
> Hannu · here now · Regard: neutral

> YOUR OWN ACCOUNT · Undecided. You have not put it into words. That is allowed. ·
> **Honor: An ordinary traveler.** · Road: Wanderer. … · CONDITIONS · Nothing is working on you
> just now. · OBLIGATIONS · Nothing outstanding. · PROMISES AND DEBTS · No promises or debts
> stand open. · **CONTRACTS** · **Two measures for the palace** · Amnit · delivery ·
> **completed** · 2 × Grain to Ugarit for Hannu. 18 shekels, **paid Year 1230 BCE · month 4 ·
> day 1**. · A penalty clause is written here in a hand you cannot read. · DEEDS · Nothing yet
> that anyone would remember. · STORIES IN MOTION (0)

## Step log

1. **Step 1 — map, day 1, 100 shekels.** No reading — nothing to ask. Pressed `The market`.
2. **Step 2 — the market card.** Saw: `Trade at the market`, `Work a day here`, Amnit,
   `Speak`, `Take from the stall`. Choice: `Trade at the market`.
3. **Step 3 — buy the first measure.** Saw: the grain row at 4 shekels. Meters: purse
   100 → 96, hold 10 of 20. Choice: `Buy`.
4. **Step 4 — buy the second.** Meters: purse 96 → 92, note `Bought 1 grain for 4 shekels.`
5. **Step 5 — close the market, close the card.** Two `Close` presses: the panel first, then
   the place card. `Close` is the market's button; the card's is the ✕ (`aria-label="Close"`).
6. **Step 6 — the harbour.** Saw: `See the roads you know`, `Work a day on the quay`, Hannu
   and Tiro, and `Take the grain from the quay` under Other work. Meaning: Hannu is the
   palace's servant and the place to hand the measures over. Choice: `Speak` (on Hannu).
7. **Step 7 — refused twice.** Saw: "I need the palace's ear." with its note "Hannu does not
   know your face well enough…", and "I have a seal." with "You have no seal to show him".
   Learned: refusals here are printed, not silent — good.
8. **Step 8 — the offer.** Choice: `I have two measures of grain for the palace.` — the answer
   the hold made possible.
9. **Step 9 — counted twice.** Saw: "He counts the measures twice…", the drawer, and
   `Take the silver.` with `Two measures for the palace is complete: 18 shekels.` Learned: the
   contract checks the goods, pays on the spot, and closes.
10. **Step 10 — the purse.** Header `110 shekels` (92 + 18).
11. **Step 11 — the ledger.** `People`, then `Record`. Saw: `People 2`, Amnit and Hannu both
    `Regard: neutral`, `Honor: An ordinary traveler.`, and the contract row
    `delivery · completed · 18 shekels, paid Year 1230 BCE · month 4 · day 1`. Learned: the
    contract closes in the ledger, and standing does not move for a delivery on time.

## Friction

| Where          | What the player was trying to do | What cost time or confidence                                                                                                                                                             |
| -------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Market         | Close the panel and the card     | Two different close controls: a `Close` button inside the market, then the card's ✕; the first press alone leaves the card open over the map                                             |
| Harbour        | Find the delivery                | It is a `Speak` answer on Hannu, not a place action; the card's `Other work` offers `Take the grain from the quay`, which is the opposite act                                            |
| After delivery | Read the closed contract         | The scene-exit card (`THE MOMENT CLOSES`) changes the layout; a press aimed before it settles lands on nothing. Once the card is on screen, `People` → `Record` opens and reads normally |

## Bugs

None claimed. The earlier "ledger did not reopen" was a harness timing fault against the
scene-exit card, not a game fault, and is recorded as such in `12-findings.md`.

## Outcome counters

- Purse 100 → 92 (two measures at 4) → 110 (18 paid). Net +10.
- Contracts: 1 open on load, **1 completed**, 0 breached.
- Standing moves: **0 observed** — `Honor: An ordinary traveler.` before and after, Amnit and
  Hannu both `Regard: neutral`, `DEEDS` empty.
- Health lost 0. Days 0. Scenes 1. Refusals 2 (both printed with reasons).
- Where it stopped: the map at Ugarit, after the handover, with the ledger unreadable.

## Verdict

The broker's playstyle **works end to end**: acceptance is in the ledger with issuer, reward,
due day and an unreadable penalty; delivery is a spoken answer that checks the goods; payment
is on the spot and closes the contract. The ledger shows `completed` and `paid` on the same
day, and standing stays where it was.
