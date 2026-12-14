---
status: draft
---

# Honor

Source: [ADR-0055](../DECISIONS/ADR-0055-honor-is-one-axis.md). One axis, shown as a
band of words, not a bar.

## 1. What it is

`player.honor` is a number from 0 to 100, starting at 50. The player never sees the
number. They see a band:

| Range  | Band                              | How people meet you                                             |
| ------ | --------------------------------- | --------------------------------------------------------------- |
| 90–100 | A name a gate remembers           | Strangers know you before you speak; an oath is believed        |
| 70–89  | A person people trust             | A door is opened before you ask; a debt is extended             |
| 45–69  | An ordinary traveler              | No one expects anything of you either way                       |
| 25–44  | A person to count the goods after | A gate counts twice; a companion watches the purse              |
| 0–24   | A name a market keeps             | Some doors are shut; a guard is called; a witness steps forward |

Faction standing is separate and unchanged: it records how the faction regards the
traveller. Honor records how the traveller regards themself.

## 2. What moves it

- **Deeds, authored.** Helping on the road, keeping a promise, restoring what was
  taken, or refusing a cruel order raises it. Stealing, robbing or murdering lowers it.
- **Drawing on someone.** Drawing on a lawful watch records `assaulted` (-6). Drawing
  on outlaws records `defended` (+4). An animal or a neutral crossing records nothing.
- **Being caught.** A caught crime lowers honor and the faction's standing, and names a
  witness or an authority. Being caught is not the only cost of a crime; the act itself
  already moves honor.
- **No second scoreboard.** There is no per-faction honor, no honor matrix, and no
  honor points to spend.

## 3. What it changes

- How people meet you, through authored dialogue conditions (`honorAtLeast`,
  `honorBand`).
- Which quests are open, when the source authors an honor gate.

## 4. The escape from every gate

An honor gate is never a wall. Every source with an honor condition must list at
least one authored way around:

- pay restitution for the stolen good;
- work off the debt in a named place;
- let a companion take the blame;
- leave the town and return under another name or another errand.

`pnpm story:check` fails a source with an honor gate and no listed way around.

## 5. Crime

Steal, rob and murder use the same grammar in a town, a city and a wild place:
a witness, a guard, a faction response, and a record in the journal of what was
taken and who knows. There is no separate crime screen and no legal simulation.

## 6. What is not here

- No alignment axis, no good/evil meter, no paladin powers.
- No honor combat bonus: honor changes people, not damage.
- No automatic loss of the game.

## 7. The pinned tables

```json honor-tables
{
  "bands": [
    { "band": "kept", "at": 0 },
    { "band": "watched", "at": 25 },
    { "band": "ordinary", "at": 45 },
    { "band": "trusted", "at": 70 },
    { "band": "remembered", "at": 90 }
  ],
  "deeds": {
    "traded": 0,
    "bargained": 0,
    "helped": 4,
    "refused": -2,
    "learned": 1,
    "preserved": 3,
    "assaulted": -6,
    "defended": 4,
    "betrayed": -8,
    "stole": -6,
    "robbed": -10,
    "murdered": -25,
    "witnessed": 0,
    "travelled": 0
  },
  "gates": {
    "honor.gate.gate-watch": 70
  }
}
```

`pnpm honor:audit` pins the block above to the engine and the shipped gates; a
change to one deed's movement, one band edge or one gate threshold fails it.

## 8. Scenario

1. A traveller helps the porter at the gate; honor rises and no witness appears.
2. The same traveller steals from a stall and is caught: honor falls, the Hattusa
   court regards them one band lower, and the baker is named as a witness.
3. At the gate watch, honor below 70 refuses the postern until they stand three
   nights of the watch (the authored debt), which passes the gate and moves the day.
4. Step back: the gate stays open, recorded, and never resets.
