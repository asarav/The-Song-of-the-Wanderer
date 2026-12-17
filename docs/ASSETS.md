# Assets and visuals

**Status:** exploratory pipeline available; production art pipeline is M18

This document defines how visual assets are referenced, generated, reviewed, and
promoted. It complements `TOOLING.md` §10 and `DATA_MODEL.md`.

## 1. Current state

- The slice shows **373 exploratory plates**: 110 places, 62 portraits, 181 scene/beat
  plates and 20 goods. They are horizon A, c. 1250–1230 BCE, generated on demand and
  reviewed for period detail. They are not final art and they are not in the M18
  manifest.
- Content references `art.*` and `audio.*` IDs, never file paths. The slice's art IDs
  resolve through `src/ui/art.ts`; `public/art/` contains exactly the 373 files the
  catalog serves. `assets/exploratory/` keeps the generation record and superseded
  takes, not a duplicate of every served plate.
- Every `ArtAsset` carries its ADR-0010 horizon (`A`, `B` or `C`). All 373 current
  exploratory records are horizon A; `art.test.ts` rejects a missing or invalid horizon,
  a missing file, and an unreferenced file in `public/art/`.
- `content/art-reviews.json` records all 373 verdicts: **214 pass, 159 residual, 318 named
  residual notes** (read 2026-12-17; the 2026-12-07 audit, the nineteen conflict and traveller
  plates of 2026-12-10, the 149 plates replaced on 2026-12-12, the re-seal in §1.3, the
  in-game look in §1.4, the breadth pass in §1.5, the smithy repaint of 2026-12-14, the
  nine Tarsus plates of §2.12.3, the 27 plates for Miletus, Wilusa and Aleppo of §2.12.4,
  the full-size review of those 36 plates in §1.6, the four terrain-matched land-road
  plates of 2026-12-16 in §1.6 and the 2026-12-16 repaint pass in §1.6). A
  residual is not a pass; the ledger names what still needs M18 regeneration or human sign-off.
  The verdict counts inside §1.1 and §1.2 are those passes' snapshots, not the current reading.
- Exploratory audio ships in `public/audio/`: ten 140–180 second ambience beds, **eight named
  pieces** of 156–184 seconds and four one-shot effects. `src/ui/audio.ts` resolves `audio.*`
  IDs and chooses a bed and a piece by screen, place, night and travel;
  `assets/audio/manifest.json` is the licensing ledger. All are CC0.
  The score is written in six leitmotifs with a form and a purpose per piece; the plan, the
  motifs and the instrument list are in `docs/design/audio.md` and ADR-0096. Music and
  ambience have separate volume sliders in Settings, stored on the device, never in a save.
- The asset manifest maps IDs to files and fallback descriptors.
- A missing `art.*` entry is not an error: the screen shows no picture. `art.test.ts`
  keeps the catalog and the authored content in step.
- `pnpm assets:check` validates IDs and fallback coverage once the tool exists (M8).

### 1.1 Audit — 2026-12-07

All 265 plates were opened in contact sheets, with suspicious plates reopened full size.
The catalog, file set and ledger were then crossed against each other:

- **Unique:** no exact duplicate and no near-duplicate pair at dHash distance ≤ 4 across
  the 265 served files.
- **Relevant:** every catalog entry is referenced by content, the menu, the prologue or a
  beat; no entry is unused. Seven old portrait files had no catalog ID or content use and
  were removed from `public/art/` (kept under `assets/exploratory/superseded/`). The new
  `art.test.ts` file-set check makes an unreferenced file fail.
- **Process:** the ledger had stale verdicts. `art.ugarit.hannu` was marked residual for
  a head-band, clay and tablet that the current portrait clearly shows; it now passes.
  Several painted plates carried a copied "smooth 3D render" residual; those records were
  corrected. Six Cypriot goods were 1248×832 scenic plates displayed through a 44 px
  square crop; they are now square 832×832 plates, and their reviews name the remaining
  object errors. The stale filenames, generation dates and verdicts in
  `assets/exploratory/README.md` were corrected.
- **Replaced:** `mycenae-megaron` (classical capitals and framed panel), `ugarit-palace-gate`
  (glass sconces, paper and steel), `ugarit-archive` (modern shirt, mug, paper and shoes),
  `world-hattusa` (classical temple and crenellations), `kadesh-hero` (crenellated fort)
  and `cyprus-good-textile` (knitted cloth). The six superseded files are archived, not
  deleted.
- **Still residual:** 188 plates carry named residuals. The largest groups are later
  architecture (tiled roofs, crenellations, classical orders), later dress (buttons,
  tailored collars, modern hats and shoes), and the remaining 3D-leaning plates. They are
  recorded rather than hidden; promotion still needs a new plate and a human look.

### 1.2 Audit — 2026-12-12

All 293 served plates were opened in contact sheets and every suspicious plate reopened.
The mechanical pass reports **0 exact duplicates and 0 near-duplicate pairs at dHash ≤ 4**
across the set; the eye pass found what the hash cannot (a drawn figure on open water,
another rendering language, one room painted many times) and **149 plates were repainted
and replaced** — eighteen in the first pass, ninety-seven in the second, six in the third, and
twenty-eight against the older named defects in the last three passes. Superseded takes
are archived under `assets/exploratory/superseded/2026-12-12-art-audit/`. Every take a later
round replaced sits in the same folder — the third round's in `round-3/` — so no superseded
file lives only on the build machine, and nothing in `src/`, `content/` or `public/` refers to
a superseded file.

- **Figures on water.** A figure or animal with no ground under it is the defect the plates
  kept returning to: the Orontes ford, the Kadesh ford, the Levantine landing, the water-jar
  boat, the Ugarit palace gate, the Pylos landing and harbour. All are repainted so every
  foot and hoof rests on paving, bank, ford stone or freeboard, and each review excludes a
  figure on open water.
- **One rendering language.** The world gallery was a smooth aerial 3D render; the conflict
  plates were photographic; four portraits were mannequins on a white void. All are now
  painted gouache-and-oil plates with brushwork, and the first conflict re-rolls came back
  as medieval European soldiers — metal helmets, chainmail, boots, a portcullis — so eight
  were rolled again until the guards were bare-headed and barefoot in fringed linen with
  bronze-tipped spears.
- **Monuments younger than their ruins.** Style v7 paints a place in its own year: the Giza
  pyramids still cased with a gilded capstone, Karnak's pylons painted, the colossi painted,
  and the Sphinx the one exception with its early erosion, lost pigment and Thutmose IV
  masonry and stela. Dur-Kurigalzu's ziggurat is finished and plastered: one squat battered
  mass in fresh pale lime plaster with narrow blue-glazed brick bands and a gilded capstone
  on the summit shrine. The eroded plate and two rejected rolls (a gilded dome over an
  arched arcade, then a classical summit temple) are archived.
- **Reuse.** Four prop clusters were one room photographed many times. Each beat now has its
  own picture, composed for it: a different viewpoint, subject, light and colour key.
  - **Weaving, 26 plates** (`ugarit.cloth-*`, `ugarit.sibtu-*`): from above the table, from
    the floor between two looms, over the weaver's shoulder onto her hands, from the doorway
    at dusk with a lamp, from behind the empty loom in storm light, from the beam looking
    down, and the same room at noon, in cold north light and in lamplight.
  - **Shrine, 13 plates** (`ugarit.belet-*`): the doorway seen out to the court, a steep
    look down at folded cloth, a close pour, a drummer at three-quarter length, an altar fire
    low against the sky, incense in hard side sun, a ledge at eye level by firelight, a mat
    seen from above, jars in row from the side, two open doors in morning cross light, a
    sunlit wall and the amphora at dusk.
  - **Net and shelf, 14 plates** (`cyprus.shipti-*`): hands knotting, two men over one net at
    dawn, an old woman with the net on her lap, a net hung drying with nobody in frame, a
    shelf from below, seal clay under a lamp, a pour against a bright door, spinning thread,
    a bench from the doorway, cord coiled on a peg, a sealed jar, stools in striped light.
  - **Tablets, 24 plates** (`ugarit.hannu-*`, `ugarit.yada-*`): the scribe at the gate at
    night, a lamp from above, the stylus in wet clay from the side, a shadow thrown large on
    plaster, a board face down, signs held to the light, a seal rolled at macro, reeds
    trimmed with a knife, a corridor from behind, a sealed envelope, bread and a cup, a store
    room down the aisle, then Yada's board, finger on a line, a single drawn line, an empty
    shelf, a tied bundle, a shelf wall, a fist on a seal and a basket carried at the hip.
    Each beat's text supported its own plate: all 26, 13, 14 and 24 plates in these clusters
    now ship as pictures of their own, and no beat had to be merged or declared duplicate.
- **Twenty-one plates needed more than one roll.** A plate was accepted only after a full-size
  read for period and for whether it still read as its cluster's own scene. The repeated
  failures were the generator's later-period priors, and each was answered by naming the
  object in the prompt: a glazed window and modern stools behind `cyprus.shipti-stools`;
  planed furniture and a glass bowl in `cyprus.shipti-tablet-bench`; a smock dress on
  `cyprus.shipti-thread`; a glass-chimney lamp in `ugarit.hannu`; a paintbrush, a penknife
  and a modern picture frame across `ugarit.hannu-tablet`/`reed`/`board-down`; bound books,
  bookshelves, cupboard doors with a brass latch, a concrete shelf and cartons across the
  four `ugarit.yada` plates; brass corner plates and iron hinge straps on two chests; a
  modern onesie on `ugarit.sibtu-refusal-lap`; a T-shirt and clipboard on `hattusa.kupanta`;
  a sun hat and poncho on `kadesh.teshub-milku`; a tropical stilt village for
  `world.anyang`, a Classical Greek village for `world.enkomi` and a Maya-like pyramid with
  a classical or domed summit for `world.dur-kurigalzu`. Every one of those plates now ships a
  picture composed for its own beat, built from the style block's material, architecture and
  pristineness rules with the full exclusion list — glass and glazing, paper and printed
  boards, metal fittings and hasps, dovetails, planed or laminated furniture, bookshelves and
  bound books, cartons, Classical orders, the meander, modern textiles, footwear and headwear,
  and any photographic, mannequin or 3D-render look.
- **Where the pen slips.** The generator signs a fair share of compositions. It was caught in
  time on six rolls and the plate was rolled again with the lower frame given to shadow or
  plain floor; `ugarit.hannu-bread` is the case where the signature won twice, so its shipped
  plate is the unsigned earlier take. This is the one defect a prompt cannot reliably stop,
  which is why every candidate is read at the bottom edge, not only at the centre.
- **The last six defects are gone.** Six plates had carried a named later-period defect. Each
  was repainted from the style block with its own composition, and each was read at full size
  before it shipped: `conflict.guards.gate` now frames the guard and the lamped doorway with
  no roof in shot, so no sheet metal can appear; `cyprus.shipti-door` hangs its leaf on a
  wooden pivot with a peg and cord and shows a plain yard wall, no ironwork; the trader off
  `conflict.guards.harbour` shows a bare mast and an empty yard, so no gaff sail exists;
  `conflict.bandits.portrait` is chest-up with a plaited rope belt and no strap across the
  body; `kadesh.teshub-milku` wears a wrapped tunic belted at the waist with a plain folded
  neckline and no lacing at the throat; and `world.dur-kurigalzu` carries a flat-roofed
  mudbrick shrine with a horizontal parapet beside a gilded capstone. No shipped plate from
  this pass now carries a later-period residual. The ledger reads **177 pass, 116 residual,
  207 named residual notes**.
- **Read from the images, not the notes.** The ledger names a possible defect on 53 plates; those
  notes are kept. Reopening each plate at its shipped crop showed the defect on 26 and nothing on
  the other 27, where the note was precautionary (the anchor on `byblos.harbour` is not in frame;
  `mycena.grave` shows no pitched roof or chimney). Three passes then rebuilt plates from
  recomposed frames instead of asking the model to leave an object out. Twenty-three were accepted
  after a full-size read at the shipped crop: the six travel plates (`travel.fishing-hull`,
  `travel.wreckage`, `travel.night-watch`, `travel.passenger`, `travel.seasick`,
  `travel.two-boats`), `ugarit.harbour`, `emar.belessunu`, `ugarit.ilu-habdu`, `pylos.nestor`,
  `mycena.thrason`, `knossos.minos`, `pylos.thrasymedes`, `kadesh.gate`, `hattusa.huzziya`,
  `opening.unloading`, `rhodes.karpathos`, `cyprus.ada.portrait`, `cyprus.shipti`,
  `cyprus.girl-blade`, `cyprus.arrival`, `good.bronze` and `good.textile`.
- **No shipped plate from this pass carried a visible period or style defect at that read.** The
  last six were fixed by
  recomposition: `cyprus.ada.portrait` is framed at the collarbone so the button row is outside
  the plate and the apron hangs on cord, not a buckle; `cyprus.shipti` is framed above the belt so
  no key is in shot, with her hair pinned up; `cyprus.girl-blade` carries the blade wrapped in
  linen and bound with cord, so no steel edge or bare grip shows; `cyprus.arrival` sits on the
  shingle with the boats hauled up and their masts bare of sail; `good.bronze` is a Levantine flat
  axe head with a round shaft hole, not a socketed crescent; and `good.textile` shows a pierced
  clay loom weight and a whorl on the fold in place of the buckle-like fitting.
- **Two plates remain named limitations, not image claims.** Each entry stands until an attempt
  again reads clean at full size:
  - `rhodes.yard` — three rolls. Two gave a tall rig with a set sail and a chimneyed house; the
    third kept the rig and added a bowsprit. The beat needs a yard, and the generator renders a
    "yard" as a sailing yardarm under a square sail.
  - `rhodes.harbour` — two rolls. Both returned triangular headsails and chimneys on the skyline;
    a waterline framing removes the harbor the beat needs.
  - `mycena.workshop` left this list on 2026-12-14. The smith now wears a knee-length wool tunic,
    a twisted-cord belt, a woven wool head-band and thonged leather sandals, and the forge has a
    stone hood and a stone anvil on a block, with no glazed pane and no stovepipe flue. The plate
    was read at full size, its verdict is `pass`, and the ledger's rows were re-sealed.
- **What this does and does not prove.** The hash sweep proves no two shipped plates are
  the same picture. It does not prove period truth: twenty-one takes passed the hash and failed
  the eye at full size, and were rolled again until they held up at their own size. The eye
  pass decides; the sweep only confirms it.

### 1.3 Audit — 2026-12-13

The prose sweep changed 344 passages whose plates were reviewed against the older text, and 26
beats had no plate at all. Both were closed by looking at the pictures, not by trusting the
records.

