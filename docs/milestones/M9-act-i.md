# M9 — Act I: The Connected World

**Wave 2 · In progress · follows M8b · Depends on:** M8b (automated pass complete; human
sign-off deferred) and the M8c foundation pass
**Architecture:** `docs/design/ways-through.md`, ADR-0040, ADR-0041, ADR-0044,
`docs/DATA_MODEL.md`, `docs/TOOLING.md`

**Goal:** make the opening region a real act: a connected Eastern Mediterranean with
visible tensions, before the collapse. The roads must open first. A traveller should be
able to leave Ugarit, cross Cyprus, reach the Levantine coast, and continue to the Aegean
without the main mystery and without a new travel system.

This milestone is a planning gate and a build sequence. It does not authorize region
content before that region's dossier and phase table exist and are approved.

## Non-goals

- No new combat screen, tactical layer, stat block, open-world simulation or live AI story.
- No second inventory, route meter, reputation score, or per-region subsystem.
- No new travel mechanic where routes, services, gates, bookings, conditions and scenes
  already express the shape.
- No invented dates, names or place details. Research enters through dossiers and the
  phase table, with provenance.
- No new currency and no loans/temple-depository work; that remains the parked follow-up.

## Destination slate (9 primary, 8–10 allowed)

The slate is a scope ceiling, not canon. Each entry still needs a dossier and a phase
table before any content is authored.

1. **Ugarit (expanded inland ties)** — the existing home port, now a gateway.
2. **Cyprus (Enkomi or Kition)** — the existing crossing's eastern anchor.
3. **Byblos** — the Levantine coast south of Ugarit.
4. **A Canaanite inland town** — one researched inland node, not a generic stand-in.
5. **Hattusa** — the Hittite court and Anatolian overland power.
6. **A Rhodes or coastal Anatolian stop** — the sea-road hinge.
7. **Knossos or Chania** — the Aegean/Cretan anchor.
8. **Pylos or Tiryns** — a Mycenaean palace.
9. **Mycenae** — the Aegean court and the far end of the chain.

The exact choice inside each paired candidate is decided by the T01 research gate. The
slate must stay between eight and ten destinations; adding one requires a written cut or
budget reason here.

## Common deliverables (all sixteen, per region)

`pnpm region:status` reports these read-only. A deliverable the tool cannot see is
reported missing, never assumed.

| # | Deliverable | M9 requirement |
|---:|---|---|
| 1 | Pack | manifest, dependencies, region and destination entities |
| 2 | Dossiers | one per destination, ten sections, evidence ledger, bibliography |
| 3 | Phase table | start state through the region's end state, with dates and sources |
| 4 | World-event hooks | what enters, when, and how it is felt locally |
| 5 | Destinations | 4–6 activities per phase in which each exists |
| 6 | Cast | 4–6 major, 10–15 recurring, 20–40 local; briefs and itineraries |
| 7 | Arcs | one per major character, with resolution and failure |
| 8 | Languages | families, scripts, tiers, learning paths, interpreters, intelligibility |
| 9 | Factions | institutions, interests, obligations, conflicts, control |
| 10 | Economy | goods, production/consumption, price bands, contracts |
| 11 | Routes | regional network plus joints; requirements, services and gates |
| 12 | Storylets | arrival, market, road/harbour, temple and evening pools |
| 13 | Knowledge plan | what can be learned, from whom, and how it distorts |
| 14 | Scenarios and coverage | one scenario per major arc; coverage clean |
| 15 | Historical review | provenance and reviewer recorded |
| 16 | Situations | at least one per major arc; two or three routes; one non-violent |

## Tasks

### M9-T01 — Research gate, destination slate and phase table

**No destination content may be authored before this task is complete.**

- [ ] Choose the final 8–10 destination slate from the candidates above and record the
      exact site for each paired choice.
- [ ] Write one dossier per destination using `docs/templates/destination-dossier.md`,
      with all ten sections, the evidence ledger and bibliography.
- [ ] Write the region phase table using `docs/templates/region-timeline.md`: opening
      state through end state, with dates, sources and uncertainty.
- [ ] Record the historical reviewer and unresolved claims.
- [ ] Run `pnpm canon:check` and `pnpm timeline:validate` on the authored research data.

**Acceptance:** every destination has an approved dossier and every phase has a sourced
date; no content file was authored in this task.

### M9-T02 — The road opening and travel spine

- [ ] Define the full chain from Ugarit to the Aegean: Levantine coast, Cyprus crossroads,
      Anatolian overland, and Aegean sea lanes.
- [ ] Author routes with existing `route` fields: endpoints, mode, days, fare, gates,
      requirements and authored refusal text.
- [ ] Use `services` for scheduled sailings and caravans; derive next departure, do not add
      a clock or a stored timetable.
