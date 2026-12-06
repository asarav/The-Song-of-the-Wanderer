# ADR-0036 — Prices are an ordered authored pipeline

**Status:** accepted · 2026-11-29
**Related:** ADR-0009, ADR-0035, `src/engine/economy/market.ts`,
`docs/DATA_MODEL.md` §12, spec §9.4–§9.5

## Context

A price today multiplies an authored `basePrice` by a destination modifier, then by local
states, the region phase, the season, observances and event consequences, haggling and the
sell share. The order is implicit in one function and the rounding happens once at the end.
M7-T05 needs that order fixed and documented, plus regional production and consumption
profiles with authored bands. The tempting reading is a supply-and-demand simulation, which
the spec rules out and which would duplicate the hand-tuned differences already in each
market.

## Decision

- Prices come from **one ordered pipeline**: base price → destination modifier → local
  state → region phase → season → observance → event consequence → haggling → sell share.
  Factors are labelled and multiplicative; there is one rounding, at the end. T05b extracts
  the order into a function that both the price and its explanation read.
- Regional profiles declare what a region **produces and consumes** and the **band** each
  good should sit in. They do not add a second multiplier: the authored `basePrice` stays
  the source of the number, and a validator checks it inside the band. Scarcity and glut
  arrive through authored phases, states and event consequences, as they already do.
- **Stock is what is on offer today.** Buying does not deplete an authored stock; there is
  no restock simulation. Capacity, travel days and the sell share bound a trade route, and
  an economy audit reports margin per unit, per weight and per day against a ceiling.
- A good may be accepted as a **directional substitute** for another at an authored share of
  the listed good's selling price, and only where the stall does not trade it. That is the
  whole substitution rule; no demand curves.
- **Fragility** is the one inventory property with a runtime rule: fragile cargo is lost
  before the rest (spec §9.4). **Perishability** is declared with `keepsDays` but does not
  spoil: a spoil clock needs per-stack purchase time, which §9.4's "no item condition
  simulation" and the save budget both refuse until a milestone can justify it.
- `pnpm economy:audit` is a read-only report, like `depth:audit`; T10 turns its bands into
  tuning evidence.

## Consequences

- No new dependency, no save format change at the time, no stock state.
- Prices are otherwise stable: a purchase or a sale never moves one, and the player
  never optimizes a market. Only an authored macro change — a war, a drought, a famine,
  a season, an observance, a local state, an event consequence — moves the number.
- Reversing the order, adding a multiplier source or simulating stock needs a new ADR.
- The slice's cross-port copper trade stays intentional: the audit, not a hidden mechanic,
  is where unbounded profit would show up.
