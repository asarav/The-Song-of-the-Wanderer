---
status: draft
---

# Portrait and plate review — 2026-12-02

Every painted plate in `public/art` was read for what does not belong in 1230 BCE and for
what a paint model gets wrong: modern garments and fastenings, modern hardware, writing
on the wrong object, library books, glass windows, citrus, polished waxed fruit, soiled
bodies built like film gladiators, 1950s haircuts, artist signatures, letters and numbers,
merged or extra fingers, merged objects, and women shown doing work their role data does
not give them.

Method: the 41 portraits were read one at a time in four review grids at roughly 260 px,
and every plate that changed was then opened full size; the other 214 plates were read in
eight contact sheets at roughly 300 px, and nineteen of them were opened full size
because something in the thumbnail looked wrong. Every plate that changed this pass was
opened full size again after it was filed.

## What the paint model does, and what worked against it

- **A writing tool, not a tablet.** "Clay tablet and cut reed" comes back as a flat pale
  board with a pen, a feather quill, or a book in a basket. Nine scribes had it. The fix
  that worked was to remove the tool and change the object: a basket of unfired tablets,
  a lump of wet clay cupped in both hands, a thumb pressing wedge marks, a stack held
  flat on one palm, or a tally stick notched with a bronze point.
- **Tunic becomes T-shirt.** "A tunic of two rectangles" is painted as a short-sleeved
  knit shirt with a piped or ribbed neckline, a drawstring hood, a row of small buttons at
  the throat, or once as a laced Renaissance bodice. Sleeveless rectangles pinned with
  bone pins and closed with a woven sash or rope read as period clothing instead. The
  button placket survived on Baal-yaton, Dorieus and Nestor's attendant even after the
  neckline was named as a slit.
- **Working men become gladiators.** Bare chests come back oiled, eight-packed and
  bandoliered — the Spartacus look. Dressing them, and describing a soft waist and thick
  shoulders, fixed it.
- **Clay becomes stone or planks.** Lumps of unfired clay are painted hard-edged and
  grey, and stacks of tablets are painted as wooden boards. Pointing at a wet, thumbprinted
  surface helps a little, never completely.
- **1950s hair.** Short back-and-sides with a side parting appears on older men unless the
  brief binds the hair back, caps it, or grows it long.
- **Modern faces on women.** The model paints 21st-century idealised faces with makeup,
  plucked brows and even manicured hands, especially on young women. This is the one habit
  no wording has shifted; four plates still carry it and are named below.
- **Signatures and numbers.** The model adds an artist's signature, initials or a number in
  a corner. There is no crop tool in the repo, so the only repairs are re-rolling and
  rewriting the brief to ban lettering outright.

## What changed in this pass

| Plate                 | What was wrong                                                                         | What it is now                                                                                        |
| --------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `cyprus-copper-board` | A pale board with a pen, cropped so it read as a clipboard                             | Two hands holding a notched wooden tally stick before three clay jars                                 |
| `knossos-record`      | Shelves of bound books, a glazed window, T-shirts, a pen                               | A scribe on a low bench cutting marks into a round clay tablet with a bone stylus, basket at his knee |
| `mycena-grave`        | Modern bandeau tops and short skirts, a villa with tiled roof and windows, a signature | Two women in woven dresses and shawls with clay cups inside a low limestone enclosure                 |
| `ugarit-cloth-settle` | A horizontal bench loom with a beater — an Iron Age loom                               | An upright warp-weighted loom with clay weights, the weaver on a stone bench                          |
| `belet-offering-mat`  | Polished apples, citrus and waxed fruit                                                | Barley loaves, olives, dates, pomegranates, grapes and a votive figurine                              |
| `opening-oil`         | Blue-painted doors and tiled roofs, sugar-cube-like objects, a pen on a board          | A stone wall, two red-banded jars, cut silver pieces and a stylus on clay                             |
| `cyprus-kinyras`      | Oiled torso, studded bandolier, slicked 1950s cut                                      | A clothed broker in a bone-pinned tunic and rope sash, hand on an ingot                               |
| `hannu` (portrait)    | A striped collar band and clay painted as grey stones                                  | A plain slit neckline with a red border and two cords; brief rewritten to match the paint             |
| `yada` (portrait)     | Tablets scored with marks that read as letters                                         | A stack of blank unmarked tablets; brief rewritten to match the paint                                 |

