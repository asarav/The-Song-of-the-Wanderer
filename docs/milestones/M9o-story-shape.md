# M9o — One shape per story

**Outcome:** the threads stop sharing one shape, and every family the 2026-12-13 audit has not read
gets read. Each of the seven unsound threads is rebuilt to the design in
`docs/design/act-one-threads-rebuilt.md`: one want, one obstacle, the fact the player is told before
choosing, and two or three actions that each change something. A road decision is not always silver
against health; a speaker's hands are their own; no line describes a person only by what they do not
do; a journal entry does not repeat the scene it records. Four audits close the families no one has
read yet, so no part of the story is silently dropped.
**Depends on:** M9j (the Act I thread), M9n (the writing gates). **Feeds:** M10 and every later act.
**Design:** `docs/design/storyline-review-2026-12-13.md` holds every finding and the written
replacement for each line; `docs/design/clarity-review-2026-12-13.md` holds the line-level reading
and the 91 replacements T19 applies; `docs/design/act-one-threads-rebuilt.md` holds the rebuilt spine and
choice set for each of the seven unsound threads, and the sweep of negative-action lines;
`docs/design/clarity-review-2026-12-14.md` holds the second reading, the nine edits T20 applies, and
repeats none of the first page's rows. The tasks
below name the files that change and the finding ids they answer. The shape gates are described in
the review, once.

**Status:** open · 2026-12-13. The audit portion landed with T16–T18 and is closed, and T19 and T20
closed with it. The file holds nineteen tasks. The boxes for T01,
T04 and T06–T14 are still unticked, and this file keeps them that way until the work is read. **M10 is
the active milestone, at M10-T01**; this file is not the milestone being worked. **The storyline
audit gets no milestone of its own.** An audit is a task in this milestone, as T11–T14 already
are, and a separate file would restate M9o's scope; T18 owns the audit's count, its
reconciliation and its closure, and the WORKLOG entry of 2026-12-13 owns the repairs and the six-line
resolutions.

**Act I landing (2026-12-15).** The three cities that landed on `main` (Miletus, Wilusa, Aleppo)
closed the model, prose, map and ambient findings their drafts carried: `model:check` 0 errors,
`prose:lint` 0 findings, `map:accuracy` and `ambient:check` pass, and `pnpm check` is 53/53 gates
in 380.9 s, exit 0. The open boxes in this file are the rest of M9o's own scope and stay as they
are.

## Tasks

### M9o-T01 — The borrowed life is a scene, not a list

Findings A1, A2, A3, A4, A5, A9, A10. Closes playtest R6.

- [ ] Give `work` one returned line per job and stop describing work already done (A1).
- [ ] Move the bread reward to Alkmene in the yard and the jar to Kleitos at the gate (A2).
- [ ] Unhide the walk to the tomb, or gate it on `act1.house.borrowed` (A3).
- [ ] Three aftermath nodes for taken, refused and silent, each with one object and no shared
      "quiet" sentence (A4, A5).
- [ ] Replace the season's parting answer so the cloth is handed over, not tied twice (A6).
- [ ] Delete the three lines that explain the writing (A9), and add Alkmene's sentence about the
      betrothal at the door (A10).
- [ ] Re-run the `m9j-*` scenarios; `prose:beats` stays at 0 problems.

### M9o-T02 — The curtain asks once

Finding A7. **Needs your sign-off (O1); does not block the other tasks.**

- [ ] `dlg.act1.naming:after` ends on "Go down to the harbor" and schedules the curtain.
- [ ] `dlg.act1.curtain` becomes one closing beat with one answer; it names what the traveller
      carries in three sentences chosen by the gate flag. The naming's labels survive in one place
      only.
- [ ] Both curtain scenarios replay.

### M9o-T03 — A refusal still reaches the act's climax

Finding A8. **Needs your sign-off (O2); does not block the other tasks.**

- [ ] `dlg.act1.dying-man:refused` schedules the door with `act1.bag.refused`, so the refused run
      writes `main.act1.name-*` and finishes on the Act I curtain.
- [ ] Alkmene's opening line for a traveller who carried the bag to the gate and no further.
- [ ] A scenario plays the refusal to the gate and to the curtain.

### M9o-T04 — An arc ends on a deed and a loss

Findings B3, B4, B5, B6.

- [ ] `model:check` gains the ending rule: a `*-settled` / `*-refused` scene's last beat may not
      match the arc's `resolutionStates` or `failureStates` text. Prove it by planting a match and
      watching the gate fail.
