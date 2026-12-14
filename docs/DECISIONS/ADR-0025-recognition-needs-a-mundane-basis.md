# ADR-0025 — Recognition needs a mundane basis

**Status:** Accepted · **Date:** 2026-11-28 · **Milestone:** M6-T07

## Context

A traveller who returns after thirty years, or a descendant who meets the protagonist a
century after the family story was first told, is a gift to the game's theme: the world
remembers what the player has forgotten. It is also the easiest place to cheat. A character
who says "I know you" without a reason turns the past into a mood, and a god who
recognises the protagonist turns a story about ordinary people into a chosen-one plot.

## Decision

Every `RecognitionRule` names a **basis** the player can eventually understand:

| Basis          | What the character is working from                                       |
| -------------- | ------------------------------------------------------------------------ |
| `met-before`   | Their own memory of an earlier meeting (`minYearsSinceMeeting` optional) |
| `family-story` | A story told in the family; requires `via.fact`                          |
| `token`        | A thing the protagonist carries or wears; requires `via.item`            |
| `name`         | A name the protagonist uses, or one already circulating                  |
| `resemblance`  | A likeness to someone the character knew                                 |
| `ritual`       | An office, gesture, or formula the character performs                    |

`claims-divine` is an outcome, not a basis, and a rule that uses it must record the
ambiguity it rests on in `ambiguity`. The claim stays the character's; no rule, fact, or
event may assert that the protagonist is divine.

`met-before` needs a meeting to remember: without a `metDay` in the character's runtime
state the rule does not fire. `family-story` and `token` need the fact or item they claim to
work from, and validation rejects them otherwise.

## Consequences

- Recognition is authored content, checked by `narrative:check` and covered by tests.
- A mistaken recognition is legal and useful: `mistakes-identity` needs a basis too.
- The protagonist's local names (`player.identity.localNames`) are how the player manages
  what a region calls them; using the right name opens dialogue, never the main path.
- Adding a new basis is a schema change with its own validation, not a free-form string.
