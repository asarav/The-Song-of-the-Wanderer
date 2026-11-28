# M4c — The narrative room

**Status:** Done (2026-11-28) · **Sits ahead of:** M5-T01

The slice's prose was good and its process was thin. Scenes arrived when a thread needed
one, canon and working notes shared a folder, and the only record of what a conversation was
for was the scene contract's four fields. M4c adds the craft artefacts a director needs and
wires each into `pnpm check`, without adding agents, autonomous writers or live generation.

## T01 — Canon against working material

- [x] `docs/design/canon/README.md` is the register: world, protagonist, cast, systems.
- [x] Every design document declares `status: canon` or `status: draft` in front matter.
- [x] `pnpm canon:check` fails on a missing status, an unregistered canon document or
      canon data file, and accepts a folder line for `characters/` and `dossiers/`.
- [x] Content provenance may cite canon only: every `docs/design/...` path in a content
      file's provenance is checked against the canon set, so a citation of a draft or of a
      missing document fails.
- [x] `docs/design/drafts/` exists as the home for working material, with its own rules,
      and the gate prints the draft list on every run.

Acceptance: gate green, register complete (14 canon documents plus `cast.json` and
`facts.json`, 3 drafts listed by the gate, one live provenance citation checked).

## T02 — Plan before drafting

- [x] `docs/templates/story.md`: premise; beginning/middle/end; character arcs; causal
      outline; scene outline; draft status; audit; endings.
- [x] `pnpm story:new story.<id>` scaffolds, `pnpm story:check` enforces.
- [x] Four approved stories — Sibtu's cloth, the palace seal, Ada's tin, the copper trade —
      covering 12 of the 23 scene contracts. The other 11 are recorded in
      `docs/design/stories/coverage.json` as legacy with a reason each.
- [x] A new scene contract with no story fails the gate.

Acceptance: reading `sibtu-cloth` and then adding a scene contract to the coverage file is
the only way to add a scene; the failure message names the story path.

## T03 — Conversation cards

- [x] `docs/templates/scene-card.md`: who speaks, nodes, wants, knows, conceals, will not
      say, what changes, what the player must understand, voice, forbidden moves.
- [x] Cards authored in `docs/design/cards/cards.json`, rendered by `pnpm card:sync`.
- [x] `pnpm card:check` fails on a missing card, a node that does not exist, a claimed
      change whose effect kind never appears in that dialogue, an empty field, or a stale
      render.
- [x] All 23 scene contracts have a card.

Acceptance: 23 cards, 0 problems; a scene without a card fails before its prose lands.

## T04 — Clarity audit

- [x] `docs/design/clarity-rubric.md` with the seven rules and their severities.
- [x] `pnpm clarity:audit`: `pronoun-open` and `unexplained-time` warn; `bare-answer` and
      `narrator-knowledge` fail.
- [x] `docs/design/clarity.allowlist.json` for deliberate ambiguity; an entry that matches
      nothing is stale and fails.
- [x] Driven to zero: two real findings fixed in prose (a narrator inference at the forge,
      a memory the shrine should not have narrated), not allowlisted.

Acceptance: 0 errors, 0 warnings, 0 allowlist entries across 43 dialogues.

## T05 — The room as a workflow

- [x] `.agents/skills/sotw-narrative-room/SKILL.md`: five roles, the seven-step cycle, a
      revision cap of two before structural redesign; mirrored by `pnpm skills:sync`.
- [x] `pnpm room:brief <story|scene>` assembles `docs/design/briefs/<id>.md` from the story,
      the card, the contract, the house style and three approved pages, with per-section
      budgets (story 2600, card 3000, contract 900, style 1600, examples 2400, not-included
      900; whole brief 14000 characters) and an explicit "not included" list.
- [x] A packet file records which scene ids the brief is allowed to mention; `--check`
      fails a brief that exceeds a budget or mentions a scene outside its packet.

Acceptance: five briefs on disk, 0 problems; budgets and leakage covered by tests.

## T06 — The narrative benchmark

- [x] `docs/design/bench/scenes.json`: twelve approved pages, each with the reason it is the
      standard.
- [x] `pnpm bench:snapshot` writes a dated snapshot; `pnpm bench:diff` prints old and new
      text; `pnpm bench:check` fails a changed page without a dated, reasoned approval in
      `docs/design/bench/approvals.json`.
- [x] No numeric scores anywhere.

Acceptance: 12 pages snapshotted at `docs/design/bench/snapshots/2026-11-28.json`;
approvals empty and ready.

## Out of scope, as planned

No new agents, no autonomous writers, no live generation. No save-format or mechanics
change. `content:guard` remains authoritative for mechanics; every M4c gate reads content
and documents only.

## Handoff to M5-T01

M4c sits ahead of M5-T01 and ends by handing it a process rather than a backlog. From here
every scene in M5 begins as a story (`story:check`), gets a card (`card:check`), is drafted
from a budgeted brief, passes `clarity:audit`, and any change to a benchmark page is
re-approved explicitly. `docs/STATUS.md` carries M5-T01 as the active task under those
rules; the planning artefacts for the slice are already in the tree, so starting M5 does
not begin with retro-fitting papers to finished prose.

## Verification

`pnpm check -- --sequential` (19 gates) green at close, including the five new gates;
`pnpm build` green (the pre-existing chunk-size warning only); `tools/lore-gates.test.ts`
breaks each new rule in a fixture — including a provenance citation of a draft — so a gate
that stops checking fails the suite.