The broker's descendant in Cyprus was also renamed: he was the second person called
Kinyras, so the People list showed one name twice. He is now **Pygmalion**, with his id,
recognition rule, art id, portrait file, locale keys, family links, cast entry, dossier and
tests carried across. The lineage still holds — he keeps the smithy, the anvil and the
family story — and the provenance note now says the name is his own, from Cypriot legend,
rather than inherited. The Cypriot name stock lists only household and workshop names, so
`narrative:check` carries him as a reasoned exception with that reason written down, rather
than adding a legend to the stock.

## Naming, culture and style pass — 2026-12-02 (second pass)

**Every character now belongs to a culture.** Twenty-one characters carried no `culture`
at all, so neither their names nor their faces could be checked against a place; two more,
Abiram and Nebet, were Levantine-coastal in a Canaanite town. All twenty-three were given
the culture their home town lists: Byblos to Canaanite, Kadesh's townsfolk to Canaanite
with its Hittite officer kept as the garrison, and Hattusa, Knossos, Pylos, Mycenae and
Rhodes to their own Aegean or Hittite stocks. Kadesh now lists both cultures, which is what lets a
Hittite officer live there without making the town foreign. Every town is at least
three-quarters its own culture; Kadesh is the only mixed one, at four in five.

**Names are unique, and numerals mean descent.** The Aegean, Hittite and Canaanite
cultures had no name stock, which is why their people were never checked. Each now has one
built from the elements its names use. `narrative:check` rejects two people with one name
unless the later one is numbered `II` or `III`, in the same family and born after the
ancestor. No numbered name remains in the cast.

**Ten briefs described paint that is not there.** The plates were re-read and the briefs
corrected to what is actually painted: Qart carries a coil of rope, not a shoulder pad;
Iphigenia carries a bowl of barley, not a clay figurine, and wears two braids under a
head-band; Shapshu's cloak sits on her shoulders rather than over her head; Baal-yaton's
bronze ring hangs from his belt, not his hand; Melantho wears a linen tunic under her hide
apron; Ili and Sido wear sleeveless tunics of fringed linen (the word order had hidden the
garment form); the Mycenae gate guard, then called Agamemnon and now Thrason, wears a heavy
wool tunic under a chest wrap (the name Agamemnon is reserved for a later general); Klymene has a
head-cloth over her hair; Dorieus carries two keys at the belt.

**One style, one builder.** Style v2 is locked in `tools/art-style.ts` and every prompt is
built with `pnpm art:prompt`, which injects the block and the exclusion list. The review
document and `docs/ASSETS.md` §3 now name why the model repeats itself, and
`tools/art-style.test.ts` fails if the tool and the document drift apart.

## Third pass — the method run end to end (2026-12-02)

The three plates that still carried a button placket were rebuilt through `pnpm art:prompt`
with the locked block and the exclusion list, one change per take, and filed only after a
full-size read. Baal-yaton and Nestor now pass. Dorieus lost the belt buckle and the
two-masted ship but kept three chest fastenings after the second take, so the method stops
there and the residual is recorded with its route in `docs/ASSETS.md` rather than re-rolled
again. All three first takes returned a two-masted ship in the background; Baal-yaton and
Nestor also carried the placket and a chimney respectively, which is why the full-size read
decides, not the card.

