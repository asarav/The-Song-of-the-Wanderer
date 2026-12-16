---
status: draft
---

# The score

**Status:** draft · 2026-12-13 · implementation `tools/audio-score.mjs`, routing `src/ui/audio.ts`

The music is not an atmosphere bed with a melody on top. Each piece is written for one
place, one hour or one act of the story, from a small set of motifs, so a player can hear
where he stands and what the scene is doing.

## 1. Why it sounds the way it does

- **The instruments are of the time and the region.** Seven-string lyre, long-necked lute,
  single and double reed pipes, frame drum, hand drum, bronze sistrum, bronze cymbal, a
  conch-like horn and the wordless voice. No strings section, no piano, no modern drum kit.
- **The modes are read from the surviving eastern Mediterranean material**, in just
  intonation: Dorian as the plain colour, Mixolydian for daylight and craft, Phrygian where
  the piece needs grief or night. Nothing claims to be a surviving melody; the idiom is
  period-adjacent and the catalog says so in every entry.
- **The aim is the colour of the references the direction asked for** — a small ensemble
  playing modal music with a voice-like intent, not a soundtrack that announces a genre.
  The model is a group of players in a room, not an orchestra in a hall.
- **Nothing grating.** No part above the lyre's top string except the cymbal at low gain,
  gains unequal, phrases spaced with rests, no metronomic pulse, and each piece normalised
  well under full scale before the loudness pass. A cue that loops for an hour must not
  fatigue the ear.

## 2. Leitmotifs

Six cells; each is a few notes with a job. Pieces state them, develop them (transposed,
inverted, augmented, ornamented, sequenced) and return to them.

| Motif      | Shape                                            | What it means                        |
| ---------- | ------------------------------------------------ | ------------------------------------ |
| `wanderer` | rising fourth, then a stepwise settling          | the traveler himself                 |
| `road`     | the same cell set in motion, never quite landing | travel, a decision not yet made      |
| `water`    | a falling fifth held open                        | the crossing, the river, the sea     |
| `name`     | a three-note cell that keeps changing its third  | being written down, being known      |
| `hearth`   | a warm turn that ends where it began             | a room with people in it             |
| `seal`     | a descent that stops on the fifth                | a promise, a court, a thing withheld |

The traveler's cell and the name cell meet in **The Name in the Clay**: he is the one being
written. The hearth cell closes **Salt and Cedar** on the root, because a bargain is the one
thing in this set that settles.

## 3. The eight pieces

| Name                  | Where it plays                   | Form                                                                                           | Motifs                |
| --------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------- |
| The Wanderer's Road   | title, and Ugarit as a city      | intro · A · A′ · B (Mixolydian) · development over a walking bass · A″ · coda on the fifth     | wanderer, road        |
| Salt and Cedar        | markets, Byblos, Cyprus, Rhodes  | A · A′ (pipe an octave up) · a haggling pair · A″ · cadence on the root                        | hearth, road          |
| The Copper Yard       | workshops, smithies, ropewalks   | call · a seven-beat work phrase · the name cell struck · A″ with horn · three hammers, slowing | name, road, wanderer  |
| The River Gate        | the road, gates, harbours, fords | water alone · A · the far bank (horn, then lute) · water inverted · A″ · coda on the fifth     | water, road, wanderer |
| A Hymn Practiced      | temples, shrines, graves         | call and answer ×2 · choir · call a step up · horn · the call unanswered                       | name, wanderer        |
| Night Water           | every night, anywhere            | water · pipe · the name · water inverted · voice · water an octave up · two cymbals            | water, name, wanderer |
| The Name in the Clay  | archives, courts, Carchemish     | statement · the writing, a step down · the seal on the horn · A″ · coda stops on the fifth     | name, seal, wanderer  |
| The Loom and the Lamp | inns, houses, quarters, Knossos  | A · a held answer · A′ ornamented · voice · the traveler on the pipe · coda, slower            | hearth, wanderer      |

Seven beats to the work phrase in the smithy, and no drum at all on the road or at night, are
deliberate: a regular four-beat pulse under a walking character turns into a march, and a
march is the one thing this game is not.

