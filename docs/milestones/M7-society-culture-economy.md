# M7 — Society, culture, and economy at scale

**Status:** Next — unblocked (Gate A, M4b, M5 and M6 closed) · **Depends on:** M5–M6 · **Architecture:** `SCALING.md` §3
**Goal:** regions differ institutionally and culturally, and trade reacts to politics and
history through authored rules — without an economic simulation.

## Non-goals

- Full economic or political simulation.
- Procedural cultures, languages, or pantheons.
- New regions.

## Tasks

### M7-T01 — Factions and obligations

- [x] `FactionDef`: type, ideology, interests, goals, resources, hierarchy, territory,
      members, symbols, rituals, parent faction, phase state.
- [x] Internal currents and sub-factions; no faction is a monolith.
- [x] Relationship fields: trust, favor, obligation, standing, suspicion.
- [x] Obligations between factions and between factions and characters.
- [x] Conflicts with authored goals; no automatic war resolution.
- [x] Tests: obligation creation/expiry, relationship changes, nested factions, currents.

### M7-T02 — Political consequences

Split into two sessions the way M4b and M4c were, because the model and the slice content
are separate passes.

#### M7-T02a — Passes, gates and access (engine model)

- [x] `narrative.passes`: a right with an issuer, a grant day and a revocation; save v11.
- [x] `gates` inline on places and routes: one condition, one refusal sentence, an optional
      action and an optional toll fee.
- [x] Conditions `hasPass`, `obligationOpen`, `reputationBand`; effects `grantPass`,
      `revokePass`, `openObligation`, `settleObligation`, `reputation`.
- [x] A toll is charged once at departure with the fare and reported as `TollPaid`.
- [x] A shut gate filters the action it closes and explains itself; it changes no state.
- [x] Tests: a favour opens one route and closes another, a letter opens a checkpoint, local
      reputation apart from faction standing, v10 → v11 migration.

#### M7-T02b — Political consequences in the slice

- [x] Access gates: the palace audience, a market the palace can shut, the harbour toll, the
      inn's lodging, the crossing checkpoint.
- [x] The palace letter becomes a pass; burning it leaves the traveller without one.
- [x] One authored conflicting-loyalty event, scheduled by the palace errand, raising
      suspicion on both houses and resolving nothing.
- [x] Local reputation set by two existing outcomes, apart from palace standing.
- [x] Tests: the crossing holds a watched traveller and opens on the letter; the market
      shuts; the inn asks to be able to name you; the loyalty event resolves nothing.

### M7-T03 — Culture, religion, and cultural works

- [ ] `CultureDef`: naming, address, kinship, hospitality, taboos, purity, festivals,
      dress, food, body language, law, material culture, currency conventions.
- [ ] Architecture, art, literature, music, and religion are referenced shared entities,
      not strings copied into every city.
- [ ] `ReligionDef` / `CultDef`: powers, practices, festivals, sacred places, clergy,
      texts, taboos, secrecy, internal disagreement.
- [ ] `CulturalWorkDef`: song, poem, inscription, myth, motif, performance; variants,
      language, knowledge, performance context.
- [ ] No universal pantheon; similar domains across cultures are not the same being.
- [ ] Regions may contain multiple cultures; destinations reference local variants.
- [ ] Dialogue and events can require cultural knowledge or respect.
- [ ] Validation: every named character's name fits their culture's convention or is
      marked as an exception with a reason.
- [ ] Tests: address form selection, taboo violations, hospitality outcomes, local
      variant composition, cult knowledge, work variants.

### M7-T04 — Languages, scripts, and interpreters

- [ ] `LanguageDef`: family, script, related languages, mutual intelligibility matrix,
      trade-language role.
- [ ] Five tiers and XP thresholds per language.
- [ ] Comprehension of related languages at reduced tier.
- [ ] Interpreter characters with fees, loyalties, omissions, availability.
- [ ] Language learning paths: exposure, tutor, documents, ritual, work.
- [ ] Tests: tier transitions, mutual intelligibility, interpreter mediated dialogue.

