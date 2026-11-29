# ADR-0026 — Factions are authored institutions, and their obligations are not personal promises

**Status:** Accepted · **Date:** 2026-11-29 · **Milestone:** M7-T01

## Context

The slice already had two factions with a name, a type, interests and a description, plus
five player-facing faction dimensions: trust, favour, obligation, standing and suspicion.
That was enough for a palace and a merchant web to react to the traveller, but not enough
to model an institution: who belongs to it, what it owns, who decides, what it is trying to
do, which houses inside it disagree, or what it owes another institution.

Personal promises were built for a different job (M6-T03). A promise names one character,
one direction (`player` or `character`) and an optional due day. It is the right shape for
Sibtu's five shekels, Amnit's witness and Shipti's brother. It is the wrong shape for a
palace owing a merchant house a favour, or a temple owing a harbour office grain: neither
side is the traveller, and the obligation may outlive any one character.

Treating those as the same record would either force every institutional obligation into a
character's ledger or silently change the meaning of existing promises.

## Decision

1. **Factions are authored definitions.** `FactionDef` names its ideology, goals,
   resources, hierarchy, members, territory, symbols, rituals, parent and internal
   currents, authored relationships, conflicts and phase states. References point at
   existing characters, destinations, factions and phases; text is not copied into a
   second entity.
2. **Currents and sub-factions are explicit.** A faction may name `currents`, and each
   current is a faction whose `parent` is the containing faction. Both directions must
   agree; parent chains may not cycle.
3. **Institutional obligations are separate records.** `narrative.obligations` stores a
   debtor and creditor that may each be a faction or a character. It records a kind,
   text, opened day, optional due day and status. It does not replace
   `narrative.promises`; existing promises keep their M6 semantics and UI.
4. **Conflicts are authored, never automatic.** A conflict names another faction and one
   of that faction's goals. The model may report it; no rule starts a war, changes
   standing, moves a character or resolves a dispute by itself.
5. **Initial obligations are authored data, seeded once.** A faction may declare an
   obligation in its definition; new games turn that declaration into a runtime record.
   The declaration is not a second live ledger.
6. **Save v10 adds an empty obligation list.** Existing personal promises are untouched.
   A v9 save opens with no institutional obligations, which is the only claim the old data
   supports.

## Alternatives considered

- **Reuse `PromiseSchema` for factions.** Rejected: it names one character as creditor and
  the player or that character as debtor. Generalising it would break the existing reads,
  effects and migration guarantees.
- **Put obligations only on `FactionDef`.** Rejected: an authored declaration cannot show
  settlement, breach or a due day changing over time.
- **Resolve conflicts by comparing goal text.** Rejected: prose is not a rule, and a
  faction's goals can change without declaring war.
- **Create every current as a top-level faction with no parent.** Rejected: the model would
  lose the fact that the current sits inside a larger institution.

## Consequences

- Faction content can remain minimal until M7-T09 ports the slice; a full definition is
  validated and exercised by tests now.
- `expireObligations` runs on time advance beside `expirePromises`; institutional
  obligations expire on their own ledger and emit their own events.
- M7-T02 can use institutional obligations for permissions and checkpoints without
  rewriting personal promises. M7-T06 can attach contracts to the same records.
- A future UI can read faction currents and conflicts without treating either as a war
  score.
