---
status: canon
---

# Regions and scope order

The spec defines ten playable regions. They are not all built at once. Each region is
gated on a completed dossier set and a milestone file.

## 1. Region board

| #   | Region                           | Slice      | Stage     | Notes                                  |
| --- | -------------------------------- | ---------- | --------- | -------------------------------------- |
| A   | Aegean and Mycenaean world       | —          | 3         | Palace systems, craft mobility         |
| B   | Anatolia and Cyprus              | **Cyprus** | **Slice** | Crossroads; copper; harbor society     |
| C   | Levant and eastern Mediterranean | **Ugarit** | **Slice** | Opening; commercial and scribal world  |
| D   | Egypt and the Nile               | —          | 3         | Multiple destinations, not one capital |
| E   | Nubia and the Middle Nile        | —          | 3         | Kerma legacy; Egyptian reach           |
| F   | Red Sea and Punt                 | —          | 3         | Maritime corridor; Punt unresolved     |
| G   | Mesopotamia                      | —          | 3         | Urban commerce, temples, courts        |
| H   | Iranian plateau and Central Asia | —          | 3         | Overland bridge; patchwork polities    |
| I   | South Asia                       | —          | 4         | Post-urban Indus; early Vedic worlds   |
| J   | Ancient China                    | —          | 4         | Late Shang Anyang; Zhou transition     |

Stage numbers follow spec §22.2. The slice is Stage 1 and only covers C → B.

Each region milestone (M9–M14) delivers its **full chronology**, not a single snapshot:
a phase table from its opening state to its end state, with events, route changes, cast
arcs, and phase-specific destination content. The model is in `WORLD_MODEL.md`; the
budget and exit criteria are in `milestones/M9-M19-production-waves.md`.

## 2. Slice geography

**Ugarit (C)** — the opening destination. A port city with a palace, temples, scribal
archive, merchant houses, and a working harbor. The player begins here with modest
stock, partial Akkadian, and one contact.

**Cyprus (B)** — the second destination. A harbor community and copper-working
settlement, connected to Aegean, Anatolian, and Levantine networks. The return leg
creates the first loop.

**Route** — Ugarit to Cyprus by sea, with a coastal option and an open-water option.
The crossing's distance and the mode's pace set its days. The coastal route is slower,
cheaper and safer; the open-water route is faster and exposes different variants. Each
leg draws one or two scenes from the route's authored deck. Neither is a fixed
checkpoint script or a loading screen.

### Act I destinations

The act's road holds fifteen places. Ten were built for the slice; five join it because the
world had them and a player on this road would meet them (M9l, 2026-12-12).

| Destination    | Region            | Road role                                              | Status                  |
| -------------- | ----------------- | ------------------------------------------------------ | ----------------------- |
| Ugarit         | Levant            | Home port and departure                                | built                   |
| Cyprus         | Cyprus            | Eastern crossing and copper anchor                     | built                   |
| Byblos         | Levant            | Cedar coast and southbound landing                     | built                   |
| Kadesh         | Levant            | Orontes ford and north-road gate                       | built                   |
| Hattusa        | Anatolia          | Hittite court and Anatolian hinge                      | built                   |
| **Carchemish** | Levant / Anatolia | Hittite viceroyalty, the Euphrates crossing            | new in M9l              |
| **Aleppo**     | Levant            | Great inland city, vassal king, the storm god's temple | new in M9l              |
| **Tarsus**     | Anatolia          | Cilician plain and the Kizzuwatna road                 | new in M9l              |
| **Miletus**    | Aegean            | Mycenaean town on the Anatolian coast                  | new in M9l              |
| **Wilusa**     | Anatolia / Aegean | Troy: a Hittite vassal in the northwest                | new in M9l              |
| Rhodes         | Aegean            | Sea-road hinge between Anatolia and Crete              | built                   |
| Knossos        | Aegean            | Cretan town, post-palace, wool and oil stop            | built; corrected by M9l |
| Pylos          | Aegean            | Messenian palace and bay                               | built                   |
| Mycenae        | Aegean            | Argolid court and far end of the chain                 | built                   |

Carchemish is not an extra: the Kadesh→Hattusa road already requires standing with the
Carchemish court, and before M9l there was no Carchemish to stand in. Wilusa is attested as a
Hittite vassal in the Alaksandu treaty (c. 1280 BCE); the Trojan War is legend, a later
decade, and is not staged here. Tarsus and Aleppo are the two cities a road from Ugarit to
Hattusa passes and could not skip.

Two more Levant ports — **Tyre and Sidon** — belong to Act II's southbound coast, not to this
slate (M10b). The act's fifteen stay as they are.

The chart is the world surface. Its two depths are the world and this place; a place is a
reading over the chart, and the world zooms instead of opening a coast scale. The
unknown sea is a fogged point, not a bearing and a distance;
Punt, Nubia and the far east are told before they are travel choices. A river is
crossed more slowly on foot; a lake or sea cancels without a boat; a boat crosses
water and never land. Every arrival is an authored landfall.

## 3. Expansion corridors

Long-distance travel is a chain of regional stages, not a single road (spec §4.3):

- **South:** Levant → Egypt → Nubia → Middle Nile → Red Sea coast.
- **East overland:** Levant → Mesopotamia → Iranian plateau → Central Asia → northwest
  South Asia.
- **East maritime:** Red Sea and Gulf routes, with intermediaries, not direct Levant–
  China passage.
- **Far east:** overland corridors toward the Shang world, arriving late in the game's
  chronology.

Each corridor requires guides, contacts, languages, or patronage at its joints. Unknown
routes appear as rumors, not as menu options.

## 4. Destination standard

Every destination must have, before content:

- A dossier (`docs/design/dossiers/<id>.md`) following the ten-section template.
- A cultural profile covering food, music, stories, religion, daily life, people,
  language, material culture, sensory identity, and historical context (spec §15.6).
- A cast spanning ordinary households, crafts, trade, performance, religion, and power.
- Local goods and price logic.
- Historical status at the slice's date, with phases for change.
- Available routes with authored distance, modes, pace, decks, gates and closures;
  no route requirement list and no required checkpoint.
- At least one quiet scene and one scene of consequence.

A destination is not complete with "a market, a palace, and a temple". It must feel
inhabited.

## 5. Between places

The map is not only nodes. Travel content must include the land, water, weather, animals,
and silence between destinations (spec §23, Worldbuilding). Some journeys should have no
crisis at all: a night watch, a meal shared, a story told, a moment to think.

## 6. Naming

Place names use the form most defensible for the period, with a short in-game note where
a modern name would mislead. Do not use modern country names as in-world labels. The
codex may explain the identification (`codex.` entries), but characters speak in their
own geographical vocabulary.
