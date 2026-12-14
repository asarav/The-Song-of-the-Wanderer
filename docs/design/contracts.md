---
status: canon
---

# Contracts of the slice

**Status:** authored for M7-T06c; T12a adds the first stake · **Scope:** Ugarit and Cyprus only

Six contracts make the ledger playable with people and goods already in the slice.
They do not add a character, a region or a historical claim. Amnit and Ada are invented;
the palace's interest in grain and the merchant house's interest in copper are plausible
for Late Bronze Age Ugarit and are marked `fictional` in the JSON.

## The six

| Contract                    | Kind        | Issuer             | What is carried          | Where it ends              |
| --------------------------- | ----------- | ------------------ | ------------------------ | -------------------------- |
| Two measures for the palace | delivery    | Amnit              | 2 grain                  | Hannu at the Ugarit gate   |
| A measure in the winter lot | delivery    | Amnit              | 1 grain                  | Amnit at the Ugarit market |
| Two ingots for the smith    | procurement | Ada                | 2 tin                    | Ada's smithy in Cyprus     |
| See Sibtu to the island     | escort      | the merchant house | Sibtu herself            | the Cypriot harbour        |
| A letter for Shipti         | letter      | Hannu              | the palace's sealed pass | Shipti's inn in Cyprus     |
| Find the yard a buyer       | find-buyer  | Kinyras            | 2 copper                 | Ada's smithy in Cyprus     |
| See Nebet home              | escort      | Amnit              | Nebet                    | the Byblos stair           |
| See the officer back        | escort      | Abiram             | Teshub-milku             | his ford at Kadesh         |
| See the pilot home          | escort      | Ahat-milku         | Tiwata                   | the Carchemish landing     |

## What each kind asks

The registry refuses a goal that omits a field its kind requires, or names a goods item,
destination, character or pass the pack does not know. The goal checks the traveller's
location and what they carry; the authored turn-in is what puts the recipient in front of
them.

| Kind        | Goal fields                           | Handed in when                              | What the engine does                                                |
| ----------- | ------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------- |
| delivery    | `goods[]`, `destination`, `recipient` | At the destination with the ordinary goods  | Consumes the goods, pays the snapshotted reward                     |
| procurement | `goods[]`, `destination`, `recipient` | At the destination with the ordinary goods  | Consumes the goods, pays the snapshotted reward                     |
| escort      | `character`, `destination`            | At the destination with the character alive | Moves the character to the destination, pays the reward             |
| letter      | `pass`, `recipient`, `destination`    | At the destination with the pass unrevoked  | Revokes the pass, pays the reward                                   |
| find-buyer  | `goods[]`, `buyer`, `destination`     | At the destination with the ordinary goods  | Consumes the goods, pays the reward; the sale is the authored scene |

Delivery and procurement share a goal shape because both are goods carried to a person;
the authored contract carries the social difference. Protected cargo never counts as goods
for a contract, and a hand-in consumes only ordinary cargo.

## Terms and deadlines

Each definition carries ordered terms: an optional `when` condition, a non-negative
`reward`, a `deadlineDays` from 1 to 365, and an optional non-negative `penalty`. The first
term whose condition holds is the one signed; the last term must be unconditional, so a
contract always has a fallback. In the slice only two terms use a condition: the grain
contract pays more once Ugarit's `reputationBand` is `noted`, and the tin contract pays
more at Cypriot `conversational`.

Acceptance snapshots the reward, penalty and deadline into the contract record. The due day
is `acceptedDay + deadlineDays`; later reputation or language changes cannot alter a signed
deal. There is one record per definition. A definition may carry `repeatable: true`, and
then acceptance clears the closed row first, so the job can be signed again and the ledger
keeps one row for it (ADR-0103). An open record is never cleared.

The three land escorts are repeatable work: Nebet on the coast road, Teshub-milku on the
cedar road and Tiwata on the northern road. Each is a person with an errand that comes
round with the season. Failing one charges the forfeit and sets the traveller to `missing`
rather than returning them home, so the destination has no one to meet; the next
acceptance is the search that finds them again.

