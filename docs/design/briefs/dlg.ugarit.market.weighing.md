# Brief — dlg.ugarit.market.weighing

Everything a drafting pass needs, and nothing else. Write to this packet; if the packet
is missing what you need, the brief is wrong and should be rebuilt, not supplemented.

## Story

Story: `the-weighing`

### Premise

Amnit is weighing a caravan's grain at the market beam scale. Her tally is one measure
short of the sacks, and she asks the player to hold the beam and call it level while she
writes. The player can call it true, shade it with a thumb on the pan, or refuse. The
missing measure went to Sibtu's household; Amnit never says so, but a blue thread on the
short measure's wrap is Sibtu's.

### Reader

Assume no knowledge of beam scales, weighed grain or a measure. The story must teach: grain
is sold by weight; the scale is a beam with a pan at each end and a fixed stone; the clerk
calls "level" when it balances; a measure is a standard basket, about a week's grain for a
household; Amnit's tally is one short. Shading is a thumb on the pan's rim, or calling
level a finger early, which makes her grain weigh heavier. The reader test is whether the
player can say what each choice does to the count and to Amnit before choosing.

### Beginning, middle, end

Beginning: the scale, the clerk, the fixed stone, the sacks and Amnit's request. Middle:
the player holds the beam and calls it true, shades it, or refuses; Amnit pays three
shekels, five, or nothing. End: the caravan moves on, Amnit writes the last line, and the
blue thread on the short measure's wrap is left without comment. The grain is counted; the
favour is not resolved.

### Character arcs

Amnit wants a grain contract that survives the winter and her household's name kept clean.
She believes a count can be made to serve the household without becoming a lie. She does
not confess or explain the missing measure. What changes is what she knows about the
player's hand: whether it can be trusted with a weight, and what that trust costs. The
story does not tell the player whether she was right to ask.

## Card

# dlg.ugarit.market.weighing — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Amnit, grain trader; a caravan clerk; the traveler

## Nodes

- `scale`
- `true`
- `shade`
- `refuse`
- `done`

## Wants

Amnit: the caravan counted and her household's name kept clean

## Knows

the tally is one measure short; the blue thread is Sibtu's; what the clerk will accept

## Conceals

where the missing measure went

## Will not say

Sibtu's name, or that she is asking the player to choose for her

## What changes

- `money` — true pays three shekels, shaded five, refused nothing
- `relationship` — true and shaded raise Amnit's trust; refused lowers it
- `faction` — shading lowers the merchants' standing
- `journal` — the journal records the count and what was paid

## What the player must understand

the beam compares the grain to a fixed stone; a measure is a basket; shading is a thumb or an early call; the pay matches the choice

## Voice

tally language; numbers first; no apology

## Forbidden moves

a confession about Sibtu; a lecture on honesty; a scale that decides for the player

## Contract

Scene: `dlg.ugarit.market.weighing`
Goal: Get the caravan's grain counted
Obstacle: One measure is missing from Amnit's side
Turn: She asks the player to call the beam
Stakes: A measure of grain and her name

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
