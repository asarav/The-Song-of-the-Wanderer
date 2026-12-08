# Brief — ada-tin.smithy

Everything a drafting pass needs, and nothing else. Write to this packet; if the packet
is missing what you need, the brief is wrong and should be rebuilt, not supplemented.

## Story

Story: `ada-tin`

### Premise

Ada makes good blades for men who will never think of her and beautiful bad ones for a
goddess who does not write. The story is about craft as inheritance and as stubbornness:
she will not sell the yard for a price some man decides on his way to lunch. The player
should leave understanding that the tin mattered less than being weighed honestly.

### Beginning, middle, end

Beginning: the player sells tin at the forge and Ada lets the girl watch the weighing,
which is a courtesy and a lesson at once. Middle: the girl carries charcoal too heavy for
her, and the player decides whether to take a handle, let her carry it, or watch; the
night firing shows the same yard after dark, the mould that will not wait for daylight,
and Ada talking about her father. End: the blade is finished and goes to the goddess or
to its man, and the girl is still sorting charcoal by size — the arrangement holds.

### Character arcs

Ada wants the yard kept and the girl taught; she believes that being paid honestly is
worth more than being liked, and that her father's sale is a debt she is still paying.
She does not soften, but she does let a stranger stand at the forge, and she says the
girl will be better than her, which she has told no one else.

## Card

# dlg.cyprus.ada.smithy — conversation card

Who wants what, who knows what, and what the scene changes. The card is written before
the prose and checked against it: `pnpm card:check` fails when a card is missing, names a
node that does not exist, or claims a change the node's answers do not carry.

## Who speaks

Ada, the girl, the traveler

## Nodes

- `light`
- `again-tin`
- `again-word`
- `again-work`
- `blade`
- `tin`
- `work`
- `word`
- `watched`

## Wants

Ada: tin at an honest weight and the girl taught what a fair scale looks like

## Knows

the tin is late; the mould will not wait; the yard was sold by her father

## Conceals

that she is proud of the girl, and that the votive blade is the best thing she makes

## Will not say

a price she has not weighed, or thanks for a courtesy

## What changes

- `money` — the tin is sold at the yard's weight
- `knowledge` — the word for tripod is learned or lost

## What the player must understand

she lets the girl watch the weighing on purpose; being weighed honestly is the courtesy

## Voice

imperatives and numbers; no similes; a smith's shop-floor bluntness

## Forbidden moves

a woman explained by her tragedy; a scale that cheats

## Contract

Scene: `dlg.cyprus.ada.smithy`
Goal: Sell the tin without being cheated
Obstacle: Ada's scale and her daughter's eyes
Turn: She lets the girl watch the weighing
Stakes: The workshop's season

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

### sibtu-settle

Why it is the standard: The five shekels change hands in three sentences and the register does not rise. The slice's clearest proof that a resolution can be quiet.

> "You sold it, then." She sets the shuttle down and holds out her hand, palm up, as if the price were a weight she could check. "Five. **The market gives five**, and I am not asking for more than the market."

### hannu-errand

Why it is the standard: A favour granted by an institution: the bread moves an inch, the hour is named, and nothing is called trust.

> "Not here." He does not look up. "Come back **at the second hour** and stand where the wall is in shadow. If I am not there, I was never asked." He pushes the bread along the wall toward you, an inch. "Eat something. You look like a man who has been sleeping on the mole. The palace does not bargain with the tired."

## Not included

- The rest of canon: other characters, regions outside this scene, the act structure.
- Other stories and their scene outlines.
- `docs/design/generated/` tables and the mechanics lock.
- The audits (`dialogue-audit.md`, `slice-arc-audit.md`) and `docs/design/drafts/`.
- The rest of the benchmark and its snapshots.
- Save format, engine code, and any gate output beyond the rules above.
- The other scenes' cards, and the full prose of any scene this brief is not about.
