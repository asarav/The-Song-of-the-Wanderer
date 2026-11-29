# ADR-0035 — Currency is a unit of account, not a purse

**Status:** accepted · 2026-11-29
**Related:** ADR-0009, `docs/DATA_MODEL.md` §5 and §12, `src/ui/units.ts`,
`src/content/packs/core/currencies/`, `src/ui/money.test.ts`

## Context

M7-T05 asks for a `CurrencyDef` with units, bases, local acceptance and exchange
conventions. ADR-0009 already settled the purse: one weight of silver, named in shekels,
with a descriptive `currency` string on each destination and no conversion. A definition
with units and acceptance could quietly reintroduce the thing ADR-0009 refused — a second
balance, exchange rates and rounding at every border.

## Decision

- A `CurrencyDef` is a **unit of account**: what a place weighs (`basis`), the unit names
  people count in and their weight in the traveller's ledger, what is accepted, and the
  conventions of weighing. It is knowledge and presentation, not a stored balance.
- A destination's `currency` is a **reference** to one definition, validated to exist. The
  market header prints one line from it; no screen reads it for arithmetic.
- The traveller's purse, every price and every fare stay one silver ledger (ADR-0009). No
  conversion, no rate, no rounding at a border. Copper and barley remain cargo or
  conventions, never the purse.
- There is no coinage in this period. The schema carries `coinage`, and the registry
  refuses `true` until a milestone and an ADR bring a period that minted.
- `src/ui/money.test.ts` now checks that every destination references a defined, unminted
  currency whose note and acceptance keep silver in view.

## Consequences

- Adding a currency is content; adding a second purse would need a new ADR, a stored
  balance, rates, rounding and a save migration.
- The market note is the only player-facing use. It explains the ledger; it changes no
  number and offers no choice, which is the one kind of depth the economy does not need.
- T06 contracts are priced in the same shekels, and T10's economy bands are read in them.
