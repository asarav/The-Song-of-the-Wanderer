---
status: draft
---

# Loans and temple depositories — proposal

**Status:** proposal only · 2026-11-29 · not implemented, not scheduled · carried as an M9 follow-up
**Related:** [Contracts](contracts.md) · [Aims and means](aims-and-means.md) · [Ways through](ways-through.md) · [ADR-0037](../DECISIONS/ADR-0037-contracts-are-a-player-facing-ledger.md) · M7-T06
**Scope:** at most one temple depository at Ugarit's existing temple; no new region, place, cast, currency or trade simulation

This is a proposal for a later task. It does not describe current behavior, and no content
may cite it as canon. It records the historical frame, the smallest shape that would fit
the existing ledgers, and the decisions that must be made before any code is written.

## Why consider it

The slice already has a purse, a silver ledger, goods with weight and fragility, personal
promises, institutional obligations and player-facing contracts. It does not have a way to
store wealth safely or to borrow against future work. A temple is the natural place to ask
for either: it is a durable institution, it keeps stores, and it has a reason to want the
traveller to return.

This would extend the existing commercial and obligation layer. It must not introduce a
second economy, a banking screen, or a parallel item model.

## What history supports

| Claim                                                                                                                                                                                                                                | Confidence                                                                                             | What it means for the game                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| By 1230 BCE, on the eve of the Bronze Age Collapse, credit networks at hubs such as Ugarit were complex and largely private, while debt remained central to the non-monetary economy and could bind people, households and property. | strongly-supported                                                                                     | Credit belongs in this setting, but it is social and institutional, not a modern retail bank.                |
| Stored silver, copper or grain in a palace or temple treasury did not earn passive interest. Deposit banking — taking a deposit, lending it out and paying the depositor a share — is a later development.                           | strongly-supported                                                                                     | A temple depository stores value; it does not pay a return.                                                  |
| Interest-bearing loans were standard. The familiar Mesopotamian benchmarks are 20% per year on silver and about 33.3% on grain, but the rate and form varied by place, period and contract.                                          | documented for Mesopotamia; plausible for Ugarit                                                       | A fixed fee may borrow the benchmark for flavour, but the game must not present one rate as a universal law. |
| Ugaritic merchants used credit instruments — promissory notes, letters of credit and debt-transfer contracts — to finance trade without moving silver.                                                                               | plausible; the forms are attested in the wider record, but do not portray them as modern paper banking | These can be scene language or named documents later, not a new payment system now.                          |
| Royal debt relief was less available in the late Bronze Age than in earlier Mesopotamian practice; drought, crop failure and war worsened arrears, land forfeiture and debt bondage.                                                 | plausible as the broad frame; the Ugaritic specifics are unresolved                                    | Use this as background pressure and prose, not a player-facing debt-slavery simulator.                       |
| A formal bank offering transferable deposits at sight, fractional-reserve lending or compound interest is not attested for Late Bronze Age Ugarit.                                                                                   | unresolved; treat any such feature as fiction, not history                                             | Do not portray modern banking under an ancient name.                                                         |
| Merchant houses kept ships, cargo and agents, and could act as creditors; household and craft debt to a merchant or temple was part of the local economy.                                                                            | merchant firms `documented`/`strongly-supported`; local debt `plausible`                               | A merchant house can be the creditor in a scene; no new institution or bank is needed.                       |
| A documented foreclosure wave at Ugarit is not attested.                                                                                                                                                                             | `unresolved`; do not assert one                                                                        | A debt can fail in one authored consequence; no foreclosure system, land market or title registry.           |
| Silver circulated by weight, not as coinage.                                                                                                                                                                                         | documented; already canon                                                                              | All amounts stay in the existing silver ledger; no new coin type.                                            |

The 20% / 33.3% figures are earlier Mesopotamian benchmarks, not a Ugaritic statute; do
not put a rate table in content. Temple households kept stores and valuables, but the
evidence for a public, transferable "depository account" at Ugarit is not firm enough to
make it a canon fact. A depository in the game should be a named temple's store with a
named custodian and explicit terms, not an abstract account.

Do not use Egibi, Murashu or the Old Assyrian firms as Ugarit-period precedents. Egibi are
Neo-Babylonian (6th century BCE) and were not bankers; Murashu are Achaemenid (5th century
BCE); the Ashur firms are Old Assyrian (c. 1900–1750 BCE). They are useful for the general
shape of a merchant house, not for this place and date.

## What this must not become

- No bank, branches, cheques, paper credit, deposit insurance or fractional reserve.
- No passive return on a deposit. Storage is a service, not an investment.
- No interest rate that ticks with time or compounds without the player seeing it.
- No second purse, coin type or exchange-rate simulation.
- No background seizure, debt collector or negative-money spiral that removes agency.
- No depository that duplicates the future object model. A stored thing still needs its
  quantity, condition and claim represented once.
- No new region, character or faction just to host the mechanic. Use an existing temple and
  the people already there.

## Candidate shape

The smallest honest version has two separate questions, and they should not be decided by
one schema merely because both involve a temple.

### A loan

A loan is an agreement with a principal, a named creditor, a due day and a consequence. It
is close to a contract, but a contract's goal is goods, a person, a letter or a buyer, and
its terms reward completion rather than repay a debt. Do not widen `ContractDef` or
`ObligationParty` by accident.

