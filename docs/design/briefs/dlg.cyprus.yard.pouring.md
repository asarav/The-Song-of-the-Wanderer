# Brief — dlg.cyprus.yard.pouring

Everything a drafting pass needs, and nothing else. Write to this packet; if the packet
is missing what you need, the brief is wrong and should be rebuilt, not supplemented.

## Story

Story: `the-shelf`

### Premise

A man from the harbor promised a blade to the goddess and then did not want to give up a
good one. Ada made him a beautiful blade too weak to use, and the buyer comes at dusk.
Before he does, the blade goes on the yard's shelf with a cup of oil. Ada's daughter wants
to carry it. The player can give oil, hold the blade, or ask who promised it; whatever
happens, the girl carries the blade and Ada lets her.

### Reader

Assume no knowledge of votives, household shrines or oil offerings. The story must teach:
a votive is a gift promised to a god, not goods for sale; the blade is beautiful and
deliberately not strong enough to use; the buyer promised it; the shelf in the yard is the
shrine; poured oil is an offering. No goddess is named. The reader test is whether the
player can say why Ada is proud of a blade that would fail in a fight, and why the girl
carrying it matters.

### Beginning, middle, end

Beginning: the blade on the bench, the shelf, the jar, and the buyer's expected hour.
Middle: the player gives oil, holds the blade, or asks who promised it; Ada pours and the
girl takes the blade before Ada can. End: the blade is on the shelf, the buyer will take
it in the morning, and Ada says the best thing she makes is the thing nobody uses.

### Character arcs

Ada wants tin enough to finish the season and her daughter to learn the trade properly.
She believes a votive is not a waste if the work is seen. She does not soften toward the
buyer or explain the goddess. What changes is the girl's place in the ritual: she is not
watching from the door, she is carrying the best work in the yard. Ada's permission is
the whole arc.

## Card

# dlg.cyprus.yard.pouring — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Ada, smith; her daughter; the traveler

## Nodes

- `bench`
- `promised`
- `pour`
- `girl`
- `watch`
- `done`
- `close`

## Wants

Ada: the votive on the shelf before the buyer comes; the girl: to carry it

## Knows

the buyer's promise; that the blade is deliberately weak; that the oil is for the people who see it

## Conceals

that she is proud of the girl and will not say so

## Will not say

the goddess's name; that the buyer is getting what he asked for

## What changes

- `items` — giving oil spends one oil and puts it on the shelf
- `relationship` — giving oil or holding the blade warms Ada; watching does not
- `flag` — ada.votive records that the blade reached the shelf
- `journal` — the journal records the blade, the cup and the girl carrying it

## What the player must understand

a votive is a gift promised to a god, not goods; the blade is beautiful and useless on purpose; the girl carrying it is the point

## Voice

smith's shorthand; measures and edges; no mysticism

## Forbidden moves

naming a goddess; making the blade magical; a buyer who appears

## Contract

Scene: `dlg.cyprus.yard.pouring`
Goal: See the votive blade to its shelf
Obstacle: The girl is small and the blade is not
Turn: Ada lets the girl carry the best thing she makes
Stakes: The workshop's best work and the girl's place in it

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
