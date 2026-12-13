---
status: canon
---

# Writing guardrails

The general rules for a scene live in `clarity-rubric.md` (a player must understand it) and
`copy-review.md` (a line must do work). This page holds the rules our design added. Each rule
maps to exactly one gate, and every gate runs in `pnpm check` over the whole authored tree,
not over one act.

The gates walk the content packs and the design pages, print `file:line`, and exit non-zero.
A deliberate exception is named with a reason in `content/prose-allowlist.json`; an entry that
matches nothing is stale and fails, so the allowlist cannot outlive the prose it excuses.

## 1. The story is not a ledger

The spine of a story is power, want and belonging — never money. The rule holds at two levels.

**In a line.** No scene may take its shape from a loan, a debt, a cost, a fee or a balance.
Money stays as texture: a toll at a gate, a wage, a fare, the price of a jar.

**In a structure.** No story, arc, thread or act may be planned as a market. A plan that says
"return on investment", "cost-benefit", "the economy of favours", "a favour economy",
"transactional", "leverage", "currency of trust" or "the story's ledger" has stopped being
about people. Replace it with the person and the thing they want.

| Instead of                   | Write                                             |
| ---------------------------- | ------------------------------------------------- |
| The economy of favours       | Who asks whom, and what each of them is afraid of |
| Leverage over the steward    | The steward's secret, and who could say it aloud  |
| A transactional friendship   | Two people who count what the other has done      |
| The story's emotional ledger | What each person can and cannot forgive           |

**The removal test.** Delete every amount, every tally and every return from the scene. If
the scene still stands, money was texture and is allowed. If it collapses, the scene was a
ledger entry; rewrite it. The same test applies to a story plan: delete the sums, and the
want must still explain every turn.

**Gate: `pnpm prose:ledger`.** It reads the content packs for framing phrases (a debt that
drives a scene, a repayment, a bought loyalty, a price set on help) and the design pages under
`docs/design/` for the vocabulary of a market. It does not fail the word "debt" in a market
line or a story about a man who owes one; the allowlist carries those with a reason.

## 2. History does not bend

The world is real and the player is a guest in it.

- A war in a scene is a war that happened, in the years it happened, with the outcome it had:
  the Babylonian war of Adad-šuma-uṣur against Assyria, c. 1210–1200 BCE. No invented war, no
  invented siege, no invented king.
- Rulers are named only when documented for the act's year. Otherwise they are an office: the
  king of Tyre, the vizier's scribe.
- Legend is never staged as fact. Wilusa is a Hittite vassal in the Alaksandu treaty; the
  Trojan War is a later story and gets no scene, no omen and no foreshadow.
- No speaker knows the future. A character may fear, hope or guess.
- A choice may change regard, access, a life or a place. It may never change a documented
  outcome. If an answer would rewrite the record, the answer is wrong.
- Every historical claim carries one of the five statuses in `CONTENT.md` — `documented`,
  `strongly-supported`, `plausible`, `fictional`, `unresolved` — and, where it rests on
  evidence, a source. The status vocabulary is the repository's.

**Gates: `pnpm history:claims`** fails a status outside the five, and a `documented` or
`strongly-supported` claim with no source. **`pnpm prose:hindsight`** fails a quoted line that
states what will happen to a place, a kingdom or a way of life. The outcome rule is a review
question in `copy-review.md`, because no checker can tell an invented siege from a documented
one.

## 3. Short lines, in every act

A main thread is a road, not a lecture. That holds in Act I, Act II and every act after them.

- A beat keeps to the prose limits in `prose:lint`: over 90 words warns, over 140 fails.
- A main-thread beat — any dialogue whose id starts `dlg.act<N>.` — has its own limit: **five
  sentences, with three as the aim.** A beat above three is counted in the gate's output for
  the revisit queue; a beat above five fails.
- The pattern for a reference to a ruler, a war or a toll is: **a speaker, a reason, one or two
  sentences, no explanation.** "My father's name is on the tablet at Kadesh. He came back.
  Most did not." Anything longer is a lecture and belongs in the codex, if anywhere.
- An ordinary moment is not a summary. No "the town was busy with trade" — name the man
  counting, the cart, the smell.
- A scene that only teaches is not a scene. Move the fact into a scene with a want.

**Gate: `pnpm prose:beats`.** It reads every main-thread dialogue in every act. Eight shipped
Act I beats sit above the limit; each is named in the allowlist with the reason that
shortening it is `M9n-T05`.

## 4. Earned, not bought

An audience with a king is earned by service, never by payment, a stat threshold alone, or a
menu choice.

- The road to a throne is work: a scribe's list, a general's supply, a priestess's rite. The
  player does a thing the court needs before the court listens.
- Regard is the shipped faction reputation. There is no second score and no "approval" bar.
- Refusal is allowed. A court may say no, in a scene with a reason, and the road stays open.
- The act's main thread ends in a scene where a person decides, not in a dialogue box that
  lists three factions.

**Gate: `pnpm model:check`** holds the scene contracts and refuses a new meter. The service
that earns an audience is a review question.

## 5. One voice per speaker

- Every recurring speaker has a voice file: their sentence ceiling, the words they use, the
  words they never use, what they notice, and what they refuse to say.
- A speaker does not explain the world to the player. They explain what they want.
- A modern idiom is an error. The anachronism list is in `tools/prose-lint.ts` and grows by
  review, one word at a time.

**Gate: `pnpm prose:lint`.**

## 6. A story is one want, one value, one line of cause

Before a scene is written, the story plan says three things in plain words:

1. **The human want.** Who wants what, in one sentence a person would say out loud.
2. **The value they will not trade.** What they refuse to do to get it, and what that costs
   them. This is the guiding value; a story without one is a sequence of events.
3. **The causal line.** "Because this happened, therefore that follows." If two scenes only
   follow one another, one of them is not needed.

These live in the story's `## Human want and values` section — after the premise, before the
reader section. The section is required for an approved story and may not be empty.

**Gate: `pnpm story:check`.** An approved story with no "Human want and values" section, or an
empty one, fails. The template `docs/templates/story.md` carries the section for every new
story, and the wording of the rule lives here.

## 7. The card carries the proof

Every recurring scene's card answers four lines, each held by a gate that already exists:

| Line                            | Gate                                                                      |
| ------------------------------- | ------------------------------------------------------------------------- |
| What the player must understand | `pnpm card:check` (an empty field fails)                                  |
| What changes                    | `pnpm card:check` (at least one change, with an effect the scene carries) |
| The claim and its status        | `pnpm history:claims`                                                     |
| What no one may foretell        | `pnpm prose:hindsight`                                                    |

## 8. Where the rules live

| Rule                       | Document                                | Gate                                |
| -------------------------- | --------------------------------------- | ----------------------------------- |
| Legible scene              | `clarity-rubric.md`                     | `clarity:audit`                     |
| Line does work, no slop    | `copy-review.md`                        | `prose:lint`, review                |
| Not a ledger, line or plan | this page §1                            | `prose:ledger`                      |
| History does not bend      | this page §2, `00-timeline.md`          | `history:claims`, `prose:hindsight` |
| Short lines, every act     | this page §3, `act-one-dossier.md`      | `prose:beats`                       |
| Earned access              | this page §4, `threads-and-climaxes.md` | `model:check`                       |
| One voice                  | this page §5, voice files               | `prose:lint`                        |
| Story spine                | this page §6                            | `story:check`                       |
| Card proof                 | this page §7                            | `card:check`                        |