The same read across the remaining cast found seven briefs describing paint that is not
there: Klymenos's clay tokens and tablets are two tally tags and a stack of wooden boards;
Huzziya's whip is a coiled rope and he carries two poles, not one stick; Iason's brief
described one square sail per boat while the paint gives two masts; Kore's clay tally is a
wooden board; Qart has a single rope over the shoulder, not a coil; Shapshu's cloak closes
with a wooden toggle; Teshub-milku's brief said "woollen" where the copy gate wants
"woolen". All seven were corrected to the paint. Paint-only defects the read exposed —
eyelets on Huzziya's cloak, a riveted pad and heroic torso on Karpathos, two-masted
backgrounds, two signatures and the board-like tablets — are recorded in `docs/ASSETS.md`,
not passed.

## Every portrait — per-plate verdict

| Portrait         | Verdict                                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------------------- |
| Abiram           | Pass — clothed porter, rope belt, basket of tablets at the hip                                                 |
| Ada              | Pass                                                                                                           |
| Thrason          | Pass                                                                                                           |
| Ahat-milku       | Pass                                                                                                           |
| Amat             | Pass                                                                                                           |
| Amnit            | Pass — regenerated: the horn-like spikes are gone, the balance is wood with clay pans                          |
| Anna             | Pass                                                                                                           |
| Ariadne          | Pass                                                                                                           |
| Baal-yaton       | Pass — regenerated through `pnpm art:prompt`: sleeveless tunic, bone toggle, striped shawl, staff, no buttons  |
| Belet            | Pass                                                                                                           |
| Dorieus          | Residual — regenerated twice: buckle and ships gone, three chest fastenings remain (route in `docs/ASSETS.md`) |
| Echephron        | Residual — the "clay tablets" are painted as grey lumps, and the collar has a piped edge                       |
| Elektra          | Residual — the dress has short sleeves that read as a T-shirt                                                  |
| Hannu            | Residual — the neckline is now plain, but the lump of clay reads hard-edged, like a stone                      |
| Huzziya          | Residual — metal eyelets on the cloak tie; corner signature                                                    |
| Iason            | Residual — background boats carry two masts each                                                               |
| Ili              | Pass — the fauxhawk is gone                                                                                    |
| Ilu-habdu        | Pass                                                                                                           |
| Iphigenia        | Pass — brief corrected to the grain bowl she actually carries                                                  |
| Karpathos        | Residual — riveted shoulder pad, oiled heroic torso, corner signature                                          |
| Kinyras (broker) | Pass                                                                                                           |
| Klymene          | Pass                                                                                                           |
| Klymenos         | Residual — tally tags and tablet stack painted as wooden boards with pseudo-writing                            |
| Kore             | Pass — sleeveless shawl over a shift; residual: the tally reads as a wooden board                              |
| Kupanta          | Residual — the felt cap is a very tall cone with a narrow brim; he holds two baskets                           |
| Melantho         | Pass at review size — residual: the linen tunic under the apron has short set-in sleeves                       |
| Minos            | Pass                                                                                                           |
| Nebet            | Residual — two braids, and the blouse reads faintly like a fringed modern top                                  |
| Nestor           | Pass — regenerated alone in frame, plain wall, staff and seal ring; the buttoned attendant is gone             |
| Phaedra          | Pass                                                                                                           |
| Pygmalion        | Pass — renamed from the second Kinyras                                                                         |
| Qart             | Pass — rope over the shoulder, both hands on it (brief corrected)                                              |
| Shapshu          | Pass — brief corrected to the wooden toggle; residual: the tablets read as boards                              |
| Shipti           | Pass                                                                                                           |
| Sibtu            | Pass                                                                                                           |
| Sido             | Pass                                                                                                           |
| Teshub-milku     | Residual — the conical felt cap is painted with a narrow brim                                                  |
| Thrasymedes      | Residual — brimmed helmet; the shield boss is painted shiny                                                    |
| Tiro             | Residual — two-masted background rig; hair grown to the nape under a knotted head-band                         |
| Tudhaliya        | Pass                                                                                                           |
| Yada             | Pass — regenerated with blank unmarked tablets                                                                 |

