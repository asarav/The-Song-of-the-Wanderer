# Development plan

**Status:** living document · **Owner:** whoever holds `STATUS.md` · **Updated:** 2026-12-08
**Horizon:** vertical slice → full multi-region, multi-century game

## 1. What we are building

A long-form narrative travel RPG for PC/Steam. The player is a merchant in the Late
Bronze Age who moves between cultures, trades goods, learns languages, builds
relationships and witnesses the collapse of the old networks. The protagonist does
not age normally; the game never explains why.

The chart is the world surface. It fills the viewport at two depths — the world and the
place underfoot — and shows what is known, what can be carried and which crossing is
possible. Marks are the controls; a modal reading opens over the chart. The world zooms
rather than opening a separate coast depth. The ledgers are dedicated screens, not
sheets; a scene is the other full-stage interlude during play. An act closes on an act
break, the one read-only passage between acts
([ADR-0102](DECISIONS/ADR-0102-an-act-break-hands-over-to-the-next-act.md)).

## 2. Strategy

Four movements, each with a hard gate:

1. **Prove the loop** on one small journey (M0–M4).
2. **Build for scale** before adding regions (M5–M8).
3. **Fill the world** region by region, with the whole chronology authored from
   the start (M9–M14). M9d makes the map accurate; M9e derives days from
   distance and pace; M9f generates travel from authored archetypes; M9g rebuilds
   Act I around stakes; M9h makes unknown travel a fogged point. M9i makes that
   slice a clean, reviewable foundation; M10 adds Egypt after it.
4. **Break it, rebuild it, end it** (M15–M17), then production (M18a–M19).
   M14b proves scale and M14c proves accessibility/localisation before the
   collapse adds another state layer.

## 3. Milestone board

