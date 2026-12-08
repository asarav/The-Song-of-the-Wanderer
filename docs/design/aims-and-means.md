---
status: draft
---

# Aims and means — proposal

**Status:** T12a–T12c implemented; reference grammar folded in; scale still draft · 2026-11-30
**Related:** [ADR-0039](../DECISIONS/ADR-0039-aims-are-chosen-means-stay-implicit.md) ·
[Ways through](ways-through.md) · [Reader rules](07-player.md) · [Acts](03-acts.md) ·
[ADR-0047](../DECISIONS/ADR-0047-depth-lives-in-the-world.md) ·
[ADR-0049](../DECISIONS/ADR-0049-questlines-are-capped-threads.md) · [The pivot](the-pivot.md)

This is a design note, not canon. It records how the traveller gets a direction and how
late-game capability grows without a second economy.

## 1. The triad

- **Aims — why.** One or two active aims, chosen by the player, that say what this run is
  for.
- **Means — what.** Silver, goods, people, knowledge and standing, all already in the save.
- **Ways through — how.** The routes a situation offers; see `ways-through.md`.

The three are related but not interchangeable. An aim without means is a wish; means
without an aim is accumulation; a situation tests whether the means and the aim are enough.

## 2. Aims

- Chosen in dialogue at authored moments, beginning in the opening. One or two active.
- Shown as a journal entry in the traveller's own words, with the next place or person that
  might matter. Not a quest log, not a checklist, not a score.
- Revisable at an authored moment at a cost (time, a relationship, a promise). Changing an
  aim is a decision, not a settings toggle.
- An aim steers which authored scenes, offers and situations the director favours. It never
  guarantees a route and never makes an irrelevant scene impossible.
- Aims are not classes. There is no aim menu at character creation, no aim points, and no
  aim that unlocks a family of checks.

T12c resolves this as an ordinary journal entry plus a flag per aim. There is no aim
record, points track or dashboard: the journal is the surface, and the flags let the
opening and Tiro read which directions are active. Choosing a second aim adds a second
journal entry; revising at Tiro clears the active flags and adds the new entry, leaving the
old entry visible as a past aim.

## 3. Means stay implicit

The save already holds what the traveller can bring to a situation:

| Mean               | Where it lives                                    | What it does                                              |
| ------------------ | ------------------------------------------------- | --------------------------------------------------------- |
| Silver             | `player.money`                                    | pays, bribes, buys passage, invests                       |
| Goods and capacity | `player.inventory`, `player.capacity`             | cargo, gifts, tools, trade                                |
| Reserve            | `player.stamina`                                  | physical effort, travel, force                            |
| Knacks             | `player.knacks`                                   | fare, bargain, customs, reference                         |
| Languages          | `player.languages`                                | comprehension, speech, documents                          |
| Knowledge          | `knowledge`                                       | culture, powers, works, routes, who owes whom             |
| Passes             | `narrative.passes`                                | access, standing, a seal or letter                        |
| Relationships      | `narrative.relationships`                         | favours, trust, fear, obligation                          |
| Reputation         | `player.reputation`                               | local standing, not a global score                        |
| Retinue            | `narrative.characterStates`, `narrative.promises` | a named guide follows one crossing; his wage is a promise |

There is no commitment ledger, power screen or readiness score. A stake in a cargo is a
storylet or contract and appears where it was gained; a retainer is a person with a wage; a
caravan is cargo plus guards.

Physical development follows ADR-0014: authored training may raise the reserve maximum,
raise capacity, or reduce a route's exertion. It does not become a Body/Mind/Grace block.
A true attribute system would need its own decision and ADR.

## 4. Scaling without passive income

The same verbs work at every scale:

| Scale     | Example                                                               | What changes                                |
| --------- | --------------------------------------------------------------------- | ------------------------------------------- |
| Personal  | a fare, a small stake, a guide for one crossing                       | one payment, one due day                    |
| Household | a standing share in a caravan, a retainer on wages, a warehouse claim | a named counterpart, a recurring obligation |
| Network   | a caravan company, a ship share, a coalition of households            | several counterparts, authored resolutions  |