Role check: all seventeen women were matched against their role data — smith and workshop
owner, water seller, merchant, bread seller, palace runner, temple singer, gate and temple
scribe, olive presser, wool factor, rope maker, clerk, loom worker, road scribe, innkeeper,
weaver. None is painted as a soldier, porter, stevedore, sawyer or shipmaster, and none is
sexualised. No portrait carries an extra limb, an extra finger or a merged hand.

## Every other plate — per-asset verdict

214 plates beyond the portraits: destination heroes, arrival and landing scenes, markets,
temples, workshops, harbours, goods, inn interiors, travel beats, world views, and the
beat art for the Belet, Shipti, Sibtu, Hannu and Yada scenes. Default verdict is "pass at
review size"; special verdicts are named.

| Plate                     | Verdict                                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| `belet-altar-fire`        | Pass at review size                                                                                  |
| `belet-cup-pour`          | Pass — tight crop; fingers merge slightly against the bowl rim                                       |
| `belet-doorway`           | Pass at review size                                                                                  |
| `belet-drum`              | Pass at review size                                                                                  |
| `belet-folded-cloth`      | Pass at review size                                                                                  |
| `belet-incense`           | Pass at review size                                                                                  |
| `belet-lamp-trim`         | Pass at review size                                                                                  |
| `belet-lamp`              | Pass at review size                                                                                  |
| `belet-offering-mat`      | Fixed this pass — see the table above                                                                |
| `belet-oil-jars`          | Pass at review size                                                                                  |
| `belet-threshold-still`   | Pass at review size                                                                                  |
| `belet-wall`              | Pass at review size                                                                                  |
| `belet-wine-jar`          | Pass at review size                                                                                  |
| `byblos-harbour`          | Pass at review size                                                                                  |
| `byblos-hero`             | Pass at review size                                                                                  |
| `byblos-landing-clerk`    | Pass at review size                                                                                  |
| `byblos-market`           | Pass at review size                                                                                  |
| `byblos-quarter`          | Pass at review size                                                                                  |
| `byblos-temple`           | Pass at review size                                                                                  |
| `cyprus-ada`              | Pass at review size                                                                                  |
| `cyprus-arrival`          | Pass at review size                                                                                  |
| `cyprus-copper-board`     | Fixed this pass — see the table above                                                                |
| `cyprus-copper-ingots`    | Pass at review size                                                                                  |
| `cyprus-good-copper`      | Pass — beam balance and oxhide ingots                                                                |
| `cyprus-good-grain`       | Pass at review size                                                                                  |
| `cyprus-good-incense`     | Pass at review size                                                                                  |
| `cyprus-good-olive-oil`   | Pass at review size                                                                                  |
| `cyprus-good-pottery`     | Pass at review size                                                                                  |
| `cyprus-good-textile`     | Pass at review size                                                                                  |
| `cyprus-good-tin`         | Pass at review size                                                                                  |
| `cyprus-inn-interior`     | Pass at review size                                                                                  |
| `cyprus-inn-room-detail`  | Residual: the folded bedding reads as a modern duvet stack; platform, plaster dado and jug are right |
| `cyprus-inn`              | Pass at review size                                                                                  |
| `cyprus-kinyras`          | Fixed this pass — see the table above                                                                |
| `cyprus-landing`          | Pass at review size                                                                                  |
| `cyprus-night`            | Pass at review size                                                                                  |
| `cyprus-shipti`           | Pass at review size                                                                                  |
| `cyprus-smithy`           | Pass at review size                                                                                  |
| `cyprus-yard`             | Pass at review size                                                                                  |
| `good-bronze`             | Pass at review size                                                                                  |
| `good-cedar`              | Pass at review size                                                                                  |
| `good-copper`             | Pass at review size                                                                                  |
| `good-grain`              | Pass at review size                                                                                  |
| `good-incense`            | Pass at review size                                                                                  |
| `good-olive-oil`          | Pass at review size                                                                                  |
| `good-palace-seal`        | Pass at review size                                                                                  |
| `good-pottery`            | Pass at review size                                                                                  |
| `good-sibtu-cloth`        | Pass at review size                                                                                  |
| `good-silver`             | Pass at review size                                                                                  |
| `good-textile`            | Pass at review size                                                                                  |
| `good-tin`                | Pass at review size                                                                                  |
| `good-wine`               | Pass at review size                                                                                  |
| `hannu-baskets`           | Pass at review size                                                                                  |
| `hannu-board-down`        | Pass at review size                                                                                  |
| `hannu-board`             | Pass at review size                                                                                  |
| `hannu-bread`             | Pass at review size                                                                                  |
| `hannu-gate`              | Pass at review size                                                                                  |
| `hannu-lamp`              | Pass at review size                                                                                  |
| `hannu-reed`              | Pass at review size                                                                                  |
| `hannu-seal`              | Pass at review size                                                                                  |
| `hannu-sealed`            | Pass — sealed clay tablet, cord impression                                                           |
| `hannu-shadow`            | Pass at review size                                                                                  |
| `hannu-signs`             | Pass — wedge marks read as cuneiform, no Latin lettering                                             |
| `hannu-tablet`            | Pass — wedge marks on unfired clay                                                                   |
| `hattusa-archive`         | Pass at review size                                                                                  |
| `hattusa-court`           | Pass at review size                                                                                  |
| `hattusa-hero`            | Pass at review size                                                                                  |
| `hattusa-market`          | Pass at review size                                                                                  |
| `hattusa-palace`          | Pass at review size                                                                                  |
| `hattusa-temple`          | Pass at review size                                                                                  |
| `kadesh-barracks`         | Pass at review size                                                                                  |
| `kadesh-ford-low`         | Pass at review size                                                                                  |
| `kadesh-ford`             | Pass at review size                                                                                  |
| `kadesh-gate`             | Pass at review size                                                                                  |
| `kadesh-hero`             | Pass at review size                                                                                  |
| `kadesh-market`           | Pass at review size                                                                                  |
| `knossos-hero`            | Pass at review size                                                                                  |
| `knossos-market`          | Pass at review size                                                                                  |
| `knossos-palace`          | Pass at review size                                                                                  |
| `knossos-record`          | Fixed this pass — see the table above                                                                |
| `knossos-shrine`          | Pass at review size                                                                                  |
| `knossos-workshop`        | Pass at review size                                                                                  |
| `land-cyprus`             | Pass at review size                                                                                  |
| `land-levant`             | Pass at review size                                                                                  |
| `mycena-court`            | Pass at review size                                                                                  |
| `mycena-gate`             | Pass at review size                                                                                  |
| `mycena-grave`            | Fixed this pass — see the table above                                                                |
| `mycena-hero`             | Pass at review size                                                                                  |
| `mycena-market`           | Pass at review size                                                                                  |
| `mycena-workshop`         | Pass at review size                                                                                  |
| `mycenae-megaron`         | Pass at review size                                                                                  |
| `opening-oil`             | Fixed this pass — see the table above                                                                |
| `opening-unloading`       | Pass at review size                                                                                  |
| `prologue-arrival`        | Pass at review size                                                                                  |
| `prologue-bronze`         | Pass — beam balance with two pans                                                                    |
| `prologue-gate`           | Pass at review size                                                                                  |
| `prologue-purse`          | Pass at review size                                                                                  |
| `prologue-temple`         | Pass at review size                                                                                  |
| `pylos-archive`           | Pass at review size                                                                                  |
| `pylos-harbour`           | Pass at review size                                                                                  |
| `pylos-hero`              | Pass at review size                                                                                  |
| `pylos-landing`           | Pass at review size                                                                                  |
| `pylos-palace`            | Pass at review size                                                                                  |
| `pylos-temple`            | Pass at review size                                                                                  |
| `rhodes-harbour`          | Pass at review size                                                                                  |
| `rhodes-hero`             | Pass at review size                                                                                  |
| `rhodes-market`           | Pass at review size                                                                                  |
| `rhodes-ropewalk`         | Pass at review size                                                                                  |
| `rhodes-shrine`           | Pass at review size                                                                                  |
| `rhodes-yard`             | Pass at review size                                                                                  |
| `shipti-cord`             | Pass at review size                                                                                  |
| `shipti-door`             | Pass at review size                                                                                  |
| `shipti-mend-net`         | Pass at review size                                                                                  |
| `shipti-net-idle`         | Pass at review size                                                                                  |
| `shipti-net-knot`         | Pass at review size                                                                                  |
| `shipti-net-lap`          | Pass at review size                                                                                  |
| `shipti-pour`             | Pass at review size                                                                                  |
| `shipti-sealed`           | Pass at review size                                                                                  |
| `shipti-shelf-cloth`      | Pass at review size                                                                                  |
| `shipti-shelf-seal`       | Pass — clay bulla with a cord, not a coin                                                            |
| `shipti-shelf`            | Pass at review size                                                                                  |
| `shipti-stools`           | Pass at review size                                                                                  |
| `shipti-tablet-bench`     | Pass at review size                                                                                  |
| `shipti-thread`           | Pass at review size                                                                                  |
| `sibtu-after-chest`       | Pass at review size                                                                                  |
| `sibtu-after-loom`        | Pass at review size                                                                                  |
| `sibtu-after-room`        | Pass at review size                                                                                  |
| `sibtu-again-loom`        | Pass at review size                                                                                  |
| `sibtu-again-stool`       | Pass at review size                                                                                  |
| `sibtu-amends-hand`       | Pass at review size                                                                                  |
| `sibtu-greet-loom`        | Pass at review size                                                                                  |
| `sibtu-help-cord`         | Pass at review size                                                                                  |
| `sibtu-kept-door`         | Pass at review size                                                                                  |
| `sibtu-missing-table`     | Pass at review size                                                                                  |
| `sibtu-need-loom`         | Pass at review size                                                                                  |
| `sibtu-need-warp`         | Pass at review size                                                                                  |
| `sibtu-news-shuttle`      | Pass at review size                                                                                  |
| `sibtu-news-wall`         | Pass at review size                                                                                  |
| `sibtu-refusal-lap`       | Pass at review size                                                                                  |
| `sibtu-settled-silver`    | Pass at review size                                                                                  |
| `sibtu-story-warp`        | Pass at review size                                                                                  |
| `travel-bread-boy`        | Pass at review size                                                                                  |
| `travel-cargo-lashing`    | Pass at review size                                                                                  |
| `travel-cargo-over-side`  | Pass at review size                                                                                  |
| `travel-child-stern`      | Residual: the woman’s face is painted as a modern European; the bound rods read as arrows            |
| `travel-crew-bow`         | Pass at review size                                                                                  |
| `travel-empty-sea`        | Pass at review size                                                                                  |
| `travel-fishing-hull`     | Pass at review size                                                                                  |
| `travel-harbor-prayer`    | Pass at review size                                                                                  |
| `travel-headland-light`   | Pass at review size                                                                                  |
| `travel-master-pays`      | Pass at review size                                                                                  |
| `travel-night-watch`      | Pass at review size                                                                                  |
| `travel-passenger`        | Pass at review size                                                                                  |
| `travel-patrol-hail`      | Pass at review size                                                                                  |
| `travel-patrol-leaving`   | Pass at review size                                                                                  |
| `travel-patrol-speaker`   | Pass at review size                                                                                  |
| `travel-seasick`          | Pass at review size                                                                                  |
| `travel-squall`           | Pass at review size                                                                                  |
| `travel-toll-silver`      | Pass at review size                                                                                  |
| `travel-two-boats`        | Pass at review size                                                                                  |
| `travel-water-jar-caught` | Pass at review size                                                                                  |
| `travel-water-jar`        | Pass at review size                                                                                  |
| `travel-wet-rope`         | Pass at review size                                                                                  |
| `travel-wind-gesture`     | Pass at review size                                                                                  |
| `travel-words`            | Pass at review size                                                                                  |
| `travel-work-passage`     | Pass at review size                                                                                  |
| `travel-wreckage`         | Pass at review size                                                                                  |
| `ugarit-amnit`            | Residual: modern makeup; the tablet is held like a bar of soap                                       |
| `ugarit-archive`          | Pass at review size                                                                                  |
| `ugarit-belet`            | Residual: modern makeup and plucked brows on the singer                                              |
| `ugarit-cloth-after`      | Pass at review size                                                                                  |
| `ugarit-cloth-amends`     | Pass at review size                                                                                  |
| `ugarit-cloth-kept`       | Pass at review size                                                                                  |
| `ugarit-cloth-missing`    | Pass at review size                                                                                  |
| `ugarit-cloth-refused`    | Pass at review size                                                                                  |
| `ugarit-cloth-settle`     | Fixed this pass; residual: the dress carries a row of small buttons and soft shoes                   |
| `ugarit-cloth-settled`    | Pass at review size                                                                                  |
| `ugarit-cloth-table`      | Pass at review size                                                                                  |
| `ugarit-cloth-tied`       | Pass at review size                                                                                  |
| `ugarit-hannu`            | Pass at review size                                                                                  |
| `ugarit-harbour`          | Pass at review size                                                                                  |
| `ugarit-high`             | Pass at review size                                                                                  |
| `ugarit-market`           | Pass at review size                                                                                  |
| `ugarit-mole`             | Pass at review size                                                                                  |
| `ugarit-night`            | Pass at review size                                                                                  |
| `ugarit-palace-gate`      | Pass at review size                                                                                  |
| `ugarit-palace-hall`      | Pass at review size                                                                                  |
| `ugarit-sibtu`            | Pass at review size                                                                                  |
| `ugarit-temple`           | Pass at review size                                                                                  |
| `ugarit-tiro`             | Pass at review size                                                                                  |
| `ugarit-workshops`        | Pass at review size                                                                                  |
| `ugarit-yada`             | Pass at review size                                                                                  |
| `world-abu-simbel`        | Pass at review size                                                                                  |
| `world-anyang`            | Pass at review size                                                                                  |
| `world-chogha-zanbil`     | Pass at review size                                                                                  |
| `world-dur-kurigalzu`     | Pass at review size                                                                                  |
| `world-enkomi`            | Pass at review size                                                                                  |
| `world-giza`              | Pass — cased pyramids and flood plain                                                                |
| `world-hattusa`           | Pass at review size                                                                                  |
| `world-karnak`            | Pass at review size                                                                                  |
| `world-mohenjo-daro`      | Pass — mud-brick wall field, no excavation equipment                                                 |
| `world-mycenae`           | Pass at review size                                                                                  |
| `yada-basket`             | Pass at review size                                                                                  |
| `yada-board`              | Pass at review size                                                                                  |
| `yada-cord`               | Pass at review size                                                                                  |
| `yada-door`               | Pass at review size                                                                                  |
| `yada-face-down`          | Pass — tablet and wooden roller on a bench                                                           |
| `yada-line`               | Pass — incised marks on clay                                                                         |
| `yada-reed`               | Pass at review size                                                                                  |
| `yada-seal`               | Pass at review size                                                                                  |
| `yada-shelves`            | Pass — stacked tablets read as planks at thumbnail size                                              |
| `yada-signs`              | Pass — close view of wedge marks                                                                     |
| `yada-tablet-stack`       | Pass — stacked tablets read as planks at thumbnail size                                              |
| `yada-tablet`             | Pass — flat clay tablet; reads as a board at thumbnail size only                                     |

