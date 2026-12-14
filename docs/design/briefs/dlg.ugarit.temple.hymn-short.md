# Brief — dlg.ugarit.temple.hymn-short

Everything a drafting pass needs, and nothing else. Write to this packet; if the packet
is missing what you need, the brief is wrong and should be rebuilt, not supplemented.

## Story

Story: `the-short-hymn`

### Premise

The palace has sent a shorter version of the feast hymn. The short version cuts the four
lines that carry the name Ninshubur — the name from the east that Belet already explained
to the player. Her sister sang the long version at her funeral a year ago. On the last
rehearsal before the feast, Belet sings both and asks which the goddess would hear. The
feast happens off-stage; the story is the choice, not the performance.

### Reader

Assume the player has already heard the name Ninshubur explained in the mystery scene and
remembers that it would not leave Belet. The story must teach: the feast is close; the
palace has sent its own version; the short version removes four specific lines; the long
version is the one her sister sang at her funeral. It must not explain the name's meaning;
canon forbids that. The reader test is whether the player can say what each version costs
before choosing: the short one keeps the temple's peace and loses the name; the long one
keeps the name and risks the temple's displeasure.

### Beginning, middle, end

Beginning: Belet states the palace's version and her part in it. Middle: she sings both,
short then long, and the missing lines are audible as a room opening. End: she asks the
player to choose. The player can keep the name, cut it, or refuse; a refusal becomes the
short version by her own decision. The feast is never shown.

### Character arcs

Belet wants the feast sung properly and wants to know why the name will not leave her.
She believes the temple's version is easier and her sister's is a reason, and she cannot
tell which of those should win. She does not resolve the name's meaning. What changes is
her permission to choose one over the other in public. The player's answer gives her a
sentence to use, or takes the choice away.

## Card

# dlg.ugarit.temple.hymn-short — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Belet, temple singer, and the traveler

## Nodes

- `lamps`
- `wants`
- `both`
- `choice`
- `keep`
- `short`
- `refuse`
- `done`

## Wants

Belet: the feast sung properly, and to know what the name is owed

## Knows

both versions; what the temple asked for; what her sister sang

## Conceals

that she has already decided the short version is safer

## Will not say

that she wants the player to choose so she can blame them

## What changes

- `flag` — belet.hymn-kept or belet.hymn-cut records what she will sing
- `journal` — the journal records which version she chose
- `relationship` — keeping the name warms her; cutting it does not

## What the player must understand

the short hymn cuts four lines with Ninshubur; the long one is her sister's; the feast is off-stage

## Voice

singer's pauses; plain words about the temple, careful ones about her sister

## Forbidden moves

explaining the name; staging the feast; making the goddess answer

## Contract

Scene: `dlg.ugarit.temple.hymn-short`
Goal: Hear both versions and say which is true
Obstacle: The temple's shortened hymn and her sister's long one
Turn: She asks the player to choose what she sings
Stakes: The feast and her sister's memory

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
