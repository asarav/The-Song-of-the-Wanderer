# S6 — visual and interaction sweep, 1280 and 768

**Session type: agent session (not human evidence).**
Seeds: `fig-and-flax-71` (gentle) and `salt-marsh-94` (perilous) for the live frames; the authored
`scenario-m9-act1-kadesh-arrival` baseline for the Mycenae/curtain frames · HEAD `d925ac3` · tree fingerprints `03c8d333…` (early) and `1623229…` (late; the tree was being
edited under the session) · screenshots at 1280×800 and a 768×800 measurement pass · audio not heard.

## The ten local quarters, seen

Live this round: Ugarit, Hattusa, Kadesh, Mycenae (1280). From the checked-in captures
`../plan-v12/local-{byblos,knossos,pylos,emar}-1280.png`: Byblos, Knossos, Pylos, Emar. Cyprus,
Rhodes: seen live at 1280 in earlier sessions and in `05-perilous.md`.

**They are one drawing.** Every quarter renders the same octagonal wall, the same ring road, the same
twin gates, the same compass at the same place, the same tan ground with the same green and gold
fields — and **the same eight-shape key**: "Market canopy · harbor mole · palace tower · temple pair ·
archive shelves · workshop chimney · high-city terraces · quarter cluster". Only the labels and the
number of lit buildings change:

| Quarter | Marks                                                                               | What is actually distinct                           |
| ------- | ----------------------------------------------------------------------------------- | --------------------------------------------------- |
| Byblos  | 4 — The cedar landing, The lower market, The cedar quarter, The terrace of the Lady | a sea band on the left; the landing mark is a mole  |
| Knossos | 4 — The town market, The palace court, The wool rooms, The pillar shrine            | nothing else                                        |
| Pylos   | 4 — The palace gate, The bay landing, The record room, The bay shrine               | sea band bottom-left                                |
| Emar    | 5 — The market, The river gate, The river landing, The temple, The elders' court    | a river band along the bottom                       |
| Mycenae | 4 — The Lion Gate, The lower town market, The bronze yard, The grave circle         | a ring road drawn as a _lane_ around a central ring |
| Hattusa | 4 — The citadel gate, The lower market, The tablet house, The temple court          | stone-coloured ground                               |
| Kadesh  | 4 — The north gate, The ford market, The upper ford, The chariot yard               | water at the bottom, two fords                      |
| Ugarit  | 7 — market, harbor, palace gate, temple, workshop quarter, archive, high city       | the most marks, the harbour mole                    |

The result is that a player who has seen one port has seen the shape of all of them. The names are
good ("The terrace of the Lady", "The grave circle", "The elders' court") and they are doing all the
work of distinguishing the quarters.

