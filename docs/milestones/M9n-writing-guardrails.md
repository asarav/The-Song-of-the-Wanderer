# M9n — Writing guardrails with teeth

**Outcome:** the rules in `docs/design/writing-guardrails.md` are gates that run in `pnpm
check` over the whole tree. A ledger line, a story planned as a market, a speaker who knows the
future, an unstatused claim, a long main-thread beat in any act, or a story with no human want
fails a run and names the file and line.
**Depends on:** M9j, M9k. **Feeds:** every content milestone.
**Design:** `docs/design/writing-guardrails.md`, `docs/design/copy-review.md`,
`docs/design/clarity-rubric.md`.

## Shipped

### M9n-T01 — `prose:ledger`, line and plan — done

- [x] `tools/prose-guard.ts ledger`, wired as `pnpm prose:ledger`, in `pnpm check`.
- [x] Two scopes. The content packs are read for framing phrases — a debt that drives the
      scene, a repayment, a settlement, a bought loyalty, a price set on help. Every page under
      `docs/design/` is read for the vocabulary of a market — return on investment,
      cost-benefit, the economy of favours, transactional, leverage, currency of trust, a
      story's ledger.
- [x] `content/prose-allowlist.json` carries a reason per entry and fails a stale entry.
- [x] Findings on the shipped tree: one market line bought on credit, and the named
      "Thread ledger" view in four pages, each allowlisted with a reason.

### M9n-T02 — `history:claims` — done

- [x] `tools/prose-guard.ts claims`, wired as `pnpm history:claims`.
- [x] Every `provenance` block is parsed; an unknown status fails, and `documented` or
      `strongly-supported` with no source fails.
- [x] The statuses are the repository's five from `CONTENT.md`.

### M9n-T03 — `prose:hindsight` — done

- [x] `tools/prose-guard.ts hindsight`, wired as `pnpm prose:hindsight`.
- [x] Shapes: a place will fall or be gone, nothing will be left, the end of the city, they
      will come for us, one day they will.
- [x] Zero findings on the shipped tree.

### M9n-T04 — `prose:beats`, every act — done

- [x] `tools/prose-guard.ts beats`, wired as `pnpm prose:beats`, in `pnpm check`.
- [x] Reads every dialogue whose id matches `dlg.act<N>.`, so Act I, Act II and later acts are
      held to the same limit: five sentences, three as the aim.
- [x] Eight shipped Act I beats sit above the limit and are named in the allowlist with T05 as
      the reason.

### M9n-T08 — Story spine — done

- [x] `Human want and values` is a required section of an approved story in `tools/story.ts`.
- [x] `docs/templates/story.md` carries the section, with the wording that a want is a
      person's, not a system's balance.
- [x] All ten approved stories name the want, the value they will not trade, and the cost.
- [x] `pnpm story:check` fails an approved story with a missing or empty section.

## Remaining

### M9n-T05 — Shorten the eight long main-thread beats

- [x] Rewrite the eight beats named in `content/prose-allowlist.json` to five sentences or
      fewer, then remove their entries. Files: `act1-borrowed-life`, `act1-curtain` (three
      beats), `act1-door`, `act1-dying-man` (two), `act1-naming`. Eight beats rewritten
      (2026-12-12); the longest is now five sentences.
- [x] Keep every fact the beat carries; cut only the sentences that repeat one. The gate,
      the scar, the mother's name, the grandmother's dying, the six houses and the herald's
      reading all stay. One prose beat per authored plate: the rewrites keep the paragraph
      count the beat art was chosen for, so `content:lint` reads 0 errors.
- [x] Re-run `pnpm prose:beats` and `pnpm clarity:audit`; the entry list must be empty.
      `prose:beats` 0 problems on 45 main-thread beats; `clarity:audit` 0 errors, 1 warning
      (`dlg.ugarit.temple.hymn-short/choice`, a pronoun that opens a beat).

### M9n-T06 — The review pass

- [x] `copy-review.md` carries the four questions as a pointer, not a restatement. Shipped.
- [x] Still open: a reviewed scene records the four answers in its `## Review` section, and the
      first pass covers a main thread and one destination per court. Done 2026-12-14: the four
      answers are recorded in `docs/design/stories/a-borrowed-name.md` (main thread),
      `sibtu-cloth.md` (Ugarit) and `ada-tin.md` (Cyprus), each as a dated agent pass under the
      `## Review` section that already stood there.

### M9n-T07 — Rename the "Thread ledger" view

- [x] Rename the derived view from "Thread ledger" to "Thread map" in the design pages, the
      data model, the UI label and ADR-0046's successor note. Behaviour does not change. Eleven
      names changed in `DATA_MODEL.md`, five design pages and four source comments; the view's
      UI label was already "Threads". ADRs and milestone files keep the old name as history.
- [x] Remove the four allowlist entries. The ledger vocabulary then has no exception left.
      `prose:ledger` reads 659 files with one entry, a stall selling a jar on credit.

## Acceptance

- [x] `prose:ledger`, `history:claims`, `prose:hindsight`, `prose:beats` and the story-spine
      section exist, are in `pnpm check`, and name the file and line of a finding.
- [x] Each new gate fails on a planted violation and passes again when the plant is reverted.
- [x] The four card proof lines map to gates that already existed.
- [x] The eight long beats are shortened (T05).
- [x] A reviewed scene records the four answers (T06).
- [x] The "Thread map" view is renamed and its entries removed (T07).
