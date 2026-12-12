---
dialogue: { { dialogue } }
---

# dlg.road.merchant — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Two travelling drivers with a mule train, an older man and a younger one

## Nodes

- `meet`
- `errand`
- `bought`
- `told`
- `news`

## Wants

The older driver: silver before the toll, and no trouble on the road

## Knows

the price of copper, the road north to Kadesh and Hattusa, and what the coast is saying

## Conceals

that the younger driver wants to be rid of the load before the lambs sicken

## Will not say

a price he will not take, or a road he has not walked

## What changes

- `items` — copper bought for silver
- `unlockRoute` — the Hittite road learned
- `conflict` — a robbery opens the fight

## What the player must understand

the meeting is a choice of what kind of traveler you are: a buyer, a listener, or a thief

## Voice

the older man counts and decides; the younger one talks and is told to stop

## Forbidden moves

a merchant who only sells; a robbery with no honor cost; a road lesson that is only a map pin