- [ ] Ensure every leg has a return path or an authored one-way consequence.
- [ ] Prove the chain with one scenario that reaches the far end without the main mystery.
- [ ] Reuse the M8b situation pattern for any confrontation on the road; no parallel system.

**Acceptance:** a persona can travel Ugarit → Cyprus → Levant → Anatolia → Aegean, with
bookings, fares, gates and at least one road situation; `coverage:reach` reports no new
untried answer in the chain.

### M9-T03 — Destinations, packs and activities

- [ ] Create the region pack and manifest only after T01 approval.
- [ ] Author 4–6 destinations' activities for every phase in which they exist.
- [ ] Keep each destination's activity set and opening state in authored JSON.
- [ ] Validate pack references, destination entities and manifest dependencies.

**Acceptance:** `pnpm content:lint`, `pnpm ambient:check` and `pnpm region:status` are clean
for the new region; no bespoke logic lives in content.

### M9-T04 — Cast, arcs and situations

- [ ] Author 4–6 major, 10–15 recurring and 20–40 local characters with briefs and
      itineraries.
- [ ] Give each major character an arc with a reachable resolution and failure.
- [ ] Give each major arc at least one situation with two or three routes and one
      non-violent route, using existing means and consequences.
- [ ] Keep every situation deferrable or explicitly time-critical with a stated cost.
- [ ] Add one authored confrontation on the travel chain and one deferrable court/merchant
      situation.

**Acceptance:** `pnpm narrative:check`, `pnpm model:check` and `pnpm coverage` are clean;
every major situation is inspectable in the studio and has no all-six route dump.

### M9-T05 — Languages, factions, economy and knowledge

- [ ] Add the language families and scripts required by the slate, with learning paths,
      interpreters and intelligibility.
- [ ] Author palace, temple, merchant, harbour and craft institutions with interests,
      obligations and conflicts.
- [ ] Author regional goods, production/consumption and price bands; keep one silver ledger.
- [ ] Write the knowledge plan: what is learned, from whom, and how it distorts.
- [ ] Ensure every player-facing view reads knowledge, never world truth.

**Acceptance:** `pnpm narrative:check`, `pnpm economy:audit`, `pnpm canon:check` and the
knowledge checks are clean; no new currency or second inventory exists.

### M9-T06 — Storylets, scenarios and coverage

- [ ] Author arrival, market, road/harbour, temple and evening storylet pools per
      destination.
- [ ] Add one scenario per major arc, including the far-end travel and the regional arc's
      three outcomes.
- [ ] Replay every new route and situation; add scenarios for refusal, deferral and return.
- [ ] Bring `coverage:choices` to no untried answer that is not explicitly baselined with a
      concrete reason.

**Acceptance:** every major arc has a played scenario; `pnpm coverage:reach -- --list`
accounts for every untried answer; the regional arc has three reachable outcomes.

### M9-T07 — Historical review and provenance

- [ ] Tag every historically significant claim with its status and source.
- [ ] Record the reviewer and the unresolved claims in the dossier evidence ledgers.
- [ ] Run `pnpm canon:check` and `pnpm content:lint` after the review.

**Acceptance:** no unsourced historical claim ships; the review is recorded, not implied.

### M9-T08 — Consolidated human playtest and Gate C

- [ ] After the roads are playable, run **one** human session covering:
      the three Cyprus collection routes, one walk-away and return, the force beat
      (deferred M8b-T06), and the Act I travel chain.
- [ ] Judge whether each situation route names its means and cost and whether every return
      address is plain.
- [ ] Judge whether the road teaches the network without the main mystery.
- [ ] Record the session under `docs/playtests/` and tick `M8b-T06` and this task.

**Acceptance:** the consolidated session is recorded; M8b-T06's prose sign-off is closed or
its defects are fixed and rechecked.

## Gate C exit criteria

- 8–10 destinations, each with an approved dossier and phase table.
- Two language families, with learning paths and interpreters.
- One regional arc with three outcomes.
- A full travel chain from Ugarit to the Aegean.
- A persona run completes Act I without the main mystery.
- At least one confrontation and one deferrable situation are playable.
- Each major situation has a non-violent route.
- `pnpm check` is green and no new untried answer is unaccounted for.
- The consolidated human playtest is recorded.

## Demo script

Open the travel chain in the studio, then run one persona from Ugarit to the Aegean. Show
the booked legs, one gate, one road situation and the regional arc's outcome. Show the
deferred Cyprus collection return in the same session, so the M8b sign-off and Act I travel
are judged together.

## Parked

- **Loans and temple depositories** — proposal only, outside Gate C, waiting on an explicit
  decision and a separate ADR. See `docs/design/loans-and-temple-depositories.md`.
- **Full-set playtest-review legacy debt** — the no-argument replay reports old scenario
  failures. Keep the helper persona's two-warning result as the release gate until the
  stale scenarios are repaired or retired.
