# Brief — copper-trade.meeting

Everything a drafting pass needs, and nothing else. Write to this packet; if the packet
is missing what you need, the brief is wrong and should be rebuilt, not supplemented.

## Story

Story: `copper-trade`

### Premise

Copper is worth what the boats say, and a broker who says otherwise is lying to somebody.
The story is about honesty as a negotiating position: Kinyras will not cheat the count, and
he will not forgive a man who charms him. The player should learn that in this yard a fair
price is a number you can repeat.

### Beginning, middle, end

Beginning: the player meets Kinyras counting a stack that has already been counted; he
names the yard price, nine the ingot, ten to a stranger. Middle: the player can sell at
that price or argue it up to thirty-six, and the argument is respected rather than
punished. End: news from Enkomi arrives and the player may carry it back, sell it, or
keep it — and whichever they choose, the price moves because somebody decided something,
which is the whole lesson.

### Character arcs

Kinyras wants a yard that cannot be taken from him again; he believes charm is how his
father lost it, so he trusts only what he can weigh twice. He does not change, but he
offers the player the only intimacy he has: the count, and the admission that he counted
it himself.

## Card

# dlg.cyprus.kinyras.meeting — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Kinyras, the traveler

## Nodes

- `greet`
- `again`
- `after-deal`
- `seal`
- `grain`
- `offer`

## Wants

Kinyras: to know whether the traveler counts like a man or talks like one

## Knows

the yard price; what the palace seal is worth; that his father lost the yard to charm

## Conceals

that he counted the stack himself before anyone came

## Will not say

a number he has not weighed twice, or the story of the lost yard

## What changes

- `faction` — the harbor's read on the traveler begins
- `journal` — the copper errand is recorded

## What the player must understand

the count is the language; a fair price is one you can repeat

## Voice

arithmetic in sentences; questions that are already prices

## Forbidden moves

a merchant who is only greedy; a count that cannot be checked

## Contract

Scene: `dlg.cyprus.kinyras.meeting`
Goal: Find out what copper is worth
Obstacle: A broker counting what he has already counted
Turn: He names the yard price without being asked twice
Stakes: A first trade on the island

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