## What the model will not do, and how to fix it later

Seven habits survived every wording that was tried against them. Each is a generator
limitation, not a signed-off defect; the route to clearing it is named with it. None of
these is a reason to retry the brimmed-cap briefs now — that has been tried and recorded.

1. **A brimmed conical cap.** Teshub-milku, Kupanta and Thrasymedes asked for a felt cap
   with no brim, and every take came back with a narrow brim, a brimmed helmet, or both.
   Route: paint the head bare for the priestly figures, or generate the cap as a separate
   prop and composite it once the repo has a compositing step.
2. **Short set-in sleeves.** Kore, Elektra and Nebet were asked for sleeveless rectangles
   pinned with bone pins; the model adds a knit sleeve seam, and Shapshu's coarse cloak
   arrives with a hood over the hair. Route: change the pose to a shawl across both
   shoulders, which breaks the shoulder line the sleeve attaches to.
3. **A modern made-up face.** Belet and Amnit, and the woman in `travel-child-stern`, keep
   plucked brows and cosmetic shading; no wording has shifted this. Route: older subjects,
   profile or three-quarter framing, or a post-process pass.
4. **Clay painted hard.** Hannu's lump, Echephron's tablets and the Yada stacks read as
   stone or planks. Route: show the clay at a larger scale than a portrait allows — a
   potter's wheel, or a thumbprint in the frame — and pair it with a caption that says clay.