- [ ] Every arc's good ending names a person who loses something, one sentence each (B3).
- [ ] Belet's two endings stop saying the same thing; the settled line is the new one, sung once
      and badly (B5).
- [ ] One ending per arc: keep the inline node or the ending file, whichever holds the better
      writing, and delete the other (B6).

### M9o-T05 — The seven threads are rebuilt as designed

Findings B1, B2, B5, B7, B8. O3 is answered: the design is
`docs/design/act-one-threads-rebuilt.md`. Nothing here needs a further decision.

- [ ] Sibtu: replace the five-answer door with the bolt held up, the cloth paid for, and the
      doorway left to her. Cut "block the door" and the three-way settle (B1).
- [ ] Hannu: open on the carrier he needs, not a five-item list; cut "Remember it" (B1, B8).
- [ ] Belet: cut the four answers about the traveller's name; the choice is the song, the seat or
      the palace (B5).
- [ ] Kinyras: replace the share tutorial and the seal's sentence with the twice-written count
      (B1, B2).
- [ ] Abiram: one want, a letter, and a brother; the second tally becomes the road, not the
      question (B2).
- [ ] Teshub-milku: the meeting decides what the traveller will say at the ford, and the arc plays
      that testimony (B2).
- [ ] Emar and the register: move the fact before the choice and cut the loops; keep both endings
      (B1).
- [ ] Give every walk-away answer a consequence that returns later (B7).
- [ ] Replace "audit", "license" and "credit" in the arc stakes with words a person would say (B8).
- [ ] `model:check`, `story:audit` and the arc scenarios replay.

### M9o-T16 — People do not act by not acting

Finding G1.

- [ ] Rewrite the instances in the sweep table of the rebuild page, and the other 308 prose
      instances the search counts (353 in all, minus the 45 in locked-answer reasons), to say what
      each person does.
- [ ] Keep the refusals that are the event (a finger held on a seal, a door held open) and name
      them in the allowlist with the reason.
- [ ] `prose:lint` counts "did / does / do not + verb" per speaker per scene and warns over two;
      prove the rule with a planted line.
- [ ] Re-run `prose:beats` and `clarity:audit`; no beat above five sentences.

### M9o-T06 — The road stops selling one choice

Findings C1, C2, C5, C6, C7, C8.

- [ ] Replace the silver-or-health pair in five `road-ambush` variants, three `road-enforcer`,
      three `road-faction-boat`, three `road-patrol` and three `road-toll` nodes with a want and an
      answer that is neither coin nor bruise (C1).
- [ ] Split every shared `after` node into help and refuse, one differing sentence each (C2).
- [ ] Make the costly answer the only road in `shifted-load`, `driver-parcel` and `night-watch`
      (C5).
- [ ] Fix the river warden's boat, the ambush's two-or-four men and the three after-texts that
      contradict their scenes (C6).
- [ ] Give each of the three quiet nights its own reward and its own answer label (C7).
- [ ] Name four road people and give the crew a face; silence becomes an act (C8).
- [ ] `road:audit` and `road-encounters` pass; the three conflict reach tests still play to an end.

### M9o-T07 — Every speaker has their own hands

Findings D1, D2, D3.

- [ ] Remove "ask twice", "the whole of" and "I am not your father" from the shared mouths; give
      Hannu, Tiro and Sibtu the habits the review names (D1).
- [ ] One stage direction per speaker per scene; `prose:lint` gains the tic rule and its test (D2).
- [ ] Move Ahat-milku's postern answers to the north gate (D3).

### M9o-T08 — Crime, honour and the wilds stop quoting the rules

Findings E1–E6.

- [ ] Each crime names a thing taken and a person who will miss it; the purse shows the sum after
      (E1).
- [ ] One heading and one button for a crime on both screens (E2); the payoff is not narrated (E3).
- [ ] The six shekels at the postern are the porter's loss, or the escape is renamed (E4).
- [x] The tomb pays silver pieces, and a cloth that is not Sibtu's, or a deliberate mark (E5). Done 2026-12-16: the tomb and ruin pay `good.textile` (generic wool cloth), and the robbed-tomb variant says "loose pieces of silver". `src/content/wild-reach.test.ts` pins both.
- [ ] One forfeit string, one owner (E6).
- [ ] `honor:audit` and `crime:audit` pass.

### M9o-T09 — The journal records what the traveller keeps

