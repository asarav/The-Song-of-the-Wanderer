# Brief — dlg.kadesh.teshub-milku.meet

Everything a drafting pass needs, and nothing else. Write to this packet; if the packet
is missing what you need, the brief is wrong and should be rebuilt, not supplemented.

## Story

Story: `m9-inland-road`

### Premise

Abiram sells cedar against two lists and needs a stranger to carry his brother’s tablet to
Kadesh. Teshub-milku holds the ford and must settle a merchant’s claim before the caravan
leaves. Both scenes end with a public count, a payment, or a deferral.

### Reader

The player should understand that the cedar tally is a fraud before the road confrontation,
and that the ford case is about who will be named rather than who is guilty. Neither scene
requires the main mystery.

### Beginning, middle, end

Beginning: the broker or officer states the problem in work terms. Middle: the traveller is
offered a place where the count can be made public. End: the count is read, paid for, or
deferred, and the arc records which.

### Character arcs

Abiram wants his name clean without admitting the second list. Teshub-milku wants a record
that will survive Hattusa. Each can be helped, paid, forced, or refused; the resolution and
failure are both reachable.

## Card

# dlg.kadesh.teshub-milku.meet — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Teshub-milku, the traveller

## Nodes

- `ford`
- `case`
- `belief`
- `offer`
- `hearing`
- `close`

## Wants

Teshub-milku: A ford with no incident on his watch

## Knows

Both parties have already bought the people who might speak

## Conceals

how much of the outcome they have already decided before the traveller speaks

## Will not say

a promise they cannot write down, or thanks they would have to mean

## What changes

- `flag` — the outcome is written as a flag the arc or return scene can read
- `relationship` — trust or affection moves with how the answer was given

## What the player must understand

The officer offers the traveller a place where both sides can see them

## Voice

Military administrator. Formal, then suddenly plain.

## Forbidden moves

a problem solved by a speech alone; a local who exists only to explain the road

## Contract

Scene: `dlg.kadesh.teshub-milku.meet`
Goal: Get a hearing at the ford without becoming a paid witness
Obstacle: Both parties have already bought the people who might speak
Turn: The officer offers the traveller a place where both sides can see them
Stakes: A caravan hand’s pay, a merchant’s licence, and the officer’s record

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
