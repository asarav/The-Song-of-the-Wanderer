---
status: draft
---

# Room review — M9 stories, 2026-12-03

The 2026-11-29 room review covered the four M8b stories scene by scene. This pass runs
the room over the three M9 stories, whose reviews said the independent critique had not
been recorded. Method per scene: story → card → budgeted brief (`pnpm room:brief`) → draft →
independent critique → at most two revisions → `content:lint`, `prose:lint` and the other
deterministic editors.

## Scenes

| Story                 | Scenes | Critiques                                                                                                                            |
| --------------------- | -----: | ------------------------------------------------------------------------------------------------------------------------------------ |
| `m9-inland-road`      |      4 | `critique-dlg.byblos.abiram.meet`, `.resolve`, `critique-dlg.kadesh.teshub-milku.meet`, `.resolve`                                   |
| `m9-household-counts` |      4 | `critique-dlg.ugarit.belet.arc`, `critique-dlg.ugarit.hannu.arc`, `critique-dlg.ugarit.sibtu.arc`, `critique-dlg.cyprus.kinyras.arc` |
| `m9-new-harbors`      |     14 | one `critique-dlg.*` per first meeting and return                                                                                    |

Every story keeps its `## Reader` unchanged and now carries a dated `## Review` with the
scenes read, the reader-test verdict, findings, fixes and open items, each naming its
critique files.

## Fixes

- **Pronouns.** Four male speakers were called “she” in the copied scaffolding:
  `kupanta`, `iason`, `echephron` and `klymenos`. Fixed in place; `content:lint` and
  `prose:lint` stayed at 0 errors.
- **Place lines.** Four scenes said “the harbor says another” where the destination has no
  harbor: Kadesh (the officer), Hattusa and Knossos (the palace), Mycenae (the gate). Fixed.

## Open findings

- **Systemic, copy (high).** The M9 first meetings and returns share the greeting, account
  and close scaffolding sentence for sentence, and the four household arc scenes share a
  second template. `prose:lint`'s repeated-opening rule now fires eight times; that warning
  is the guardrail and is recorded, not suppressed. Rewriting the scenes is the design
  owner's call.
- **Systemic, art.** Every new M9 beat borrows Cypriot night, inn, Amnit or copper plates
  for Byblos, Kadesh, Hattusa, Knossos and Mycenae; recorded with the art owner.
- **Card copy.** The two inland returns repeat their meetings' `who` and `wants`; recorded
  with the card owner.

Human acceptance as design owner remains pending; this file records the room's reading, not
the owner's verdict.