Findings F1–F8.

- [ ] The bag entry records the bag's contents, not the dying man's speeches (F1).
- [ ] The curtain entries move to the ending nodes and do not restate the beat (F2).
- [ ] Two house entries, one per door answer (F3).
- [ ] The Emar/Carchemish paragraph and the shekel/mina arithmetic each live once (F4).
- [ ] Rewrite the Akkadian and names codex pages as prose, not manuals (F5).
- [ ] Six deferral entries name a day, a place or a person, and carry their own plate (F6).
- [ ] One card form for all cards, and a person in every "Who speaks" (`cards.json`, `card:sync`)
      (F7).
- [ ] Three journal lines stop counting in a clerk's voice (F8).
- [ ] Cut the three entries the review names; `prose:ledger` and `locale:check` pass.

### M9o-T10 — The echo answer gate

Findings C3, C4.

- [ ] `prose:lint` fails an outcome built from its answer's words plus pronouns, with a test that
      plants one and reverts it.
- [ ] Sweep the findings it raises; remove the nodes that are only a button.

### M9o-T11 — Audit the epilogues

Not yet read by any pass.

- [ ] Read every epilogue scene and every `main.act*` closing beat.
- [ ] Check each against the seven tests in the review, and add findings under a new letter `H`.
- [ ] Confirm each act's shape is one of the four in `threads-and-climaxes.md` §2b, and that the
      ending says who lost what.
- [ ] File the findings in the review page; queue the work here as `T11a` only if the rewrites are
      large.

### M9o-T12 — Audit the wild-place interiors

Only the tomb has been read.

- [ ] Read every wild place's entry, gather and exit text, and the copy that names what a place
      yields.
- [x] Check the tomb's coin and cloth fault (E5) is not repeated elsewhere, and that no place pays
      in a thing that does not exist in 1230 BCE. Done 2026-12-16: all six wild places checked; only the
      tomb and ruin carry cloth goods (both now `good.textile`), the other four carry none, and no
      wild variant names coins. `src/content/wild-reach.test.ts` pins it.
- [ ] Add the findings under `H` and queue the work here.

### M9o-T13 — Audit the remaining contracts

The Emar feast-measure and the courier tablet are read; the rest are not.

- [ ] Read every contract definition, its offer, its clause and its settlement or forfeit text.
- [ ] Check each for one want, one clause a player can repeat, and a loss that is a person's.
- [ ] Add the findings under `H` and queue the work here.

### M9o-T14 — Audit the unread dialogue files

About ninety files outside the Act I thread, the arcs, the road and the meetings already read.

- [ ] Read the rest of `src/content/packs/slice/dialogues/`, one destination at a time.
- [ ] Check each speaker against their voice file: one want, their own hands, no shared formula.
- [ ] Add the findings under `H`, and fold any that answer an existing finding into that finding
      rather than filing it twice.

## Not in this milestone

- The writing gates themselves, and the four card answers, are `M9n`; this task list assumes them
  and does not restate them.
- The playtest defects R1–R13 are filed in
  `docs/playtests/agent/2026-12-13-browser-pass/05-issues.md`. Only R3 and R6 are in scope here,
  because the review supplies their replacement prose.
- No content is changed by the review itself. The rewrites start at T01.

### M9o-T17 — Done: the negative-action rule covers every prose surface

- [x] Scene prose, choice outcomes and the reference pages are swept. The totals and the whitelist are
      in `docs/design/act-one-threads-rebuilt.md` §"The sweep is done", which owns them.
- [x] The rule runs at error severity over dialogue text, outcomes, journal, ambient, seasons and the
      reference entities, and a planted line failed the gate before removal.
- [ ] When the next reference type is added to `ContentIndex`, add it to the `reference` list in
      `tools/prose-lint.ts`; the rule does not discover new maps on its own.

### M9o-T18 — Done: every single-answer exit read, and the count reconciled

- [x] The packs hold **271** single-answer nodes today. `git show HEAD:` gives the state before this
      campaign: 261. The arithmetic closes: 261 less 1 removed, less 19 given a second answer, plus 30
      new nodes, is 271.
- [x] **The mission's 281 is retired.** It is a mid-campaign measure; no snapshot places it exactly,
      and both states that can be measured are here. Every change between them is named below, so the
      gap is accounted for rather than explained.
- [x] Removed: `ugarit.sibtu.arc:settled`, the shared close of the old arc. Its scene is now `paid`,
      `paid-given` and `paid-kept`, one for each way the measure is settled.