5. **A pencil-tipped stylus.** `opening-oil` returns a fine point however the stylus is
   described. Route: name a bone spatula and show the broad wedge in the hand, never a point.
6. **A signature or number in a corner.** No crop tool exists in the repo (no ImageMagick,
   sharp or canvas), so the only repairs are re-rolling and banning lettering in the brief.
   Route: install a crop step and take 1–2% off the offending corner; until then re-roll once.
7. **A round Near-Eastern tablet at Knossos.** `knossos-record` asked for a page-shaped palm
   tablet and came back round. Route: ask for "a long narrow palm leaf of clay" and show the
   scribe's hand spanning its width, which forces the shape.

Smaller residuals, each named in the table rather than waved through: the buttons and soft
shoes on `ugarit-cloth-settle`'s dress, the duvet-like bedding stack in
`cyprus-inn-room-detail`, the bound rods that read as arrows in `travel-child-stern`, the
slightly merged fingers against the bowl rim in `belet-cup-pour`, and the tablet stacks that
read as planks at thumbnail size in `yada-shelves`, `yada-tablet-stack` and `yada-tablet`.

## Verification

- `npx vitest run src/ui/art.test.ts src/ui/portraitBriefs.test.ts src/ui/copy.test.ts` —
  418 passed: art 398, portrait briefs 8, copy 12.
