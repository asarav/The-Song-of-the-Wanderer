---
status: canon
---

# Destination dossier — Mycenae

**ID:** `dest.mycena` · **Region:** `region.aegean` · **Game phase:** Act I road opening
**Dates covered:** c. 1230–1185 BCE · **Author:** M9-T01 research pass · **Reviewer:** not yet assigned (M9-T07 gate open)

Scope of this pass: [`README.md`](README.md) in this folder.

## 1. People and social roles

| Role                     | Attested?     | Notes                                                                   |
| ------------------------ | ------------- | ----------------------------------------------------------------------- |
| Palace officials         | documented    | Manage stores, labor, cult and exchange for the wanax.                  |
| Scribes                  | documented    | Keep Linear B records; writing is a palace tool, not a public literacy. |
| Smiths and bronzeworkers | documented    | Work bronze and tin; their output is counted.                           |
| Weavers and wool workers | documented    | Produce cloth for palace and exchange.                                  |
| Guards and retainers     | reconstructed | Control the gate, the road and the palace's visible force.              |

## 2. Food and drink

- Staples: barley, wheat, olives, figs, cheese.
- Common meal: bread, oil, pulse, greens.
- Drinks: wine, water; imported wine for elite.
- Market food: figs, cheese, flatbread.
- Elite/ritual: meat, wine, perfumed oil.
- Preservation: oil jars, grain stores, dried figs.
- Attested vs reconstructed: palace commodities are documented; daily menus are reconstructed.

## 3. Music

- Instruments: lyre, pipes, drum.
- Contexts: palace feast, procession, funeral.
- Performers: palace and shrine musicians.
- Cannot reconstruct: melodies and song texts.
- Diegetic use: a funeral lament; a feast song in the megaron.

## 4. Stories and oral tradition

- Heroic ancestral stories and palace foundation myths; the citadel's monuments are arguments about the past.
- Tellers: court poets, priests, old retainers.
- Variants: the palace version makes the dynasty older and more legitimate.
- Hooks: a tomb attributed to an ancestor who may not exist; a feast song that names a rival house.

## 5. Religion and ritual

- Deities: a Mycenaean pantheon with Zeus, Hera and others in later form; local names are partly uncertain.
- Sacred places: citadel shrine, chamber tombs, cult center outside the walls.
- Ritual: offerings, processions, funerary feasts.
- Funerary: shaft graves, tholos tombs, later chamber tombs.
- Roles: priests, priestesses, palace officials.
- Politics: monument and ritual make dynastic claims visible.

## 6. Language and scripts

- Spoken: Mycenaean Greek.
- Scripts: Linear B; literacy is confined to palace administration.
- Address: office and title first; the wanax's name is not used casually.
- Interpreters: scribes and court officials.
- Learning hooks: a scribe who teaches signs; a merchant who needs a petition.

## 7. Daily life

- Work: palace administration, bronze, wool, oil, grain, building.
- Household: extended; craft households attached to palace.
- Market: lower town below the citadel.
- Dress: wool, linen, bronze pins, sealstones.
- Recreation: gate, megaron court, tombs, festival days.

## 8. Historical change

- Mycenae is the far end of the Act I road and a major Aegean palace center.
- Its monumental walls and tombs are already old in this phase.
- No collapse is staged.

| Phase                  | From       | To         | What changes here                                                                                                    | Evidence                                                     |
| ---------------------- | ---------- | ---------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `phase.aegean.palaces` | 1230-01-01 | 1185-01-01 | The road opening: the destination is reachable, its market and passage work, and its wider cast is not yet authored. | Phase boundary is a play convention, not a historical event. |

## 9. Recurring characters and visitors

These are planned briefs, not authored runtime characters in this pass.

| Name     | Role             | Lives/visits | Arc potential                                                                                                                                                                            |
| -------- | ---------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Klymenos | Palace steward   | resident     | A guest-friend from the coast has not returned; three routes: force, compensation, or public witness.                                                                                    |
| Theano   | Weaving mistress | resident     | Knows which palace cloth is actually tribute and which is private trade. Still a brief: the authored Theano of §11 is the household's grandmother, a different woman with the same name. |
| Eumelos  | Gate captain     | resident     | Controls who enters and what they carry; his account is not the palace's.                                                                                                                |

