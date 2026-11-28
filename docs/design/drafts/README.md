---
status: draft
---

# Drafts

Working material that is allowed to be wrong. A file here is a proposal, a half-built
story, or an audit of something that may not hold up — never a source a scene may cite.
The same is true of any design document marked `status: draft` wherever it sits; the
folder exists so that material under active construction has an obvious home instead of
growing in canon's shadow.

Rules of the folder:

- Every file declares `status: draft` in front matter (`pnpm canon:check`).
- Nothing in `docs/design/canon/README.md` may list it, and no content provenance may
  cite it — `canon:check` fails a citation of a non-canon document.
- A draft graduates by moving out of here and being registered as canon, not by being
  quoted until it feels settled.
- Stories under construction live in `docs/design/stories/` (also draft-only until
  approved); this folder is for everything that is not a story, card, brief or benchmark.

Empty is the healthy state. When something is here, the register says what canon is and
this file says what is not yet.
