---
dialogue: { { dialogue } }
---

# dlg.act1.naming — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

A palace herald, the steward, Alkmene, Kleitos, Iphigenia and the yard, with the traveller in the middle of it.

## Nodes

- `yard`
- `read`
- `taken`
- `refused`
- `silent`
- `silent-lie`
- `silent-truth`
- `night-taken`
- `night-refused`
- `night-silent`
- `after`
- `people`
- `road`

## Wants

The yard wants a man for the ships list; Alkmene wants a son who answers; Kleitos wants not to be asked to swear; the traveller wants to decide what he is called.

## Knows

Everyone in the yard knows the house's son was on the ships list, and only Alkmene, Kleitos and Iphigenia know he is dead.

## Conceals

The traveller's answer stays hidden until the herald reaches the house's line, and Alkmene's own answer stays hidden until the traveller says nothing.

## Will not say

Nobody says liar in the yard; the steward says the house's place instead.

## What changes

- `flag` — `i-am-he` sets `main.act1.name-taken`; `he-is-dead` sets `main.act1.name-refused`; `say-nothing` sets `main.act1.name-silent`, and the two answers to the silence set `.silent-lie` and `.silent-truth`; the final posture sets `act1.curtain` with `act1.ending.people` or `act1.ending.road`.
- `localName` — Taking the name registers the traveller in `region.aegean` as Alkimos.
- `grantPass` — Taking the name grants `pass.mycena.ships-list`, issued by Alkmene.
- `relationship` — Kleitos drops 2 when the name is taken, and Alkmene drops 3 when it is refused.
- `journal` — Each answer writes its own `journal.act1.naming-*` entry.
- `advanceTime` — The night scenes pass one day.

## What the player must understand

That the palace and not the house grants the name, and that one answer in the yard decides a household's place, a betrothal and what the traveller is called.

## Voice

Public and formal in the yard: the herald reads, the steward states consequences, Alkmene speaks in short declaratives. Private and low at night.

## Forbidden moves

No crowd chatter and no speech from the herald beyond the list; the traveller never explains himself twice.