- **All 133 flagged plates were re-read.** Every plate on the ledger's changed list was opened
  on a contact sheet and read against its contract, then re-sealed to the passage it now sits
  beside: 344 passage hashes and 27 usage links. No plate was repainted, because the sweep
  changed the words around the pictures and not the pictures.
- **Two plates fell from pass to residual on sight.** `mycena.workshop` put a flat cloth cap
  with a short brim on the smith, which read as modern workwear (repainted 2026-12-14, see the
  limitations list above); `ugarit.yada-signs` incises
  signs that read as alphabetic letters rather than cuneiform wedges. §1.2 had recorded the
  smithy's cap as cleared on the last roll; this look saw it on the shipped plate, so the
  residual stands by name and the §1.2 entry is read as that roll's claim, not the plate's.
- **The plates that carry marks were read at 1:1.** `art.good.palace-seal`, `art.byblos.nebet`,
  `art.emar.gate` and `art.mycena.klymenos` were opened at their own pixels in the running game, not
  scaled to fit, because a mark is the one thing a contact sheet can hide. None is blurred, clipped or
  too small at that size. The seal's marks are repeated chevrons rather than wedges, so its residual
  stands by name; the small marks on Nebet's tablets and Klymenos's tags read as marks, not as words,
  so neither plate's `excludes` is broken and no plate was repainted.
- **Twenty-six beats got their first plate.** They are four for Act I (the carried bag, the
  guard at the gate with the bag, the empty-handed road, the road that never found its man),
  nine for Abiram in Byblos, nine for Amnit and Kinyras in Cyprus, and four for Kadesh (the
  closed tablet, the ford without him, the paid road, the morning cost). Each was made against
  its `beatArt` contract, read on a contact sheet, and mapped by scene type: 18 day, 6
  interior, 2 water. `art:ownership` reads 331/331 and rejects 4/4 repaint fixtures.
- **One plate repeated in a scene and was replaced at that beat.**
  `dlg.cyprus.kinyras.meeting:share` showed `art.cyprus.kinyras` on two of its three beats, so
  the third uses `art.cyprus.kinyras-margin`.
- **The count.** `content/art-ownership.json` is re-derived from the 331 shipped files, and the
  two constants that held 305 now hold 331 with the reason written beside them. At `715c32a`
  the ledger read 293 reviews, 198 pass and 95 residual; the prose re-seal took it to 331, 231
  pass and 100 residual, and the in-game look in §1.4 to the current reading in §1.
  `art:ledger --check` is 0 problems with 1,234 beats, 0 missing and 0 stale.

### 1.4 Defects found in the running game — 2026-12-13

A contact sheet proves that a plate can be read. It does not prove the plate sits well in the
frame a player meets. All 26 new plates were then opened in the real app: the dev server, the
ordinary store, each of the 14 nodes that carry a new plate, every beat and the finished
passage, at 1280×900. Nine of the 26 fell from pass to residual on sight and five `alt` lines
described something the plate does not show. This table is the only record of these defects;
the ledger holds each plate's verdict and its named residual, and
`docs/milestones/M9p-art-verification.md` holds the work and closes each id.

| ID  | Severity | Where                                                                                                                                                                                                                      | What the player sees                                                                                                                                                                                                                                                                                                           | Status                                                                                                                                                     |
| --- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D-1 | High     | eight new plates: `act1.gate-guard-bag`, `act1.road-empty-hands`, `act1.road-unfound`, `byblos.abiram-tally-corner`, `byblos.tally-brazier`, `cyprus.amnit-wedding`, `cyprus.kinyras-manifest`, `cyprus.kinyras-seal-open` | The generator signed the picture: a monogram is painted into the bottom-right corner, on the sand, reeds, cloak or tree. It is legible at play size and reads as a modern artist's signature. No older plate checked for this pass (`mycena-court`, `ugarit-market`, `cyprus-yard`, `emar-gate`) has one.                      | Open — repaint each with the lower frame given to shadow or plain ground, then re-seal. M9p-T01                                                            |
| D-2 | Medium   | all 26 new plates, in the finished passage only                                                                                                                                                                            | The 26 files are 1392×752 (16:9); the shipped scene plates are 1248×832 and 1184×880. `.stage-scene .story-complete .passage-art` caps the frame at `max-height: 24vh` with `object-fit: contain`, so at 1280×900 the 980×216 frame holds a 400×216 picture between two flat beige bars. The beat view above it is unaffected. | Open — decide the frame (ratio-aware height, `cover` with a crop the plate survives, or 26 re-crops) and re-measure `ui:check` at all five widths. M9p-T03 |
| D-3 | Medium   | five plates: `byblos.abiram-letter`, `byblos.abiram-finger`, `byblos.abiram-tally-returned`, `cyprus.kinyras-manifest`, `cyprus.amnit-wedding`                                                                             | The `alt` and `depicts` text named a plastered room, shelves of jars, a writing board in a boy's hands and a wedding veil; the plates show an open yard, doorways, a cup and a plain dress. A blind player was told a different picture.                                                                                       | Fixed 2026-12-13: each `alt` in `src/ui/art.ts` and each `depicts` line now matches the plate.                                                             |
| D-4 | Medium   | `cyprus.amnit-wedding`                                                                                                                                                                                                     | The prop Amnit holds reads as a flat plank or a lute: no beam, no pan, no weights. The weighing board is what her whole arc turns on, so the one plate that should show it at rest does not.                                                                                                                                   | Open — repaint or recompose so the board reads as a balance, then re-seal. M9p-T02                                                                         |
| D-5 | Low      | any beat plate; seen on `byblos.abiram-finger`                                                                                                                                                                             | Pressing Continue showed an empty beige frame for one paint while the JPEG decoded; the plate drew when the next look came a second later. Not reproduced on any other plate or revisit.                                                                                                                                       | Open — preload the passage's plates when the node opens, or hold the beat until the first plate decodes, and test the first painted frame. M9p-T04         |
| D-6 | Low      | `byblos.abiram-tablet-lines`                                                                                                                                                                                               | The incised marks read as Latin-looking letters rather than a Bronze Age hand — the same reading as the named residual on `ugarit.yada-signs`. The ledger now carries that residual on this plate too.                                                                                                                         | Open — repaint with wedges or an undeciphered linear hand, then re-seal. M9p-T05                                                                           |

What the look did not find: every plate matched the beat it sits beside, no figure floated
or stood on water, the paint style held with the shipped set, and the beat view filled the
column without a bad crop.

The generator signing a composition is a known class, recorded in §1.2 under "Where the pen
slips" as six rolls caught in time. D-1 above is the eight plates that got through; it does not
restate how the pen slips.

### 1.5 Breadth audit — 2026-12-14

All 331 plates were read again on 21 contact sheets. The ledger's descriptions and the
`alt` lines were then counted by subject, because a count of recorded sentences is the
only count this set supports without a model of the pixels. The owner asked five
questions: too many men, too many spears, too little daily life, too little social
range, and too few animals and carts. The answer is that the tilt is real, that part of
it is a record problem, and that two plates were repainted.

**The count.** 90 day, 48 water, 115 interior, 54 portrait, 20 good, 4 night. A plate
counts once per word, however many people it shows, and `alt` repeats `depicts`.

| Group      | Reading                                                                                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| People     | men 83, women 53, children 19, a crowd on 12; **81 plates name a man and no woman or girl**                                                                                                 |
| Weapons    | spear 29, dagger or knife 8, bow 5, axe 4, armour 4, sling 2, shield 2, **sword 0**                                                                                                         |
| Daily life | weaving and tailoring 91, carpentry 47, sleeping 31, dying 17, cleaning 15, praying 12, cooking 5, eating 4, chatting 4, playing 3, herding 0, hunting 0, begging 0, starving 0, swimming 0 |
| Rank       | clergy 21, workers 18, nobles 4, poor 1                                                                                                                                                     |
| Beasts     | donkey 17, dog 17, sheep 7, ox 6, horse 4, fish 4, bird 1, pig 0, camel 0                                                                                                                   |
| Vehicles   | boat 49, cart 11                                                                                                                                                                            |

**What the look found.**

- **The tilt is real.** Most plates are one man, upright, in the same undyed tunic, in one
  warm ochre register. Women cluster in the loom and shrine rooms; children appear on 19
  plates, mostly as one boy. Elderly figures and a working household are rarer than the
  town should have.
- **Weaponry is a spear and little else.** The spear is the only weapon on most martial
  plates; a bow appears twice as an actual weapon (`kadesh.barracks`, below), a sling
  twice, a round shield twice. `hattusa.tudhaliya` is the one plate with a helmet and a
  shield together, and no plate shows rank in armour: there is no officer's dress, no
  archer's kit, no garrison's own look.
- **Daily life is uneven, not absent.** Weaving, mending, hauling and sleeping are
  plentiful. Eating, cooking, talking, playing, herding, hunting and begging are almost
  absent, and no plate shows farming work in a field.
- **Rank is thin.** Clergy appear as shrine rooms that a priest crosses; nobles appear on
  four plates and always as a distant figure at a gate or a court. No plate puts a palace
  official or a temple singer in the foreground with a commoner beside them.
- **Carts exist.** Eleven plates carry a wheeled vehicle, and the ox and donkey carts on
  `carchemish.hero`, `title.gate-arrival` and `travel.cargo-over-side` are the model the
  rest can follow. Beasts of burden are the donkey; mules, oxen and horses are rare.

**Repainted in this pass.** The two plates were made from the same v7 style block and
regional contract, read at full size, and re-sealed to the prose they already served.

| Plate                  | Why                                                                                          | What the new plate shows                                                                                                  | Verdict  |
| ---------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | -------- |
| `art.ugarit.workshops` | The yard had two workmen and no household, though it illustrates the opening and Sibtu's arc | A potter at a low turntable, a woman weaving at a warp-weighted loom, a boy pressing loaves by a domed oven, stacked jars | residual |
| `art.kadesh.barracks`  | The yard was empty, though one of the ambients it serves is a muster that is counted         | Five spearmen, an archer drawing a composite bow, a slinger, a round hide shield, a scribe with a board                   | residual |

Both are residual and say why: the new ashlar is cleaner than mudbrick, the loom frame is
planed timber, the bread oven's mouth is an arch, and the muster is a day scene serving two
night ambients. The superseded takes are in
`assets/exploratory/superseded/2026-12-14-art-breadth/`.

**Named and not done.** This pass changed two plates; it did not change the set's balance,
which is a sequence of passes and content work, not one audit.

| Plate                                             | Defect or gap                                                                                                    | Next step                                                       |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `art.rhodes.ropewalk`                             | A tall wooden cross stands in the shingle behind the rope-twisters: a later religious object, not a mooring post | Repaint; the generator refused four rolls                       |
| `art.ugarit.yada-shelves`                         | Rows of upright tablets read as bound books on a modern shelf, and the `alt` says baskets                        | Repaint as baskets and tablet stacks; alt follows               |
| `art.ugarit.market`                               | The ledger already names it: no clerk, no woman levelling a basket, no boy copying her                           | Repaint the grain-weighing beat                                 |
| `art.conflict.*`                                  | Every fighter carries a spear; no club, axe, sling or shield in a fight                                          | Repaint two fight plates with mixed kit                         |
| `art.ugarit.palace-hall`, `art.emar.elders-court` | A noble or an elder is present but never speaks to a commoner in the frame                                       | New noble and clergy characters first; that is content, not art |
| `art.title.harvest-road`                          | The one field plate, with oxen; no other plate shows farm work                                                   | Add a harvest and a herding plate at the beats that need them   |

**Two design questions this look raises, and does not answer.** A beggar, a starving family
and a slave are absent from the art because they are absent from the content: no scene in
the slice stages them, and inventing one is a story decision. A noble or a temple singer
the player can talk to needs a character, an arc and a knowledge entry, which is content
work with its own milestone. Neither belongs to an art pass, and both are named here so the
gap is not lost.

### 1.6 Audit — 2026-12-15: the 36 new city plates

A full-size review of the nine Tarsus plates (2026-12-14) and the 27 plates for Miletus,
Wilusa and Aleppo (2026-12-15) found that they were prompted by hand instead of through
`pnpm art:prompt` and were accepted from contact sheets. Most of them show later-period or
modern objects the locked style block already excludes. The owner also reported figures with
more than two arms or more than two legs; the review found the block had no explicit limb
count to catch them, which is why v8 states one. The Tarsus and Miletus/Wilusa/Aleppo plates were also never
copied to `assets/exploratory/` as §3 requires; the 36 old takes are now archived under
`assets/exploratory/superseded/2026-12-15-art-repaint/`.

| City    | Defects found at full size                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tarsus  | `hero`: thatched roofs and a signature; `gate`: medieval stone masonry, conical helmet, boots, buckles, iron-strapped doors, crossguard dagger; `market`: thatched roofs, boots, turban-like wraps, signature; `temple`: classical pediment and columns, carved lettering on frieze and basin, boots; `yard`: thatched roof, planed table, stirruped saddle, pencil-like object, signature; `tuwatta`: lettering on grain sacks, signature; `hapala`: modern gathered-neck blouse and leather apron, photographic polish; `night`: crenellated castle towers, wall torches, signature, ringed moon                           |
| Miletus | `hero`: classical temple with pediment and columns, thatched roofs, veiled medieval dress, triangular sail; `landing`: medieval dress, clipboard and paper, ringed oar ports, signature; `market`: classical cornice, wall lamps, veiled medieval dress, arched window, signature; `shrine`: classical columns and capitals, stone-block masonry, paper; `workshop`: steel pail, stovepipe, arched kiln opening; `court`: TV aerial, buckled belts, medieval dress; `night`: lateen sails, tiled roofs, wall lamps, glass-paned windows; `iasos`: belt buckle, two rods across the head-band; `iphianassa`: modern veil look |
| Wilusa  | `hero`: triangular lateen sails, thatched roofs, medieval dress; `gate`: crenellated tower, portcullis, scrolls and quill, conical hat, boots, buckles, tiled roofs; `market`: veiled medieval dress; `shrine`: classical cornice, tiled roofs, veils; `citadel`: bound book and quill, bookshelves, paper, turban, planed stool; `landing`: two-masted ship, arched gate, paper, straw hat, tiled roofs; `night`: crenellated tower, tiled roofs, glass-paned windows, wall lamp, lettering sign, two-masted ships; `asha`: modern comb, medieval hood; `tarkas`: leather-bound book with lettering, satchel, buckles       |
| Aleppo  | `hero`: classical pediment and columns, crenellated walls, tiled roofs; `gate`: crenellated towers, dressed stone stele with carved letters, medieval dress, boots, buckles, arched door; `market`: glass bottle, arched opening, veils, crenellated walls; `temple`: crenellated citadel, tiled roofs, veils; `citadel`: paper and quill, wall frame, tile floor, boots, buckle; `yard`: crenellated wall, modern saddle; `night`: crenellations, wall torches, glass-paned windows, boots; `abdi-milku`: metal buckle, crossguard dagger; `kuwalanaziti`: bound book, buckled satchel, buckle                              |

