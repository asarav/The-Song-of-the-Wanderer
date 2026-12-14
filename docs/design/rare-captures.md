---
status: draft
---

# Rare captures and rewards

Source: [Conflict](conflict.md) · [Road and quests](road-and-quests.md) ·
[Crime](crime.md) · [ADR-0057](../DECISIONS/ADR-0057-conflict-is-an-authored-scene.md)

**Status:** proposal for a later milestone. Not scheduled, not implemented. M10 is
Egypt; this note records the idea so a future task can plan it.

## 1. The idea

Some encounters are with a **named person who is wanted**: a bandit, a pirate or a
criminal with a price on their capture. The traveller can beat them, take them alive
and hand them over at a city for a reward. They are rare, they keep to known ground,
and meeting one is a story the player can tell.

This is not a new combat system. It uses the existing conflict scene, the existing
road decks and the existing reward currencies.

## 2. Why it fits

- The road is the world; a named enemy gives a route a memory.
- Violence is a choice; capture is the third outcome beside rout and release.
- Truth is not knowledge; a rumour about where the target hunts can be wrong.
- The engine already has named characters, factions, standing, honor and silver.

## 3. The person, not a spawn table

A target is a **character** with a bounty record, not a new encounter entity:

- a character definition with a name, a people, a look and a reputation;
- a `bounty` record that names the authority, the alleged deed, the reward and the
  region where the claim holds;
- a **haunt**: one region and one to three routes or places where they operate;
- a **window**: a season, a phase or a range of days when they are abroad;
- a **rarity weight** and a cooldown, drawn from the existing seeded stream;
- one active target per region at a time, so the road does not fill with legends.

Names, deeds and rewards are canon and need provenance before they ship. A civic
reward for a captured bandit is **plausible** for the setting; a standing profession
of "bounty hunter" is not. Use the period's own words (a reward, a claim, the
magistrate's silver), not a modern wanted poster.

## 4. Finding one

Do not add a global random encounter roll. Use the road's authored deck:

- the target's storylet is in the decks for its haunt routes, with a low weight and a
  `when` that reads the season, phase and any `wanted` knowledge;
- a rumour, a victim's account or a notice at a city gate writes the knowledge that
  the target is abroad and where; the notice may be stale or wrong;
- the target leaves when the window closes and returns in a later season or year;
- a missed meeting is not a failure; the rumour remains until it is spent.

This is the Legendary Pokémon shape: a known area, a low chance, a persistent world
and a story around the search. Copy the anticipation, not the capture ball.

## 5. The capture

The fight still wounds or routs; it never kills. Capture is offered **after** the
enemy's nerve breaks, not at the start:

1. The enemy is `Breaking`, wounded or routed.
2. A new choice appears: **Take them alive**.
3. It has a visible cost: rope and a free cargo slot, or a guard's help, or a promise
   to the local authority. No cost, no capture.
4. A predator is never captured. A person with no bounty can still be taken, but no
   city will pay.

A capture is a scene effect, not a second fight. It sets the captive and closes the
conflict. The target is alive; killing remains outside the game's outcomes.

## 6. The escort

- One captive at a time. A second capture is refused with a reason.
- The captive takes one cargo slot and a small daily food and water cost. Tune this;
  do not turn the journey into a babysitting sim.
- A captive does not block a route, a sea passage or a night's rest by itself.
- A failed flee or a new fight on the way does not execute the captive. If the
  traveller loses them, they are at large again and the reward is unpaid.

## 7. The handover

At a city with the authority that made the claim:

- **Hand over the captive** pays silver and standing with that faction or city;
- the reward is paid only if the authority knows the deed; the captive is the proof;
- a city with no claim refuses politely and names the place that has one;
- the target is marked caught in world truth and removed from the decks; the player's
  knowledge records the reward and the name;
- the act may raise honor or lower it with the target's associates, and may open a
  later feud. This is authored, not automatic.

No new currency, no unique gear and no repeatable payout. One target, one reward.

## 8. State and data

The hard part is persistence. A captive is a person, not a good, so a cargo item is
the wrong shape.

Recommended, if this becomes a task:

- add `narrative.captives: { character: CharacterId; takenDay: number; claim: BountyId }[]`
  to the save, with a migration and a fixture;
- keep the target's world truth (`caught`, `atLarge`) in the existing character state,
  and the player's knowledge separate;
- the bounty record is content, referenced by the character and the authority;
- no derived value is saved: the escort cost is derived from the captive list and the
  day, not stored.

A save-format change needs an ADR and a migration. Do not sneak it into an encounter
task.

## 9. Gates for a future task

- `pnpm combat:audit`: capture is offered only on a broken enemy, never on a predator,
  and never replaces the non-violent exit.
- `pnpm road:audit`: every haunt is reachable, the weight and cooldown are authored,
  and a target cannot appear on a route outside its haunt.
- `pnpm stranded:audit`: a captive never removes the last legal way forward.
- `pnpm honor:audit`, `pnpm crime:audit` and `pnpm content:lint`: the handover's
  standing and honor effects are authored and covered.
- `pnpm art:ownership`: a named target owns a portrait and a plate.
- A scenario that meets, captures, escorts and hands over one target, and one that
  loses the captive on the way.

## 10. Open questions

1. Which milestone owns this? It is not M10. It needs a save migration, art, content
   and a gate, so it is at least a small milestone of its own.
2. Does the reward belong to a faction, a city or a temple? Pick one owner per target.
3. How does the player learn the haunt without a map marker? Rumours and notices are
   the intended answer; test whether players can find the target without a wiki.
4. Is a captive allowed on a sea passage? If yes, the captain needs a line and a fee.
5. How wrong may a rumour be? Wrong enough to send the player to the wrong road, not
   so wrong that the target is unfindable.

## 11. What this is not

- Not a new combat screen, grid, initiative or capture minigame.
- Not a global spawn system or a repeatable bounty board.
- Not a reason to kill; every target can be routed or released.
- Not canon until names, deeds and rewards have sources and a dossier entry.