## 10. Sensory identity

- One thing only this place has: the Lion Gate and the beehive tombs cut into the hill above the plain.

- Landscape: a citadel between dry hills, olive and cypress, the Argolid plain.
- Sounds: wind on the wall, hammers, sheep, feast drums.
- Smells: dust, bronze, oil, wine, smoke.
- Colors/materials: massive grey stone, red plaster, bronze, purple cloth.
- Animals: sheep, goats, dogs, hawks.
- Crowd/quiet: crowded lower town; wind-quiet citadel top.

## 11. The Act I household (A Borrowed Name)

The main thread of Act I is staged in the lower town, not in the palace: a house below the wall,
the household of a dead son, and a naming in the yard. The people are invented; the social
machinery they stand on is not. Design: `docs/design/threads-and-climaxes.md` §4, ADR-0094.

| Claim                                                                                               | Category                     | Source                                                          | Notes                                                                                             |
| --------------------------------------------------------------------------------------------------- | ---------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| A household's standing rested on a living male heir, and land and obligation passed with him        | strongly-supported (general) | Linear B land-holding and obligation tablets; survey literature | The game's "the house's place" is this model, simplified. No specific holding is claimed.         |
| A son could be away for a season on the household's business while his name stayed on a ship's list | plausible                    | Palace redistribution and ship-list material, general           | A ship's list as a household's claim is a game abstraction; no tablet is cited for it.            |
| A betrothal was arranged between households, and could be undone if the man's house failed          | plausible                    | Comparative and later Greek practice; no Linear B record        | Iphigenia's betrothal and her father's recall of her are invented for M9j.                        |
| Elite families buried their dead in grave circles marked by named stelae within sight of the wall   | documented                   | Grave Circle A at Mycenae, excavation reports                   | The grave, the reused name on it, and the letters left there are fictional.                       |
| A herald read a name aloud in a yard and the household answered for it                              | fictional                    | none                                                            | Authored for M9j-T05 so the three answers have a public stage; no procedure is claimed.           |
| The household's names are attested Greek given names                                                | documented (names only)      | Greek name stock                                                | Alkmene, Alkimos, Kleitos, Theano, Iphigenia, Perimos are real names; the people are invented.    |
| The grandmother's dying, the mother's prayer, and the son's death at sea are authored events        | fictional                    | none                                                            | No dated death, prayer or voyage is claimed; the divine hints stay ambiguous (02-protagonist §2). |

## Data model hooks

- **Destination:** `dest.mycena`
- **Region / phase:** `region.aegean` / `phase.aegean.palaces`
- **Routes:** see the destination entity's `routes` list.
- **Market and passage:** authored in this pass; full activities, cast and event pools remain open.
- **Phase states and deltas:** one opening phase; later phases are Act II work.

## Evidence ledger

| Claim                                                     | Category                       | Source                                    | Notes                                                     |
| --------------------------------------------------------- | ------------------------------ | ----------------------------------------- | --------------------------------------------------------- |
| The place existed and was occupied in the Late Bronze Age | documented                     | Excavation and survey literature, general | The destination is not invented.                          |
| The route connection is plausible for this period         | strongly-supported / plausible | See the route provenance                  | Exact schedules, fares and services are game abstraction. |
| Prices, crowd sizes and individual biographies            | fictional                      | none                                      | Authored for play; not historical claims.                 |
| Local cult names and political arrangements               | partly unresolved              | See open questions                        | The dossier avoids filling gaps with false certainty.     |

## Open questions

- The identity of the ruling dynasty in 1230 is not asserted.
- The lower town's extent and population are reconstructed.
- The dossier does not use later myth as history.

## Bibliography

- Mycenae excavation reports, general
- Linear B tablets and Late Helladic IIIA-B pottery, general
- Late Bronze Age Argolid palace economy, general
