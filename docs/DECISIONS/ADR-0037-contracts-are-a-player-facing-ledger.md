# ADR-0037 — Contracts are a player-facing ledger beside promises and obligations

**Status:** Accepted · **Date:** 2026-11-29 · **Milestone:** M7-T06

## Context

M7-T01 added institutional obligations: a debtor and creditor that may each be a faction or
a character, with a kind, text, due day and status. M6 added personal promises, which name
one character and either the player or that character as the one who owes.

Contracts need a third shape. The traveller is always a party; the issuer may be a person
or an institution; and a contract carries a goal (goods, an escorted person, a letter or a
buyer), ordered terms, a reward, and consequences when it is met or missed. The goal and
terms are not properties of an obligation, and an obligation cannot name the player at all.

## Decision

1. **Contracts are a player-facing ledger beside promises and obligations, not a widened
   obligation record.** `narrative.contracts` holds one record per accepted definition:
   the definition id, status, accepted day, due day, and snapshotted reward and penalty.
   The authored `ContractDef` holds the issuer, goal, term variants and effects; the
   runtime record never copies the goal or the text.
   The five kinds have fixed goal fields: delivery and procurement name goods, a
   destination and a recipient; escort names a character and a destination; letter names
   a pass, a recipient and a destination; find-buyer names goods, a buyer and a
   destination. The registry refuses a goal missing a field its kind requires or naming an
   unknown item, place, character or pass.
2. **Obligations keep their meaning.** `narrative.obligations` remains the NPC/institution
   ledger. A contract may open or settle an institutional obligation through authored
   effects, but it does not widen `ObligationParty` or change `obligationOpen`.
3. **Terms are snapshotted at acceptance.** The first matching authored term wins; after
   acceptance, a reputation or language change cannot rewrite a signed deal. Terms are
   selected deterministically and the last term must be unconditional.
4. **The engine owns payment and delivery.** Acceptance records the due day and applies
   `onAccept`. Completion verifies the goal, consumes ordinary cargo, revokes a delivered
   pass or moves an escorted character, pays the reward once, then applies `onComplete`.
   Expiry or abandonment applies the penalty once, then `onFail`.
5. **No new commands.** Offers and turn-ins are dialogue choices gated by `contractStatus`;
   the effects `acceptContract`, `completeContract` and `abandonContract` carry the
   lifecycle. This matches promises and passes.
6. **Save v14 adds an empty contract ledger.** A v13 save has no contract history, so it
   opens with none; the migration claims nothing more.

## Alternatives considered

- **Add a player party to obligations.** Rejected: it would change the T01 condition and
  effect vocabulary, every obligation read, and the meaning of an NPC-to-NPC record.
- **Reuse personal promises.** Rejected: promises name one character, carry no goods or
  pass, and cannot express an institutional issuer or a penalty.
- **Store terms recalculated from current reputation.** Rejected: a signed contract would
  silently change after the fact, and the player could game reputation between acceptance
  and turn-in.
- **Track market sales as contract progress.** Rejected for this milestone: it would turn
  contracts into fetch counters. Turn-in happens in an authored scene with the recipient.

## Consequences

- Contracts can be listed without exposing NPC obligations the traveller has not learned.
- T07 adds schedules without changing the contract ledger; the escort template currently
  marks the character `travelling` and moves them on completion. A real companion system
  is a separate future decision.
- T10 can measure contract profitability from the authored terms without a simulation.
- A future contract type that needs per-sale progress would need a new decision, not a
  hidden counter in this one.
