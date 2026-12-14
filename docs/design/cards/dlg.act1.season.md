---
dialogue: { { dialogue } }
---

# dlg.act1.season — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Alkmene on the night Theano dies, Iphigenia at the grave, and the traveller.

## Nodes

- `night`
- `end`
- `ask`
- `promised`
- `refused`
- `grave`
- `letters`
- `close`

## Wants

Alkmene wants the lie made permanent before the burial; Iphigenia wants to know what she is marrying into.

## Knows

That the old woman's death removes the last person the lie was told for, and that the yard will count the house at the naming.

## Conceals

Alkmene hides that she has already sent word to the palace that her son will answer.

## Will not say

Alkmene will not say what the house loses if the traveller refuses; she says only that they will lose it.

## What changes

- `flag` — `promise-her` sets `act1.house.promised`; `refuse-her` sets `act1.house.refused-good`; `leave-the-stone-quiet` sets `act1.grave.name`.
- `relationship` — Alkmene moves by +1 for the promise and by -2 for the refusal.
- `journal` — `leave-the-stone-quiet` writes `journal.act1.grave`.
- `advanceTime` — `go-in-to-the-house` passes three days.
- `schedule` — The same answer queues `evt.mycena.naming`.

## What the player must understand

That the letters on the grave are older than the wall and that nobody can read them, and that the naming in the yard is now fixed.

## Voice

Practical grief: the cloth, the kettle, the swept yard. Iphigenia talks about the stone, never about herself.

## Forbidden moves

No deathbed speech from Theano, and no explanation of the script or the burial rite.