No daily income, no compounding, no background collection, no passive return. A commitment
resolves once in an authored scene; a wage is an obligation the traveller must meet. The
economy remains the one-purse, price-band model in ADR-0009 and ADR-0036.

## 5. The first hour

The opening should offer, in ordinary interactions:

- a first aim, chosen in conversation, that gives the run a direction;
- a small stake with Amnit or another existing character, offered as a storylet or
  contract, that can be refused;
- a first situation where the route depends on what the traveller already has.

The aim and the stake are not tutorials with a separate UI. They are the same kind of
conversation the rest of the game uses. A player who refuses both still has a coherent run.

T12a's stake is now authored: Amnit's winter grain share is a sixth contract on the
existing ledger, with a five-day due day, three ways in, a turn-in and a recorded failure.

T12b's retainer is also authored. Ilu-habdu is a named harbor guide hired for one
crossing. He is moved to `travelling`, his wage is an ordinary promise (silver or a
favor), and the patrol scene is his one authored edge. Refusal and the wage's settled or
broken outcomes are ordinary dialogue; there is no follower field, follower screen or
retinue ledger.

T12c's aims are authored in the opening: the traveller can name one direction, add a
second, or walk to the gate without one. The three aims are making the crossing pay,
learning the scribes' work, and finding a house that will stand for a name. Each is a
journal entry in the traveller's own words with a next person or place. Tiro can revise an
aim at the cost of his trust; the revision clears the active flags, records the new aim and
leaves the old entry as a past aim. There are no aim points, classes or quest log.

## 6. Endgame composition

M17's ending families read:

- active and past aims;
- means accumulated (silver, people, knowledge, standing);
- deeds and arc outcomes;
- the ways situations were navigated, including deferrals and returns;
- Providence events embraced, rejected, investigated or ignored.

No ending reads a single power total. The final choice may spend or preserve commitments,
but the ending is composed from the run, not unlocked by a threshold. Partial and failed
endings remain possible.

## 7. Historical frame

| Claim                                                                                                   | Confidence                      | Use                                                            |
| ------------------------------------------------------------------------------------------------------- | ------------------------------- | -------------------------------------------------------------- |
| Late Bronze Age merchant firms kept ships, cargo and agents, and could act as creditors.                | documented / strongly-supported | merchant houses are credible actors; no new institution needed |
| Hired guards, guides and caravan hands were part of trade.                                              | plausible                       | a retainer is a person with a wage, not a soldier in an army   |
| Household and craft debt to a merchant or temple was part of the economy.                               | plausible                       | debt is social and local; a scene, not a market                |
| A documented foreclosure wave at Ugarit is not attested.                                                | unresolved                      | no foreclosure system, land market or title registry           |
| Banking houses, branches, paper credit and deposit interest are not attested for this place and period. | unresolved / excluded           | no bank, no second purse, no interest clock                    |
| Silver circulated by weight, not coinage.                                                               | documented                      | all amounts stay in the existing silver ledger                 |

Merchant firms and ships are attested; the specific people and cargoes in the slice are
invented. The loans proposal (`loans-and-temple-depositories.md`) carries the sources and
the merchant-creditor variant. Do not cite Egibi, Murashu or the Old Assyrian firms as
Ugarit-period precedents; they belong to later or earlier worlds, and Egibi were not
bankers.

## 8. Anti-patterns

- A commitment dashboard, power score or readiness bar.
- Passive income, daily interest, compounding, background collection.
- A second purse, coin type or exchange-rate simulation.
- Land market, title registry, foreclosure meter, debt spiral.
- A private army, unit management, tactical combat or a militia screen.
- Aims as a quest log with rewards, or as a class chosen at character creation.
- A stake or retainer that exists only to raise a number.
- Frontier-level price optimization or a transport-upgrade tree smuggled into the current
  trade loop without a pillar decision.
- A maze of dialogue and actions that hides the next move; a conversation hub always
  returns to its topics, so the way forward is never behind a chain of probes.
- Depth bought with mechanics. The depth is the world, the story, the characters, the
  culture and the changing world; the mechanics stay simple and legible.

## 9. Trade depth and its limits

Trade is the ordinary loop that makes aims and situations possible: it gives a reason to
move, a reason to meet people and a practical way to prepare. It is not the game's
optimization layer.

