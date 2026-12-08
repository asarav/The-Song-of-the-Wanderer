# Brief — dlg.ugarit.archive.baskets

Everything a drafting pass needs, and nothing else. Write to this packet; if the packet
is missing what you need, the brief is wrong and should be rebuilt, not supplemented.

## Story

Story: `the-empty-shelf`

### Premise

The palace is moving its tablets into a dry room off the courtyard. The steward's clay
tag names the scribes who will keep the room; Yada, who taught the steward his signs, is
not one of them. He asks the player to read the tag because his eyes are tired and because
he already suspects. Then he opens the basket from the north, where the text his dead
teacher promised him should be, and finds only the dead man's tag. That night he copies
the room's catalogue line onto a blank tag and writes his own name under it.

### Reader

Assume no knowledge of clay tablets, archive baskets, clay tags or stewards. The story
must teach, in action: tablets are the palace's records and are kept in labelled baskets;
the label is a clay tag tied to the basket; the steward is the official who decides who
works in the room; a copy is not the same as a place on the list. The player needs no
money vocabulary. The tag is read on the page, not explained in a lecture, and the empty
basket is shown before Yada names what is missing. The reader test is whether the player
can say, after the first scene, why a man who taught the steward is reading his own
exclusion from a label.

### Beginning, middle, end

Beginning: Yada asks for a reading and gets one, or a polite evasion, or a question that
makes him say what he expected. Middle: the north basket is opened and the promised text
is not in it; the dead teacher's tag is. End: after the archive is sealed, Yada copies the
room's line and adds his own name. The palace never grants him the room. The tag does not
change the palace; it changes what he can say he did.

### Character arcs

Yada wants the text his teacher promised and a student who does not waste his morning.
He believes a list is a thing that can be answered with another list. He does not stop
believing it. What changes is that he stops waiting to be entered and writes himself a
record instead — small, under the official line, where it can be read as a note rather
than a claim. The story does not reward this with a position.

## Card

# dlg.ugarit.archive.baskets — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Yada, a palace scribe, and the traveler

## Nodes

- `shelves`
- `truth`
- `lie`
- `expects`
- `north`
- `dead-man`
- `kept-tag`
- `done`
- `close`

## Wants

Yada: the text his teacher promised, and a place on the room's tag

## Knows

which basket came from the north; whose hand wrote the dead man's tag; that the steward was his student

## Conceals

that he has already read the tag and asked the player to say it aloud

## Will not say

that he wants the player to lie for him

## What changes

- `relationship` — the player either reads the truth, avoids it, or asks what he expected
- `journal` — the day ends with the dead teacher's tag in Yada's sleeve

## What the player must understand

the tag names the room's scribes, and Yada is not one; the empty basket holds a promise, not a tablet

## Voice

catalogue cadence, short sentences, dry humor at his own expense

## Forbidden moves

a speech about merit; a steward who appears to reverse the list

## Contract

Scene: `dlg.ugarit.archive.baskets`
Goal: Read the steward's tag without being lied to
Obstacle: Yada's eyes, his pride and the name that is not on the list
Turn: He learns the room is not his
Stakes: Whether he goes with the archive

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