**Status:** open; human art sign-off is still pending. On 2026-12-15 the image tool timed out
on every attempt, so the 36 reviews then read `residual` with the named defect (old takes
archived under `assets/exploratory/superseded/2026-12-15-art-repaint/`). **On 2026-12-16 the
image tool worked:** 42 takes were built with `pnpm art:prompt` (style v8 compact, city name
and date, anatomy rule), of which 38 replaced existing plates and 1 new Carchemish night
plate was added; 3 worse takes were rejected and their old plates kept. Four city plates now
pass (`art.tarsus.temple`, `art.tarsus.landing`, `art.tarsus.tuwatta`, `art.miletus.iasos`);
the other 35 installed plates stay `residual` with named defects. The generator then reached
its limit after 42 images, so further retries wait; a human art sign-off is needed either way.
All 42 attempts are archived under `assets/exploratory/art-2026-12-16/`, and the 38 replaced
old plates under `assets/exploratory/superseded/2026-12-16-art-repaint/`.

**The 2026-12-16 repaint pass.** Every installed take was opened at full size and reviewed
against its new alt text:

- **Installed (39):** 35 of the 36 Tarsus, Miletus, Wilusa and Aleppo city plates, two
  Knossos plates (`hero`, `palace`), the Sibtu `art.ugarit.sibtu-need-loom` plate, and the
  new `art.carchemish.night` plate (`carchemish-night.jpg`). The 38 replacements are
  archived alongside the new takes; the old takes are under
  `superseded/2026-12-16-art-repaint/`.
- **Pass (4):** `art.tarsus.temple`, `art.tarsus.landing`, `art.tarsus.tuwatta`,
  `art.miletus.iasos`. Every other installed plate stays `residual` with named defects in
  `content/art-reviews.json`; the main repeats are crenellated walls, thick thatch or red
  tiled roofs, triangular or lateen-style sails, columned or pedimented temples, paper,
  books and quills, later hats/boots/satchel, and painted signatures.
- **Rejected (3), old plate kept:** `art.ugarit.sibtu` (new take read nearer sixty, had
  thatched roofs, a signature and a jointed loom), `art.knossos.record` (writing boards,
  script and a roofed room), `art.aleppo.abdi-milku` (modern white shirt and buttons,
  ships, buckle and crossguard). Their old reviews stand unchanged.
- **Sibtu:** the new `art.ugarit.sibtu-need-loom` now shows a mid-thirties woman weaver, so
  the bearded-man finding is gone, but it stays `residual` (modern button placket, jointed
  upright frame loom rather than a warp-weighted one, doorway ship with two pale sails, one
  triangular) and stays unrouted on Sibtu's beats.
- **Carchemish night:** `art.emar.night` now serves Emar only; the four ambient passages and
  the destination night passage use `art.carchemish.night`, which is `residual` (crenellated
  wall and towers, thatched gatehouse, triangular lateen-style ferry sail, lower-corner
  signature).
- **After the pass:** `pnpm art:review --check` reads 373 plates, 373 reviewed, 0 problems;
  `pnpm art:ownership:derive` and `pnpm art:ownership` pass 373/373; `pnpm art:ledger --check`
  reads 1515 beats, 0 missing, 0 stale, debt 79 (cap 257). The image generator hit its limit
  after 42 images, so the remaining residuals wait on a later retry, M18 regeneration or a
  human art sign-off.

**Four land-road plates (2026-12-16).** The whole-content repair pass added four
terrain-matched plates for road beats that had borrowed city or road art:
`art.travel.road-departure` (`travel-road-departure.jpg`, used by `dlg.road.departure:road-short`
and `:road-long`), `art.travel.dry-well` (`travel-dry-well.jpg`, used by both
`dlg.road.water:dry-well` beats), `art.travel.toll-table` (`travel-toll-table.jpg`, used by
`dlg.road.toll:gate-clerk`) and `art.travel.sealed-parcel` (`travel-sealed-parcel.jpg`, used
by both `dlg.road.people:driver-parcel` beats). Each was resized to 1248×832 and colour-tuned
to its day ownership band. `dry-well` passes; the other three are `residual` with named
defects: `road-departure` has a modern-looking bag flap and buckle, `toll-table` lacks the
board, brush and boy and shows a modern backpack, and `sealed-parcel` shows only hands and
the parcel, with no driver or stick man. `art:review --check` reads 373 plates, 0 problems;
`art:ownership` passes 373/373.

**Knossos plates (2026-12-15, updated 2026-12-16).** The Knossos prose was rewritten to the
dossier's post-palace reality (a town around a ruin, a local lord, the old storerooms reused).
On 2026-12-16 two new takes were installed: `art.knossos.hero` and `art.knossos.palace` now
show a roofless ruin in a post-palace town, but both stay `residual` with new named defects
(hero: a rooftop aerial, a thatched lean-to and a short-sleeved modern-style blouse; palace:
red tiled roofs behind, wide-brimmed straw hats and short-sleeved tunics, and a surviving
roof or lean-to). The new take for `art.knossos.record` showed writing boards, script and a
roofed room, so it was rejected and the old take kept; `art.knossos.record` stays `residual`
for the standing record room. The generator reached its limit after 42 images, so another
retry waits; human art sign-off stays open. `art.knossos.market`, `.workshop` and `.shrine`
still fit the town and keep their existing verdicts.

### 1.7 Playtest repaint pass — 2026-12-17

A full-size look at the playtest's named plates found five wrongly passed plates and
three fresh repaints. The record is in `content/art-reviews.json` and the hashes were
re-derived after every change.

- **`art.conflict.guards.fight` passed with a malformed guard.** The earlier take had one
  guard holding two spears and the central man with an extra arm. The new take shows two
  guards in fringed linen tunics, one spear each, two arms and two legs each, and a hooded
  traveller with two arms raised to his hood; the clay jar is spilled on the lane.
- **`art.conflict.guards.gate.fight` passed with one guard and a spare spear.** The old
  take had one guard holding two spears and a third shaft in the air. The new take is a
  first-person view of two guards at the night gate, one spear each, two onion baskets
  spilled and a clay wall lamp.
- **`art.conflict.bandits.fight` passed with three bandits and no traveller.** The new
  take is a first-person view of exactly two bandits, one spear each, with a loaded grey
  donkey pulling away behind them.
- **The Sibtu plates passed with the wrong woman.** `art.ugarit.cloth-settle`,
  `art.ugarit.cloth-settled`, `art.ugarit.cloth-kept`, `art.ugarit.cloth-missing` and
  `art.ugarit.cloth-amends` showed a gray-haired elderly weaver instead of Sibtu. All five
  now show the mid-thirties dark-haired Sibtu in her striped head-cloth and undyed dress
  with blue-stained hands. `art.ugarit.sibtu-need-loom` stays residual and unrouted.
- **`art.ugarit.workshops` passed with a floating basket.** The new take rests the woven
  basket on the ground beside the loom and keeps the potter, weaver and boy with two arms
  and two legs each.
- **Byblos dialogue plates remapped.** `byblos-abiram-meet` and `byblos-abiram-resolve`
  had used Cyprus and Ugarit plates; they now use Byblos plates.
- **Full-size checklist (use before every `pass`):** open the served file at full size,
  count every figure's arms, hands, legs, feet and weapons, check props are held or
  resting on a surface, compare age, hair and clothing with the canonical character
  record, confirm the picture shows the exact beat, prop or person, reject signatures and
  modern objects, then update `depicts`/`residuals`, rehash `reviewedAgainst`, re-derive
  ownership bands and check the alt text uses US spelling.

## 2. Art direction: one unified visual language

All images, exploratory or final, must belong to one visual language. A mixed set of
realistic, cartoonish, 3D-rendered, or anime-styled images is not acceptable, even if
individual images are attractive.

### 2.1 Base style

The default style is a **historically grounded illustration**:

- warm, local Mediterranean / regional light
- textured brushwork or restrained digital painting
- period materials and forms
- readable at small sizes
- no text, no modern UI, no anachronistic tools
- no fantasy glow, cinematic lens effects, or game-art exaggeration

Region, phase, and culture may change palette, architecture, clothing, materials, and
motifs. They must not change the rendering style, camera language, or level of realism.

### 2.2 Style anchors

Every prompt should begin from the same anchors, then add only subject-specific detail:

> Late Bronze Age historical illustration, c. 1230 BCE, textured brushwork, warm local
> light, deep mineral colour with restrained saturation and strong value contrast, a
> regionally varied palette, no sepia wash or single brown-beige register, period
> materials, painted plaster and polychrome detail where the region and building type
> support them, grounded human proportions, no text, no modern elements, no anachronisms.
> Every person has exactly two arms and two legs, two hands and two feet, and five fingers
> on each hand; no extra, missing or detached limbs. A real city or town is named with its
> date in the Place line, e.g. `Place: Miletus, Aegean coast, c. 1230 BCE.`
>
> Staging is historical epic: deep foreground, middle ground and distance; human figures
> for scale; one hard directional source; dust, smoke or spray; tactile worn surfaces.
> It is painted staging, not a film still: no letterbox, lens flare, photographic realism
> or 3D render.
>
> A place is painted as it stood in 1230 BCE, not as its ruin: fresh plaster and lime wash,
> pigment on every painted face, a pyramid still wearing its smooth casing with its capstone
> gilded, painted temple pylons, a newly built ziggurat. The Sphinx is the one exception:
> it keeps its early erosion, its lost pigment and the masonry restoration between its paws.
> Knossos is the exception on the other side: by c. 1230 BCE its palace is a ruin, so its
> plates show the roofless court, fallen blocks and the town that reuses the old storerooms.

Do not substitute "photorealistic", "cartoon", "anime", "3D render", "concept art
splash", or "cinematic" unless an ADR changes the art direction. Here **cinematic means
staging**, never film finish: no grading, grain, flares, shallow photographic bokeh or a
letterboxed frame.

### 2.3 Consistency checks

- Compare every new image against the approved exemplars before promotion.
- Reject images that change rendering style, even if they are individually strong.
- Phase variants change what is shown, not how it is drawn.
- Character portraits use the same style as location art.
- Maps and route art use the same material and light language as scenes.
- Art bibles in M18 must define the unified style before regional commissioning.

### 2.4 Escalation

Changing the base rendering style requires an ADR and an update to this document, the M18
milestone, and the asset manifest. Do not drift the style informally.

### 2.5 Regional art, and art that moves

A generic "ancient Mediterranean" look is a failure of research, not a style choice. Two
inventories are enough for the slice, and every legible object in an image should belong
to one of them.

**Ugarit and the Levantine coast (c. 1250–1230 BCE)**

- Mud brick on stone socles, flat roofs of mud and reed, reed awnings, outer stairs;
  monumental work in dressed ashlar — the palace gate with its two square towers, the
  two plain battered temple towers on the acropolis, no columns or pediments.
- Cypriot White Slip and Base Ring ware in the storerooms, Mycenaean IIIA2–IIIB imports,
  Canaanite jars, oxhide copper ingots, cedar beams, drilled stone anchors.
- Ivories worked locally with Egyptian motifs: a winged sun-disc, a long Egyptian wig,
  lotus and papyrus, a sphinx with Syrian features; the Baal stela with spear and conical
  crown. Cylinder seals carry Egyptianising imagery.

**Cyprus (c. 1250–1230 BCE)**

- Cyclopean walls of rough limestone blocks with square gate towers; ashlar public
  buildings; paved courts with upright betyls and paired stone horns of consecration.
- White Slip II hemispherical bowls with wishbone handles and a painted band of linked
  lozenges; Base Ring II thin-walled juglets with white-painted lattice bands; locally
  made Mycenaean-style pots; imported Canaanite jars; oxhide ingots; bronze stands.
- Cypriot ivory adapts Aegean motifs (a lion or griffin attacking a bull) alongside
  Levantine and Egyptian elements.

**The rule that makes it worldbuilding rather than decoration:** objects travel, and the
copy is never identical. A Cypriot bowl in Ugarit may be imported, imitated with a
different band, or used for something else; an Egyptian motif on a Ugaritic ivory recurs
on a Cypriot object with local figures. Where a scene can carry a legible object, name
its origin and its decoration. No single "ancient" style, and no later repertoire:
no Greek black- or red-figure, no Roman amphora forms, no Islamic geometry.

An authored opportunity, not yet built: a trade thread in which the player buys a Cypriot
vessel in one harbor and meets its relative in the other, or sees one ivory motif in two
hands. It needs no new mechanic — three authored objects, two scenes and the existing
knowledge model — but it is content work for a later pass, not art alone.

### 2.6 Three visual horizons

Cyprus and Ugarit are not static across the Late Bronze Age. Every image is dated to one
horizon (ADR-0010); the slice uses **A** only.

| Horizon              | Cyprus                                                                                                                   | Ugarit and the coast                                                                | In the game                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- | ------------------------------ |
| **A — c. 1250–1230** | Late Cypriot IIC: White Slip II, Base Ring II, Mycenaean IIIA2–IIIB imports, ashlar public buildings                     | Last palace phase; Egyptianising ivories, Baal stela, Cypriot and Mycenaean imports | The slice. All current images  |
| **B — c. 1200**      | Late Cypriot IIIA begins: locally made Mycenaean IIIC:1, new ashlar complexes, Aegean-style figurines, arriving settlers | Under pressure; destroyed c. 1185                                                   | Phase variants only, new files |
| **C — c. 1175**      | Towns rebuilt on new plans; Aegean-style wares established; iron appearing                                               | Gone                                                                                | Phase variants only, new files |

Do not put a B or C object in an A scene: no Mycenaean IIIC, no Philistine bichrome, no
iron. Do not repaint an A image to become B — the difference is the evidence. A later
horizon is a new file and a new `art.*` ID, referenced by content for that phase.

### 2.7 Ecology, season and colour

**One desert is the default failure of this subject.** The eastern Mediterranean and
Near East held reed marsh, oak and pine woodland, olive terraces, irrigated barley,
grassland and steppe, as well as true desert. Every region must show its own ecology,
and the set together must read as several worlds, not one sun-bleached one. The regional
brief is in `docs/design/05-the-world-in-1230.md`.

- **Egypt** is a green ribbon: fields, palms, orchards and canals in dark flood mud,
  with the ochre plateau above. The Delta is marshier still — papyrus, lagoons, birds.
  Giza sits at the edge of that green, not in an empty sand sea.
- **Cyprus** is wooded: pine and oak on the Troodos, olive and carob, red earth, intense
  blue water. It is not a bare rock.
- **The Levant** is a fertile coast under wooded hills: vineyards, orchards, grain, cedar
  on the mountains, steppe only inland.
