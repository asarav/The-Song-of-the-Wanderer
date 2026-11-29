# ADR-0027 — A pass is a right the traveller carries, and a gate is one authored condition

**Status:** Accepted · **Date:** 2026-11-29 · **Milestone:** M7-T02a, M7-T02b

## Context

The spec asks political relationships to unlock an audience, safe passage, reduced tolls,
protected lodging and restricted markets (§12.5), and it asks a letter or a faction's
standing to decide a checkpoint on the road (§10.7). It also insists that a place's
reputation stays distinct from faction standing (§12.7), and that no rule starts a war by
itself (§21).

Three things were missing.

1. **No way to hold a right.** The palace letter was a flag (`carries.palace-letter`). A
   flag cannot say who issued it, when it was granted, or whether it was taken back, and
   the player can never be shown it. Personal promises (M6-T03) name one character and a
   direction of debt; they are the wrong record for "this tablet gets you past a
   checkpoint". Institutional obligations (ADR-0026) are debts between institutions, not
   permissions.
2. **Nowhere to put an access rule.** Routes had `requirements` and a single
   `requirementsNote` for the whole crossing; places had `actions` and an `unavailableNote`
   for the place as a whole. Neither could say "the market is shut to you because the
   palace is watching" while leaving the harbour open.
3. **No local reputation read.** `player.reputation` was stored and rendered, but nothing
   wrote it and no condition could read it, so §12.7 had no mechanism.

## Decision

1. **A pass is a runtime record, not a flag.** `narrative.passes` holds
   `{ id, kind: letter | seal | token | permit, issuer?, authority?, text, grantedDay,
   revokedDay? }`. It is not cargo (no weight, no price), not a promise (no due day, no
   single character) and not an obligation (no debt). Granting the same id twice changes
   nothing; a revoked pass is not silently reissued under the same id.
2. **Gates are authored inline on their host.** A place or a route may carry
   `gates: [{ id, kind, action?, when, note, fee? }]`. `when` is an ordinary DSL condition,
   so a gate needs no bespoke logic: the same vocabulary that reads a flag, a standing, a
   pass or an obligation decides it. `note` is the sentence shown when it refuses, so a
   closed door always explains itself. A place gate may name the `action` it closes; a
   route gate may not, because routes have no actions.
3. **A shut gate refuses; it never resolves.** Evaluating gates changes no state. No gate
   starts a war, moves a character, changes standing, or settles a dispute. A route with a
   shut gate returns that gate's note through the same path as any other closure.
4. **Tolls are the one gate with a price.** A `toll` gate may carry a `fee`, charged once
   at departure together with the fare, and reported as `TollPaid`. It is not a second
   purse and not a market price. Quote and charge use the same sum, so a traveller is never
   quoted a fare they cannot pay.
5. **Local reputation stays a band.** The `reputation` effect sets one band for one key
   (`unknown`, `noted`, `trusted`, `honoured`, `suspect`) and the `reputationBand`
   condition reads it. It never touches faction standing, and no arithmetic accumulates.
6. **`ObjectDef` waits for M7-T09.** `DATA_MODEL.md` §3 describes an Object entity for
   tokens, seals and letters. Introducing that entity now would add a content folder, a
   manifest section and registry validation before anything authored needs it. A pass is
   the right shape today; at T09 a letter becomes an object that *grants* a pass, rather
   than replacing the ledger.

## Alternatives considered

- **Keep letters as flags.** Rejected: no issuer, no date, no revocation, nothing to show
  the player.
- **Reuse `narrative.promises`.** Rejected: a promise names one character, one direction
  and an optional due day. Forcing a permission into it changes the meaning of every
  existing promise and its migration.
- **Put access rules in a `gates/` content folder.** Rejected: a gate is a property of the
  place or the road it guards, not a shared entity. Inline gates avoid a new folder, a
  manifest section and a registry collection for no reuse.
- **Model gates as effects on the travel command.** Rejected: the authored condition would
  have to become code, and the refusal reason would lose its home.
- **Resolve conflicting loyalties by comparison.** Rejected: §12.6 asks for tension, not a
  solver. The slice authors one event that raises suspicion on both houses and settles
  nothing.

## Consequences

- At the time, the save format was **v11**; the v10 → v11 migration added `passes: []` and
  left promises and obligations untouched.
- A place's actions are filtered by its shut gates, and the shut notes render under them;
  a route's shut gate reads as its `reason`, which every route screen already shows.
- Gate notes are interface copy: `prose:lint`, `clarity:audit` and the visible-copy rules
  apply, and they are not scenes, so the narrative room is not required for them.
- M7-T06 can price contracts and issue letters as passes; T09 can introduce objects without
  rewriting a single gate condition.
