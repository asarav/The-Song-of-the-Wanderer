# Brief — dlg.cyprus.harbour.net

Everything a drafting pass needs, and nothing else. Write to this packet; if the packet
is missing what you need, the brief is wrong and should be rebuilt, not supplemented.

## Story

Story: `the-net`

### Premise

A fishing net lies on the shingle with one edge caught on the mooring stake. The tide is
turning and will drag it. The knot is one Shipti did not tie, and the owner is inland.
Shipti stands at the top of the beach and says the net is not hers. The player can hold
the edge, work the knot, cut it free, or ask whose it is. There is no pay; the ending is
Shipti's account of what the tide did.

### Reader

Assume no knowledge of nets, mooring stakes or tides. The story must teach: the net is
pegged out to dry; the mooring stake is the post boats tie to; the tide is turning and
will drag it; the knot is one Shipti did not tie, so cutting it ruins a neighbor's net and
a week's catch; the owner is inland. The reader test is whether the player can say what
cutting the line costs and why Shipti will not be the one to touch it first.

### Beginning, middle, end

Beginning: the net, the stake, the incoming water and Shipti's disclaimer. Middle: the
player holds, works, cuts or asks; Shipti helps or watches, and the net is saved or torn.
End: she walks up the beach with it and says she will tell the owner the tide did it. The
brother is not mentioned; this is not his errand.

### Character arcs

Shipti wants travelers who pay on time and news from the mainland. She believes a neighbor
who leaves a net out has already accepted the tide's answer. She does not become generous
or sentimental. What changes is the story she will tell: if the player helps, she can say
the tide did it and mean something else; if the player cuts, the same sentence covers a
tear. She keeps the neighborhood's account in her own hands.

## Card

# dlg.cyprus.harbour.net — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Shipti, innkeeper; the traveler; an absent neighbor

## Nodes

- `shore`
- `whose`
- `hold`
- `knot`
- `cut`
- `saved`
- `ruined`
- `done`
- `close`

## Wants

Shipti: the net freed without her being the one who touched it first

## Knows

the tide; whose net it is; that the owner is inland

## Conceals

that she will not let it be lost if the player does nothing

## Will not say

thank you; the brother's name

## What changes

- `relationship` — holding or working the knot warms her; cutting it does not
- `journal` — the journal records the net, the tide and Shipti's account

## What the player must understand

the net is a week's catch; the knot is not hers; cutting saves the net and ruins it; the owner cannot be asked

## Voice

flat harbor talk; comments on the water, not on the player

## Forbidden moves

the brother; a reward; a neighbor who appears to judge

## Contract

Scene: `dlg.cyprus.harbour.net`
Goal: Free the net before the tide takes it
Obstacle: A knot Shipti did not tie
Turn: She lets the player help with another household's net
Stakes: A neighbor's net and a week's catch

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
