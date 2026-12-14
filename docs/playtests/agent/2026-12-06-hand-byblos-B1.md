# Hand run — Byblos (seed `phase3-emar-11`, run B1: not reached)

**Session type: agent session (not human evidence).**
**Seed:** `phase3-emar-11` · **Run:** B1 (same session as G1/E1) · **Difficulty:** gentle
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd…`, Chrome 1280×800,
`http://127.0.0.1:5175`.

## What the run did

The same Ugarit session as the Emar attempt: fresh start, aim path taken, gate crossed without
declaring the oil, chart reached, harbor panel opened. The panel offered no passage list —
**"You know of no crossings yet"** — and its _Go down to the harbor_ control did not open the
harbor page, so no boat to Cyprus could be booked, and Byblos sits one crossing beyond Cyprus.

> **Superseded by E2 (`2026-12-06-hand-emar-E2.md`).** The harbour page _does_ open — from the
> harbour **mark**, whose _Speak_ lists Tiro; the synthetic click on the panel button was the
> failure, not the app (`visitPlace`, `src/ui/App.tsx:3491-3498`). Tiro's _I will think on it._
> grants `route.ugarit-cyprus`, so Byblos is now a **two-leg hand run**, not a gate. The class in
> the map is still `cost`, but for distance and purse, not for a broken control.

## The Byblos chain, read from the content (not claimed as played)

- `route.ugarit-cyprus` → `route.cyprus-byblos` (3 days, from 7 shekels as the Roads list shows
  once known) → Byblos.
- `arc.byblos.cedar-debt/resolve` is gated on **`abiram.met` AND `act1.seen.kadesh`**, so Byblos's
  arc cannot resolve before Kadesh has been visited: three regions, two crossings and a return.
- `contract.byblos.cedar-road` is issued at Byblos and would have been the cheaper node to cross
  there.

## Row classes from this run

| Branch                          | Class    | Reason from the UI                                                                               |
| ------------------------------- | -------- | ------------------------------------------------------------------------------------------------ |
| `route.cyprus-byblos`           | **cost** | never reached Cyprus: the Ugarit Roads list is empty at day 1 and the harbor page would not open |
| `arc.byblos.cedar-debt/resolve` | **cost** | needs `abiram.met` **and** `act1.seen.kadesh` — Byblos is behind Cyprus, Kadesh behind Byblos    |
| `contract.byblos.cedar-road`    | **cost** | issuer is at Byblos; not reachable from Ugarit in this session                                   |
| `abiram.met`                    | **cost** | the meeting is the first node at Byblos                                                          |

## What it would take

One session that (a) gets the harbor page to open, (b) books Ugarit → Cyprus (8 shekels, 5 days)
and Cyprus → Byblos (7 shekels, 3 days), then (c) plays the Abiram meeting. The arc's **resolve**
additionally needs the Kadesh visit, so the honest statement is: Byblos's _meeting_ is one run
away; Byblos's _resolution_ is two regions away and was not attempted in this pass.