A contract is `open` until it is completed, failed at its deadline, or abandoned. Expiry
runs when time advances past the due day: the penalty is charged once, clamped at zero, and
the authored `onFail` effects run once. Abandonment charges the same penalty and applies
the same `onFail` once. Completion pays the reward once, applies `onComplete`, and closes
the record; a completed or failed contract is never paid or penalised again.

Escorting Sibtu marks her `travelling` when the contract is accepted, puts her in Cyprus on
completion, and returns her to Ugarit through `onFail`. The offer in Amnit's Ugarit
dialogue closes once any record exists for the contract, so a finished or failed crossing
cannot be offered twice; the Cypriot turn-in opens only while the record is open and Sibtu
is alive, and the engine moves her when it pays rather than a second authored effect. A
letter is a pass, not an object:
acceptance grants `pass.ugarit.shipti-letter`, delivery revokes it in Shipti's hand, and
failure revokes it through `onFail`. Neither has a follower or object system behind it; no
companion system exists in the milestone, and letters remain passes. T07 adds schedules,
not companions.

## Offers, turn-ins and the record

There are no contract commands. `acceptContract`, `completeContract` and `abandonContract`
are authored effects, and every offer or turn-in is a dialogue choice gated by
`contractStatus` (open, completed, failed or abandoned). The turn-in also checks location,
goods or pass in its own conditions, so the scene and the engine agree. Completion still
verifies the goal in the engine, so a broken gate cannot pay a contract twice or from the
wrong place.

The Status screen lists active contracts before closed ones, marks an active contract
overdue once its due day has passed, and shows completed and failed rows with their closed
day. A penalty is only legible when the destination's speech is at least conversational;
otherwise the clause says it cannot be read. The same sentence (`forfeitLine` in
`src/engine/views/contracts.ts`) sits on the answer that offers the contract and on the
Record, so the offer names the forfeit before the player decides and the two cannot
disagree.

Save v14 added `narrative.contracts`. A v13 save has no contract history and opens with an
empty ledger; the migration claims nothing more.

## The merchant and the palace

The palace wants grain kept in the city against a bad year; the merchant house wants it
moving through the harbour while the price is high. Neither is a villain. Amnit will not
speak against the palace at her own scale, and Hannu will not say the house is wrong. The
traveller carries the same two measures through both claims.

The grain contract pays a little more once Ugarit has noticed the traveller
(`reputationBand`), and the tin contract pays more to a speaker of Cypriot. Those are the
two authored term variants; every other contract has one unconditional term. A signed
contract keeps the reward and deadline it was signed with.

## The first stake

**A measure in the winter lot** is T12a's small stake. It is a sixth contract on the
existing ledger, not a new one. Amnit will not write a stranger into the tally for nothing:
the traveller can put in three shekels, put a name on the tally, or read the measure before
signing. The offer stays open until the fifth day; stepping back closes the conversation,
not the offer, because no contract record exists yet. Accepting writes a five-day contract
for one measure at Amnit's scale. Completion pays the return and warms her; expiry records
the late measure and cools her. The stake therefore has one due day, one authored
resolution, and consequences in money, goods, the contract record, relationship and journal.

## What the contracts deliberately are not

- No transport contract: T07b's scheduled services are route data, not a contract term,
  carrier relationship or second ledger.
- No follower system: Sibtu is marked `travelling` on acceptance, moved to Cyprus on
  completion and returned home on failure. T07 adds schedules, not companions.
- No retainer system: T12b's Ilu-habdu is a named guide with an ordinary promise for a
  wage and one authored patrol edge. He is not a contract, a follower field or a retinue
  ledger.
- No sale tracking: the tin and copper turn-ins are authored at Ada's bench, not observed
  from the market ledger.
- No profitability tuning: T10 measures the terms; this milestone only makes them honest.

## Follow-up

Accepting the grain contract schedules one local event in Ugarit: a merchant's word about
who the grain is really for. It is a storylet, not a second contract, and it does not move
the palace's standing by itself.
