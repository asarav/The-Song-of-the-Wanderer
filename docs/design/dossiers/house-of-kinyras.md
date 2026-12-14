---
status: canon
---

# Dossier — the household of Kinyras

**Status:** slice characters, authored · **Confidence basis:** Cypriot copper workshops,
household-scale smithing, and oxhide ingots are attested; this family, its names, and its
second generation are invented for the slice.
**Time:** c. 1230 BCE, and one authored jump to c. 1135 BCE.

## Why this family

Kinyras and Ada give the island a workshop the traveller can walk into: a yard, a fire, a
daughter, and a trade that turns imported tin into something worth carrying. The family
exists so that a century later the same yard can be kept by someone who never met the
player and knows them only as a story.

## The household in 1230

- **Kinyras** buys at yard price and sells by weight; his authority is the scale and the
  mold, not a title.
- **Ada** works the blade and the votive, and is the one who remembers what a thing was
  for after it was sold.
- The household is not noble. It owns tools, a seal, and a reputation in the lower town.

## The second generation

- `char.cyprus.pygmalion`, born 1135 BCE — a great-grandson who keeps the anvil, the name being his own (Pygmalion)
  and the family's account of a traveller. He is never on screen in 1230; `born` keeps him
  out of every presence query until his day.
- What he inherits is authored in `family.cyprus.smithy`: the **name** (a trade mark in the
  lower town), the **trade** (the yard and the fire), the **object** (a palace seal, worn
  smooth), and the **story** (`cyprus.ada.blade-for-a-votive`). The story is a belief, not
  a fact: he believes a version of something the player may have done.
- Inheritance applies once, marked in his runtime flags (`inherited.*`), so a second pass
  over the same century changes nothing.

## The other two households

- **Amnit's household** (Ugarit) and **Shipti's household** (Cyprus) are single authored
  generations. They exist so the slice's families are not one special case: three families,
  one of which has a later generation, and none of them generated.
- Household membership is authored; there are no procedural trees, and no character is
  invented at runtime.

## Provenance

| Claim                                           | Status     | Note                                  |
| ----------------------------------------------- | ---------- | ------------------------------------- |
| Cypriot copper workshops and oxhide ingots      | documented | Standard Late Bronze Age picture      |
| Household-scale smithing in a harbor town       | plausible  | Composite of excavated workshop areas |
| Kinyras, Ada, their yard and prices             | fictional  | Invented for the slice                |
| A named descendant keeping the yard c. 1135 BCE | fictional  | Authored jump; no genealogical claim  |

## Writing it

The family's voice is practical and slightly proud: they talk about weight, fire, and who
owes whom. The descendant should sound like the family story has been told often enough to
smooth its edges — he is confident about a past he did not see.
