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
herself without becoming merchandise. The story is about the difference between help given
freely, a kindness that keeps a count, and a kindness that expects nothing back — and about
whether a stranger can be trusted with a small piece of someone else's dignity. The player
should feel the weight of five shekels.

## Human want and values

Sibtu wants her household fed without being read as a woman for sale, and she will not ask twice. The value is dignity kept while accepting help.

## Reader

The player needs no period knowledge to follow the ask: Sibtu names the price, the buyer
problem and the danger of the market in plain speech. The story must still teach three
things: a shekel is a weight of silver and five of them is a real sum; a household's
standing is public, so a woman at the market alone is read as goods; and the bundle is
Sibtu's, not a gift. The well scene deliberately teaches nothing; it shows the quarter
going on around the favour.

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

## Review

2026-11-29. Read `dlg.ugarit.refugee-ask`, `dlg.ugarit.sibtu.ask`, `dlg.ugarit.water-line`
and the three cloth journals. Reader test: pass; the ask and the settle both state the
price, the buyer and the shame before the choice. Findings: the kept ending still has no
later consequence inside the slice (recorded, M7); lending silver records the same journal
and flag as taking the bundle, so the story's difference between a favour and a loan is
not visible in the record (recorded, M7). Fixes: none in this pass. The paid, kept and
refused endings are all on the page.

Recorded 2026-12-14 — agent pass; no human reader is claimed. The four questions are the ones
named in `docs/design/copy-review.md`, which points at `writing-guardrails.md` §§1–4.

- **Removal test.** The five shekels are the price of cloth and the promise, and the scene
  stands without them: `dlg.ugarit.sibtu.ask:settle` keeps its shape on "She sets the shuttle
  down and holds out her hand, palm up" whoever names a sum. The want is `work-for-hands` and the
  turn is that she asks plainly and hates asking, so the sum is texture and the scene is not a
  ledger entry.
- **War question.** No documented event is touched. The answers move the player's silver,
  Sibtu's trust and her household's week (`i-was-wrong-i` sets `refugee.helped` and raises
  obligation), and her husband inland stays a report she gives rather than a fact the scene
  settles. Nothing here changes a court, a town or a year.
- **Sentence count.** No node here is main-thread, so the five-sentence rule does not apply;
  `prose:lint` reads 0 findings. `dlg.ugarit.sibtu.ask:settle` is three sentences, and the long
  nodes carry the money (`bundle-missing`, `settle`) and were written to the beat limit.
- **Service that earns the audience.** No court is petitioned, so there is no audience to earn;
  the one door that opens is a dry corner in a workshop room, offered only after the cloth is
  settled — "That is not a debt. That is a dry corner." (`dlg.ugarit.sibtu.ask:settled`).
  Payment buys no entry anywhere in this story.

## Endings

- char.ugarit.sibtu: paid — flax bought, the loom busy, the children working; kept — she
  knows the weight of the purse and goes back to the loom; refused — the door is left shut
  and she is neither surprised nor cruel about it.