| ID   | Milestone                                | Outcome                                                                                                                             | Status                                                                                                                                                                             |
| ---- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M0   | Bootstrap                                | Docs, skills, toolchain, shell                                                                                                      | Done                                                                                                                                                                               |
| M1   | Engine spine                             | Deterministic state, time, RNG, DSL, registry, saves                                                                                | Done                                                                                                                                                                               |
| M2   | Slice systems and graybox UI             | Market, travel, dialogue, journal, language, relationships                                                                          | Done                                                                                                                                                                               |
| M3   | Slice content                            | Ugarit and Cyprus authored end to end                                                                                               | Done                                                                                                                                                                               |
| M4   | Playtest and evaluation                  | Evidence for the slice questions; revise                                                                                            | Done                                                                                                                                                                               |
| M4b  | Slice revision                           | Cast, first twenty minutes, legibility, factory                                                                                     | Done                                                                                                                                                                               |
| M4c  | Narrative room                           | Canon, story-before-scene, cards, clarity, briefs                                                                                   | Done                                                                                                                                                                               |
| M5   | World model and timeline                 | Eras, phases, propagation, truth vs knowledge                                                                                       | Done                                                                                                                                                                               |
| M6   | Characters, arcs, lineages               | Lives that continue off-screen; recurring cast                                                                                      | Done                                                                                                                                                                               |
| M7   | Society, culture, economy                | Factions, obligations, language, customs, trade                                                                                     | Done                                                                                                                                                                               |
| M7b  | The protagonist's own account            | One authored stance, no meter, no answer                                                                                            | Done                                                                                                                                                                               |
| M8   | Authoring and QA utilities               | Studio, coverage, continuity, long-run simulation                                                                                   | Done                                                                                                                                                                               |
| M8c  | Foundation pass                          | Handoff, baseline, scenarios, faster check                                                                                          | Done                                                                                                                                                                               |
| M9   | Act I — Eastern Mediterranean            | Ugarit, Cyprus, Emar, the connected world                                                                                           | Closed                                                                                                                                                                             |
| M9b  | The road and the threads                 | Legs, encounters, health/food/water, Thread ledger                                                                                  | Closed — folded into M9f                                                                                                                                                           |
| M9c  | Stakes and consequence                   | Honor, points of no return, the collapse, conflict, wild places                                                                     | Closed — folded into Plan v12                                                                                                                                                      |
| M9d  | Map accuracy and terrain                 | One projection, authored terrain and water, fog grid                                                                                | Done                                                                                                                                                                               |
| M9e  | Distance and pace                        | Days and legs derived from route distance and mode pace                                                                             | Done                                                                                                                                                                               |
| M9f  | Generated travel                         | One to two scenes per leg from twelve to sixteen archetypes                                                                         | Done                                                                                                                                                                               |
| M9g  | Act I stakes                             | Opening, Ugarit, Cyprus, Emar, cast, contracts, rumors, prose                                                                       | Done                                                                                                                                                                               |
| M9h  | Unknown map and landfall                 | A fogged point, cancellation, learned fog, authored landfall                                                                        | Done                                                                                                                                                                               |
| M9i  | Foundation hardening                     | One supply owner, surface owners, contract docs, tracked source                                                                     | Done                                                                                                                                                                               |
| M9j  | Act I main thread                        | One main thread, the name at the gate, and the act gate                                                                             | Done                                                                                                                                                                               |
| M9k  | Act I world references                   | Rulers, past wars, nobles and tolls, in short lines from a speaker                                                                  | Planned — after M9n                                                                                                                                                                |
| M9l  | Act I's missing cities                   | Carchemish, Aleppo, Tarsus, Miletus, Wilusa; Knossos corrected                                                                      | Planned — after M9k                                                                                                                                                                |
| M9n  | Writing guardrails with teeth            | Ledger and market-free plans, hindsight, claim status, beat limits in every act, story spine                                        | Active — T05, T06 and T07 open                                                                                                                                                     |
| M9o  | One shape per story                      | Seven threads rebuilt to one want and one obstacle, arcs end on a loss, three shape gates, four audits of the families not yet read | Open — seven threads rebuilt, audit closed at T16–T18, clarity queue closed at T19 and the second reading at T20; T01, T04 and T06–T14 still unticked. M10 is the active milestone |
| M9p  | Art verification and repaint             | Every shipped plate read in the running game; the signed plates and the weighing board repainted; the finished-passage frame fixed  | Open — the 2026-12-13 look recorded six defects in ASSETS §1.4, none repainted                                                                                                     |
| M10  | Egypt and the Nile                       | Court, temple, army, river, Delta, and the first road into the Cargo                                                                | Active — M10-T01                                                                                                                                                                   |
| M10b | The Levant's other ports                 | Tyre and Sidon: dye, glass, harbour rivalry and the tin passing                                                                     | Planned — after M10-T01                                                                                                                                                            |
| M10c | The Cargo: systems and cast              | Tin entity, regard, the dated deadline, the audience, the carter                                                                    | Planned — with M10                                                                                                                                                                 |
| M11  | Nubia, Red Sea, Punt                     | Southern river and maritime networks                                                                                                | Planned                                                                                                                                                                            |
| M12  | Mesopotamia and Iran                     | Urban commerce, temple economies, caravan corridors                                                                                 | Planned                                                                                                                                                                            |
| M13  | South Asia                               | Post-urban Indus worlds and regional polities                                                                                       | Planned                                                                                                                                                                            |
| M14  | China                                    | Late Shang Anyang toward Zhou                                                                                                       | Planned                                                                                                                                                                            |
| M14b | Scale and performance gate               | Full-world load, save, memory and long-run evidence                                                                                 | Planned                                                                                                                                                                            |
| M14c | Accessibility and localisation readiness | Text size, keyboard, contrast and string contracts before M15                                                                       | Planned                                                                                                                                                                            |
| M15  | The Collapse                             | Authored waves, route loss, migrations, fates, record loss                                                                          | Planned                                                                                                                                                                            |
| M16  | The Reaction                             | Rebuilt networks, refugee communities, old debts (Act IV)                                                                           | Planned                                                                                                                                                                            |
| M16b | The Long Memory                          | A smaller, quieter world and inherited stories (Act V)                                                                              | Planned                                                                                                                                                                            |
| M17  | Epilogue and post-ending                 | Combined endings, one epilogue power, continued travel                                                                              | Planned                                                                                                                                                                            |
| M18a | Art and audio                            | One visual identity, regional art bible, soundtrack                                                                                 | Planned                                                                                                                                                                            |
| M18b | Accessibility and UX                     | 200% text, remapping, contrast, dialogue log, autosave                                                                              | Planned                                                                                                                                                                            |
| M18c | Localisation                             | Extraction, glossary, expansion tests, cultural review                                                                              | Planned                                                                                                                                                                            |
| M19  | Release engineering                      | Build, store integration, save compatibility, QA                                                                                    | Planned                                                                                                                                                                            |