## 4. How the game chooses

Three tables in `src/ui/audio.ts` — one per place, one per city, one per arc — and one order:

```
pregame  →  the title piece
travel   →  The River Gate, over the water bed
night    →  Night Water, over that city's night bed
arc      →  the piece that arc's moment calls for
place    →  the piece that place's work calls for
city     →  the piece that city carries on the map
```

Nothing is random. A place that is not in the table plays its city's piece, and a city that is
not in the table plays nothing, so a new place is always a deliberate entry rather than a
silent guess. `src/ui/audio.routing.test.ts` walks the content index and fails on either gap.

The place rule is about work, not mood: water and gates are the road, trade is the market,
worship is the hymn, writing and the court are the register, work is the yard, a house or a
quarter is the hearth. Knossos is the one exception: a town living around a palace nobody
rules from any more, so its palace is a hearth.

| Arc                        | Piece                 | Why                                  |
| -------------------------- | --------------------- | ------------------------------------ |
| `arc.amnit.ledger`         | The Loom and the Lamp | a household's account of its dead    |
| `arc.byblos.cedar-debt`    | Salt and Cedar        | a debt settled in a market           |
| `arc.carchemish.register`  | The Name in the Clay  | a name written into a register       |
| `arc.cyprus.kinyras-share` | The Copper Yard       | a share in a copper works            |
| `arc.emar.temple-count`    | A Hymn Practiced      | a count taken in a temple            |
| `arc.kadesh.oath`          | The River Gate        | a vow sworn at the ford              |
| `arc.ugarit.belet-votive`  | A Hymn Practiced      | a vow left at a temple               |
| `arc.ugarit.hannu-gate`    | The Name in the Clay  | a gate that keeps a list             |
| `arc.ugarit.sibtu-house`   | The Loom and the Lamp | a house, a loom, a woman alone in it |

The live arc is the arc whose beat is the open scene, or else the arc that advanced most
recently and belongs to someone in this city (`liveArcFor`). Night outranks an arc, so a
thread followed after dark still hears **Night Water**; an arc outranks the place, because the
thread is the more specific event.

## 5. The beds

Each city has place beds built from CC0 field recordings plus generated wind and room tone.
Carchemish has four of its own, because it is inland on the Orontes and must not sound like a
coast:

| Bed                               | Layers                   | What it is                                             |
| --------------------------------- | ------------------------ | ------------------------------------------------------ |
| `audio.ambient.carchemish.gate`   | river, gate murmur, wind | the current past the crossing toll, no gulls           |
| `audio.ambient.carchemish.market` | crowd, river, kiln       | the murmur carried, the river under it, a kiln working |
| `audio.ambient.carchemish.temple` | stone room, river, wind  | a cool room with the river outside, no bell, no choir  |
| `audio.ambient.carchemish.night`  | river, crickets, frogs   | current on the bank, dry-field insects, no dogs        |

Every bed is mixed to the same loudness target and measured. The four Carchemish beds sit at
−24.4 to −25.1 LUFS with true peaks from −3.3 to −8.6 dBFS, in the same band as the Ugarit
and Cyprus beds (−24.7 LUFS), and each mix fades 160 ms at both ends so the loop seam is a
crossing, not a cut.

Tarsus has its own four beds (2026-12-15), built by the same pipeline from the Cilician plain's
materials so the town no longer borrows Carchemish:

| Bed                           | Layers                          | What it is                                                             |
| ----------------------------- | ------------------------------- | ---------------------------------------------------------------------- |
| `audio.ambient.tarsus.gate`   | plain-wind, carters, brazier    | wind through the east gate, carters carried low, no river toll         |
| `audio.ambient.tarsus.market` | crowd-murmur, wind, brazier     | a dry plain market: voices and bales, no river under it and no harbor  |
| `audio.ambient.tarsus.temple` | stone-room, wind                | a cool stone court, plain wind, no bell, choir or river                |
| `audio.ambient.tarsus.night`  | low-water, crickets, plain-wind | the Cydnus low under the landing, dry-field crickets, no frogs or dogs |

