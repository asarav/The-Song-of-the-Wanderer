---
status: canon
---

# Timeline (draft)

**Status:** research skeleton. Dates are provisional and must be reviewed per region
before they appear in game text. Sources and confidence ratings belong in dossiers, not
here.

This is the human-readable spine. The data model for eras, regional phases, events, and
propagation is `WORLD_MODEL.md`. Each region milestone authors its own phase table; this
document records the shared historical anchors those tables must agree with.

The game's spine is not a single global event. The "Late Bronze Age collapse" is a set
of regionally varied transformations spanning roughly 1200–1100 BCE, with very different
local timings (spec §3.1). The timeline exists to schedule authored consequences, not to
simulate causes.

## 1. Game phases

| Phase                                         | In-world window (provisional)                                                                                                                                              | Player experience                                              |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Prologue                                      | c. 1230 BCE                                                                                                                                                                | Ugarit; learn the loop; first unexplained recognition          |
| Act I                                         | c. 1230–1215                                                                                                                                                               | The tutorial and one region; the connected world works         |
| Act II                                        | c. 1215–1195                                                                                                                                                               | The full world before the collapse: trade, factions, languages |
| Act III                                       | c. 1195–1175                                                                                                                                                               | The collapse: the network breaks and the reset lands           |
| Act IV                                        | c. 1175–1150                                                                                                                                                               | The reaction: rebuild under worse terms, find who is left      |
| Act V                                         | c. 1150–1050                                                                                                                                                               | The dark ages: a smaller world and what survived               |
| Epilogue                                      | c. 1050 onward (open)                                                                                                                                                      | The roads that remain: combined ending, continued travel       |
| Prologue and epilogue are bookends, not acts. | Act I ends well before the collapse; every act ends with a time skip and sets the next act's flags ([ADR-0053](../DECISIONS/ADR-0053-an-act-ends-and-the-next-begins.md)). |

Dates are a planning horizon, not a claim that every region changed on cue. Regional
storylines carry their own clocks. The windows here are regional; how long an act takes in
story time, and what a skip shows, lives in `act-clock.md`.

Climate phases, seasons, observances, and astronomical events are regional and authored.
They feed a derived `DayContext`; they are not a global mood. See `DATA_MODEL.md` §7 and
`WORLD_MODEL.md` §2.1.

## 2. Regional anchors

### Eastern Mediterranean

| Approx.      | Event                                         | Confidence         | Notes                          |
| ------------ | --------------------------------------------- | ------------------ | ------------------------------ |
| c. 1230      | Ugarit at its commercial height               | documented         | Opening setting                |
| c. 1200–1185 | Wave of destructions in the Levant and Aegean | documented         | Uneven, multi-causal           |
| c. 1185      | Ugarit destroyed and abandoned                | strongly-supported | Final archives; cause disputed |
| c. 1180      | Hattusa abandoned                             | strongly-supported | Hittite state dissolves        |
| c. 1200–1150 | Mycenaean palace systems fail                 | documented         | Regional variation is wide     |
| c. 1177      | Ramesses III defeats a coalition (year 8)     | documented         | Egyptian propaganda source     |
| c. 1150–1050 | Cyprus and coastal Levant reorient            | strongly-supported | New maritime networks          |

### Egypt and the Nile

| Approx.  | Event                                       | Confidence         | Notes                             |
| -------- | ------------------------------------------- | ------------------ | --------------------------------- |
| c. 1230  | New Kingdom administration; Ramesside court | documented         | Do not treat as static            |
| c. 1180s | War and consolidation under Ramesses III    | documented         | Temple reliefs are political art  |
| c. 1070  | End of the New Kingdom                      | strongly-supported | Third Intermediate Period follows |
| c. 900s  | Kushite polity consolidating at Napata      | strongly-supported | Do not backdate to Kerma          |

### Nubia and the Middle Nile

| Approx.        | Event                                   | Confidence | Notes                           |
| -------------- | --------------------------------------- | ---------- | ------------------------------- |
| c. 2500–1500   | Kerma kingdom                           | documented | Distinct from later Kush        |
| c. 1500–1070   | Egyptian imperial control of Kush       | documented | Uneven, negotiated locally      |
| c. 1070 onward | Local polities, changing Egyptian reach | plausible  | Detail is thin; write carefully |

### Mesopotamia and the Iranian plateau

| Approx.       | Event                                                                | Confidence         | Notes                                    |
| ------------- | -------------------------------------------------------------------- | ------------------ | ---------------------------------------- |
| c. 1230       | Middle Assyrian and Kassite Babylon                                  | documented         | Rivals, not one empire                   |
| c. 1207       | Tukulti-Ninurta I's reign ends                                       | documented         | Assyrian retrenchment follows            |
| c. 1210–1200  | Adad-šuma-uṣur of Babylon makes war on Assyria and recovers the city | documented         | Act II's war; Egypt is not a belligerent |
| c. 1155       | Kassite dynasty falls to Elam                                        | strongly-supported | Regional realignment                     |
| c. 1110–1050  | Aramean movements, Assyrian contraction                              | strongly-supported | Movement, not one invasion               |
| c. 911 onward | Neo-Assyrian expansion begins                                        | documented         | Outside early Acts                       |

### South Asia

| Approx.      | Event                                   | Confidence         | Notes                                 |
| ------------ | --------------------------------------- | ------------------ | ------------------------------------- |
| c. 1900      | Mature Harappan urban system declines   | documented         | Long before the game opens            |
| c. 1900–1300 | Post-urban regionalisation              | documented         | The world the player enters           |
| c. 1500–1200 | Early Vedic composition (oral)          | strongly-supported | Texts are not maps                    |
| c. 1200–600  | Painted Gray Ware in parts of the north | documented         | Material culture, not an ethnic label |
| c. 600       | Second urbanisation                     | documented         | Beyond the planned horizon            |

### China

| Approx.      | Event                              | Confidence         | Notes                                        |
| ------------ | ---------------------------------- | ------------------ | -------------------------------------------- |
| c. 1250–1046 | Late Shang capital at Anyang/Yinxu | documented         | Oracle bones, bronzes, royal tombs           |
| c. 1200s     | Royal campaigns and divination     | documented         | Contemporary inscriptions                    |
| c. 1046      | Zhou conquest of Shang             | strongly-supported | Date debated; later accounts shape the story |
| c. 1046–950  | Early Zhou consolidation           | documented         | Do not write as a clean moral victory        |

## 3. How the timeline is used

- Major events are **authored and scheduled**, never simulated (spec §3.4).
- Each event defines a date range, eligible locations, and local consequences. The same
  event can look different depending on where the player is and whom they know.
- Rumors precede effects. Refugees follow. Ruins remain.
- Regional storylines may run ahead of or behind the central Mediterranean arc.
- No event should be dated more precisely in dialogue than the evidence allows.

## 4. To research before M3

- Ugarit's final decades: political status, archives, port, and destruction layers.
- Cyprus in Late Cypriot IIC–IIIA: polities, copper, and off-island ties.
- Daily calendar and festival rhythms for both, enough to make time legible.
- Trade goods actually moving through Ugarit in this window, with routes and carriers.

Track findings in `docs/design/dossiers/`.