Detailed files exist for M0–M10, M9i, M9p, M14b, M14c and M16b. M9d–M9h and M9i are closed, and
M10 is the active milestone at M10-T01. Later regions are split when their
wave begins, so their content is planned with the knowledge gained earlier.

## 4. What changed

The earlier base was a port page with a place page under it. That flow is retired:
its sidebar, page tabs, duplicate Continue and page-screen budgets no longer
describe a current surface. The map carries the base; a scene is the only full
stage.

Travel is no longer a fixed waypoint script. Distance, mode pace and ground make
the days. Each leg draws one or two authored variants; a patrol appears only where
it is near and conditional; a scripted ambush comes from a thread. The required
checkpoint is gone.

The world map is no longer a diagram. It has one projection, authored terrain and
water, aligned place marks, a distance scale and fog that is saved knowledge.
Unknown travel marks a fogged point and arrives at an authored landfall.

## 5. Architecture in one page

```
React screens (src/ui)
      │ intents
Zustand adapters (src/store)
      │ dispatch(command)
Pure engine (src/engine)
      ├─ kernel      state, commands, events, reduce
      ├─ time        calendar, eras, phases, scheduling
      ├─ dsl         conditions, effects, validation
      ├─ world       regions, destinations, routes, distance, pace, knowledge
      ├─ narrative   storylets, scenes, dialogue, arcs, generated travel
      ├─ characters  lifecycle, schedules, recurrence, lineages, recognition
      ├─ society     factions, obligations, conflicts, reputation
      ├─ culture     languages, scripts, customs, names, interpreters
      ├─ economy     goods, markets, contracts, transport
      ├─ journal     entries, index, codex, map knowledge
      └─ save        serialization, migrations, integrity
Content packs (src/content/packs/<region>)
Shipped tooling (tools/) and dev studio (src/studio)
```

Four load-bearing distinctions:

1. **Truth vs knowledge.** The world has objective state; the player has partial,
   possibly wrong knowledge. The map, journal and dialogue read knowledge, never
   truth. (ADR-0004.)
2. **Timeline vs events.** Eras and phases bound what is possible; events change
   state; storylets fill quiet moments. None are scripts. (M5.)
3. **Authored vs derived.** Content is authored; consequences are derived by
   propagation and effects. No geography, prose, people or route is generated live.
   (ADR-0002, ADR-0068, ADR-0071.)
4. **Definition, state, view, knowledge.** Every entity has an authored definition,
   minimal saved state, a pure derived view and a knowledge projection. Shared data
   is referenced, not copied; derived values are never saved. (ADR-0005.)

## 6. Gates

`pnpm check` runs typecheck, lint, tests, content and schema gates, docs and the
current map, road, story, explore and guardrail audits. Old port-page and
waypoint-checkpoint gates are retired. Human review is never replaced by a gate.

A task is done only when its milestone checkboxes, `STATUS.md` and `WORKLOG.md` are
updated and the current gates pass. A new mechanic needs a pillar, a decision, a cost
the player can see before choosing, and a screen where its state is legible.
