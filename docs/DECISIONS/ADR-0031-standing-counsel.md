# ADR-0031 — Standing counsel: help given by a person, not a button

**Status:** Accepted · **Date:** 2026-11-29 · **Milestone:** M7 (pre-T04 legibility)

## Context

The slice can dead-end a player who has missed a line. The palace gate says the scribe
"asks you to come back when the palace has heard of you" and does not say who can say a
name; the inn keeps its rooms for someone Shipti can name; a debt sits on the Status
screen as a band with no one to ask about it. Every one of these facts exists in content,
but only in the gate note or the promise row — not in anyone's mouth.

The obvious fixes were all wrong. A hint button is a help screen wearing a coat. A quest
log states the plan and makes the world a checklist. A hint counter, timer or escalation
would be exactly the repetition and hand-holding the spec rules out, and would sit next to
a god-favour meter the spec forbids (§13.5). What the game already has is people, and a
player who is stuck is a player whose character does not know whom to ask.

## Decision

1. **Counsel is dialogue, authored per speaker.** `DialogueDef.counsel` names one option
   (`ask`), the node it opens (`node`), and the stuck points this person can speak to
   (`node`), and each answer node declares the gate or promise it resolves (`resolves`).
   The advice itself is ordinary dialogue nodes and choices using the existing condition
   DSL; no new effect, no new state, no save change.
2. **The engine offers the option; content does not repeat it.** `deriveScene` appends one
   choice at the conversation's opening beats, and `resolveChoice` resolves its
   one-past-the-end index to `counsel.node`. Authored choice indices are untouched, so
   scenarios and cards keep addressing what they always addressed.
3. **No cost, no flag, no decay.** The option is present on every visit. Asking is not a
   resource; a player who is lost twice gets the same help twice.
4. **Advice cannot be progress.** Under the counsel node, answers may carry only
   `relationship` and `knowledge`. `model:check` refuses anything that would move money,
   goods, flags, journal entries, promises, passes or time. Counsel says where the hinge is
   and does not turn it.
5. **Coverage is read off the graph, not off a list.** Every authored gate (on a place or a
   route) and every authored promise must be declared by an answer node under some speaker's
   advice hub. The declaration lives on the node, in `resolves`, beside the prose that
   answers it; there is no parallel array to maintain. `model:check` walks the hub and counts
   a thread only when a reachable node names it; it refuses a `resolves` on the hub itself, a
   `resolves` on a node of the conversation's ordinary opening, a `resolves` the hub cannot
   reach, two nodes claiming one thread, and a `resolves` naming something no authored gate
   or promise defines. A gate or promise nobody names is a build error, and so is counsel
   from someone the thread does not concern (cast where a gate applies; the character a
   promise belongs to).
   Two earlier versions of this rule were hollow: a list of ids, then a list of
   `{ thread, node }` pairs. Both accepted a thread whose "answer" node existed but did not
   claim it, so a speaker could cover the palace gate with an unrelated hub answer. Reading
   the declaration off the node removes the parallel source of truth — the graph now says
   what it resolves, and deleting the answer un-covers the thread.
   What this still cannot check: whether the prose actually answers that thread. Pointing a
   `resolves` at an on-topic-sounding node that talks about something else passes. That is
   review's job, and the check is deliberately not pretending otherwise.
6. **Topics match the trouble.** Each question is gated by ordinary conditions
   (`promiseOpen`, faction standing, a pass) and hidden when it does not apply; one
   general "where does a stranger begin" answer stays open for the player who is lost
   before they have taken anything on.

## Consequences

- Six counsel graphs cover five reachable people and all five gates and three promises in
  the slice; each is written in that speaker's voice and reads as conversation, not help
  copy.
- A future region must write counsel for its own gates and promises or the gate fails,
  which keeps the help surface honest as content grows.
- The mechanism is deliberately not extensible into hints elsewhere: it is a field on a
  dialogue, not a service. A characterless help screen would have to be a new decision.
- Counsel cannot be used to skip a thread, so it cannot become the quiet difficulty knob.
