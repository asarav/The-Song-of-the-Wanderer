# Brief — dlg.ugarit.sibtu.arc

Everything a drafting pass needs, and nothing else. Write to this packet; if the packet
is missing what you need, the brief is wrong and should be rebuilt, not supplemented.

## Story

Story: `m9-household-counts`

### Premise

Belet must decide whether a name stays in the hymn. Hannu must answer a palace letter without
reading it. Sibtu must keep a woman and a cloth from being taken. Kinyras must open a sealed
copper share without naming his partner a thief.

### Reader

Each scene names the instrument, the room and the person who will read the result. The player
should be able to say what the public cost is before choosing: a place in the choir, a gate
post, a workshop’s wool, or a partnership.

### Beginning, middle, end

Beginning: the holder of the count states what the room wants. Middle: the traveller is offered
the instrument or the public place. End: the count is made public, paid for, forced, or given
way, and the arc records the outcome.

### Character arcs

Belet wants the name kept without losing the temple. Hannu wants the gate to keep its name.
Sibtu wants the workshop to keep its door. Kinyras wants the share opened without a thief.
Each has a reachable resolution and failure.

## Card

# dlg.ugarit.sibtu.arc — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Sibtu, the traveller

## Nodes

- `open`
- `choice`
- `settled`
- `refused`
- `close`

## Wants

Sibtu: Work for three more pairs of hands

## Knows

The quarter will side with the household if the street is made angry

## Conceals

how much of the outcome they have already decided before the traveller speaks

## Will not say

a promise they cannot write down, or thanks they would have to mean

## What changes

- `flag` — the outcome is written as a flag the arc or return scene can read
- `relationship` — trust or affection moves with how the answer was given
- `money` — silver changes hands
- `health` — the answer costs reserve

## What the player must understand

Sibtu asks the neighbors to come in and count the weave

## Voice

Terse, concrete, refuses pity. Speaks to the loom; uses the children to end a conversation.

## Forbidden moves

a problem solved by a speech alone; a local who exists only to explain the road

## Contract

Scene: `dlg.ugarit.sibtu.arc`
Goal: Keep the woman and the cloth from being taken without a hearing
Obstacle: The quarter will side with the household if the street is made angry
Turn: Sibtu asks the neighbors to come in and count the weave
Stakes: A refuge, a bolt of cloth, and whether the workshop quarter closes its doors.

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
