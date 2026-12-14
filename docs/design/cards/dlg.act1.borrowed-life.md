---
dialogue: { { dialogue } }
---

# dlg.act1.borrowed-life — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

The household — Alkmene, Theano, Kleitos, Iphigenia — and the traveller in Alkimos's coat.

## Nodes

- `morning`
- `work`
- `evening`
- `kleitos`
- `iphigenia`
- `close`

## Wants

To get through a day of the house's work without being caught out.

## Knows

That three people in the yard know more than they say: Kleitos carried the tally, Iphigenia is betrothed to the name, and Theano is dying.

## Conceals

That the traveller is not Alkimos, from Theano and from the yard.

## Will not say

Nobody says the name Alkimos aloud in the yard during the day.

## What changes

- `health` — `mend-the-press` costs 1 health and sets `act1.house.press`.
- `food` — `bring-the-bread` spends 1 food and sets `act1.house.bread`.
- `water` — `fill-the-jar` spends 1 water and sets `act1.house.jar`.
- `flag` — `walk-to-the-tomb` sets `act1.house.walk`; `go-in-to-sleep` sets `act1.house.lived`.
- `relationship` — Each kindness moves one person by 1 or 2: Alkmene, Theano, Kleitos or Iphigenia.
- `advanceTime` — The end of the day passes five days.
- `schedule` — The end of the day queues `evt.act1.season`.

## What the player must understand

That the household runs on small work rather than on grief, that Theano believes her grandson is back, and that Kleitos and Iphigenia are watching the traveller and not the work.

## Voice

Work-toned and concrete; each character says one sentence about the object in their hands.

## Forbidden moves

No montage prose and no narration of the season passing; nobody explains the betrothal here.