- [x] Given a second answer by the seven-thread rebuild, 19 in all: `byblos.abiram.meet:close`;
      `byblos.abiram.settled:close`, `:after`; `cyprus.amnit:answer`, `:debt`, `:to-the-yard`;
      `cyprus.kinyras.meeting:share-done`; `cyprus.kinyras.settled:close`, `:after`;
      `kadesh.teshub.meet:close`; `kadesh.teshub.settled:close`, `:after`; `ugarit.belet.temple:heard`,
      `:only`, `:oil`; `ugarit.sibtu.arc:refused`, `:close`; `ugarit.sibtu.settled:close`, `:after`.
- [x] The 30 new nodes are the act 1 and Carchemish threads rewritten earlier in the campaign; each is
      single-answer by design, because each is a beat the player reads rather than a decision.
- [x] All 271 were read in graph order — 215 reachable from a start node, 56 not — with the node text,
      the exit label and the outcome line. Twelve were repaired; the list is in the WORKLOG entry of
      2026-12-13.
- [x] An exit that names where the traveller goes stays as it is. The size of that set is not a defect.
- [x] The six flagged lines each have exactly one resolution, recorded in the same WORKLOG entry: two
      rewritten lines, verified in the packs, and four flat lines that this pass names and resolves.

### M9o-T19 — The lines a reader has to decode

**Done.** `docs/design/clarity-review-2026-12-13.md` holds the record: 94 rows were queued, 89 are
applied and 5 are dismissed with a reason, and the page has no open row. The one question of intent,
the shrine at Cyprus, is now posed in the scene's third beat.

- [x] Apply the queued replacements, one destination at a time, keeping each beat's count and its
      bold markers.
- [x] Where a fix lands in a thread that T05, T06 or T07 rebuilds, make it inside that rebuild so no
      line is written twice.
- [x] Answer the one question of intent in `cyprus-temple-votive:shrine` before touching that label.
- [x] Re-run `prose:lint`, `clarity:audit` and `prose:beats`; re-seal every plate review whose
      passage changed against its recorded depiction, and open a picture where the new beat names
      something the contract does not. The shrine shelf was opened and read again.

### M9o-T20 — Plain where the player must act

**Done.** `docs/design/clarity-review-2026-12-14.md` holds the record: nine edits in six files, five
dismissed rows, and no row of the 2026-12-13 page repeated.

- [x] Give the second hour a plain gloss where the player reads it before deciding —
      `journal.slice.letter` and `evt.ugarit.letter-followup` — and leave Hannu's spoken phrase alone,
      because the card names his indirection.
- [x] Make the three labels that hid their own action say what the traveller does:
      `slice-opening:shore`, `slice-opening:price`, `rhodes-arrival:read`.
- [x] Say the aim's choice in the beat that poses it, and say the second aim is optional.
- [x] Give the passing pun its information half, and say a seal is a token rather than a letter.
- [x] Re-pin the six plate reviews whose passage changed, after reading each against its recorded
      depiction; keep `clarity.allowlist.json` empty.

## Acceptance

- [ ] `pnpm check` green, including the three rules the review proposes, each proven by a planted
      violation.
- [ ] No arc's ending text matches its resolution or failure text.
- [ ] No two of the nine arcs share a beat title or a closing string.
- [ ] Every arc ending names a loss, and a player can say who lost what.
- [ ] No road node offers only silver against health.
- [ ] No speaker uses one stage direction twice in one dialogue.
- [ ] No journal entry repeats a sentence of the scene that wrote it.
- [ ] The Act I gate still has three answers, reached from one question.
- [ ] T11–T14 are read, their findings are in the review page under `H`, and nothing audited is
      left without a finding or a queue entry.
- [ ] No scene asks the player to answer something the scene has not raised; no two answers reach
      one node with one text.
- [ ] No line describes a person only by what they do not do.
- [ ] `docs/playtests` is not regenerated for prose changes; the checkpoints still build.

## Order

`T01`, `T07` and `T09` first: they are copy, they close R3 and R6, and they need no decision. Then
`T04` with its gate. `T06`, `T08` and `T10` are independent of the acts and can run beside them.
`T11`–`T14` are audits and can run at any time; they only add to the review page. `T05` is designed and ready, so it runs with the copy work. `T16` follows `T05`, because the same
files change. `T02` and `T03` wait for O1 and O2 and block nothing else.
