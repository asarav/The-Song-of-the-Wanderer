# ADR-0083 — Act I does not offer the epilogue power

**Status:** accepted · 2026-12-10
**Related:** `src/content/packs/slice/dialogues/act1-curtain.json`, `src/engine/power/state.ts`, `src/content/act1-closeout.test.ts`, ADR-0059, ADR-0064

## Context

Both answers at the Act I curtain carried a `power` effect, one per ending. The power
engine refuses a power until `player.flags['act.epilogue']` is true, and Act I never sets
that flag: the flag belongs to the Act V emergence. Every human choice therefore applied
an effect that was silently skipped. `playtest:review` reported it as "the power is only
offered in the epilogue" at the curtain and at the road arrival that plays the curtain.

The effect was not decoration that failed safely; it made a choice look larger than it
was. A test had been written to assert the effects were present, so the content and the
test agreed with each other and not with the power rule.

## Decision

- **The Act I curtain grants no power.** Its choices set the act flags, the ending flag
  and the journal entry. Those are the whole of what Act I carries forward.
- **Powers stay epilogue-only.** `power.epilogue.remember-language` and
  `power.epilogue.hold-road` remain authored content for the epilogue; nothing in Act I
  applies them.
- **The test states the rule.** `act1-closeout.test.ts` now asserts the curtain carries no
  `power` effect, and still asserts both epilogue powers exist.

## Consequences

- No player choice silently skips an effect at the end of Act I, and the curtain's copy
  no longer implies a power it does not grant.
- `playtest:review` is clean for the curtain scenarios; there is no "effect skipped"
  warning to annotate.
- This removes no content from the epilogue and adds no save field.
