---
status: draft
---

# Act I deferred payoffs

**Status:** reference record, 2026-12-16. This page lists the outcomes and promises an
Act I choice can leave open, so a later act's writer can find them instead of rediscovering
them in dialogue files.

## Open threads carried out of Act I

| Thread                                   | Set by                                                                                            | Visible now                                                                 | Planned later use                                                                                                             |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Belet's written line taken to the palace | `ugarit-belet-temple.json` (`belet.hymn` branch, "Carry the written line to the palace yourself") | Belet says the temple will learn who took it; the scene closes on that cost | The line returns in the palace thread of Act II (`docs/design/act-one-threads-rebuilt.md` §3)                                 |
| Tiro's changed aim                       | `ugarit-tiro-passage.json` (changing the aim after choosing it)                                   | Tiro says he will remember the change and his trust falls visibly           | A later Tiro scene may refer to the changed aim; the flag is `aim.crossing`, `aim.letters` or `aim.house`                     |
| Aleppo gate answer                       | `aleppo-kuwalanaziti-gate.json` (naming the town you walk to)                                     | The guard writes the answer on his tablet and lifts the bar or sends you in | A later Aleppo gate or citadel scene may read the named town; the choice is recorded in dialogue memory, not a hidden penalty |
| Ilu-habdu's wage promise                 | `promise.ugarit.ilu-habdu-wage`                                                                   | Journal tracks the promise; it settles or breaks in `ugarit-ilu-habdu.json` | No open promise at the Act I curtain unless the branch leaves it open; the Journal shows its state                            |
| Belet's oil and hymn knowledge           | `belet.oil`, `belet.hymn`                                                                         | Journal and codex record what Belet told the traveller                      | Future Ugarit temple scenes may refer back to what the traveller knows                                                        |

## Promise records in the slice

All `promise.*` records opened by slice content are listed here with their settling file.
The Journal shows each one until it is settled or broken, so none is a dead flag.

| Promise                         | Opened in                                                                           | Settled or broken in                                                 |
| ------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `promise.act1.bag`              | `act1-dying-man.json`                                                               | `act1-door.json`                                                     |
| `promise.ada.bench`             | `cyprus-ada-smithy.json`, `cyprus-hospitality.json`                                 | `cyprus-ada-smithy.json`                                             |
| `promise.amnit.witness`         | `cyprus-amnit.json`, `amnit-meeting.json`                                           | `cyprus-amnit-ledger-settled.json`                                   |
| `promise.emar.count`            | `emar-belessunu-temple.json`                                                        | `emar-temple-count-settled.json` or `emar-temple-count-refused.json` |
| `promise.emar.wool-credit`      | `emar-shaggar-abu-market.json`                                                      | `emar-shaggar-abu-market.json`                                       |
| `promise.law.amnit`             | `ugarit-law.json`, `amnit-meeting.json`                                             | `amnit-meeting.json`                                                 |
| `promise.shipti.brother`        | `ugarit-shipti-brother.json`, `cyprus-shipti-inn.json`, `cyprus-return-letter.json` | `ugarit-shipti-brother.json`                                         |
| `promise.sibtu.cloth`           | `ugarit-sibtu-ask.json`, `ugarit-refugee-ask.json`                                  | `ugarit-sibtu-ask.json`                                              |
| `promise.sibtu.roof`            | `ugarit-hospitality.json`                                                           | `ugarit-hospitality.json`                                            |
| `promise.ugarit.ilu-habdu-wage` | `ugarit-ilu-habdu.json`, `ugarit-tiro-passage.json`                                 | `ugarit-ilu-habdu.json`                                              |

## Rule for future acts

When a later act pays off one of these threads, show the consequence in a scene the
traveller can reach and, where it changes state, write it with an existing effect. Do not
add a hidden flag or a silent penalty to Act I to prepare it.
