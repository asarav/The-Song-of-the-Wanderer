---
dialogue: dlg.ugarit.tiro.passage
---

# dlg.ugarit.tiro.passage — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Tiro, Ilu-habdu, the traveler

## Nodes

- `greet`
- `again`
- `again-booked`
- `sailing`
- `price`
- `work`
- `guide-offer`
- `guide-hired`
- `aim-revise`

## Wants

Tiro: the fare agreed and the boat loaded before the wind turns

## Knows

the fare; which cargo is late; who works for passage; the patrol's officer

## Conceals

that the hold is not as full as he says

## Will not say

a berth for nothing

## What changes

- `unlockRoute` — the crossing is opened or left unbooked
- `flag` — passage is paid in silver or in work; the guide is hired
- `promise` — Ilu-habdu's wage is promised as silver or a favor
- `journal` — the guide's hire is recorded
- `flag` — a chosen aim is set, or cleared and replaced at the cost of Tiro's trust
- `relationship` — changing an aim costs one point of Tiro's trust

## What the player must understand

the fare is the scene; work for passage is the alternative, not a discount

## Voice

harbor shorthand; the sea in the verbs

## Forbidden moves

a crossing that is free for the protagonist; a captain with a prophecy