The weighing yard keeps **The Name in the Clay** (`audio.music.register`): the weight is
written down there, so the register's piece fits the work. The gate and the landing use **The
River Gate**, the market **Salt and Cedar**, and the temple **A Hymn Practiced**. No gate ties
an `audio.*` id to a destination; `src/ui/audio.routing.test.ts` now also checks that every
Tarsus place receives a `audio.ambient.tarsus.*` bed. The horses the dossier names are left to the written gate; there is no horse field recording in the CC0 set.

Miletus, Wilusa and Aleppo each have their own four beds too (2026-12-16), built by the
same pipeline from the same CC0 field recordings and generated wind and room tone:

| Bed                            | Layers                          | What it is                                                               |
| ------------------------------ | ------------------------------- | ------------------------------------------------------------------------ |
| `audio.ambient.miletus.gate`   | harbour-water, gulls, murmur    | the cut harbour, soft gulls, a low quay gate; no port machinery          |
| `audio.ambient.miletus.market` | crowd-murmur, harbour, brazier  | voices and pots, the sea small behind the stalls, a brazier              |
| `audio.ambient.miletus.temple` | stone-room, wind, distant water | a walled stone court, plain wind, the harbour a hush beyond the wall     |
| `audio.ambient.miletus.night`  | water, crickets, wind           | water against the mole, dry-field crickets, plain wind; no frogs or dogs |
| `audio.ambient.wilusa.gate`    | strait-wind, carters, shingle   | wind off the strait over the west gate, low carters, wet shingle below   |
| `audio.ambient.wilusa.market`  | crowd-murmur, wind, brazier     | a wool market on the ridge: voices, wind off the plain, one brazier      |
| `audio.ambient.wilusa.temple`  | stone-room, wind, lamp hush     | a cold stone shrine inside the gate, plain wind, an oil lamp hush        |
| `audio.ambient.wilusa.night`   | shingle-water, crickets, wind   | shingle and small water below the ridge, crickets, wind off the strait   |
| `audio.ambient.aleppo.gate`    | dry-wind, caravans, murmur      | a dry upland gate on the caravan yard: wind, low carters, a brazier      |
| `audio.ambient.aleppo.market`  | crowd-murmur, dry-wind, brazier | a wool market under the tell: voices, dry wind, a brazier; no water      |
| `audio.ambient.aleppo.temple`  | stone-room, dry-wind, lamp hush | a cool stone court above the town, dry wind, an oil lamp hush            |
| `audio.ambient.aleppo.night`   | dry-wind, crickets, camp        | dry upland wind, crickets below the tell, a small caravan camp murmur    |

Place sounds follow each city's own work: Miletus maps its landing and gatehouse to `.gate`,
its market and potters' quarter to `.market` and its spring shrine to `.temple`; Wilusa maps
its gate, citadel and landing to `.gate`, its market to `.market` and its shrine to
`.temple`; Aleppo maps its caravan gate, caravan yard and citadel to `.gate`, its market to
`.market` and its temple to `.temple`. `src/ui/audio.routing.test.ts` checks each of the
three cities day and night, every place, no borrowed bed, and the loudness band. The audio
owner sign-off for every new place is still a human item.

A bed that renders silent is a valid MP3 of the right length, so `audio:check` has no reason to
object. The build therefore measures every bed it mixes and refuses one below −50 dBFS
(`node tools/build-audio.mjs --audible <file>` runs the same guard on any file). The same rule
covers the pieces: a piece below a 0.05 sample peak throws.

## 6. The two volume channels

Music and ambience have separate sliders in Settings, stored on the device and never in the
save. The score belongs to the place and the hour; the bed is the room. A player can lower one
and keep the other, and the change is heard at once.

## 7. What is still open

- **An audio owner for each new place** (`docs/ASSETS.md`), which is a human sign-off item.
  All fifteen destinations now have city beds of their own; the owner sign-off is still
  pending for Carchemish, Tarsus, Miletus, Wilusa and Aleppo.
- **A human listen.** The measures here are structural: phrases, sections, motifs, peaks and
  gains. Whether a piece sits well over an hour of play is a judgment no gate makes.
