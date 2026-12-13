---
dialogue: { { dialogue } }
---

# dlg.act1.dying-man — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Alkimos, a dying man from Mycenae, and the traveller on the inland road.

## Nodes

- `rock`
- `meet`
- `names`
- `promise`
- `dies`
- `refused`

## Wants

To get his bag to his mother's house before he dies, and to be believed without proof.

## Knows

That he is dying, that the house below the lowest gate has no other man to answer for it, and that a stranger has no reason to help him.

## Conceals

That the bag holds a pot of honey meant as a gift and a letter he did not finish, and that he has already failed to send word.

## Will not say

He will not say what should be done with his body, and he will not ask a second time.

## What changes

- `flag` — `carry-it-home` sets `carries.alkimos-bag`; the traveller owns the errand for the rest of the thread.
- `advanceTime` — `go-on-toward-mycenae` passes two days and hands the road to the bag scene.
- `schedule` — The closing answer queues `evt.act1.bag`, so the bag is opened on the way up.

## What the player must understand

That a promise to a dying man is cheap to make and expensive to keep, and that this household's place depends on a man dying in the road.

## Voice

Short, effortful sentences with no self-pity. He gives instructions rather than reasons, and says his mother's name as a place, not a person.

## Forbidden moves

No speech about gods, fate or the sea; no description of the wound; he never asks to be remembered.