If this is approved after a schema review, the preferred direction is one player-facing
loan record that reuses the contract lifecycle's good parts: one record per definition,
accepted day, due day, closed day, status, and authored `onFail`. The principal is paid
once on acceptance; repayment is an authored scene at the creditor; failure runs its
consequence once. A fixed fee, disclosed at signing, is preferable to an accruing rate and
is easier to keep deterministic. The customary 20% silver / 33.3% grain benchmark may
inform that number, but it is stored as a total, not a live rate. The first version should
allow one loan at a time, not a credit market.

### A merchant creditor variant

The creditor need not be a temple. The existing merchant house (`faction.ugarit.merchants`)
and its named people can be the creditor, with an agent at the door and a household or
craft household as the debtor. This adds no institution, no branch and no bank:

- The loan record names the merchant house or a merchant character as creditor, and the
  debtor as a character or household. The existing obligation ledger can carry the
  institution-to-institution version; the personal promise ledger can carry a personal one.
  Do not widen either by accident.
- The agent is a character already in the cast, not a new profession. Their presence is an
  authored scene, not a collection system.
- Failure is one authored consequence: a pledge called in, a relationship lost, a future
  service refused, or a debt passed to a third party. No land market, title registry,
  foreclosure meter or debt spiral.
- A household behind on a debt is `plausible` local colour; a documented foreclosure wave is
  not attested. Use drought and crop failure as background pressure, not as a hidden
  collection clock.

### Vocabulary

Use **creditor**, **agent**, **debt**, **surety** and **pledge**. Do not use **bank**,
**interest rate**, **mortgage** or **foreclosure** as system terms. Silver is weighed, not
coined; the one purse and the existing silver ledger stay the only money model.

### A temple depository

A depository needs a claim on a stored quantity. The future object model (M7-T09) should
settle whether that claim is a pass, an object, or a small deposit record. Until then, do
not invent a second inventory.

The narrow version is: one temple place, one named custodian, a deposit of ordinary goods
or silver, and a return at the same place. The record names the depository, the depositor,
what was stored, the day, and the claim. There is no interest on a deposit and no
transferability. A lost or stolen claim is an authored consequence, not a hidden check.

Both versions use existing patterns: a record with an idempotent open/close, a due or
storage day, authored effects, dialogue gating, a Status band, and a save migration. No
new command is needed.

### When an institution fails

There were no banks in the modern sense, but a temple or creditor can still become
unavailable: war, collapse, fire, requisition or a change in the temple's fortunes may close
its store or suspend its loans. Model that as an authored institution state and an authored
scene. Existing claims become unavailable, are honoured elsewhere, or are settled by a
consequence the player can see. Do not add a bank-run simulation, automatic seizure, or an
interest clock that keeps running while the world falls apart.

### What this means in play

- A deposit earns nothing; it only keeps goods or silver safe for a return visit.
- A loan carries one fixed, disclosed fee. If used, the customary benchmark can inform the
  authored number, but the record stores a total, not a rate.
- No compounding, no daily interest tick, and no background collection.
- Default is one authored consequence, applied once, not an automatic spiral.
- An institution can close or suspend through an authored event; the player sees why, and
  the claim is not silently erased.

## Open decisions

1. **Ledger boundary.** Is a loan a new record beside contracts, or a reviewed contract
   kind with an explicit money goal? Do not answer by overloading obligations.
2. **Interest or fee.** Is there any charge at all in the first version? If yes, use one
   fixed, disclosed fee in silver or grain, optionally informed by the customary benchmark;
   no rate, no compounding, no time tick, and no passive return on deposits.
3. **Depository claim.** Is the claim a pass, an object, or a deposit record? This waits
   for M7-T09's object model.
4. **Failure.** Does the temple take an authored item, refuse future service, or only
   record the debt? It must be one authored consequence, applied once, with no automatic
   spiral.
5. **Pillar.** Which existing pillar does this serve: commercial relationships, obligation,
   or the traveller's need for a safe base? If it serves none, cut it.

## Future milestone item

Parked as an M9 follow-up in
[`docs/milestones/M9-M19-production-waves.md`](../milestones/M9-M19-production-waves.md),
after the T09 object model. It is not part of M9's Gate C exit, the M7 sequence, or any
accepted scope, and has no acceptance claim yet. The merchant-creditor variant belongs to
this proposal; it does not add a second loan system. A separate plan and, if the ledger
shape is new, an ADR are required before code. The aims and situations that surround it
were M7-T12–T13; this proposal does not schedule them.

## Sources consulted

- Kevin McGeough, “Debt and Credit: Entangling the Marginal and Liminal in the
  Non-monetary Economies of Bronze Age Ugarit,” _Journal of Ancient Near Eastern History_
  9.2 (2022): 243–258.
- Steven J. Garfinkle, “Shepherds, Merchants, and Credit: Some Observations on Lending
  Practices in Ur III Mesopotamia,” _Journal of the Economic and Social History of the
  Orient_.
- Michael Hudson, “Origins of Money and Interest: Palatial Credit, Not Barter,” in
  _Handbook of the History of Money and Currency_ (2020).
- Michael Hudson, _… and forgive them their debts: Lending, Foreclosure and Redemption
  from Bronze Age Finance to the Jubilee Year_ (2018), for the debt-relief background.

These sources support the general frame. They do not establish a specific Ugaritic
depository, rate or loan contract, and the proposal does not invent one.