### M7-T05 — Goods and regional economies

- [ ] Goods taxonomy with categories, substitutes, weight, fragility, perishability.
- [ ] `CurrencyDef`: units, bases, local acceptance, and exchange conventions. No coinage
      unless the period and place support it.
- [ ] Regional production and consumption profiles with authored bands.
- [ ] Availability by phase, faction control, and local events.
- [ ] Price modifiers stack in a fixed order; no unbounded arbitrage in persona runs.
- [ ] Tests: price bands across seeds, substitution, scarcity and glut.

### M7-T06 — Contracts and commercial relationships

- [ ] Contract templates: delivery, procurement, escort, letter, find buyer.
- [ ] Contracts tied to characters and factions, with deadlines and failure states.
- [ ] Reputation and language affect terms and transparency.
- [ ] Contracts create story hooks and follow-ups, not fetch loops.
- [ ] Tests: completion, breach, deadline, relationship consequences.

### M7-T07 — Transport and scheduled services

- [ ] Ships and caravans with departure dates, capacity, cost, reliability, owners.
- [ ] Booking, waiting, missing departure, partial cargo.
- [ ] Region-appropriate modes only; no universal vehicle.
- [ ] Transport upgrades authored by route and period.
- [ ] Tests: schedule determinism, capacity, cancellation, delay propagation.

### M7-T08 — Hospitality, lodging, and local law

- [ ] Hospitality customs by culture; obligations incurred.
- [ ] Paid lodging vs host household; quality and safety differences.
- [ ] Local law and customs affecting behavior, fines, disputes.
- [ ] Tests: accepting hospitality creates an obligation; law violation consequences.

### M7-T09 — Port the slice and prove generality

- [ ] Re-express Ugarit's palace/harbor faction, Akkadian learning, and market on the
      general model.
- [ ] Add a synthetic second region with a different culture, language family, and
      faction structure using content only.
- [ ] Scenario proves the synthetic region needs no engine changes.
- [ ] Update slice docs and content IDs where needed, with migrations.

### M7-T10 — Validators and balance v1

- [ ] Culture/language/faction/economy validators.
- [ ] Balance report: price bands, route costs, language pacing, contract profitability.
- [ ] Document thresholds and tune the slice against them.
- [ ] Update `STATUS`, `WORKLOG`, docs.

## Demo script

Play the slice with the general systems: language changes a negotiation, a palace favor
opens a checkpoint, a merchant house contract conflicts with a harbor official, and a
synthetic second region demonstrates a different culture and language without new code.

## Exit criteria

- Slice systems are general, not special-cased.
- A second synthetic region works with content only.
- Price and language pacing within documented bands.
- No new engine dependency added.

## Sequencing for T03–T10

The order matters because T09 rewrites the slice's IDs.

1. **T03 Culture, religion, works** — two sessions: the models, then Levant content.
   Address forms and taboos use the existing five language tiers, so this does not wait
   for T04.
2. **T04 Languages** — families, scripts, per-language thresholds, mutual intelligibility,
   interpreters and fees, learning paths. Uses T03's register and address vocabulary.
3. **T05 Goods and regional economies** — two sessions: the taxonomy and `CurrencyDef`,
   then the regional bands and the fixed order in which modifiers stack.
4. **T06 Contracts** — templates on T01 obligations, priced in T05 currency, letters as T02
   passes, with completion, breach and deadline consequences.
5. **T07 Transport** — departures, capacity, reliability and owners, on the existing route
   quotes and T06 contracts.
6. **T08 Hospitality and local law** — T03 customs plus T01 obligations; law outcomes are
   authored events, not a meter.
7. **T09 Port the slice** — `ObjectDef` lands here, flags become objects, Ugarit is
   re-expressed on the general model, and a synthetic second region proves content-only
   generality. Depends on T03–T08 so that IDs settle first.
8. **T10 Validators and balance** — culture, language and economy validators, the price,
   language and contract bands, and tuning against them. Last.

T05's currency work is not independent of T04: price transparency reads language tiers
today, so keep the order. Each task still gets its own plan and its own commit.
