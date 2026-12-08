# Brief — palace-seal.gate-queue

Everything a drafting pass needs, and nothing else. Write to this packet; if the packet
is missing what you need, the brief is wrong and should be rebuilt, not supplemented.

## Story

Story: `palace-seal`

### Premise

The palace needs something carried and cannot write it down; the gate is the machine that
turns a person into a line in a ledger. The story is about what a favour costs when it is
granted by an institution rather than a friend, and why the man at the gate keeps two
ledgers. The player should end it unsure whether they were trusted or used.

### Beginning, middle, end

Beginning: a petitioner waits at the gate and Yada decides what the seal says, not what
the man says — the gate reads marks, not appeals. Middle: Hannu gives the errand at the
second hour, in shadow, with the bread pushed an inch along the wall; the player may take
it or refuse, and the night watch shows the same man off duty, walking the mole because
his house is empty. End: the seal reaches Kinyras and the count is short, or the player
never returns; Hannu's disappointment is administrative, not angry.

### Character arcs

Hannu wants a year without an incident and a son's place at the harbor school; he believes
that rules he finds foolish are the only thing between the gate and chaos. He does not
change; he admits, once, that his house is empty, and goes on walking. Yada wants the
archive read correctly; he believes a catalogue is a kind of honesty, and he is right
about that in a way that costs him nothing.

## Card

# dlg.ugarit.gate-queue — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Yada, a petitioner, the traveler

## Nodes

- `gate`
- `accepted`
- `closed`

## Wants

Yada: the tablet read correctly; the petitioner: admission

## Knows

the marks on the seal; what the hall will and will not hear

## Conceals

that he could admit the petitioner and chooses not to

## Will not say

that the gate is a machine and he is a part of it

## What changes

- `money` — the fee is paid, waived, or the queue keeps its shape

## What the player must understand

the gate reads marks, not appeals; Yada is not cruel, he is procedural

## Voice

catalogue cadence; names things by their record

## Forbidden moves

a bureaucrat who is secretly kind; a petitioner who is only a lesson

## Contract

Scene: `dlg.ugarit.gate-queue`
Goal: Move the petitioner’s tablet through the gate.
Obstacle: Yada will not take an unsealed tablet from a man with no patron.
Turn: The traveler can vouch, pay, or leave him waiting.
Stakes: A stranger’s errand and Yada’s trust.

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
