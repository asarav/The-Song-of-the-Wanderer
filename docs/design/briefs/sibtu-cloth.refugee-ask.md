# Brief — sibtu-cloth.refugee-ask

Everything a drafting pass needs, and nothing else. Write to this packet; if the packet
is missing what you need, the brief is wrong and should be rebuilt, not supplemented.

## Story

Story: `sibtu-cloth`

### Premise

A weaver who came in from inland with three more pairs of hands than she has work for
needs someone to sell a bundle of cloth at the Ugarit market, because she cannot go
herself without becoming merchandise. The story is about the difference between a favour,
a transaction and a debt — and about whether a stranger can be trusted with a small amount
of someone else's dignity. The player should feel the weight of five shekels.

### Beginning, middle, end

Beginning: Sibtu asks plainly and hates asking. The player can take the bundle, lend
silver instead, or refuse. Middle: the bundle is carried to the market and sold, or not;
Sibtu waits without asking twice, and the well scene shows her ordinary life continuing
around the favour. End: the five shekels go into her hand, into the player's purse, or
back into the chest — paid, kept, or refused — and the loom keeps going either way, which
is the point.

### Character arcs

Sibtu wants her household fed without being seen as a woman for sale; she believes that
asking for help is the same as losing standing; the queue at the well and the loom teach
her nothing — she does not change, and that is deliberate. What changes is the player's
position: from stranger to someone who either carried the bundle or did not.

## Card

# dlg.ugarit.refugee-ask — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Sibtu, the traveler

## Nodes

- `ask`
- `thanks`
- `refused`

## Wants

Sibtu: a buyer for five shekels of cloth, without going to the market herself

## Knows

the inland farms failed; the flax did not come; asking is the only road left

## Conceals

that she has already sold the loom's spare beam to buy flax

## Will not say

please, and anything that sounds like a claim on a stranger

## What changes

- `promise` — a promise to sell the bundle, to lend silver instead, or a refusal she accepts

## What the player must understand

she is not selling cloth, she is avoiding being sold; the bundle is an errand, not a gift

## Voice

quiet, exact numbers, no adjectives about herself

## Forbidden moves

gratitude in the first breath; any hint that the player is her last hope

## Contract

Scene: `dlg.ugarit.refugee-ask`
Goal: Find a buyer without going to the market
Obstacle: No flax, no protector, and a cousin with a roof
Turn: She hands over the cloth
Stakes: The household

## House style

- Second person, present tense. The traveler is "you"; the narrator never names them.
- Beats are one to three sentences. `prose:lint` enforces the ceiling; do not test it.
- Bold marks the one thing to act on in a beat: at most two bold phrases per beat, never
  inside a choice label, never twice in one beat. Most beats get none.
- Do not mark up names. Places and people are coloured at render time from the content
  index; a `**name**` in prose turns into a bold name, not a highlighted one.
- Choices say what the traveler does, not how they feel about it. No polarity-only labels.
- Register: plain, concrete, a little dry. No similes that explain. No anachronism; money
  is silver and shekels, time is the second hour and the day mark.
- Endings are quiet. Nobody delivers the moral, and no scene apologises for being small.
- Withhold what a person would withhold. Mystery is a decision recorded on the card, never
  a fog the prose hopes will read as depth.

## Three approved pages

### charcoal-yard

Why it is the standard: The tightest example of stakes that are domestic rather than dramatic: a child's pride, a workshop's fuel, and a stranger who can help by not helping.

> The girl comes across the yard with the basket against her chest and her chin up. Ada watches from the forge without moving. "She will drop it," Ada says, "or she will not. It is her basket."

### smithy-word

Why it is the standard: Learning a word by being laughed at. The vocabulary the game teaches arrives inside a joke, never as a glossary.

> She says it twice, slowly, and then laughs at your face. "You will not need it. Nobody buys a tripod twice." The girl says it again, quieter, and Ada pretends not to hear, which is as good as saying she is pleased.

### sibtu-settle

Why it is the standard: The five shekels change hands in three sentences and the register does not rise. The slice's clearest proof that a resolution can be quiet.

> "You sold it, then." She sets the shuttle down and holds out her hand, palm up, as if the price were a weight she could check. "Five. **The market gives five**, and I am not asking for more than the market."

## Not included

- The rest of canon: other characters, regions outside this scene, the act structure.
- Other stories and their scene outlines.
- `docs/design/generated/` tables and the mechanics lock.
- The audits (`dialogue-audit.md`, `slice-arc-audit.md`) and `docs/design/drafts/`.
- The rest of the benchmark and its snapshots.
- Save format, engine code, and any gate output beyond the rules above.
- The other scenes' cards, and the full prose of any scene this brief is not about.
