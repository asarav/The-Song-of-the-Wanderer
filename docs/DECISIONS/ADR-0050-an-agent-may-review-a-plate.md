# ADR-0050 — An agent may review a plate, one look per plate

**Status:** Accepted · **Date:** 2026-12-05 · **Milestone:** M9-T08b art guardrails

## Context

`docs/ASSETS.md` §2.12.1 said only a human visual review could discharge a legacy plate,
and that no agent-generated review, bulk verdict or file rename discharges an entry. That
rule was written when the 245 pre-contract plates were declared as named backlog debt and
the gate could not judge a picture at all.

The brief requires every one of the 265 ART entries to carry a verdict. Under the old rule
that was unmeetable by an agent session, and the 245 entries would remain debt with no
owner of the work. The design owner was asked and authorised a full agent visual review
(2026-12-05), with the condition that the limit stays honest: a look is recorded, not
invented, and a residual is never silently promoted to a pass.

## Decision

1. A reviewer — a person, or from 2026-12-05 an agent authorised by the design owner —
   discharges a backlog entry by opening the plate at full size against its passage with
   `pnpm art:sheet <passage>`, then recording `depicts`, `excludes`, `reviewedAgainst`
   (each passage key and the hash of the prose compared), a `verdict` and named
   `residuals`. The plate and its `{plate, backlogReason}` entry are removed together
   and the seal and cap follow the smaller set.
2. A standalone plate — a title still, a goods plate, a world gallery plate or a prologue
   plate, 79 of the 245 — has no paced passage. It is compared with its **authored alt**
   instead, under the scope key `plate:<id>`, and the recorded hash is the hash of that
   alt. A changed alt then fails exactly as changed prose fails.
3. A paced plate must still be reviewed against the prose of every passage that uses it;
   a standalone review of a paced plate fails through the existing "used by a passage
   outside `reviewedAgainst`" rule.
4. Nothing gets less review. Every new plate must carry a review before it lands, the
   backlog is now empty with `backlogCap` 0, and `pnpm art:ledger --check --strict`
   fails any entry that is added back without a verdict.
5. **Honest limit.** The ledger records that a look happened and which prose or alt it was
   compared against. It does not prove who looked, and the gate still cannot judge a
   picture by itself. A `residual` is not a pass, and a human look remains the only
   promotion from residual to pass; a hash match only proves the description has not
   changed since the look.

## Consequences

- The 265-entry ledger is complete: 68 `pass`, 197 `residual` with named doubts (an
  earlier count of the backlog said 252; the catalog held 245 named plates at review time),
  and 0 problems under `--check` and `--strict`.
- The documented human-only rule is superseded on its authority point, not on its limit:
  §2.12.1 keeps the hash rule, the seal rule and the residual rule, and records that the
  look may be an agent's.
- Review cost is real and bounded. Reviewing 245 pictures at reading size needs batching;
  the doubt that a picture is a smooth 3D render rather than a watercolour-and-ink plate is
  recorded per plate, not waved away.
- Promotions from `residual` still need a human look at the plate. Nothing in this ADR
  lets the gate approve a picture.
