---
id: sibtu-cloth
status: approved
scenes: [dlg.ugarit.refugee-ask, dlg.ugarit.sibtu.ask, dlg.ugarit.water-line]
characters: [char.ugarit.sibtu]
---

# sibtu-cloth

The slice's one complete hand-authored arc. It was written before this pipeline existed
and is recorded here from the finished scenes, so that later work has the plan the prose
already obeys.

## Premise

A weaver who came in from inland with three more pairs of hands than she has work for
needs someone to sell a bundle of cloth at the Ugarit market, because she cannot go
herself without becoming merchandise. The story is about the difference between a favour,
a transaction and a debt — and about whether a stranger can be trusted with a small amount
of someone else's dignity. The player should feel the weight of five shekels.

## Beginning, middle, end

Beginning: Sibtu asks plainly and hates asking. The player can take the bundle, lend
silver instead, or refuse. Middle: the bundle is carried to the market and sold, or not;
Sibtu waits without asking twice, and the well scene shows her ordinary life continuing
around the favour. End: the five shekels go into her hand, into the player's purse, or
back into the chest — paid, kept, or refused — and the loom keeps going either way, which
is the point.

## Character arcs

Sibtu wants her household fed without being seen as a woman for sale; she believes that
asking for help is the same as losing standing; the queue at the well and the loom teach
her nothing — she does not change, and that is deliberate. What changes is the player's
position: from stranger to someone who either carried the bundle or did not.

## Causal outline

Inland failed, so the household came to the coast (event, before play). Flax is short, so
the cloth cannot become cloth (ask). The market needs a seller who is not Sibtu, so the
player is asked (ask). The price is five, and the market gives five (settle). Keeping the
silver makes the household's recovery impossible to observe except through absence
(kept). The well scene exists so that Sibtu is a person in the quarter, not a quest.

## Scene outline

- `dlg.ugarit.refugee-ask` — her room, Sibtu and the player; objective: get a buyer;
  conflict: asking quietly shames her; outcome: bundle taken, silver lent, or refused.
- `dlg.ugarit.sibtu.ask` — the loom room; objective: settle the sale; conflict: the price
  is hers, not the player's; outcome: paid, kept, or a closed door.
- `dlg.ugarit.water-line` — the well; objective: none, deliberately; conflict: whose turn;
  outcome: Sibtu fills her jar and nothing is decided, which is how the quarter lives.

## Draft

Authored 2026-11-27; emphasis and ambient passes 2026-11-28. All three scenes are live in
`src/content/packs/slice/dialogues/`.

## Audit

The outline is met: the ask, the settle and the two failures all exist, and the journals
record each ending. Open: the kept ending has no later consequence in the slice beyond
Sibtu's colder greeting; M6 can carry it if the arc runtime reaches her.

## Endings

- char.ugarit.sibtu: paid — flax bought, the loom busy, the children working; kept — she
  knows the weight of the purse and goes back to the loom; refused — the door is left shut
  and she is neither surprised nor cruel about it.
