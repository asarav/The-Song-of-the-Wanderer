---
status: draft
---

# Balance v1 — the slice's numbers

This note records the thresholds `pnpm balance:audit` uses. They are play targets for the
current slice, not historical claims and not universal rules for later regions.

## Thresholds

| Measure                         | Threshold    | Why                                                                                    |
| ------------------------------- | ------------ | -------------------------------------------------------------------------------------- |
| Route cost per day              | ≤ 5 silver   | A crossing or road should not eat a small trader's whole margin before the first sale. |
| Contract profit per day         | ≥ 0.5 silver | A contract that pays less than a day's food is not worth the acceptance click.         |
| Days to conversational Akkadian | ≤ 120        | A player who invests in language should reach the useful tier inside one act.          |

Route cost is `baseCost / days` for the cheapest authored mode on the route. Contract
profit is the reward minus any authored cost, divided by the days between acceptance and
the due day. Language exposure is the authored learning pace from the slice's study
actions; it is not a live simulation.

## Current slice

- The Cyprus crossing's modes sit between 1.4 and 2 silver a day; the palace errand is a
  token fare and deliberately below the band.
- The inland road to Emar costs 0.63 to 0.83 silver a day, with the caravan at 0.83.
- Contract rewards currently clear 0.5 silver a day; no template is at or below zero.
- Conversational Akkadian is reachable inside 120 days through the existing lessons.

## Reading the report

`pnpm balance:audit` prints a table and a watch list. A watch finding is not a test
failure by itself: it names a number to inspect against the scene's intent. The slice
currently reports none. Later regions may justify different thresholds; change this note
and the constants together, with the reason in `WORKLOG.md`.
