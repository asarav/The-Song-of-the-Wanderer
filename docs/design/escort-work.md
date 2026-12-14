---
status: canon
---

# Escort work

**Status:** canon · **Date:** 2026-12-14 · **Decision:** ADR-0103

The wish: a way to earn shekels by seeing a person from one town to another, as a kind of
work that comes round again without becoming a tap the player farms.

## What shipped

- **Sibtu**, Ugarit to Cyprus by sea: the first escort, 20 shekels, eight days, five
  forfeit. One record, one crossing, and no second offer.
- **Three land escorts**, each a person who lives at the destination and has an errand that
  comes round with the season. Each is `repeatable`: acceptance clears the closed row, so
  the job can be signed again and the ledger keeps one row for it.

| Road                 | Person                | Errand                                                     | Pay | Days | Forfeit |
| -------------------- | --------------------- | ---------------------------------------------------------- | --- | ---- | ------- |
| Ugarit to Byblos     | Nebet, temple clerk   | Carries the temple's second tally home before the audit    | 14  | 9    | 4       |
| Byblos to Kadesh     | Teshub-milku, officer | Brings the cedar count back to his ford before the hearing | 16  | 11   | 5       |
| Kadesh to Carchemish | Tiwata, ferry pilot   | Comes home to her raft after arguing the toll at the ford  | 28  | 30   | 8       |

The offers sit with someone who already knows the road: Amnit in Ugarit, Abiram in Byblos,
Ahat-milku at the Kadesh ford. The turn-in is the traveller's own scene at the destination.

## What failing costs

Money, and the person. A failed or abandoned escort charges the forfeit and sets the
traveller to `missing`, so the destination has no one to meet and the offer says so. The
next acceptance is the search that finds them: the engine brings a missing person back to
`alive` and onto the road. The road may hurt them, and the player pays to look.

## The pillar

Pillar 4, _trade gives travel purpose_, and pillar 1, _the journey is the game_. Spec §21
forbids "repetitive grinding": a job may recur, but it is one person with one reason, on a
road whose danger is derived (ADR-0098), and the second acceptance after a loss is a
search, not a purchase. No board, no generator, no repeatable wage in one town: the work
moves with the map.

## What it needs, per escort

- A person who lives at the destination and has a dialogue there.
- A contract definition: `kind: "escort"`, `repeatable: true`, goal, one unconditional
  term, `onAccept` / `onComplete` / `onFail`, provenance.
- An offer node in the origin dialogue, gated on no **open** record, with a lost branch
  gated on the traveller not being alive.
- A manifest entry and a line in `docs/design/contracts.md`.

## Open questions

1. **More roads?** Ugarit to Emar and Carchemish to Hattusa are the next land legs. Each
   needs a person with a reason and a dialogue at the far end.
2. **Should a lost traveller cost more than the forfeit?** Today the search is free; the
   stop at missing is the price.
3. **Should the wage answer road danger?** Today it is authored flat per road.
