---
status: canon
---

# Act I character art briefs

One canonical look per recurring Act I speaker. A plate that shows a different age,
gender, face, or build is a mismatch, not a style choice. Record the mismatch in
`content/art-reviews.json` and reroute the beat to a neutral plate until new art exists.

## Sibtu (`char.ugarit.sibtu`)

- **Identity:** a woman in her mid-thirties, a weaver and household head, displaced
  from inland with four children in a cousin's room.
- **Face:** narrow face, lined around the eyes, dark brows; no grey hair.
- **Hair:** dark hair wrapped in a striped head-cloth.
- **Hands:** strong hands stained blue from dye.
- **Clothes:** long opaque undyed wool dress with a high round neckline; woven shawl
  crossed over the chest and pinned at both shoulders with bone pins; wide woven belt.
- **Props:** spindle in one hand, ball of dyed yarn in the other; wooden loom nearby.
- **Do not show:** a bearded man, an older grey-haired woman, or a missing figure on a
  beat that centres her.

### Sibtu plate audit (2026-12-16)

| Plate                             | Finding                                  | Decision                                                                                                                                                                                                                                                                                                                                        |
| --------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `art.ugarit.sibtu`                | Reads nearer sixty than mid-thirties     | Residual; portrait stays flagged, not a pass. The 2026-12-16 retake was rejected (signature, thatched roofs, still reads near sixty) and the old plate kept.                                                                                                                                                                                    |
| `art.ugarit.sibtu-need-loom`      | Shows a bearded man                      | Residual; removed from `need` and `need-now`, beats rerouted to `art.ugarit.cloth-table`, `art.ugarit.sibtu-need-warp`, and `art.ugarit.workshops`. The 2026-12-16 retake now shows a mid-thirties woman, but has a modern button placket, a jointed frame loom and a doorway ship with one triangular sail, so it stays residual and unrouted. |
| `art.ugarit.sibtu-greet-loom`     | Empty loom, no wrong person              | Kept; the second beat shows the cloth                                                                                                                                                                                                                                                                                                           |
| `art.ugarit.sibtu-settled-silver` | Hands only, no face mismatch             | Kept                                                                                                                                                                                                                                                                                                                                            |
| Other `art.ugarit.sibtu-*` plates | Consistent with the brief at review size | Kept                                                                                                                                                                                                                                                                                                                                            |

Replacement art was generated on 2026-12-16 but the retakes stay residual, so neutral
plates remain in use until a clean mid-thirties Sibtu plate is generated and reviewed.

## Other recurring Act I speakers

| Character                   | Fixed look (from `characters/*.json`)                                                            | Plates checked                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| Amnit (`char.ugarit.amnit`) | Grain seller at the market scale; woman with a tally board and scoop, hair tied back, work apron | `art.ugarit.amnit`, `art.ugarit.market` reviewed as consistent |
| Yada (`char.ugarit.yada`)   | Archive scribe; older, ink-stained fingers, plain linen wrap, tablet and stylus                  | `art.ugarit.yada` reviewed as consistent                       |
| Hannu (`char.ugarit.hannu`) | Gate keeper; broad man in a weathered kilt, staff, tally board                                   | `art.ugarit.hannu` reviewed as consistent                      |
| Tiro (`char.ugarit.tiro`)   | Ship's agent; lean man with a boat cloak, ledger and passage tokens                              | `art.ugarit.tiro` / harbour beats reviewed as consistent       |
| Belet (`char.ugarit.belet`) | Temple keeper; veiled woman in a long robe, lamp and offering bowl                               | `art.ugarit.belet` / temple plates reviewed as consistent      |

Every new Act I beat plate must carry a `reviewedAgainst` entry with the passage hash.
Check face, age, gender, clothes, and props against this file before marking `pass`.
