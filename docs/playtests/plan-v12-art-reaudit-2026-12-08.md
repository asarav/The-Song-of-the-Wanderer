# Plan v12 art reaudit — 2026-12-08

**Status:** historical; superseded for the current closeout by
`docs/playtests/plan-v12-final-reaudit-2026-12-08.md`.

**Scope:** the art-direction contract approved after Plan v12: style v6, the regional
ground/foliage/materials profiles, epic staging, the story-beat note, and every plate the
technical audit called out. This is a picture review, not a code review.

**Method:** every replacement was built through `pnpm art:prompt` in compact form with its
region key, scene type, subject and review beat. The beat is now an authoring note above
the style block; it is never part of the pasted prompt. A candidate was checked with
`pnpm art:ownership --candidate <file> --type <type>`, looked at full size, installed only
when it matched its authored alt and review, then reviewed again with an updated
`depicts` and, where needed, a new alt hash. The bands were re-derived from the resulting
shipped pixels, not widened by hand; the four repaint fixtures and the supplemental
disembodied-limb fixture still fail.

## Replacement ledger

| Plate                       | Defect removed                                                                                        | What is there now                                                                                                          |
| --------------------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `art.ugarit.palace-gate`    | Roman armour, metal hinges, garden tools, tomatoes, kettle, lateen ship, lettering, missing foot      | Open mudbrick doorway with wooden pivots, bare-headed guard with spear and clay tablet, visitors, cat, stool, palm and sea |
| `art.cyprus.landing`        | Lateen rig, chimney, invented clay-jar still life, black metal door hinges and handles                | Three planked boats with bare masts, whitewashed reed-roof house with plain wooden doors, fish baskets, olive, two men     |
| `art.pylos.landing`         | Multi-mast square rig with sails set, modern shorts, chimney, modern door hardware                    | Two men in long wrapped linen kilts, two bare-masted boats, airborne gull, stone house and bare hills                      |
| `art.travel.water-jar`      | Disembodied arm, misdirected pour between boats                                                       | One woman seated in a rowing boat, sealed jar held with both hands, two oars shipped, no sail                              |
| `art.pylos.hero`            | Classical temple, colonnade, agave, lateen bay                                                        | Flat-roofed Mycenaean palace of rubble stone and mudbrick, timber pergola, olive terraces, empty bay                       |
| `art.ugarit.palace-hall`    | Classical columns and capitals, patterned tile floor, female nude frescoes, sea opening, potted plant | Four plain timber posts on stone bases, plaster floor, male fresco figures, high window, enclosed hall                     |
| `art.emar.gate`             | Crenellations, white paper board, metal latch, river boat, tile roofs                                 | Plain flat-topped mudbrick gate, wooden pivots, scribe with clay tablet, loaded horse, dog, fields                         |
| `art.ugarit.temple`         | Metal kettle and bowls, glass window, sea view, agave                                                 | Priest pouring from a clay jug, stone altar, bread and grain, sleeping dog, boarded window, reeds                          |
| `art.prologue.bronze`       | Glass panes and white frame                                                                           | High open shuttered windows, oxhide copper and tin ingots, balance, jars, model boat                                       |
| `art.title.gate-arrival`    | Crenellations, harbour, ships, painted slogan                                                         | Inland mudbrick gate, plain towers, caravan, reed market, crowded street, dry hills                                        |
| `art.title.war-coast`       | Lateen sails, second mast, chimney, crenellations, tiled roofs, agave                                 | Single-masted round ship under oars with a bare mast, flat-roofed burning town, shore                                      |
| `art.ugarit.mole`           | Crenellations, two lateen masts, metal wall lanterns, signature                                       | Plain walled city, one bare mast with furled square yard, porters, quay, awnings                                           |
| `art.emar.hero`             | Crenellations, lateen riverboat, tiled roofs, palms                                                   | Plain-walled mudbrick city on the empty Euphrates bend, ox cart, sheep, fields                                             |
| `art.travel.patrol-speaker` | Modern T-shirt and pocket, lateen rig                                                                 | Bare-armed officer in wrapped linen, one low hull, bare mast with furled yard                                              |
| `art.kadesh.shapshu`        | Harbour and lateen ships, agave                                                                       | Woman scribe on a dusty road below dry cliffs and a wadi, clay-tablet basket, no water                                     |
| `art.hattusa.anna`          | Ship in a barley field, lateen sail, electrical box, modern slip-ons                                  | Bread seller with two baskets on an inland Hattusa market street, sandals, no ship                                         |
| `art.pylos.klymene`         | Bowsprit and jib, sail set, hand not on the press                                                     | One hand on the stone press bed, one square sail on one mast                                                               |
| `art.cyprus.inn-interior`   | Glass goblets, wall lamp, tile floor, spigot, modern clothing, sea and ship through the door          | Clay wine bowls and storage jar, low stools, broom, linen tunics, mudbrick street beyond                                   |
| `art.kadesh.hero`           | Two-masted ship on the fort, Roman-crested helmets                                                    | Hittite camp, flat-topped mudbrick fort, conical bronze helmets, herder, sheep, river                                      |
| `art.prologue.temple`       | Classical cube and smooth 3D render                                                                   | Open-air stone shrine with two stelae, thatched shelter, altar, pilgrims, lamb, jars                                       |
| `art.title.river-wonder`    | Lateen sail, then a replacement that still read as a triangular rig                                   | One bare mast, oars and rowers, pyramids, sphinx, herons and reeds; no sail                                                |

`art.world.karnak` needed no repaint: its alt claimed gilded obelisk tips that are not in
frame, so the alt now names painted pylon caps. `art.kadesh.amat` was inspected again; the
water seller is male, bare-chested by his authored appearance, and was not changed.

## Findings from the contact-sheet reaudit

The individual checks passed several rings that the final 21-plate contact sheet caught:

- Pylos still had a two-masted square rig with sails set and the men in modern board
  shorts. The first replacement had fixed the original lateen but introduced a later rig.
- The war-coast title still carried a triangular lateen sail after the first rig edit.
- The Nile title still carried a triangular lateen sail after the first rig edit; the
  final retake removes it and leaves one bare mast under oars.
- A full-size check of Cyprus found black metal hinges and handles on the house doors;
  the final edit makes them plain wooden doors on wooden pivots.
- A prompt containing the story beat produced a painted slogan over the gate arrival.

Those four picture defects are fixed in the installed set. The prompt builder now prints the
beat only as a separate authoring note and `tools/art-style.test.ts` fails if the beat enters the image
text.

## Verification

- `pnpm art:review --check` — 265 plates, 265 reviewed, 0 legacy, 0 problems.
- `pnpm art:ownership` — 265/265 shipped plates pass; 4/4 repaint fixtures rejected; 1/1
  supplemental defect fixture rejected; 0 content problems.
- `public/art` — 265 files, unchanged in count; 21 files replaced.
- `pnpm check` — 45/45 gates, 2,849 tests in 169 files, 0 UI problems.
- `pnpm preflight:m9` — 19/19 mechanical and 17/17 guardrail checks.
- `pnpm build` — 244.20 kB gzip initial JS; `pnpm perf:budget` — 242,457 B against 400,000 B.
- Contact sheets: `.art-audit/reaudit-01.jpg`, `.art-audit/reaudit-02.jpg`.

**Residuals:** none are recorded for the replaced plates. The portrait replacements were
finished at 95% colour and the war-coast title at 99% to sit inside the existing portrait
and water bands; the bands were then re-derived from the shipped set. No gate was widened
and no quarantined defect was installed.

No commit, push or pull request was made.
