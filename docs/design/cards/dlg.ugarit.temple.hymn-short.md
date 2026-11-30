---
dialogue: dlg.ugarit.temple.hymn-short
---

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
- `schedule` — waiting for her sets the temple omen for the next day

## What the player must understand

the short hymn cuts four lines with Ninshubur; the long one is her sister's; the feast is off-stage

## Voice

singer's pauses; plain words about the temple, careful ones about her sister

## Forbidden moves

explaining the name; staging the feast; making the goddess answer
