# Arc — `<title>`

**ID:** `arc.<region>.<slug>` · **Owner:** `char.…` / `family.…` · **Tier:** major / recurring
**Acts:** … · **Author:** … · **Provenance:** documented / strongly-supported / plausible / fictional

## Premise

One sentence: what is at stake for this person, and why does it matter to them even if
the player never appears?

## Stakes and pressure

- **What they want:**
- **What they fear losing:**
- **What the world does to them:**
- **What the player can change:**
- **What the player cannot change:**

## Beats

| #   | Beat ID      | Window | Conditions | Scene   | Choices → effects | Next    |
| --- | ------------ | ------ | ---------- | ------- | ----------------- | ------- |
| 1   | `beat.intro` |        |            | `dlg.…` |                   | 2       |
| 2   |              |        |            |         |                   | 3 / end |
| 3   |              |        |            |         |                   |         |

At least three beats. At least one beat must be reachable without the player present.

## Branches

- **Choice:** …
- **Presence:** player was there / was elsewhere
- **Timing:** arrived before / after the window
- **Relationship:** trust band …
- **World:** phase or local state …

## Resolutions

| State                | Condition | World effect | Knowledge delivered |
| -------------------- | --------- | ------------ | ------------------- |
| `resolved.helped`    |           |              |                     |
| `resolved.refused`   |           |              |                     |
| `resolved.offscreen` |           |              |                     |

## Failure states

| State         | Condition | Consequence | Successor |
| ------------- | --------- | ----------- | --------- |
| `failed.lost` |           |             |           |
| `failed.dead` |           |             |           |

## Successor

If the owner can die or disappear, who carries the stakes forward?

- **Character:**
- **Family/descendant:**
- **Apprentice/colleague:**
- **Rival who inherits the obligation:**
- **Institution/community:**

## Off-screen path

What happens if the player never meets this character? Describe the default resolution and
how the player might learn of it later (rumor, letter, changed state).

## Knowledge plan

- What the player can learn at each beat.
- What they may misunderstand.
- How a false impression is corrected, if at all.

## Continuity

- Itinerary and travel feasibility for each appearance.
- Ages and dates.
- Facts asserted and revised.
- Objects involved and their holders.

## Test scenarios

| Scenario     | Path covered                        |
| ------------ | ----------------------------------- |
| `scenario.…` | intro → helped → resolution         |
| `scenario.…` | intro → absent → off-screen failure |

## Author checklist

- [ ] Premise is personal, not a quest summary.
- [ ] Three beats, two acts.
- [ ] One resolution and one failure reachable.
- [ ] One path independent of the player.
- [ ] Successor defined if mortality applies.
- [ ] Knowledge path authored.
- [ ] Scenarios cover resolution and failure.
- [ ] Provenance recorded.