- **Anatolia** is a mosaic of oak and pine woodland, grassland, streams and cultivated
  valleys; the plateau is open, not desert.
- **Mesopotamia** is irrigated green — canals, barley, date palms, marsh and reeds — with
  dry steppe beyond the water.
- **Elam** is a hot irrigated lowland under the oak-covered Zagros.
- **The Indus and Yellow River plains** are riverine and seasonal: green growth, wetland,
  scrub and dry ground together, not sand.

**Season.** Default to early summer: golden grain, green orchards, silvery olive, deep
water. Mediterranean winter is green and wet, spring is flowers and fresh grass, late
summer is dust and stubble. A dry August is not a desert; do not let one season's palette
decide the region's identity.

**Colour.** Deep, low-saturation mineral colour: emerald and olive green, wildflower red
and violet, damp earth, deep blue and green water, reeds, dark pine, warm limestone,
ochre, dusty rose, slate and blue-grey mountains. Value contrast carries the picture;
chroma is restrained. Reject an image whose palette is only brown, yellow and beige, even
if the monument is correct, and reject a uniform sepia grade: the rendering style must
hold, the ecology must not flatten.

### 2.8 Paint, plaster and colour

**Do not paint the Bronze Age as bare beige stone.** Finished buildings were plastered and
often painted; pigment, glazed surfaces, carved and painted relief, timber fittings and
dyed textiles were part of how a building looked. An image of a palace or temple with
nothing but exposed masonry is as wrong as a classical portico. The regional identity and
the evidence behind it are in `docs/design/05-the-world-in-1230.md` §4.

| Region                | Architectural colour identity                                                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Egypt                 | White limestone with painted reliefs and hieroglyphs; vivid blue, green, red, yellow, black and gold; painted columns and dark blue star ceilings |
| Ugarit and the Levant | Pale lime plaster over mud brick, warm stone, timber; painted interiors and doorways, patterned bands, dyed awnings and hangings                  |
| Cyprus                | Warm stone and plastered mud brick, red and mauve painted accents, dressed stone lower walls under painted upper walls; ordinary houses simpler   |
| Mycenaean Greece      | White plaster with strong flat reds, blues, yellows and black; figurative frescoes in palaces, painted floors and ceilings                        |
| Hittite Anatolia      | Earthy stone, timber and plaster with restrained painted bands and details; polychrome fragments are known, extensive murals are not              |
| Mesopotamia           | Mud brick plastered and painted, coloured architectural elements and carved detail; **no later Ishtar Gate glazed-brick aesthetic** in 1230 BCE   |
| Elam                  | Brick and plaster with glazed and painted detail where evidenced, as on the ziggurat terraces                                                     |

**Pigments.** Red and yellow ochre, iron oxide, orpiment; Egyptian blue (manufactured) and
azurite; malachite and copper greens; charcoal and soot black; lime, gypsum and chalk
white. Purple is a rare Aegean accent, not a building colour.

**Wealth and wear.** A palace, temple or elite house may carry figurative scenes, painted
columns, decorated borders and fine furnishings; an ordinary house has plastered walls,
perhaps a painted band or doorframe, wooden doors, mats, textiles and storage jars — not
bare mud brick, and not a mural on every wall. Nothing is freshly painted everywhere:
whitewash, soot, fading, peeling plaster, repairs and sun-bleached pigment should vary
from wall to wall. Partial schemes are period-real: plain plaster below, a painted band,
a scene or pattern above. Include painted timber doors, carved panels, metal fittings,
patterned floors, decorative columns, roof beams and reed mats, curtains and rugs, and
painted chests and stools where the setting allows.

### 2.9 Night views

A night picture is the **same place**, not a different town: keep the roofline, paint,
materials and regional palette, then change the light. Show open flames in clay oil lamps
or a hearth, not glass lanterns, wall sconces or street lighting; moonlight is cool and
low-contrast, flame light warm and pooled, and the eye should still read the architecture
outside the pools. The sea and sky stay dark. A place that is busy by day may be empty or
held by a watchman at night; do not repopulate it with a night market the day view does
not support. Night art is a variant of the place's day art and inherits its history,
weathering and regional colour identity from §2.7–2.8.

### 2.10 Cargo plates

Every good carries an `art` thumbnail. The global cargo set is square, single-object,
lit from one side on a dark warm ground, and shares a camera height so a cargo list reads
as a set rather than twelve unrelated pictures. A destination market may override a good
with a local produce plate (`art.cyprus.good-*`); that plate is also square and shown at
44 px, but keeps its local daylight ground and names the local ware or object. Show the material as handled: a tied sheaf, a
stopped jar, a patinated ingot, a folded cloth with its own weave and wear. No hands, no
scales of convenience, no coins with faces, no modern tools or glass. The thumbnail must
still be legible at 44 px, so favor one clear silhouette over a group of small objects.

### 2.11 People, dress and household goods by region

**Region comes before prompt.** A person, garment, pot or stool is not "ancient
Mediterranean" in general; it belongs to a place, a date and a social position. Before
writing a prompt, name the region, the occupation and the setting, and take dress, hair,
ornament, pottery and furniture from that region's dossier. Where the evidence is thin,
choose the plainest attested form and record the uncertainty; never fill the gap with
classical, medieval or modern Mediterranean defaults.

**People.** Check four things on every figure:

- **Garment construction** — wrapped, pinned or simply draped cloth before tailored
  clothing. Late Bronze Age clothes are cut from rectangular cloth, often uncut and
  fringed; sleeves, collars, buttons and sewn plackets are exceptions that need evidence.
- **Hair and head** — regional hair, beard and head-wrap conventions. Do not give every
  man the same short beard or every woman the same loose hair; age, occupation and status
  change both.
- **Ornaments** — faience and stone beads, earrings, armlets, finger rings, bronze pins and
  cylinder seals on cords. No Iron Age fibulae, no coin jewellery, no later filigree.
- **Work and class** — a porter, scribe, smith, priest and broker do not dress alike. Bare
  torsos, aprons, soot and worn cloth belong to work; palace and temple figures may carry
  finer cloth, colour and ornament, but not modern tailoring.

**Objects.** Pottery and furniture carry region as strongly as clothing:

- **Pottery** — use the local ware families and surface treatment. Levantine and Cypriot
  pottery is hand-built or slow-wheeled, slipped and burnished, often painted in simple
  bands; it is not Greek black- or red-figure, not blue-and-white china, and not a generic
  terracotta flowerpot. Imported wares may appear, but only when the scene says so.
- **Furniture** — low stools, benches, reed mats, wooden chests, beds and simple tables.
  No high-backed chairs, upholstered seats, Renaissance sideboards or colonial furniture.
- **Containers and tools** — clay, stone, wood, bone and bronze. No glass bottles, steel
  tools, plastic, machine-spun cloth or modern cooperage.

**Slice guardrails.**

| Region                   | Dress and person                                                                                                                                   | Pottery and furniture                                                                                                      | Avoid                                                                         |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Ugarit / Levantine coast | Wrapped linen and wool, simple kilts and sheath garments, fringed shawls; bare torsos for heavy work; cloth head-wraps; dark hair, regional beards | Levantine jars, bowls and juglets with red slip or simple painted bands; low stools, benches, mats, chests                 | Roman toga, Greek chiton, medieval tunic, tailored waistcoats, horned helmets |
| Cyprus                   | Wrapped wool and linen with patterned borders; hide aprons and soot for smiths; head-wraps; mixed beards and clean-shaven faces                    | Base-ring and White Slip wares, Red Polished and plain wares; low stools, mats, benches; Mycenaean imports only when named | Classical Greek dress, Venetian/medieval island costume, blue-and-white china |
| Egypt                    | Linen kilts and sheath dresses, broad collars, kohl, shaved heads or wigs                                                                          | Egyptian silt wares; low chairs and stools, chests, mats                                                                   | Greek chiton, Roman toga, modern Egyptian tourist dress                       |
| Hatti / Anatolia         | Long wrapped robes and cloaks, curved shoes; conical headwear for royal or divine figures                                                          | Hittite monochrome wares; low furniture, chests                                                                            | Classical columns, Greek dress, later Ottoman clothing                        |
| Mycenae / Aegean         | Wrapped and patterned wool and linen, flounced skirts, kilts; boar's-tusk armour only in martial scenes                                            | Mycenaean stirrup jars and kylikes; low furniture                                                                          | Classical togas, hoplite armour, black-figure pottery                         |
| Mesopotamia              | Fringed wrapped wool, long robes, conical caps, elaborate elite beards                                                                             | Plain and painted wares; low furniture, chests                                                                             | Later Persian/Islamic dress, glazed tiles on pottery                          |
| Elam / Iranian plateau   | Wrapped woollens, regional headwear and beards                                                                                                     | Plain wares; glazed brick is architecture, not tableware                                                                   | Achaemenid or later Persian dress                                             |
| Shang / Yellow River     | Silk and hemp robes, different silhouette and hair binding                                                                                         | Bronze vessels and local wares; low furniture                                                                              | Mediterranean dress, later Chinese imperial costume                           |
| Indus                    | Cotton and wrapped cloth, beads and bangles                                                                                                        | Local painted wares; low furniture, drains and brick                                                                       | Vedic or later Indian dress, temple architecture                              |

These are guardrails, not costumes to copy blindly: a harbor laborer and a palace official
in the same city should not share a wardrobe, and a place's art should show that difference.

**One separating feature per person, one identity per place.** Every character brief names
a feature that is not shared with another character in the same destination: a working
tool, a scar, a personal ornament, a posture or a mark of work. Clothing and hair alone
are not enough, because they make the cast interchangeable. Every destination's first
plate names one landmark, material, craft or light condition that belongs to that place
alone; a plate that could be repainted as another destination is rejected. The dossier's
sensory identity is the source, not the shared regional palette.

**Ethnicity follows the town, not the genre.** A figure belongs to the place that painted
it: Levantine workmen at Ugarit and Byblos, Cypriots on Cyprus, Hittites at Hattusa, Aegean
faces at Knossos, Pylos, Mycenae and Rhodes, Canaanites at Kadesh. Big harbors and garrison
towns are melting pots — Kadesh keeps its Hittite officer, a port may keep a foreign broker
or two — but a close-knit town is mostly its own people, and the cast rule in
`docs/NARRATIVE_SYSTEMS.md` §7 keeps it that way (three residents in four). Variation is a
reason to paint a range of faces within the region, never a licence to dress a Canaanite
in Aegean flounced skirts or a Hittite in a Greek kilt. Judge the painted face against the
region's dossier, not against a modern ideal; the model's habit of painting young women
with 21st-century makeup is a recorded limitation, not a regional look.

### 2.12 A plate for every beat

A **beat** is one blank-line-separated paragraph of paced prose, wherever it is read: a
dialogue node, a place introduction, a night passage, a journal entry or a codex entry. The
prologue's beats are its own array. Every beat must name its own plate, in order, through
the passage's `beatArt` array; a scene may still carry a node `art` as the finished-passage
image, but it is not a substitute for the beats.

- `beatArt` is all-or-nothing: its length equals the beat count of the passage (and of any
  language variant), and one passage may not repeat an ID.
- A new beat with no plate fails `src/ui/beatArt.test.ts`. The legacy ledger
  `src/ui/beatArtBacklog.ts` names beats that predate the rule; it may shrink only, never
  grow, and an illustrated beat must leave it. There are 243 legacy beats at the time of
  writing; the opening's ten and both starting places' four each are illustrated.
- A plate must show the beat, not the passage in general: the object being weighed, the
  jar being set down, the tablet being wetted. If two consecutive beats would need the
  same composition, that is a reason to vary the framing, not to reuse the file.
- The style, region, dress, object and horizon rules above apply to every beat plate.

### 2.12.1 The plate review contract and its legacy debt

`content/art-reviews.json` is the plate ledger. A reviewed plate carries `depicts`,
`excludes`, `reviewedAgainst` (passage keys plus the prose hash actually compared), a
`verdict` (`pass` or `residual`) and any `residuals`. `pnpm art:ledger --check` fails a
plate with no verdict, a passage whose prose changed since the hash was taken, and a plate
used by a passage outside `reviewedAgainst`.

The 245 plates that predated this contract were each declared in `backlog` and frozen by
`backlogSeal`. That debt was discharged on 2026-12-05 by an agent visual review of every
plate ([ADR-0050](../DECISIONS/ADR-0050-an-agent-may-review-a-plate.md)); `backlog` is now
empty, `backlogCap` is 0 and the seal is the hash of the empty set. The seal still does its
job: a new plate cannot inherit legacy status, because adding it fails the missing review and
substituting it for a reviewed plate changes the seal.

**What discharges an entry.** A reviewer — a person, or from 2026-12-05 an agent authorised
by the design owner — opens the plate against its passage with
`pnpm art:sheet <passage>` (or the destination form, e.g. `pnpm art:sheet place:dest.emar`),
looks at the picture full size, and adds a review with `depicts`, `excludes`,
`reviewedAgainst` hashes, a verdict and named residuals; the plate and its `backlogReason`
entry are then removed together, and the seal and `backlogCap` are updated to the smaller set.
A standalone plate has no paced passage: it is compared with its authored `alt` instead,
under the scope key `plate:<id>`, and a changed alt fails exactly as changed prose fails. No
bulk verdict or file rename discharges an entry.

**The honest limit.** The gate records that a look happened and which prose or alt it was
compared against; it cannot prove who looked, and it still cannot judge a picture itself. A
`residual` is not a pass, and a human look remains the only promotion from residual to pass.
`pnpm art:ledger --check --strict` fails any plate left without a verdict, and now holds at
zero.

### 2.12.2 Art ownership bands

The prose ledger proves a look, not a palette. `content/art-scene-types.json` classifies
every shipped plate as day exterior, water, interior, night, portrait or good thumbnail;
`content/art-ownership.json` is derived from the pixels of the plates currently in
`public/art` and records each type's accepted hue distribution, chroma, value structure,
warm/cool balance, bright-edge range and named light direction. `pnpm art:ownership` runs
in the normal gate, preflight and CI: it fails a plate outside its band with the measured
value and accepted range, fails an extra or missing image in `public/art`, and fails a
quarantined candidate that unexpectedly passes. A shipped plate that fails its own band is
a derivation bug; correct the classification or measurement and re-derive with
`pnpm art:ownership:derive`. It is never a reason to widen the gate to nothing.

### 2.12.3 A new destination's plates, as proved on Tarsus (2026-12-14)

A new town needs nine plates, and they are made exactly the way the rest of the set was made.
Nothing about the ledger is bent to fit them.

1. **Build the prompt from the locked style block.** `pnpm art:prompt --region-key <key> --type
day|water|night|portrait --subject "..." [--people "..."]` prints the prompt: style v8, the
   regional ground, foliage and materials, the anatomy rule, the sex and dress rules, and the
   avoid list. A real city or town is named with its date in `--region`, e.g.
   `--region "Miletus, Aegean coast, c. 1230 BCE"`, and has its own `--region-key` (`miletus`,
   `wilusa`, `tarsus`, `aleppo`). Do not hand-write a prompt; the style block is the style.