**Label collisions are systematic.** The oversized "you are here" ring (a pale circle roughly a third
of the chart's width, drawn at 20–25 % opacity) passes through the label band every time:

- Ugarit: "The archive" and "The market" overlap each other.
- Byblos: "The lower market" is struck through by the ring; "The terrace of the Lady" sits on the ring.
- Knossos: "The town market" is struck through by the ring; "The palace court" collides with mark 1.
- Pylos: "The bay shrine" starts under the ring; "The record room" collides with mark 3.
- Emar: "The market" collides with mark 2; "The elders' court" sits under mark 5.
- Kadesh: "The ford market" collides with mark 2; "The upper ford" is clipped by the bottom edge.
- Mycenae: "The Lion Gate" collides with mark 1 and the road; "The bronze yard" with mark 4.
- Hattusa: "The tablet house" collides with the compass; "The citadel gate" with mark 1.

At 768 the same collisions are tighter and the key's two-line legend drops to about 6 px type.

## Surfaces at 1280

| Surface                   | Verdict                                                                                                                                                                                                                                                                                                           |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Title**                 | The strongest single frame: the road picture, the serif wordmark, four controls, nothing clipped.                                                                                                                                                                                                                 |
| **Prologue / form**       | One wide article per page with a Continue bar and progress dots. The form is a narrow column, `scrollHeight 970` against 800, with _Step ashore_ on the fold.                                                                                                                                                     |
| **Map cockpit**           | The rail (place, purse, weather, health/food/water, five screens, sound, text size) plus a titled plate, three pills, the drawing, and a key strip with "Every named shape is a place." Clean hierarchy; the rail's date is clipped by the host app's badge at top-left.                                          |
| **Crossing**              | The scene reader: a 3:1 picture band, the prose column, a Continue bar with bead progress. The band is often a ~200–440 px picture centred in 1,225 px of flat colour.                                                                                                                                            |
| **Journal**               | The best-composed screen: cream paper, a wide serif "JOURNAL", a tab row with counts, a left index with a search field, a reading column with an illustration and two paragraphs.                                                                                                                                 |
| **People**                | A headed list of name / last seen / regard. Three rows occupy the top third; the rest is empty.                                                                                                                                                                                                                   |
| **Caravan**               | Cargo line, "You carry nothing", then an explanation of "WHAT THIS CARGO COULD FETCH" — honest, but the screen is all explanation and no cargo.                                                                                                                                                                   |
| **Settings**              | Text size, sound, and the save/abandon controls; sparse but legible.                                                                                                                                                                                                                                              |
| **Roads / passage sheet** | One deliberate sheet with two WAYS TO GO blocks, DEPARTS / FARE / CARGO / HEALTH / FOOD-WATER / RISK, then SCHEDULED PASSAGES cards and four disclosure groups. At 1280 it is a 1,200 px cream panel with a single row in it; on a four-service route the sheet scrolls internally with a layered card behind it. |
| **Market sheet**          | Clear columns, honest gain column, tall rows with 40 px goods art; six of ten goods visible.                                                                                                                                                                                                                      |
| **Scene pacer**           | "Continue" per beat, bead progress, and the _THE MOMENT CLOSES_ band which repeats the scene's last line, adds "Now: <place>", and needs its own Continue. I could not find a skip control anywhere on the reader.                                                                                                |
| **Audio**                 | A single control in the rail (and on the title) with two states, _SOUND ON_ / _SOUND OFF_. The state persists per device (`song-of-the-wanderer.audio-muted.v1`); a fresh profile shows ON and an in-progress journey showed OFF. **The beds themselves were not heard and are not judged.**                      |

## 768

Measured, not eyeballed (the capture came back scaled — see `00-index.md` confound 4):

- `innerWidth 768`, `scrollWidth 768`: **no horizontal overflow**.
- The rail becomes a 100 px top strip: date, place, purse, health line, then the five nav items as a
  single horizontal row with underline for the current screen.
- `main` is 768×700 at y 100. The chart `svg` is **748×409**; the key strip is **744** wide.
- The composition holds (nothing is cut off), but the chart is now a wide letterbox with the same
  oversized ring and the same label collisions, and the key's legend is unreadably small.
- The Journal at 768 keeps its two columns; the entry column becomes narrow enough that the
  illustration dominates the text.

## Strongest and weakest frames

**Strongest:** the title; the Journal screen; the Mycenae chart (the ring wall reads as a real place);
the curtain (the lion-gate illustration and three paragraphs of measured prose).

**Weakest:** the world chart — a dark field covered by a strong diagonal hatch that lies over known
and unknown ground alike, with gigantic outlined labels ("you are here", "Hattusa / city",
"Rhodes / port", "The wild country", "The Aegean" clipped at the top-left); the scene reader's small
picture in a wide empty band; and every local chart's label band.

## Interaction checks

- **Scene pacer:** advanced beat by beat; no skip, no "read to the end", no auto-advance.
- **Passage sheet:** four disclosures; "About this passage" ×4, "Other passages (2)", "The way there",
  "What a passage asks". The "Other passages" group opened only when set open via DOM — a trusted
  click on the summary line did not open it (recorded as unverified, `08-validity.md`).
- **Two close controls:** every reading closes with **×** in the sheet's corner; the market and the
  Roads sheet close with a **Close** button inside their header. Both are real, both work.
- **Duplicate card:** a reading opens as a modal over the map while the same place's card stays in
  the layout behind it, so the same paragraphs appear twice on screen at once.
- **Stray pacer control:** the Codex tab renders a **Continue** button under the entry text, and the
  same button appeared in the map toolbar once after the curtain.
- **Audio control:** toggling updates the label and persists across reload; the state is remembered
  per device. No visible bed transition could be observed without hearing.

## Limits

- Four of the ten quarters were judged from checked-in captures rather than live, and the round-1
  captures were taken at a different tree (they are cited as shapes, not as pixel evidence).
- Audio quality is unavailable.
- No colour-contrast measurement was taken; contrast claims in S1/S5 come from the stylesheet values
  quoted in round 1, not from this pass.