The Frontier and Space Trader pleasure is legible route optimization: know the price,
judge the risk, fill the hold, find one more port. That is a different pillar from this
game's authored travel narrative. We should borrow its **clarity** — visible prices,
capacity, risk and a next opportunity — without importing its spreadsheet.

Depth inside the current pillar means:

- a named counterpart for the cargo, not an anonymous market row;
- a local pressure that changes what a good is worth to a person;
- a cargo whose value is not only its sale price: a promise, a gift, a household's need;
- a contract that turns a commodity into a relationship and a later scene;
- a rumor or letter that makes the next port worth trying.

If the project wants Frontier-level trading — price discovery as the main loop, route
arbitrage, transport upgrades that trivialize distance — that is a new pillar decision and
needs its own ADR. It should not be smuggled in as "more goods" or a quiet expansion of a
situation. Starcom: Nexus is a useful example of legibility and pacing, not of depth we
should copy wholesale.

## 10. Open decisions

1. **Resolved by T12a:** the first stake is a contract on the existing ledger, with no new
   state. The offer, refusal, step-back and resolution are authored dialogue nodes.
2. **Resolved by T12b:** no `following` field is needed. The guide uses the existing
   character location (`travelling`), a flag for the hire, and an ordinary promise for the
   wage. No save migration or new state shape.
3. **Resolved by T12c:** a journal entry plus a flag per aim, not a record or a promise-like
   shape. The opening chooses one or two; there is no aim ledger.
4. **Resolved by T12c:** changing an aim at Tiro costs one point of his trust and clears the
   active aim flags. The old journal entry remains as a past aim; there is no cooldown
   clock or repeatable free toggle.
5. Does an ending spend a commitment, preserve it, or only read it?
6. Which milestone owns the scale-up: T12d after T09/T10, or a later M8b/M9 task?

## 11. Sources consulted

- `docs/design/loans-and-temple-depositories.md` and its bibliography for credit, debt and
  the no-banking correction.
- `docs/HISTORY.md` for the confidence vocabulary.
- `docs/DATA_MODEL.md` §4 for the player's actual state; no stat block exists.
- ADR-0014 (one reserve), ADR-0029 (knacks), ADR-0037 (contracts), ADR-0039 (this note).

## 12. Where the depth lives — reference games

The pleasure of **The Big Al Game** (BBC, early 2000s), **Merchant of the Skies**
(Coldwild Games), **Caravaneer**, **Frontier** and **Space Trader** is not the depth of
their rules. It is the depth of the world they put a simple loop inside. The Big Al Game is
the least open-world sandbox of the set; Merchant of the Skies is the coziest and asks for
very little micromanaging. Both keep the loop readable and let the setting carry the weight.

**Cyberpunk 2077** and **Caravaneer** are the questline reference pair: the first names
the fixer, the place and the next step; the second keeps the board small. The lesson is a
capped board and a clear next line, not more branches. [Road and quests](road-and-quests.md)
§6 carries the rule.

This game takes that division seriously:

- **Depth of world, story, characters, culture and a changing world.** The Levant in 1230
  BCE is the source of the depth: a real trade coast, real scripts, real obligations and a
  world that moves whether or not the player does.
- **Simple and straightforward mechanics.** One purse, one health bar, Food and Water as
  day-counts, a small road-skill set, ordinary promises and a derived Thread ledger. A
  player should be able to say what a choice costs before making it.
- **No maze of dialogue and actions.** A conversation is a hub with three to five topics
  that each return to the hub; a situation offers two or three routes, and every route has
  an outcome line. The next move is never hidden behind a chain of nodes, and no scene is
  a dead end with nothing to do next.

If a later milestone wants a mechanic whose whole pleasure is optimization — a price
spreadsheet, a route solver, a caravan-upgrade tree — that is a new pillar decision and
needs its own ADR. It does not enter as “more depth” in the mechanics. The world can carry
as much depth as the fiction supports; the rules should stay thin enough to read at a glance.

ADR-0047 records that guardrail, and [the pivot brief](the-pivot.md) carries the gap
register and the long-term concerns; §8 already rejects depth bought with mechanics.