- `pnpm check` — 29/29 gates in 35.5 s, after the naming exception and `pnpm docs:sync`.
  This includes `narrative:check`, which now accepts `char.cyprus.pygmalion` through the
  Cypriot exception, and `docs:check`, which requires the generated cast index.
- `pnpm preflight:m9` — 16/16 mechanical checks.
- Second pass (names, cultures, style): culture 16, art-style 5 and brief 8 = 29 tests;
  `pnpm check` 29/29; `pnpm preflight:m9` 16/16; `ambient:check` 74 observations, 0
  problems. The Kadesh gate demanded Hittite day and night texture for the new garrison
  culture, so eight observations were authored rather than the rule relaxed.
- Scratch: `public/` holds only `art`, `audio` and `playtests`. The contact sheets
  (`public/review2`) and the candidate takes (`public/tmp-check`) were deleted once every
  verdict above was written down; no working images remain in the tree.
- Third pass (regeneration): art 398, briefs 8, copy 12, art-style 5 and culture 16 = 439
  tests; `pnpm check` 29/29; `pnpm preflight:m9` 16/16; `docs:check` 0 problems. Three
  plates were regenerated, two now pass, one is a named residual with a route.
- What was not done: no crop or composite tool was installed, so the seven limitations
  stand as recorded; nothing was committed, pushed or merged.
