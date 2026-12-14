---
dialogue: { { dialogue } }
---

# dlg.act1.door — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Alkmene, the household head, and the traveller at her threshold.

## Nodes

- `knock`
- `known`
- `ask`
- `room`

## Wants

To keep her house's place in the yard, which needs a son at the door.

## Knows

That her son is dead the moment she sees the bag, that her mother-in-law is dying in the back room, and that Iphigenia's betrothal depends on the house having a son.

## Conceals

That she has already told the yard her son is coming home.

## Will not say

She will not use the word lie; she asks the traveller to be him until the old woman is gone.

## What changes

- `flag` — `i-will-be-him` sets `act1.house.welcomed` and `act1.house.borrowed`; `i-will-stay-as-myself` sets `act1.house.guest`.
- `relationship` — Alkmene warms by 2 for the borrowed son and by 1 for the guest.
- `journal` — Either answer writes `journal.act1.house`.
- `advanceTime` — `sit-on-the-bed` passes one day.
- `schedule` — The same answer queues `evt.act1.borrowed-life`.

## What the player must understand

That she asks for the lie before she asks how her son died, and that the ask is for the dying woman in the back room.

## Voice

Even housekeeping sentences. She names objects and tasks, never feelings, and makes her one request while her hands are busy with something else.

## Forbidden moves

No weeping scene and no appeal to the gods; she does not call the traveller her son to his face in this scene.