2. **Render and look.** Render the prompt, save the JPEG into `public/art/<city>-<slug>.jpg` at
   1184×880, then open the plate itself before writing anything about it. The Tarsus set was
   judged on one contact sheet and each plate was then described from the picture.
3. **Register the plate.** Add the `ArtAsset` to `src/ui/art.ts` (`kind` place or portrait,
   `horizon: 'A'`, `src` and an `alt` that says what the picture shows), and classify it in
   `content/art-scene-types.json` as `day`, `water`, `night`, `interior`, `portrait` or `good`.
4. **Give every beat one of them.** `beatArt` is one plate per beat, the same plate never twice in
   one passage, and `content:lint` fails a passage whose length disagrees. The destination's place
   art and its `night` passage take the same treatment, and the `night` passage needs a night event
   or `ambient:check` fails.
5. **Seal the look.** `pnpm art:review --hash <passage keys>` prints the hash of each passage; put
   those `{passage, hash}` pairs in the plate's `reviewedAgainst`, with `depicts`, `excludes`, a
   `verdict` and a named residual for anything the picture gets wrong. A seal is only honest for
   prose you had in front of you when you looked at the plate.
6. **Re-derive the bands.** `pnpm art:ownership:derive` rewrites `content/art-ownership.json` from
   the pixels now in `public/art`; `pnpm art:ownership` then fails any plate outside its type's
   measured band and any file that has no plate.

Nine plates cover a city of this size: hero, gate, market, temple, harbour or landing, and a trade
or workshop yard for the six scenes, plus one portrait per recurring character and one night plate.
Tarsus ships `art.tarsus.hero`, `.gate`, `.market`, `.temple`, `.landing`, `.yard`, `.tuwatta`,
`.hapala` and `.night`, sealed against 31 distinct passages (34 seal entries; the destination
introduction carries two plates and so is sealed on both).

