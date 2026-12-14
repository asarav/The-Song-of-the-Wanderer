# Brief — dlg.kadesh.ahat-milku

Everything a drafting pass needs, and nothing else. Write to this packet; if the packet
is missing what you need, the brief is wrong and should be rebuilt, not supplemented.

## Story

Story: `m9-new-harbors`

### Premise

Nebet keeps the temple’s second tally. Ahat-milku keeps a crossing right at the ford. Kupanta
copies a corrected treaty. Iason needs a hold filled before the wind turns. Kore counts fleeces
against a shepherd’s tag. Echephron records a ship under two names. Klymenos must vouch for a
stranger at the Lion Gate.

### Reader

Each first meeting must make the work legible before the ask: what is counted, who will read
it, and what the traveller can carry. The return scene must remember the first answer and give
a smaller piece of work rather than repeat the opening.

### Beginning, middle, end

Beginning: the worker states the mismatch. Middle: the traveller is offered the count or the
route. End: the traveller takes the work, names a price, or refuses; the return scene changes
the relationship and gives the next piece.

### Character arcs

Each recurring character wants a count that survives the palace, the temple or the harbor. None
has a full arc; their wants are local and their return scenes are the consequence.

## Card

# dlg.kadesh.ahat-milku — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Ahat-milku, the traveller

## Nodes

- `greet`
- `account`
- `close`

## Wants

Ahat-milku: Her family’s right to sell water at the ford

## Knows

A chariot officer has begun charging for the same water.

## Conceals

how much of the outcome they have already decided before the traveller speaks

## Will not say

a promise they cannot write down, or thanks they would have to mean

## What changes

- `flag` — the outcome is written as a flag the arc or return scene can read
- `relationship` — trust or affection moves with how the answer was given

## What the player must understand

She asks the traveller to carry a complaint, not a coin.

## Voice

Working voice: concrete nouns, measured claims, no speeches.

## Forbidden moves

a problem solved by a speech alone; a local who exists only to explain the road

## Contract

Scene: `dlg.kadesh.ahat-milku`
Goal: She sells water at a crossing her family has kept for three generations.
Obstacle: A chariot officer has begun charging for the same water.
Turn: She asks the traveller to carry a complaint, not a coin.
Stakes: Ahat-milku’s place at the upper ford, and whether the traveller is useful or merely passing.

## House style

- Write for the reader in docs/design/07-player.md: a modern adult who does not know this period. Anchor one unfamiliar term in action or a person's need before a choice, and never explain the world to the reader.
- After each beat the player must be able to say what is happening, what is at stake and what each answer does, using only this scene and the last.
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

> She says it twice, slowly, and then laughs at your face. "You will not need it. Nobody buys a three-legged stand twice." The girl says it again, quieter, and Ada pretends not to hear, which is as good as saying she is pleased.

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
