# ADR-0094 — A main thread carries each act

**Status:** Accepted · 2026-12-12
**Supersedes:** nothing. **Extends:** ADR-0053 (an act ends, and the next act begins from
how it ended).

## Context

Act I was authored as one offer after another (`docs/design/act-one-dossier.md`), and the
M9 Gate C exit asks for "a persona run that completes Act I **without the main mystery**"
(`docs/milestones/M9-M19-production-waves.md`). Both were deliberate. Together they produce
an act in which every thread is a peer, no thread is the reason to travel, and the act ends
on the first arrival at Mycenae.

The shipped curtain is an invented question at a documented gate. It sets
`act1.ending.people` or `act1.ending.road`, writes one journal entry, and nothing reads
either flag (`content/terminals.json`; `grep -rn "act1.ending" src content docs tools`).
A player who has played the act has not decided anything the world notices. The branch
sweep recorded the copy defect at that choice as C53; the structural defect is this one.

The spec asks for a web, not a chain: §6.1, "the main narrative is not a linear sequence of
mandatory missions". It also asks for a spine: §6.2, "the protagonist's unusual names and
apparent history become a recurring mystery". A single mandatory mission line would satisfy
neither. One thread that every region touches, and that ends on an event, satisfies both.

## Decision

Every act has exactly **one main thread**. It is a web of five to seven beats spread across
the act's regions, each beat playable in more than one order and more than one way, ending
on one authored **climax** that is the act's last mandatory scene.

- The climax writes the act gate flags (`main.actN.*`). Nothing else writes them.
- The next act opens by reading those flags. An act that does not read them has not begun.
- The main thread is about the protagonist: it answers one rung of the mystery ladder, and
  it shows one mechanism by which empires rise and fall.
- **Every ending gives something and takes something a player can name.** A gate that leaves
  the traveller where they started has no weight. What is taken is a person, a home or a bond,
  never a figure in a book.
- **The gate offers three answers, not two.** Take the name, refuse it, or say nothing and let
  someone else answer. The third is the coward's road and it must take the most, because a
  player who will not choose has still chosen. It is allowed to give nothing at all.
- **No gate blocks travel.** Act II is a travelling act. A gate changes the name the traveller
  travels under, never whether they can go: taking the dead son's name sends the traveller
  south on the household's business, with his name on the ship's list and a return expected.
- **Every act carries a hint of the divine, and never confirms it.** A wish is spoken aloud,
  the traveller arrives, and a plain reading stands beside the other one (`02-protagonist.md`
  §2 rules 1 and 5). Belief is a request, so a hint asks something of the traveller.
- **The unit of story is a relationship.** Each act builds one bond on screen, tests it with
  real pressure, and makes the climax break it or save it. The aftermath is authored and
  returns later. An act ends in tragedy, triumph, liberation or catharsis, and the milestone
  says which.
- **The acts escalate.** Act I is one household and one lie. Act II puts a load of tin in the
  traveller's hands and three courts in their way: work done for a court raises regard, regard
  earns an audience, and the delivery decides which court calls the traveller a friend. Act III
  breaks the world those courts held. Trade and travel move the traveller; they are not the
  subject.
- **An audience is earned by service.** No gift or arrival opens a throne room. A court's own
  people speak for the traveller first, and the delivery is the proof.
- **Each court asks for a different kind of person.** Egypt rewards the just, Assyria the
  loyal, Babylon the knowing, and the three keep different gates. The act gives the traveller
  a year — the tin is due before the army musters in the second spring — so there is time to
  wander and time to serve two courts, and not enough to serve all three.
- **The war is a real war, and only two courts fight it.** The Babylonian war of
  Adad-šuma-uṣur against Assyria, c. 1210–1200 BCE, is `documented`. Egypt is not a
  belligerent and had no border with Assyria, so Egypt's ending is staying out, not marching.
  The tin is the traveller's way into the war, never its cause; the dossier states that
  plainly.
- **The war's ending is fixed; standing is the variable.** Babylon takes its city back and
  Assyria's hold breaks whichever court receives the tin. The delivery gates carry faction
  regard into Act III, not a changed history. This is the rule that keeps the game from
  promising the player power over a past that did not happen.
- Side threads may change what the climax asks, the people in the room, and what the ending
  takes. They may not change whether the climax happens.
- The act's existing endings become the traveller's **posture** after the decision, not the
  decision itself.

The thread sizes, the rules and the per-act table are canon in
`docs/design/threads-and-climaxes.md`.

## Alternatives

- **Keep the act episodic.** Cheapest, and it is what shipped. It leaves the act with no
  answer to "what was that about", and it leaves the next act nothing to read.
- **One mandatory mission chain.** Rejected: spec §6.1, and it turns a travel game into a
  quest log. The main thread is a set of situations in any order, not a sequence of tasks.
- **Make one existing arc the main thread.** Rejected: an arc belongs to a character, ends
  with or without the player, and cannot carry an act gate (`03-acts.md` §3).
- **Gate the act on a score or a ledger.** Rejected: `03-acts.md` §3, an ending is chosen by
  what the traveller did.

## Consequences

- Act I is reopened as **M9j** (`docs/milestones/M9j-act-one-main-thread.md`). The shipped
  curtain is kept and re-framed as the climax's last line; the name decision is added
  before it.
- **Rewritten three times in one day, after review.** Draft one was a sealed grain record:
  the player audited a tally. Draft two made the stake a workshop struck from a roll: still a
  line in a book. Draft three moved the stake to a house taken from a woman, but kept a palace
  and its arithmetic. The final draft, **A Borrowed Name**, throws the mechanism out: a dying
  man asks a stranger to take his bag home, and his household asks the stranger to be him.
  The tests applied: the loss must be a person, a home or a bond a player can name; no scene
  may need a rule explained before it lands; and every offer must be caused by something the
  player just did.
- The M9 Gate C exit sentence "completes Act I without the main mystery" is revised. The
  mystery is no longer optional to the main line; it is optional to the side threads.
- `M10-T00` reads `main.act1.*` and opens Egypt on its consequence.
- Every later act milestone must answer the five questions in
  `threads-and-climaxes.md` §7 before it authors content.
- The household, the betrothal and the naming in the yard need dossier entries with sources
  before content (AGENTS.md rule 7). The dying man's errand and the borrowed name are
  `fictional`. No dated event, battle or king enters 1230 BCE on the strength of this ADR.
- What it asks: a rework of the curtain scene and one new gate family. No new mechanic, no
  new screen, no new save field. The bag is a pass, which already exists.
