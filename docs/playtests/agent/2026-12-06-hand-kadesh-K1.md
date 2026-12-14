# Hand run — Kadesh (seed `phase3-emar-11`, run K1: not reached)

**Session type: agent session (not human evidence).**
**Seed:** `phase3-emar-11` · **Run:** K1 (same session as G1/E1/B1) · **Difficulty:** gentle
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd…`, Chrome 1280×800,
`http://127.0.0.1:5175`.

## What the run did

Same session as the Emar attempt. The one thing that mattered for Kadesh: the chart's **Roads
you know** panel reported **"You know of no crossings yet. A master at the harbor keeps the
passage lists"**, and the _Go down to the harbor_ control on that panel did not open the harbor
page. No passage could be booked, so the first leg of the Kadesh chain never began.

> **Superseded by E2 (`2026-12-06-hand-emar-E2.md`).** The harbour page opens from the harbour
> **mark** (_Speak_ → Tiro), and Tiro grants `route.ugarit-cyprus` and `route.ugarit-emar`
> (`unlockRoute`, `src/engine/dsl/effects.ts:1037-1042`). Kadesh stays `cost` because it is three
> legs out, not because a control was broken.

## The Kadesh chain, read from the content (not claimed as played)

- `route.ugarit-cyprus` → `route.cyprus-byblos` → `route.byblos-kadesh` (three legs, two
  crossings of waiting and one inland road).
- `arc.kadesh.oath/resolve` is gated on **`teshub.met`** at Kadesh; the arc has a settled and a
  refused cut, neither of which any checkpoint reaches.
- `contract.kadesh.grain-ford` is issued at Kadesh — the cheapest node to cross there.

## Row classes from this run

| Branch                                | Class                 | Reason from the UI                                                   |
| ------------------------------------- | --------------------- | -------------------------------------------------------------------- |
| `route.byblos-kadesh`                 | **cost**              | three legs out; the first leg could not be booked (empty Roads list) |
| `arc.kadesh.oath/resolve`             | **cost**              | needs `teshub.met` at Kadesh                                         |
| `arc.kadesh.oath/settled`, `/refused` | **cost**              | behind `/resolve`                                                    |
| `contract.kadesh.grain-ford`          | **cost**              | issuer at Kadesh                                                     |
| `route.kadesh-hattusa`                | **no path this pass** | fourth leg; outside anything this run could reach                    |

## What it would take

Two crossings (Ugarit → Cyprus, Cyprus → Byblos) plus the inland road to Kadesh, roughly 25–35
minutes of day passes, once the harbor page opens and the roads are learned. It is a distance
problem plus this session's harbor-page blocker, not missing content: the Kadesh arc, contract
and route all exist in the pack.
