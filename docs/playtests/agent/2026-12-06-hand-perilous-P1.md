# Hand run — Perilous vs gentle, the first decision (seed `phase3-perilous-11`, run P1)

**Session type: agent session (not human evidence).**
**Seed:** `phase3-perilous-11` · **Run:** P1 · **Difficulty:** perilous
**Compared against:** run G1, seed `phase3-emar-11`, gentle (same build, same form, same first
decision).
**Build:** `act-one-redesign` / `a22f689`, dirty tree `cdee1ccd…`, Chrome 1280×800, dev server
`http://127.0.0.1:5175`.

## The comparison

|                      | Gentle (G1)                                                                                                                                | Perilous (P1)                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| Seed                 | `phase3-emar-11`                                                                                                                           | `phase3-perilous-11`                              |
| Purse on landing     | **60 shekels**                                                                                                                             | **24 shekels**                                    |
| Health               | **8/8**                                                                                                                                    | **6/8**                                           |
| Food / Water         | 5 days / 5 days                                                                                                                            | 5 days / 5 days                                   |
| Weather line (day 1) | "Rain comes in from the sea in long gray sheets."                                                                                          | "A cold wind works through the streets."          |
| Opening narration    | identical                                                                                                                                  | identical                                         |
| First decision       | _Go up the hill to the gate._ / _Ask the man with the tally board what oil fetches here._ / _Stand a moment, and name what I am here for._ | **identical, same order, same words**             |
| Aim options offered  | _Make the crossing pay._ / _Learn what the scribes write._ / _Find a house that will stand for me._                                        | not reached in P1 (stopped at the first decision) |

## What Perilous actually changes

1. **Purse: 60 → 24.** A passage, a room and a fine are all in reach on gentle and only some of
   them on perilous; the form says so in as many words ("A thin purse, six health, and a harder
   road").
2. **Health: 8/8 → 6/8.** Two points less of the one bar the game spends on passages, squalls,
   pumps and chisels. In the `cyprus-letter` crossing earlier in this pass, the same run of road
   events took health from 6 to 4; on perilous that journey starts with no margin at all.
3. **The weather is rolled from the seed, not the difficulty** — a different line in each run, so
   the difference in weather is the seed, and must not be read as the difficulty.
4. **Nothing about the first decision changes.** Same three options, same order, same wording;
   difficulty is a resource setting, not a gate on the opening. That is worth writing down
   because the design note ("heres the odds the road asks of you") could be read as promising
   different choices.

## Marks

| Branch                                       | Class                                        | Mark                                                                             |
| -------------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------- |
| difficulty `perilous` (the unplayed setting) | **crossed**                                  | state: difficulty `perilous`, 24 shekels, health 6/8                             |
| difficulty `gentle`                          | **crossed** (G1)                             | 60 shekels, health 8/8                                                           |
| first decision `name what I am here for`     | **crossed in G1**, offered identically in P1 | aim flags in G1                                                                  |
| `perilous` aim path                          | **cost**                                     | P1 stopped at the first decision; the aim scene was not taken on this difficulty |

No bug from the comparison: the difficulty promise ("the odds the road asks of you") holds for
resources and shows no sign of gating choices at the opening.