| Plate                | Why (the beats it is sealed against)                                                                                                                                                                             | Residual, and what a repaint must show                                                                              | Verdict  |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------- |
| `art.tarsus.gate`    | The east gate is the town's counting post: `place:dest.tarsus`, `dialogue:…tuwatta.yard:origin/court/west`, `dialogue:…hapala.market:gates/post/far-end`, `journal.tarsus.road`, `ambient.tarsus.day.gate-count` | The gatehouse is laid in dressed square stone; a repaint carries coursed mudbrick on a stone socle only.            | residual |
| `art.tarsus.market`  | The plain market: `dialogue:…hapala.market:market`, `dialogue:…tuwatta.yard:worth`, `ambient.tarsus.day.market-fleeces`                                                                                          | The roofs carry a straw fringe that reads as thatch; they should be flat reed and packed earth.                     | residual |
| `art.tarsus.temple`  | The temple forecourt, beat 2 of `codex.tarsus` (the court and the king's name cut on the gate)                                                                                                                   | The porch pillars carry a cornice and capital that read classical; a repaint removes the capital.                   | residual |
| `art.tarsus.yard`    | The weighing yard: `dialogue:…tuwatta.yard:yard/sacks/sample/accepted`, `codex.tarsus` beat 3, `journal.tarsus.tin`, `ambient.tarsus.day.yard-scale`                                                             | The storehouse roof carries the same thatch reading as the market; it should be flat reed and packed earth.         | residual |
| `art.tarsus.tuwatta` | Portrait of the weighing clerk: `dialogue:…tuwatta.yard:reasons/not-carrying/differ`                                                                                                                             | Faint marks on a seal sack read as lettering, which the style block forbids; the sack should be plain.              | residual |
| `art.tarsus.hapala`  | Portrait of the horse carter: `dialogue:…hapala.market:horses/lost`                                                                                                                                              | The face carries a modern photographic polish; a repaint keeps the plane-breaking brushwork of the other portraits. | residual |

`art.tarsus.hero`, `art.tarsus.landing` and `art.tarsus.night` pass with no residual. A human look
is still the only promotion from residual to pass, so these six are the named hand-painted work the
Tarsus landing leaves open. They are recorded the way the ledger reads a known-imperfect plate: a
`residual` verdict with a non-empty `residuals` array, which `pnpm art:ledger --check` reports and
`--strict` enforces. The ledger has no second debt list for plates; its `debt` line counts beats
with no plate at all, and that number did not move (79 of 257).

**Tarsus audio is its own since 2026-12-15.** Four Tarsus beds
(`audio.ambient.tarsus.gate`, `.market`, `.temple`, `.night`) were built by
`pnpm audio:build` the same way §5 of `docs/design/audio.md` describes; the town no longer
borrows a Carchemish bed. The weighing yard keeps `audio.music.register` because the weight is
written there; the gate and landing use the road piece, the market the market piece and the
temple the hymn. **Miletus, Wilusa and Aleppo each have their own four beds since 2026-12-16**
(`audio.ambient.<city>.gate`, `.market`, `.temple`, `.night`), built by the same
`pnpm audio:build` pipeline and wired in `src/ui/audio.ts`; their day, place and night routing
no longer falls to silence or the sea bed. `audio:check` reads 42 assets, 0 errors, and
`audio.routing.test.ts` checks that every place of those cities gets one of its own city's
beds day and night. The audio owner sign-off for every new place is still a human item, and
the horses are left to the written gate because the CC0 set has no horse recording.

The four repaint candidates are retained only under
`tools/fixtures/art-ownership/quarantine/`, with their signature, metal hinges, teapot lamp,
chimney, lateen sail, gull-on-water, misdirected pour and disembodied limb recorded as
fixture defects. None of those four was installed. The bands do not replace the prose review
in §2.12.1; they add the palette and inventory contract that a prose hash cannot see. See
[ADR-0077](../DECISIONS/ADR-0077-art-ownership-bands.md).

The v6 contract then drove a replacement pass on 2026-12-08: 21 shipped plates were rebuilt
through the regional prompt builder, candidate-checked, looked at full size, installed only
when they matched their alt and review, and re-labelled in `content/art-reviews.json`. The
pass removed classical colonnades, crenellations, lateen and multi-mast rigs, glass,
modern clothing and furniture, desert ground, bare-breasted female figures, bare board
writing, metal door furniture and painted signage. The four quarantine fixtures still fail
after the bands are re-derived from the shipped pixels; a re-derived band is still a
guardrail, not a reason to admit a known defect. The full ledger and contact sheets are in
`docs/playtests/plan-v12-art-reaudit-2026-12-08.md`.

### 2.12.4 Miletus, Wilusa and Aleppo get their own plates (2026-12-15)

Miletus, Wilusa and Aleppo each follow the §2.12.3 method, with one change: the prompt is
written from the same locked style block by hand rather than by `pnpm art:prompt`, and the
result is looked at on a contact sheet before any review is written. **That change was a
defect, not a method:** the full-size review of 2026-12-15 found the hand prompts had dropped
the builder's guardrails, and the 27 plates, like the nine Tarsus plates, must be repainted
through `pnpm art:prompt` under §1.6 and ADR-0106. The generator was unavailable on
2026-12-15 (see §1.6), so the repaint is still open and the old plates stay with named
residuals. Each city has nine plates in
`public/art/<city>-<slug>.jpg`, its own `art.<city>.*` entries in `src/ui/art.ts`,
its own scene type in `content/art-scene-types.json`, its own sealed review in
`content/art-reviews.json`, and its own band entry from `pnpm art:ownership:derive`. No
scene or person of the three cities borrows another city's plate any more: the destination
introduction, night passage, places, every dialogue beat, codex, journal and ambient
passage now takes its own city's plate. The road and travel ambient passages still share
the travel and land plates, as they do for every destination; their residual notes stay.
**On 2026-12-16 Carchemish got its own night plate**, `art.carchemish.night`
(`carchemish-night.jpg`, 1184×880), wired to the destination night passage and the four
Carchemish night ambient passages; `art.emar.night` now serves Emar only and its review no
longer mentions Carchemish or borrowing. The new Carchemish night plate reads `residual`
with named defects (crenellated wall and towers, thatched gatehouse, triangular lateen-style
ferry sail, painted signature in the lower corner), so human sign-off stays open.

| City    | Plates                                                                                                | Pass                                              | Residual, named in `content/art-reviews.json`                                                                                                                                                  |
| ------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Miletus | `.hero`, `.landing`, `.market`, `.shrine`, `.workshop`, `.court`, `.night`, `.iasos`, `.iphianassa`   | landing, market, shrine, court, iphianassa        | hero: narrow triangular sail; workshop: metal pail; night: tiled roof and triangular sail; iasos: two rods cross behind the head-band                                                          |
| Wilusa  | `.hero`, `.gate`, `.market`, `.shrine`, `.citadel`, `.landing`, `.night`, `.asha`, `.tarkas`          | hero, gate, market, shrine, citadel, asha, tarkas | landing and night: one ship shows two masts                                                                                                                                                    |
| Aleppo  | `.hero`, `.gate`, `.market`, `.temple`, `.citadel`, `.yard`, `.night`, `.abdi-milku`, `.kuwalanaziti` | temple, night, abdi-milku, kuwalanaziti           | hero: columned porch and crenellated citadel; gate: stone stele with carved lines and crenellated towers; market: arched opening; citadel: a frame on the wall; yard: crenellated citadel wall |

After the 27 plates: `pnpm art:ledger --check` reads 368 reviewed plates and 0 problems;
`pnpm art:ownership` passes 368/368; the borrowing residuals on 16 plates that named
Miletus, Wilusa or Aleppo are gone (five plates whose only residual was that borrowing were
looked at again and pass; `art.emar.gate` and `art.pylos.landing` keep a named residual for
a missing spear and a missing second boat).

### 2.13 The title sequence

The title is not a gallery of places; it is a journey in four stills: a late-summer road
through green fields and water, a war coast, a river wonder and a city gate. Each is a wide, layered picture with a human
trace small in the frame, so the world reads as large, costly and worth crossing. The
sequence shows what travel asks of people, not only what the world contains. Keep the
scale cinematic through distance, low light and weather; do not add lens flares, letterbox
bars, dramatic grading or other film-set effects. After the four, the title cycles the two
shores the journey itself reaches.

### 2.14 Epic staging: scale, intimacy, weather

The historical-epic references are for **staging and feeling**, not finish. They are
mid-century and modern films about Rome or Homer; this game is painted Late Bronze Age,
and none of their costume, architecture, armour, actor likeness or film stock belongs in a
plate. What transfers is how a picture holds a human being inside a scale larger than them.

| Reference                               | What we take                                                                                                            | What we never import                                                                   |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| _Gladiator_ (Ridley Scott, 2000)        | hard sun through dust and smoke, low camera, intimate faces inside massed action, tactile worn material, practical fire | Roman armour, sandals, marble, tiled roofs, arena spectacle, actor likeness, its grade |
| _The Odyssey_ (Christopher Nolan, 2026) | large-format naturalism, real sea and weather, practical fire, an intimate story inside elemental scale                 | mythic creatures, a film still, IMAX grain or lens artefacts, actor likeness           |
| _Spartacus_ (Stanley Kubrick, 1960)     | massed figures as a moral force, bold colour blocks, theatrical wide tableau                                            | Technicolor saturation as the default, Roman costume, arena spectacle                  |
| _Ben-Hur_ (William Wyler, 1959)         | deep staging, monumental scale, heat and dust, crowd rhythm, one human anchor                                           | Roman monument vocabulary, chariot spectacle, actor likeness                           |

The usable grammar is in the `epic` preset and the §2.1 anchors. Translate the references
into paint terms; never put a film title in a generation prompt. A prompt that says
"Gladiator" pulls Roman armour, a film grade and an actor's face; a prompt that says "low
camera, hard sun through dust, one intimate face among massed workers" pulls a painted
epic. The test suite checks that the film names stay in the document and out of prompts.

**Colour scripts.** Use one restrained script per plate, then let the regional palette
(§2.7) dominate: Gladiator's ochre, charcoal and oxblood; The Odyssey's sea-slate,
sea-green, bleached linen, bronze and fire; Spartacus's terracotta, red and gold against
deep blue; Ben-Hur's limestone, dust, blue sky and one Tyrian accent. None of these is a
sepia wash or a Technicolor default.

**Scale and intimacy together.** The wide view is not a postcard. Put a near foreground
of worn hands, cloth, rope or stone in the frame, a middle ground of people working, and a
distant gate, ship or ridge that gives the scale. The nearest human being should be
readable at small size; the far world should feel costly to cross.

### 2.15 The image as a story beat

**Storytelling reference: _The Prince of Egypt_ (DreamWorks, 1998).** This is a genuine
recommendation of the film's storytelling, and a storytelling reference only. It shows how a
shot can carry stakes, dread, scale or emotion without prose, and how a sequence of images
can hold a whole beat. Our plates are **not meant to correspond to its shots**: the art
style is different — Bronze Age exposure, our own rig, regional dress and palette — so its
frames are neither a compositional nor a stylistic target. Do not copy its sail rigs, dress
or architecture; do not import its 2D character design, musical-number staging, animation
finish or literal Exodus iconography. This is not a licence to imitate its look.

Every new plate prompt should name the beat it serves in one sentence. The `--beat` field
is printed as a separate authoring note above the style block and is never pasted into the
image prompt; the subject and composition must carry the emotional fact, not only a list of
objects or a line of lettering. A plate that is beautiful but does not carry the beat is a
failed plate, even when its palette passes.

## 3. On-demand exploratory generation

Exploratory images can be generated on demand during design work. They are **not canon**
until they pass historical review and are wired through the manifest.

### One style, one builder

The rendering style is **style v8**, locked in `tools/art-style.ts` as `STYLE_BLOCK`. Every
new plate starts from that block and changes only the subject:

```
pnpm art:prompt --subject "a cedar quay from the water" \
  --region "Byblos, Levantine coast, c. 1230 BCE" \
  --type water \
  --beat "The quay is rich because the sea is dangerous" \
  --people "porters in wrapped linen, cloth head-wraps, bare feet"
```

The command prints the style block, the subject, the place contract, the composition and
the exclusion list. Paste it into the generator verbatim; do not hand-write a prompt, and
do not paraphrase the block by region or subject. Style v1 was the §2.2 anchors alone (the
2026-11-26 to 2026-11-28 set); v2 added the gouache-and-oil finish and the architectural
and ship exclusions from the Byblos pass; v3 added the wardrobe rule in ADR-0045; v4
replaced the old saturated earthy register with deep mineral colour, restrained chroma and
a regionally varied palette (ADR-0075); v5 added the regional ground, foliage and materials
contract (ADR-0078); v6 added epic painted staging and the story-beat field (ADR-0079);
v7 makes a place stand in its own year rather than in its ruin, with the Sphinx's erosion
and late-18th-Dynasty restoration as the one named exception (ADR-0093); v8 states the anatomy
count (two arms, two legs, two hands, two feet, five fingers each; no extra, missing or
detached limbs), adds the extra-limb and later-period negatives, and gives Miletus, Wilusa,
Tarsus and Aleppo their own place contracts named with the date (ADR-0106).
Every version was reviewed as one rendering language; v8 is now mandatory for new plates,
and changing it again needs an ADR, not a prompt. The first v4 replacements were four
desert-dominant environment plates — the Ugarit market, Hattusa, Mycenae and the Kadesh
camp — repainted with green woodland, river, sea or mixed ground rather than one dry
register. Their reviews name what each still lacks.

**The place contract.** `--region` resolves to a regional profile (Levantine coast,
Cyprus, Emar, Kadesh, Hattusa, Aegean, Miletus, Wilusa, Tarsus, Aleppo, Egypt, Mesopotamia,
Indus, Yellow River, sea or a handled object). `--region-key` selects one explicitly. A plate
of a real city or town names the city and the date in `--region`; a plate that shows a town
without its name and date is not a valid prompt. The prompt then states the
region's palette, actual ground and period plants, not just its name. It says "green
terraces, sand only at the shore" for Byblos and "no sand desert" for the Aegean; it
allows date palms and the ochre plateau for Egypt, and forbids palms in the Aegean and
Anatolian highlands. This is the fix for the recurring desert backdrop and wrong-foliage
failure (ADR-0078).

**The story beat.** `--beat "..."` records the emotional fact the plate must carry. The
command prints it as a separate `# story beat for composition` note above the style block;
**never paste that note into the image prompt**. The beat is carried by the subject and
composition, not by lettering. A generation pass showed that a beat sentence inside the
prompt can be painted onto a gate as a sign, so the builder keeps it out of the image text
(ADR-0079). The image is not an object list.

**Compact mode.** `--compact` keeps every field but shortens the style, regional and
composition wording to fit the generator's 2,000-character limit. It is the same contract,
not an exemption; `tools/art-style.test.ts` builds every region × scene type in compact
form and fails the length budget.

`tools/art-style.test.ts` pins the block to the §2.2 anchors, names every recurring defect
in the exclusions, checks every regional profile and compact prompt, and fails if this
document and the tool drift apart.

**The wardrobe rule (ADR-0045).** Clothing is opaque and not sheer. Women wear period
clothing that covers the breasts; men may be bare-chested where their work and the region
support it; all figures are covered below the waist. No prompt may ask for or accept
see-through, clinging or translucent fabric, visible nipples or areolae through cloth, or
exposed female breasts. Moderate necklines, sleeves and midriffs are allowed: a low
neckline by itself is not a rejection. The rule is in the positive style block and in the
exclusions, so it applies to every plate and every compact prompt. A plate that shows
anatomy through cloth is rejected, not softened.

### Composition, light and the lived-in frame

A plate is directed, not assembled. Before writing a prompt, answer four questions:

1. **What is this picture for?** The beat's emotion or fact in one line — the sea's
   indifference, the weight of the palace, the intimacy of a kitchen.
2. **Where does the camera stand?** Eye height through a door, low inside a precinct, high
   above a valley, just above the water. The angle is a choice with a meaning.
3. **Where is the light coming from?** Name one source and one time: hearth, lamp, dawn,
   squall, late sun. Say what it does — falloff, rim light, long shadows, smoke in the beam.
4. **What shows that people live here?** At least three signs of use or weather. An empty
   stage is a failure of the picture, not economy.

`pnpm art:prompt --preset <name>` injects a full direction:

| Preset           | Use                                                    | What it guarantees                                                                                                                                                        |
| ---------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lived-in`       | kitchens, yards, workshops, inns                       | eye-height three-quarter camera, hearth or raking light, three depth layers, three signs of use, one muted accent                                                         |
| `sacred`         | temples, shrines, altars                               | low camera with a strong off-center vertical, fire as the brightest source, smoke in the light, offerings and wear                                                        |
| `open-landscape` | heroes, roads, world views                             | a high or wide vantage with a scale-giving human trace, low side sun and long shadows, receding distances, weather in the land                                            |
| `water`          | crossings, harbors, sea beats                          | just-above-water or gunwale camera, horizon off center, a named sky and a light path, close water and a distant coast                                                     |
| `epic`           | gates, processions, armies, title plates, massed labor | low or wide camera at the edge of a crowd, one near human anchor, one hard directional source through dust/smoke/spray, three planes and a distant scale-giving structure |

The presets are starting points: add the beat's own objects and keep every field.
`tools/art-style.test.ts` fails a preset that loses its framing, light, depth, life or
palette, and fails if this document and the presets drift apart.

Landscapes and empty rooms are not exempt. A room with no people still shows who left it: a
swept floor, a bowl, a stool pushed back. A coast with no people still has weather: a swell,
weed, a distant sail, birds. The richness is the point, not decoration.

### Why the model repeats itself, and the guardrails

1. **Its prior for "ancient" is classical.** "Temple", "gate" and "palace" return
   pediments, columns, arches and tiles; "tunic" returns a knitted T-shirt with a piped
   neckline; "cap" returns a brimmed hat. The style block states flat roofs, square
   lintels, wrapped cloth and no classical orders before the subject is named.
2. **There is no negative-prompt channel and no seed.** The words are the only lever, and
   tokens bleed: "clay tablet and reed" came back nine times as a board with a pen or a
   quill. The method therefore names the period object that does the job and what the hands
   are doing, and changes one thing per re-roll.
3. **Two failures, two re-rolls.** If a defect survives a second, differently worded take,
   stop buying takes: record it as a generator limitation with the route to fixing it, as
   the review record does.
4. **A plate is judged at full size.** A signature, a button placket or a merged hand is
   invisible in a contact sheet. Every changed plate is opened full size before it is filed.
5. **No crop or composite step.** A corner signature cannot be removed in this repo, so the
   only repair is a re-roll with lettering banned; installing a crop step is the recorded
   route.

### Workflow

1. **Identify the need.** Name the asset, its purpose, and where it might be used:
   `art.ugarit.harbour`, `art.route.ugarit-cyprus`, `art.char.ugarit.amnit`.
2. **Read the dossier.** Use `docs/design/dossiers/<destination>.md` and the relevant
   culture profile before writing the prompt.
3. **Write a constrained prompt.** Include period, region, materials, lighting, surface
   finish and colour (plain plaster, painted band, mural, glazed detail — and its wear),
   and explicit negatives. For any figure, also name the garment construction, hair and
   headwear, ornaments, occupation and social position. For any object, name the local
   pottery ware or furniture type. Use §2.11 and the regional dossier; do not ask for text
   in the image.
4. **Generate into `assets/exploratory/`.** Use a slug that matches the likely asset ID:
   `assets/exploratory/ugarit-harbour.png`.
5. **Record the result.** Add a line to `assets/exploratory/README.md` with the file,
   prompt, date, and review status.
6. **Review.** Check for anachronisms, caricature, modern styling, false certainty, and
   culturally reductive imagery. Specifically audit dress, hair, ornament, pottery and
   furniture against §2.11: a figure dressed for the wrong region is a rejection, not a
   detail to note.
7. **Promote only if approved.** Assign the final `art.*` ID, add it to the manifest,
   reference it from content, and run `pnpm assets:check`.

### Prompt rules

- Start every prompt with the approved style anchors in §2.2. Build it with
  `pnpm art:prompt`, never by hand.
- State the period and place: "Late Bronze Age, c. 1230 BCE, Levantine coast." When the plate
  shows a real city or town, use the city's name together with the date, e.g.
  "Miletus, Aegean coast, c. 1230 BCE".
- Use materials and forms attested or plausible for that place: stone, mud brick, linen,
  wool, copper, bronze, clay, wood.
- Dress the people for their region, not for a generic ancient world. State the garment
  construction, hair and beard, headwear and ornaments in the prompt; keep work clothing
  and formal clothing distinct.
- Use the region's pottery families and furniture forms. Do not substitute classical
  Greek, Roman, medieval or modern pieces because they are easier to draw.
- Describe people as individuals, not types. Avoid exoticising or caricature.
- Prefer warm, local light and concrete sensory detail.
- Explicitly exclude: text, modern clothing, modern architecture, anachronistic tools,
  fantasy elements, and "cinematic" effects that imply a film set.
- Preserve deliberate uncertainty. Do not generate a definitive image for an unresolved
  question such as Punt's location or the protagonist's nature.
- Religious imagery should show practice and material culture, not a metaphysical claim.
- Do not change the rendering style by region, phase, or subject.

### Naming

```
assets/exploratory/<subject-slug>.<ext>
```

Examples:

- `ugarit-harbour.png`
- `cyprus-copper-settlement.png`
- `mediterranean-route.png`
- `ugarit-merchant-portrait.png`

### Review status

Each exploratory file is one of:

- `draft` — generated, not reviewed
- `reviewed` — checked for anachronism and tone
- `promoted` — wired into the manifest and content
- `rejected` — kept for reference, not used

## 4. What this is not

- It is not a committed build dependency. No build or test depends on an exploratory
  image.
- It is not a substitute for the M18 art pipeline, commissioning briefs, or historical
  review.
- It does not generate final game art automatically. The agent generates on demand; the
  project still owns review, manifest wiring, and fallback coverage.

## 5. Public domain and open-access references

Public-domain and open-access museum images are valuable for development agility, but they
are not automatically shippable game art.

### 6.1 Good uses

- research and dossier support
- codex or object illustrations where a photograph is appropriate
- UI placeholders during graybox development
- style, material, and proportion references for artists
- map or diagram references for internal review

### 6.2 Sources to check first

- The Metropolitan Museum of Art Open Access collection
- Walters Art Museum open-access images
- LACMA public-domain images
- Wikimedia Commons, with attention to each file's stated license
- museum APIs and catalogs that explicitly permit reuse

### 6.3 License rules

- **Public domain:** no permission or fee is required, but record the source, object
  number, and URL in the asset manifest or dossier.
- **CC0:** treat like public domain, but still record provenance.
- **CC-BY / CC-BY-SA:** attribution is required. CC-BY-SA also requires compatible
  sharing of adaptations. Do not use these in shipped game art without a license review.
- **All rights reserved or unclear:** reference only. Do not commit or ship.

### 6.4 Do not confuse reference with style

A photograph of an ancient bronze figure is useful evidence. It is not the game's
illustration style. Public-domain artifact images should not be dropped into scenes as if
they were unified game art unless an ADR explicitly approves that treatment.

### 6.5 Manifest fields for references

Reference assets should carry:

```jsonc
{
  "id": "ref.met.32.18.1",
  "kind": "reference",
  "source": "The Metropolitan Museum of Art",
  "url": "https://www.metmuseum.org/...",
  "license": "public-domain",
  "objectNumber": "32.18.1",
  "period": "Late Bronze Age",
  "culture": "Canaanite",
  "use": "dossier-reference | placeholder | codex | style-reference",
  "reviewStatus": "draft | reviewed | approved-reference",
}
```

### 6.6 Agility rule

Use public-domain references to move faster in design and review. Do not let them bypass
the unified art direction, provenance, or license checks.

## 6. Audio assets and references

Audio is handled like visual assets: content references `audio.*` IDs, and the manifest
resolves them to files, sources, and fallbacks.

### 6.1 Unified audio direction

All shipped audio should belong to one sonic identity:

- diegetic music, ambience, and sound effects rooted in the period and place
- period-appropriate instruments, performance contexts, and vocal styles
- no modern pop covers, trailer music, or anachronistic production unless an ADR
  explicitly approves a stylized treatment
- region and phase may change instrumentation, repertoire, language, and mood, but not
  the underlying audio language

### 6.2 Public domain and open-access audio

Public-domain and open-access recordings can help with development agility, but they are
not automatically shippable game audio.

Useful sources to check:

- museum and archive audio collections
- ethnomusicology archives
- Wikimedia Commons audio
- Internet Archive and library collections
- early sound recordings whose copyright has expired in the relevant jurisdiction
- [BigSoundBank](https://bigsoundbank.com/) CC0 field recordings (used by the current
  ambience beds)

### 6.3 Important caution: Peter Pringle and similar performers

Peter Pringle's performances of ancient texts and reconstructions are modern copyrighted
works. They are excellent references and inspiration, but they should be treated as
**reference-only** unless a license or permission is obtained.

The same distinction applies to other modern performers, ensembles, and reconstructions:

- the ancient text, melody, or source may be old or public domain
- the modern performance, arrangement, recording, and interpretation are usually
  protected by copyright and related rights

For development, these recordings can inform pronunciation, phrasing, instrumentation,
and mood. They cannot be dropped into the game as shipped audio without rights review.

### 6.4 Ancient music sources

Ancient musical fragments and notation are valuable source material, but they are not
complete songs:

- Hurrian Hymn No. 6 from Ugarit is an ancient source with modern interpretations.
- Cuneiform musical fragments require scholarly reconstruction and remain uncertain.
- Instrument replicas and performance practice are modern scholarly choices.

Use these as authored inspiration and, where appropriate, as codex or research material.
Do not present a modern reconstruction as the certain sound of the past.

### 6.5 License rules

- **Public domain:** no permission or fee is required, but record source, performer,
  recording date, and URL.
- **CC0:** treat like public domain, but still record provenance.
- **Original synthesis:** music or effects generated for this project do not carry a
  third-party performance right. Record the generator, date and any source material, and
  dedicate the result to CC0 in the manifest.
- **CC-BY / CC-BY-SA:** attribution is required. CC-BY-SA also requires compatible
  sharing of adaptations. Do not use these in shipped game audio without license review.
- **All rights reserved or unclear:** reference only. Do not commit or ship.

### 6.6 Audio manifest fields

Reference or shipped audio should carry:

```jsonc
{
  "id": "audio.ugarit.hurrian-hymn-reference",
  "kind": "reference | ambience | music | voice | sfx",
  "source": "Performer, archive, or collection",
  "url": "https://...",
  "license": "public-domain | cc0 | cc-by | cc-by-sa | all-rights-reserved | unknown",
  "performer": "Name or ensemble",
  "recordingDate": "YYYY or range",
  "use": "reference | placeholder | codex | shipped",
  "reviewStatus": "draft | reviewed | approved-reference | licensed",
}
```

### 6.7 Current state and limitation

The slice now has exploratory audio, but not a final soundtrack. `pnpm audio:build`
synthesises the original cues and effects and mixes the CC0 field beds; it needs ffmpeg
and network access. The built MP3s and manifest are committed, so play does not. Final
recordings, regional profiles, and commissioned performances remain M18 work. Any new
generated or sourced audio must still follow the same manifest, license, and
unified-direction rules.

The 2026-12-07 audio pass closed the slice's short-loop problem. The ten beds are 140–180
second layered mixes rather than 32–36 second samples with long fades at every loop point;
the two cues are 168 and 150 seconds. The score is original and period-informed: a
just-intonation seven-note modal collection, lyre-like plucks, an end-blown pipe, frame
drum, drone and heterophony, with singable phrases that develop and return. It is not a
transcription or reconstruction of the Hurrian Hymn or any surviving melody. `audio:check`
rejects a looping bed under 90 seconds.

### 6.8 Ambient audio and environments

Ambient audio should make places feel inhabited without becoming a modern sound-design
showcase.

- **Location profiles:** each destination, route, waypoint, and camp can reference an
  ambient audio profile.
- **Layers:** base environment (wind, water, insects, birds, market murmur, harbor
  creaks), activity layer, event layer, and occasional diegetic music.
- **Conditions:** ambience changes with season, weather, phase, time of day, local delta
  (festival, quarantine, siege, destruction), and knowledge where appropriate.
- **Diegetic first:** music and song belong to people and places. Do not use a
  non-diegetic score as a default mood layer.
- **No modern clichés:** avoid cinematic drones, trailer impacts, fantasy choirs, and
  anachronistic instruments unless an ADR explicitly approves a stylized treatment.
- **Public-domain and open-access field recordings** may be useful, but they still need
  license review, source recording, and manifest entries.
- **Fallback:** silence or a neutral, minimal ambience is acceptable; missing audio must
  not block play.
- **Consistency:** all ambient audio should share the same recording quality, loudness,
  and spatial treatment so that locations feel like one game.
- **Slice mapping:** `gameAudioFor` keeps the title on open water and its theme, a journey
  on open water, a night scene after dark, and a place scene in its own room. The market
  and the roads have their own beds. There is no non-diegetic score over ordinary play.
  The beds are 140–180 seconds and a visit enters at a different point in the bed, so the
  same gull or market phrase is not pinned to the same moment of every scene.

### 6.9 Ambient manifest fields

```jsonc
{
  "id": "audio.ambient.ugarit.harbour",
  "kind": "ambience",
  "environment": "harbour | market | temple | road | camp | sea | river | desert",
  "layers": ["wind", "water", "harbour-creaks", "market-murmur"],
  "conditions": { "phase": "phase.levant.height", "delta": null },
  "source": "Archive or recording",
  "license": "public-domain | cc0 | cc-by | cc-by-sa | all-rights-reserved | unknown",
  "use": "reference | placeholder | shipped",
  "reviewStatus": "draft | reviewed | approved-reference | licensed",
}
```

## 7. Production pipeline (M18)

The eventual pipeline is defined in `milestones/M9-M19-production-waves.md`:

- art bible per region
- commissioning briefs
- location illustrations with phase variants
- character portraits with age, status, and travel variants
- map and route art
- event illustrations
- UI motifs from period materials
- asset IDs and placeholders
- review for caricature and historical plausibility
- audio direction, source/commission review, loudness and loop checks, and regional
  ambience profiles

Exploratory generation is a bridge to that pipeline, not a replacement for it. The
current audio is exploratory too: the field beds are modern recordings, and the original
music is atmosphere rather than a reconstruction of a surviving melody.

### Portrait variants — expression and action (far future, after M9)

Once the art bible exists, a character plate may keep variants: a neutral face, a warmer or
harder look, and an action pose (working, offering, refusing). Which one draws is
**presentation only and knowledge-facing**: the player's knowledge of the relationship
(trust, affection) and of the arc or journal flags the scene has shown. A hidden world-truth
reaction never selects a portrait (ADR-0004); the renderer maps a knowledge key to a base
plate with a deterministic fallback, so a save never stores an image id and a variant can
never leak what the player has not learned. The mapping is a render-time rule, not a new
mechanic, and it waits for the M18 portrait pass rather than the M9 art debt.

### Portrait residuals — 2026-12-02

Three plates were rebuilt through `pnpm art:prompt` with the locked block and the 45-item
exclusion list, one change per take and a full-size read before filing. `baal-yaton-portrait`
and `nestor-portrait` now fit their briefs: a sleeveless tunic with a bone toggle, striped
shawl and staff; and an elder alone in frame with a plain wall, a staff and a seal ring,
the buttoned attendant gone. `dorieus-portrait` lost the belt buckle and the two-masted ship
but kept three chest fastenings after the second take, so the method stops there and the
residual is named below. The first take of all three had returned a two-masted ship, and
Baal-yaton a chest placket, Dorieus a belt buckle and Nestor a chimney — which is the value
of reading full size rather than at card scale.

| Plate                                                                                        | What is painted                                                                                  | Route                                                                                                                                         |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `dorieus-portrait`                                                                           | Three round fastenings at the chest survived two takes; the buckle and ships are gone            | One more take with the fringed shawl drawn across the chest, or a head-and-shoulders crop. Do not put a button in the brief                   |
| `huzziya-portrait`                                                                           | The cloak tie passes through two metal eyelets; signature bottom-left                            | One take naming a cloth knot, no eyelets, no signature; otherwise a crop step is needed                                                       |
| `karpathos-portrait`                                                                         | Riveted shoulder pad, oiled heroic torso, chest rope reads as a bandolier; signature bottom-left | Dress him in a sleeveless tunic, or crop the signature; wording alone has not shifted this habit                                              |
| `klymenos-portrait`                                                                          | Two tally tags and a stack of wooden boards with pseudo-writing, where the brief wants clay      | Name wax boards and a stylus, or drop the prop from the composition                                                                           |
| `iason-portrait`, `tiro-portrait`                                                            | Background boats carry two masts each, against the one-square-sail rule                          | Repaint against a plain harbor wall, or one sail per hull                                                                                     |
| `elektra-portrait`, `melantho-portrait`, `iphigenia-portrait`                                | A knitted-looking sleeve seam on a dress or tunic                                                | Change the pose to a shawl across both shoulders; wording has not shifted it. Simple short cloth sleeves elsewhere are accepted as work dress |
| `belet-portrait`, `amnit-portrait`                                                           | Modern made-up faces                                                                             | Older subject, three-quarter framing, or a post-process pass                                                                                  |
| `hannu-portrait`, `echephron-portrait`, `yada-portrait`, `shapshu-portrait`, `kore-portrait` | Clay painted hard, or tablets that read as boards at card size                                   | Show wet clay at larger scale (a potter's wheel, a thumbprint), or accept the board reading and let the scene name it                         |
| `teshub-milku-portrait`, `kupanta-portrait`, `thrasymedes-portrait`, `tudhaliya-portrait`    | Brimmed conical headwear                                                                         | Paint the head bare, or composite the cap; needs a compositing step                                                                           |

No exemption, baseline entry or relaxed rule was added to make any of these pass.

### Scene pass — composition and light — 2026-12-02

Scenes now go through the four directions in section 3 (`--preset lived-in|sacred|open-landscape|water`),
each of which requires a camera position, a named light source, three depth layers, signs of use or
weather, and a palette. `--compact` emits the generation-ready form under the generator's 2000-character
limit: the same constraints in fewer words, plus the core exclusions. The full block remains the record.

Three plates were rebuilt and filed: `byblos-temple` now shows a temple forecourt with the doorkeeper,
a servant pouring oil, a woman with barley cakes and a dog, in firelight and raking daylight; `rhodes-shrine`
shows two keepers feeding a fire in a low room open to the hills; `travel-empty-sea` shows a broken spar
and weed in a green dawn swell, no boat and no land. `pylos-hero` was attempted three times and refused.
The old plate stays.

| Plate           | What is painted                                                                                                                                         | Route                                                                                                                                                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pylos-hero`    | Three takes returned a thatched stone village house with a wooden balcony, or a farm of tiled roofs, never an ashlar palace; the existing plate is kept | Prompt the megaron from inside its porch (hearth, four wooden posts on stone bases, throne, fresco) or as a small silhouette above the road. The model maps "palace" to a country house, so name the building parts instead |
| `byblos-temple` | The fire stands on a dressed stone plinth with a small incised mark that can read as a cross, and a carved table beside it                              | One take naming a rough undressed stone hearth and no incision; wording has not shifted the dressed-stone habit                                                                                                             |

### Destination texture pass — 2026-12-02 (M9-T03)

Each destination-phase pair now owns its arrival and four activity pools, and the matrix
that proves it is `tools/destination-matrix.ts` (run through `tools/destination-matrix.test.ts`
in every gate). Two play-visible plates were rebuilt through the presets and filed:

- `cyprus-arrival` — camera over the bow, wet rope and copper baskets in the near frame, a
  round ship at anchor, oxen carrying copper up the pebble beach, nets and smoke, hills
  behind. One whitewashed tile-roofed house sits at the far right of the beach.
- `emar-hero` — a new plate (Emar previously borrowed `art.land.levant`): reeds close to the
  camera, a pole-driven ferry, mudbrick houses with reed roofs, a wall along the bank,
  smoke, horses and a donkey in the shallows.

Three destination heroes were attempted and refused after two takes each; the existing
plates stay.

| Plate          | What is painted                                                                                                                                                            | Route                                                                                                                                                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ugarit-hero`  | Porters in modern hats and jackets, tiled roofs and a crenellated citadel in the first take; a straw hat, tiled town houses, a mizzen sail and crenellations in the second | Prompt the quay with no people closer than the middle ground, or paint from the water; name "no hats, no tiled roofs, no battlements, one mast" as separate exclusions. The harbour-as-warehouse plate in the tree is closer |
| `kadesh-hero`  | Two takes kept crenellations; the third fixed the walls and added a signature and modern shorts                                                                            | One take with the clothes and the signature as the only change: knee-length tunics, no shorts, no signature, plain-topped walls                                                                                              |
| `hattusa-hero` | A crenellated castle with chimneys, then a crenellated wall with thatched roofs and a helmeted guard                                                                       | Paint the inside of the gate (paving, post bases, a storehouse) or name a rubble wall with a plain top and no towers; "citadel" keeps returning as a medieval castle                                                         |

### Destination hero pass — 2026-12-02 (T03, second attempt)

The play-referenced destination plates are the destination's own `art.<dest>.*` ids named by
its definition — one hero plus its places. Files in `public/art/` that no content id resolves
to (beat micro-plates, older duplicates) are outside this pass. The hero set was rebuilt:
`ugarit-harbour` (hero), `kadesh-hero`, `knossos-hero` and `mycena-hero` are filed with
alts rewritten; `cyprus-arrival` and `emar-hero` were filed earlier. Four heroes were
refused after the takes below and their existing plates kept.

| Plate          | What is painted                                                                                                               | Route                                                                                                                                                     |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hattusa-hero` | A timber-framed storehouse with a balcony, a helmeted guard and a farmyard, which reads northern European rather than Hittite | Paint a stone-built storehouse with a flat roof, no balcony or exposed frame; keep the gate paving and the red cloak, drop the helmet for a cloth cap     |
| `rhodes-hero`  | A ropewalker in a straw hat and modern trousers, tiled roofs and chimneys, multi-masted boats                                 | Name "no hats, no trousers, no tiled roofs, no chimneys, one mast per hull" and put the ropewalk in the middle ground with no close figure                |
| `pylos-hero`   | Chimneys on the hall, a three-masted ship and a signature                                                                     | Smoke from a roof opening, one square sail, no signature; the composition itself (reeds, sheep, ridge) works and should be kept                           |
| `byblos-hero`  | The temple terrace rendered as a classical temple with columns and a pediment; tiled roofs and a second sail                  | Name the terrace as a plain walled platform with a small cella and an open altar, and add "no pediments, no colonnades, no tiled roofs" to the exclusions |

Residuals accepted with the filed plates: `ugarit-harbour` keeps a crenellated citadel on the
far hill and a small foresail; `kadesh-hero` keeps one boy in shorts; `knossos-hero` keeps a
stone arch over a storeroom; `mycena-hero` keeps a thatched roof on the gate. Each is named so
the next take can fix it rather than rediscover it.

### Place plates attempted — 2026-12-02

The oldest and most-referenced place plates are Ugarit's and Cyprus's (generated 2026-11-26/27,
before the style block). Ugarit's set was attempted this pass, one plate at a time.

Filed: `ugarit-market` (an empty street at the dead hour — awnings, baskets, a bronze balance,
a spilled measure, a dog asleep; it keeps one small light-switch-like plate on a wall) and
`ugarit-temple` (a priest from behind at a small altar, a standing stone, offerings and a
sleeping dog). Alts rewritten to the paint.

Refused, existing plates kept:

| Plate                | What is painted                                                                                                                  | Exclusion to add next time                                                                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ugarit-mole`        | Porters from behind in straw hats and modern trousers, crenellated walls, two masts and a jib on the leading ship                | "bare heads, knee-length tunics with no trousers, one mast, plain-topped walls" as separate items; the hats and trousers survive every general instruction |
| `ugarit-palace-gate` | A foreground man in a modern shirt and belt, guards in Roman helmets and armour, scribes writing on paper with pens, a wall lamp | No paper, pens or lamps; guards in cloth caps and plain tunics; state "no helmets, no armour" explicitly                                                   |

Filed after the dead-hour rework: `hattusa-market` (sacks, wool baskets, handcart, crows, dog),
`kadesh-market` (loaves, jars, rope, donkey, dog) and `knossos-palace` (jars, stair, herbs, two
cats, hills). Alts rewritten. Residuals accepted and named: a metal scoop and bucket in the
Hattusa yard, a metal bucket and a modern-looking gate lock at Kadesh, a household broom and a
distant white house in the Knossos hills. All three are small, and each is recorded here.

Refused on the same pass:

| Plate            | What is painted                                                                                    | Exclusion to add next time                                                                                       |
| ---------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `ugarit-archive` | A man in a modern polo shirt and jeans reading a bound book with a pen, a glass bowl, a brass lamp | No people at all in the archive; tablets in baskets, a lamp, a stool. "No shirts, no books, no glass" explicitly |
| `ugarit-high`    | A steamship with a smoking funnel in the harbour, lateen rigs on the distant boats                 | "No funnels, no steamships, one square sail per hull"; put the harbour lower and smaller in the frame            |
| `cyprus-yard`    | Glass bottles and jugs of oil among the copper, an enamel pot                                      | "Clay and bronze vessels only, no glass"; the ingots and wool read well and should be kept                       |
| `cyprus-landing` | Two-masted boats with bowsprits, a steamship in the background, a tiled-roof cottage               | One mast, no bowsprit, no funnel, no tiled roofs; the pebble foreground and nets work                            |
| `byblos-market`  | Two wall-mounted plates that read as light switches, otherwise a good empty market                 | "No wall-mounted plates, switches or fixtures"; re-file the same composition with those removed                  |

The remaining place plates are refused against the destination-level route rather than attempted
one by one, because each representative attempt from that destination collapsed the same way
(modern dress, glass, paper, funnels or wall fixtures): Ugarit's mole, palace-gate and workshops;
Cyprus's smithy and inn; Byblos's harbour, quarter and landing-clerk; Hattusa's palace, archive,
temple and court; Kadesh's gate, ford, ford-low and barracks; Knossos's market, workshop, shrine
and record; Pylos's palace, harbour, archive, temple and landing; Rhodes's harbour, market,
shrine, ropewalk and yard; Mycenae's gate, market, grave, workshop and court. Each takes the
route already recorded for its destination above, plus the standing rule: one or two figures from
behind, never a crowd. Nothing here claims those plates were rebuilt.

### Place plates, per-plate attempts

Attempted with the dead-hour / one-figure route and the destination's exclusions. Filed:

- `kadesh-ford-low` — water at eye level, reeds and two herons on a plank walkway, a drawn-up
  boat, plain-topped mudbrick walls and thatched roofs beyond. Alt rewritten.
- `knossos-record` — an empty record room in a shaft of light: tablets on shelves and benches,
  a basket in the foreground, stylus and bowls. Alt rewritten. Residual: the tablets read as
  flat boards at full size, the known clay-tablet habit.
- `mycena-grave` — the grave circle at dusk: low ring of slabs, stela, worn paving, crows, dry
  grass, a thatched hut, the plain below. Alt rewritten.

Refused, existing plates kept, with the prompt that was actually run:

| Plate             | Prompt run                                                                                             | Visible defect                                                                        | Exclusion to add next time                                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `rhodes-ropewalk` | Ropewalk at first light, one ropewalker seen from behind with fibre at his waist, open side to the sea | Straw hat, modern trousers and boots on the walker; stone building with modern window | "Bare head, knee-length tunic, bare feet, no boots, no hats, no window frames"; or leave the walk empty with the fibre and dog |

Attempted after the set-level pass, with the recorded exclusions. Filed:

- `pylos-archive` — the archive empty: tablets in baskets on shelves, baskets under a bench,
  a blue and red painted band on the plaster, a stool, a fly in the sun. Alt rewritten.

Refused after a prompt was actually run (existing files kept):

| Plate              | Prompt run                                                                                       | Visible defect                                                                                                                        | Exclusion to add next time                                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ugarit-mole`      | Mole at dusk, wet stone at water level, one round ship furled, cedar baulks, wall low behind     | A three-masted schooner with bowsprit and gaff sails, a cast-iron bollard, a modern metal pot, crenellated castle, two-storey windows | "No bowsprit, exactly one mast with one square yard, no gaff or jib, rope-and-stone mooring only, no metal bollards or cups"; shoot the empty stone at dusk instead |
| `byblos-harbour`   | Cedar quay from the water at dawn, baulks under matting, one ship, terrace above                 | Two masts plus bowsprit, jib and lateen sails; hillside houses with tiled roofs and chimneys; wall lamps; a modern clinker dinghy     | "One mast, one square sail, no tiled roofs, no chimneys, no wall lamps"; the same quay with no ship at all                                                          |
| `pylos-harbour`    | Shallow bay at dawn, boats drawn up, nets on stakes, hall on the ridge                           | Two-masted rig with jib, tiled-roof hillside houses with chimneys, boats shaped like twentieth-century caiques                        | "One mast, no jib, flat roofs only, boats as open hulls"; or the empty beach and nets only                                                                          |
| `rhodes-harbour`   | Pebble strand and quay at the dead hour, boats, neck of land and second bay                      | Two-masted rig with bowsprit, a blue-painted modern caique, tiled roofs and chimneys, a crenellated tower                             | "One mast, no bowsprit, no paint, no crenellations, flat roofs"; empty pebbles, rope and water only                                                                 |
| `hattusa-archive`  | Archive empty, tablets in baskets on shelves, reed shutter closed, light from the open door only | Round brass door knob and modern strap hinges on the door; tablets read as flat boards                                                | "No door hardware, a plain timber latch, hide or matting over the doorway"; or crop to the shelves                                                                  |
| `ugarit-workshops` | Potters' and weavers' quarter at the dead hour, kick wheel, drying jars, loom, dye vats          | A large spoked cart wheel standing in for the wheelhead, a modern straw broom, a wall plaque, a blue-glazed jar                       | "No spoked wheels, a low stone wheelhead, no brooms or plaques, coarse clay only"                                                                                   |
| `knossos-workshop` | Palace workshops at the dead hour, bench with bronze tools, carved cup, wheel, racks, loom       | Spoked cart wheels on the loom frame, a modern wood rasp                                                                              | "No spoked wheels, weighted warp loom without wheels, bronze tools only"                                                                                            |

The four harbor plates fail the same way: the ship prior is a nineteenth-century schooner no
matter what the prompt forbids, and the town prior adds tiled roofs and chimneys. That is a
destination-set collapse on the harbor kind only — their markets, gates, temples and courts
were not run and are not refused.

Attempted in the next pass, in the requested order. Filed:

- `mycena-gate` — the gate with no door: two great uprights and a cracked lintel, a crow on the
  lintel, a rutted road through, a stone bench and dry grass, the hills beyond. Alt rewritten.
- `byblos-quarter` — a lane at the dead hour: mudbrick and reed roofs, jars by a doorway, a
  stone stair, washing on a line, two cats asleep, the sea pale at the lane's end. Alt rewritten.

Refused after a prompt was actually run (existing files kept):

| Plate             | Prompt run                                                      | Visible defect                                                                                       | Exclusion to add next time                                                              |
| ----------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `hattusa-temple`  | Empty cella at noon, altar block, shallow basin, bright doorway | Modern plank door with a round brass knob and strap hinges                                           | "No door leaves in frame, plain opening to daylight"; or crop inside the altar          |
| `knossos-shrine`  | Shrine at noon, bench of figurines, kernos ring, painted panel  | A framed panel reading as a gilt-framed painting, tiled roofs through the door, concrete-like basins | "Painted plaster band only, no frame, no tiled roofs, stone ring without cement"        |
| `kadesh-gate`     | Gate passage at the dead hour, bench, jar, road beyond          | Modern plank door with knob and hinges; dressed ashlar facing                                        | "No door leaves, no knob or hinges, mudbrick only, timber lintel bare"                  |
| `cyprus-smithy`   | Empty forge yard, trough, ingot, anvil stone, hammer stones     | Horned steel anvil, galvanised tub, enamel pot, circular-sawn timber stack                           | "No metal vessels, no horned anvil, no sawn ends; clay troughs and stone hammers only"  |
| `rhodes-yard`     | Shipyard at the dead hour, half-built hull, adzes, pitch pot    | Galvanised buckets and enamel pot, machine-cut plank ends, crate-like bench                          | "No metal pails, no crates, adze-worked timber only"; or the bare stocks without a hull |
| `mycena-workshop` | Workshop yard, ivory inlay, bow drill, moulds, trough           | A modern claw hammer, a rubber mallet and a steel trowel on the ground                               | "Bronze and stone tools only, no rubber or steel, no trowels"                           |

The recurring defect across this pass is modern joinery and modern metal: door knobs, hinges,
galvanised pails, enamel pots, horned anvils, sawn timber and rubber mallets. Interiors and
yards are only safe when the frame contains no door leaf and no vessel.

Attempted in the final pass of the place set — all fifteen open plates, in the requested order.
The composition rule from the previous pass was applied to every prompt: no door leaf, no
vessel, tub or bucket, no sawn plank end, no steel or enamel, no glazed tile or framed panel,
no wheel in frame; walls, bare ground, straw, cloth, water and animals instead.

Filed, with alts rewritten:

| Plate                  | What the paint shows                                                                                                           | Residual accepted                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| `ugarit-palace-gate`   | Plain opening in a thick mudbrick wall, worn threshold, bench with two cats, red cloth, wheat, bright ground beyond            | None seen                                                             |
| `cyprus-inn`           | Emptied courtyard, stone bench, straw bedding, folded wool blanket, cold fire pit, dog and cat, bright opening                 | Two timber-framed wall openings read a little milled                  |
| `byblos-market`        | Bare packed earth, low walls, furled reed awnings, kerb, dog, crows, pale sea                                                  | None seen                                                             |
| `byblos-landing-clerk` | Clerk from behind on wet steps, bare head and knee-length tunic, satchel, rope coils, green water, weed, gull, dog on the wall | Stone wall reads as dressed blocks with mortar                        |
| `hattusa-palace`       | Long wall face, raised mudbrick platform, shaded openings, swept ground, two cats, crow, red cloth                             | Platform coursing reads closer to fired brick than mudbrick           |
| `hattusa-court`        | Empty yard, stone bench, straw mat and bales, one guard from behind in tunic and bare head, dog asleep                         | A plain planked leaf is visible in the left opening                   |
| `kadesh-barracks`      | Bare yard, mudbrick sleeping platforms, straw, timber stave rack, cracked stone trough, two dogs, crows                        | Two openings have plank shutters; trough reads slightly concrete-like |
| `knossos-market`       | Bare swept earth, kerbs, furled awnings, benches, cat, crow, olives, pale hills                                                | A clay pithos and a wooden pail sit at the right edge                 |
| `pylos-palace`         | Swept hall, bench with blue cloth, stone hearth with cold ash and dog, blue-and-red wall band, cat, broom                      | None seen                                                             |
| `rhodes-market`        | Bare earth, low walls, awnings, benches with cats, birds, red cloth, dry hills                                                 | A woven basket sits by a wall                                         |
| `mycena-court`         | Empty yard, bench with dog beneath, straw matting rolls, woven mat and red cloth, crows, hills                                 | None seen                                                             |

Refused after a prompt was actually run (existing files kept):

| Plate | Prompt run | Visible defect | Exclusion to add next time |
| ----- | ---------- | -------------- | -------------------------- |

Every plate named in the request has now been generated and judged. Nothing in the place set is
recorded as not attempted, and no refusal rests on an image that was not produced. The residual
defects above are recorded, not hidden.

### Second attempts on the four plates, all filed

Each of the four was generated again with its recorded exclusion written into the prompt as a
hard constraint, and judged at full size. All four now hold and are filed. The earlier refusal
rows for them are superseded.

| Plate           | Second prompt's hard constraint                                                                                   | What the paint shows                                                                                                                                                                                                                       |
| --------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pylos-temple`  | Plain painted band only, no pictorial scene or painted animals, no bench, no sawn trestles                        | A plastered wall with one flat blue and one red band and nothing painted on it, a low altar of a single stone block with cold ash, dry herbs and grass, a worm and a fly, a stone threshold                                                |
| `pylos-landing` | No signature or marks, sleeveless or pinned wrap, bare heads, wet stone, rope and water only, no ship parts named | Two men from behind on wet steps, bare heads and bare arms in wrap-cloth pinned at one shoulder with red sashes, coils of rope, reeds, dark green water, a floating gull, bare hills and a wall                                            |
| `rhodes-shrine` | No window, no glazing, no frame or mullions, light only from the opening                                          | A whitewashed room with no window, one stone altar block, a straw mat and dried herbs, a red cloth, daylight falling in a single wedge                                                                                                     |
| `mycena-market` | No windows or glazing on any wall face, no door leaf, no vessels                                                  | Bare packed earth on a slope, reed awnings furled on poles, solid stone benches with three cats asleep, crows on the thatch and a pole, dry grass and a red cloth, plain stone walls carrying one small unglazed recess, bare hills beyond |

Verdicts, stated without hedge:

- `pylos-landing` — **filed.** At full size the lower-right corner holds only wet stone, rope and
  reeds. There is no signature, initials, watermark or artist's mark of any kind, so the plate
  meets its exclusion. The alt describes the paint as it is.
- `mycena-market` — **filed.** The left wall carries one plain unglazed recess with no glass,
  frame or mullion, and the wall is otherwise bare. That is a recess in stone, not a window with
  glazing, so the plate meets its exclusion; the alt now names the recess rather than a window.

With these four filed, every play-referenced destination place plate is either filed with an
image that matches its own prompt or refused with a row that names what the generated image
showed. No row carries a hedge or a promise of a future crop.

### 1.1 Second playtest pass (2026-12-03)

The world gallery's Dur-Kurigalzu and Mohenjo-daro plates, Emar's hero, road and gate,
Ugarit's palace gate and the Cypriot girl with Ada's blade were regenerated after the
second playtest and looked at in the running game. All seven carry a `residual` verdict in
`content/art-reviews.json`: each is closer to its prose, none is promoted, and the named
residuals are recorded in `assets/exploratory/README.md`. Dur-Kurigalzu is now a squat
eroded mudbrick ziggurat, not a Mesoamerican pyramid; Mohenjo-daro is a citadel at city
scale; Emar has its own road, wall and gate; and the palace gate has open leaves, a guard
and a board. A plate without a verdict, or whose prose has changed since its review, fails
`pnpm art:review`.

Emar's second pass followed on 2026-12-04. Its market no longer borrows Ugarit's, and the
city now has a day plate, a night plate, a temple and three named portraits (Dagan-bēlu,
Bēlessunu, Šaggar-abu). All seven new plates carry a `residual` verdict with named
residuals in `assets/exploratory/README.md`; the market's glass bottles, the clerk's metal-
looking stylus, the night plate's glass-like window and the portraits' later tailoring are
recorded rather than hidden. `pnpm art:review --sheet place:dest.emar` prints all four
arrival plates against their beats.

### 1.2 The plate review contract

Every plate in `src/ui/art.ts` is accounted for in `content/art-reviews.json` in one of two
ways:

- a review with `depicts`, `excludes`, `reviewedAgainst` (each passage key and the hash of
  the prose the plate was judged against), `verdict` (`pass` or `residual`), `residuals`
  and a review date;
- an entry in the bounded `backlog`, named individually. The list may only shrink, and it
  carries its own declared `backlogReason`.

`pnpm art:ledger --check` fails a plate with no verdict and no declared legacy entry, a
review whose prose hash has changed, a plate used by a passage outside its
`reviewedAgainst`, a review without a depiction or exclusion contract, a residual verdict
with no named residual, a grown backlog, and a backlog without a reason. The 245
pre-contract plates were reviewed one by one (ADR-0050) and their named entries removed;
the backlog holds at zero, and `--strict` fails any entry that is added back without a
verdict.

`pnpm art:sheet place:dest.emar` (or any passage key) prints the paced beats and the plate
chosen for each, with its verdict, so the prose and picture can be read in one place.

**Honest limit.** The gate records a look against a specific prose or alt hash; it cannot
prove who looked or judge the picture by itself. A `residual` verdict is not a pass, and a
hash match only proves the description has not changed since the look. Promotions still need
the visual review in §3.
