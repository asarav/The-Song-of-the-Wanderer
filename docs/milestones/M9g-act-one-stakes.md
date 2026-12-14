# M9g — Act I stakes

**Status:** complete · 2026-12-06
**Outcome:** Act I is authored around stakes, emotional impact, Bronze Age exposure and
hints of the unknown. Every surface named here exists in `pack.slice`, and
`pnpm story:audit` holds it there.
**Depends on:** M9f. **Feeds:** M10.

The dossier for the act is [Act I dossier](../design/act-one-dossier.md). It records the
ordinary want, the cost and the thing that can only be learned in each place.

## What Act I is

### Opening — `dlg.slice.opening`

The traveller comes ashore at Ugarit with two jars of oil and a name the harbor has not
decided about yet. The gate shuts at dark; the choice is the hill, the price of oil, or a
moment to name what the crossing was for. The scene writes `journal.slice.opening` and
one of `journal.slice.aim-crossing`, `journal.slice.aim-house` or
`journal.slice.aim-letters`, so the aim is visible in the Journal.

### Ugarit — `dest.ugarit`

Six people with work: Amnit at the scale, Hannu at the palace gate, Yada in the archive,
Tiro on the mole, Belet in the temple and Sibtu in the workshop quarter. Four arcs turn
their wants into consequences: `arc.amnit.ledger`, `arc.ugarit.hannu-gate`,
`arc.ugarit.belet-votive` and `arc.ugarit.sibtu-house`. Four errands are offered in
person: `contract.ugarit.grain-palace`, `contract.ugarit.grain-share`,
`contract.ugarit.escort-sibtu` (Amnit, after the workshop thread settles) and
`contract.ugarit.letter-shipti` (Hannu, delivered to Shipti in Cyprus).

`codex.ugarit` and `codex.names` are learned from `dest.ugarit.control`; the archive and
the gate teach it. The place carries thirteen journal entries, eight ambient
observations and twenty-one events, including the law board, the water line, the temple
hymn and the refugee at the gate.

### Cyprus — `dest.cyprus`

Kinyras in the copper yard, Ada at the anvil, Shipti at the inn and Amnit again as the
house's factor. `arc.cyprus.kinyras-share` is the island's thread: a partnership, a seal
and a record that can be broken. Ada offers `contract.cyprus.tin-ada`; Kinyras offers
`contract.cyprus.copper-buyer`, two of the yard's ingots carried to Ada's bench, and
Ada closes it at her scale. Amnit receives Sibtu if the escort was taken.

`codex.cyprus` is learned from `dest.cyprus.control`; `codex.alashiya` from
`alashiya.nameless-buyer`; the religion entries wait on a power the player has met. The
place carries the arrival, the copper deal, the deferred share and Sibtu's news in the
Journal, eight ambient observations and twelve events.

### Emar — `dest.emar`

Dagan-belu, Bēlessunu and Shaggar-abu. `arc.emar.temple-count` is the inland thread: the
temple's grain count is short, Bēlessunu asks the traveller to carry her count to the
elders' court, and the scene ends settled or refused. `contract.emar.feast-measure`
carries grain for the feast; `promise.emar.count` is the promise made at the temple and
settled or broken at the court. Seven journal entries record the count, the feast and
both endings; `codex.emar` is learned from `emar.two-kings`; the short count travels to
Ugarit and Cyprus as `rumor.emar.short-count`.

## Tasks

### M9g-T01 — Opening

- [x] `dlg.slice.opening` states the oil, the closing gate and
      the reason to leave the mole; the dossier records where each is paid off.

### M9g-T02 — Ugarit

- [x] Harbor, palace, temple, market and scribal household each
      have a person with work; twenty-one events and eight ambient observations carry the
      working day.

### M9g-T03 — Cyprus

- [x] Copper, the harbor community and the return that changes what
      the traveller is for; `arc.cyprus.kinyras-share` and the copper errand pay it off.

### M9g-T04 — Emar

- [x] The inland road, the elders' court and a different way of
      asking; the short count is the act's clearest dead end made into a choice.

### M9g-T05 — Cast

- [x] Every Act I recurring person has two wants with a stake, a
      fear, a voice and a scene; no one waits in one spot as a dispenser.

### M9g-T06 — Contracts and promises

- [x] Every Act I errand is offered by a person,
      has a deadline, a penalty and a handover; the temple promise is opened in the scene and
      settled in the court.

### M9g-T07 — Rumors

- [x] Three told facts travel the road; Alashiya and the Emar short
      count are heard before they are marks on the map.

### M9g-T08 — Codex and journal

- [x] Place and people entries are gated on a fact a
      scene teaches; every journal entry is written by a scene, an event or a choice.

### M9g-T09 — Ambient

- [x] Twenty-four authored observations, eight per Act I place.

### M9g-T10 — Rubric

- [x] The act passes the rubric below and `pnpm story:audit`.

### M9g-T11 — Repeated openings

- [x] No two passages open with the same five words. Byblos, Hattusa, Kadesh,
      Knossos, Mycenae, Pylos and Rhodes each open on their own room, object and stake;
      `prose:lint` treats a repeated opening as an error and
      `tools/prose-lint.test.ts` holds a duplicated opening as a fixture.

## Acceptance

- [x] The opening can be described in three sentences: a trader wants a market for two
      jars of oil and a name; the gate shuts at dark; the hill, the price or the aim decides
      what the first day is for.
- [x] Ugarit, Cyprus and Emar each have at least one person whose life continues without
      the player (Amnit's ledger, Kinyras's share, Bēlessunu's count) and one thing that can
      only be learned there (the Ugarit archive, the Cypriot copper scale, the Emar court).
- [x] A player can name one choice, one person and one changed place after the act.
- [x] `pnpm story:check`, `pnpm story:audit` and `pnpm prose:lint` pass; `prose:lint`
      reports no errors and no warnings, and a duplicated opening fails it.

## The gate

`story:audit` fails Act I on:

- template markers, stock outcome tails, build talk, and any British spelling in
  player-facing copy;
- the same long beat pasted into two entities;
- a dialogue node no start, entry, counsel option or event can reach, an arrow to a
  missing node, or a dead end that is not an ending;
- a journal entry no scene writes;
- a place or people codex shown before its unlocking fact is taught;
- an Act I place with fewer than three people, no arc, no errand, no journal entry, no
  place codex, no rumor, fewer than two ambient observations or no event;
- an Act I contract no scene offers;
- a cast want with no stake, a cast member with no fear or a missing scene;
- a destination scene over 1,200 words, a codex over 400, more than 12 cast, more than
  seven choices in a node or an 80-character choice label.

`prose:lint` separately fails two passages that open with the same five words. That is an
error, not a warning, and the seven expansion first meetings were rewritten against it.
