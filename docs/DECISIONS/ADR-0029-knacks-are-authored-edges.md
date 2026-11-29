# ADR-0029 — A knack is an authored edge, never a meter

**Status:** Accepted · **Date:** 2026-11-29 · **Milestone:** M7-T03c

## Context

The spec asks the protagonist's divine associations to give modest, contextual,
narrative-facing perks: lower costs when arranging passage, a better reading of local
customs, an extra line in a court, an easier time securing lodging (§16.3). It also wants
the player to shape how the protagonist understands their own nature (§5.7). What it
forbids is a skill tree (§16.2), grinding a perk by repetition (§16.4), and any god-favour
meter (§13.5).

The engine had none of this. There was no perk ledger, no condition that read one, and no
way to express "the road taught you something" that was not a flag.

## Decision

1. **A closed engine enum, not content.** `KNACKS` holds four ids for the slice:
   `knack.road-fare`, `knack.bargain`, `knack.customs`, `knack.reference`. Adding one is an
   engine change with a test, not a line of JSON. No levels, no stacking, no prerequisites.
2. **Two atoms, both small.** `hasKnack` reads the ledger; `grantKnack` writes
   `{ id, day, reason }` and is idempotent. A repeat grant changes nothing and emits no
   event, so a scene revisited cannot stack an edge.
3. **Each knack touches exactly one existing system.**
   - `knack.road-fare` takes one flat shekel off `journeyFare`, shown in the same quote. It
     cannot push the fare below zero, and the tolls are added after it, so a discount never
     eats a toll.
   - `knack.bargain` moves `hagglingTier` one step and caps at the top tier. It is the
     existing tier arithmetic, not a second price model.
   - `knack.customs` opens one authored alternative line in an existing temple or palace
     exchange, and supplies the address line's footing. It opens a line, never a path.
   - `knack.reference` lets one lodging or audience gate accept the story told about the
     traveller, authored as an `any` condition on that gate.
4. **Earned in the mystery, not in a menu.** The four grants sit on authored beats: the
   temple hymn, the crossing's harbour talk, the palace checkpoint and the Cyprus shrine.
   None is granted by repeating a trade, and a test runs twenty identical trades and finds
   the ledger empty.
5. **The world may notice; no meter confirms it.** The Status screen shows a "What the road
   has taught you" band in the same style as promises and arcs, with the reason the beat
   gave. There is no progress bar, no points and no level, and nothing reads a knack as a
   measure of the protagonist's nature.
6. **Lore stays lore.** Learning a power remains knowledge-only (ADR-0028); a knack is
   separate and is never unlocked by knowing a god. The two systems touch only in the
   fiction, where a scene may grant either.

## Alternatives considered

- **Perks from powers.** Rejected: it recreates the god-favour meter and makes lore
  instrumental, which the spec's §21 rules out.
- **Knacks as content entities.** Rejected: they are engine behavior, and a data-driven
  perk would need a scripting surface the slice does not have.
- **A skill tree with prerequisites.** Rejected explicitly by §16.2.
- **Granting on repeated actions (ten trades, five crossings).** Rejected by §16.4, and it
  turns the mystery into a counter.

## Consequences

- Save v12 carries `player.knacks`; v11 saves migrate to an empty ledger.
- The four knacks are visible on Status without a new screen; the codex is untouched by
  them.
- Later regions author their own knacks at their own milestones; the enum grows by engine
  change and test, not by content pack.
