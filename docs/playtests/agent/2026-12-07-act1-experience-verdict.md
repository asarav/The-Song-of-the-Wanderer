# Act I, as it felt — an experience verdict

**Date:** 2026-12-07
**Session type:** agent session (not human evidence)
**Build:** `act-one-redesign` / `a22f689`, tree `cdee1ccd1ad1c4f809c1710f6579b03d5bed3386`
**Seeds this is drawn from:** `phase3-emar-21` (E2, gentle, fresh), `phase3-cyprus-*` (C1, the sea crossing), the
checkpoint pairs in §13 of the main report, and the 13 checkpoint sessions in §6–§8.
**Companion documents:** the branch map (what could be crossed) and the main report (what was crossed and
what was not). This file is the part those two cannot hold: what the play was *like*.

---

## 0. What this is, and the two confounds in it

A coverage pass can prove a branch was entered. It cannot say whether the two hours were worth spending.
This is that judgement, written by the agent that spent them, and it is worth exactly as much as the
confounds below allow.

**Confound 1 — I am not a player.** I replayed the same checkpoint six times to hit opposite branches,
read the JSON to know which node I was in, and steered by state rather than by curiosity. Some of what I
am about to call "thin" I may have thinned myself by treating the game as a state machine. Where I can
separate the two I say so, and I lean on **E2** (a fresh seed, played forward like a first run) whenever
the honest answer depends on ignorance.

**Confound 2 — I know the shape of the content.** I cannot be surprised by Emar the way a stranger would
be, because I read `arcs/emar-temple-count.json` before I got there. Suspense is the first casualty of
inspection. Judgements about *pacing, weight and closure* survive this better than judgements about
*mystery*, so I have weighted them accordingly.

Everything below is what I actually felt, with the moment that produced it.

---

## 1. Was it a journey? Ups and downs, or flat?

**Geography: yes, unambiguously.** Ugarit → the Cyprus crossing → the inland caravan to Emar is a real
shape, and the fogged map gave it weight. Standing in Ugarit with every mark but one hidden, then spending
nine shekels to make one of them resolve into a name, is the single most convincing thing this build does.
The map is not decoration here; it is the reason the word "journey" applies at all.

**Emotionally: mostly flat, and I can name why.** The scoreboard moved continuously — 60 → 51 → 48 → 47
silver across the Emar run, health 8 → 6, water 5 → 0 — but the *tone* never moved with it. On gentle, I
never once believed I could lose. Nothing was ever at risk, so nothing was ever a high; nothing punished
me, so nothing was ever a low. The numbers performed the drama the scenes did not.

The clearest example on the tree I played: the caravan puts you down at Emar on **day 15 with water 0**
and the header itself reading **"THIRSTY"** (E2 §1, `routes/ugarit-emar.json`). That is the game's own
voice declaring a low point. And then — nothing. No scene, no penalty, no remark from anyone. A line was
crossed in the state and the world shrugged. Travel has costs; it did not yet have *consequences*.

**Correction, from E3 at HEAD `a6a40c2`.** That last sentence is no longer true of the current tree: on the
Emar road, water 0 fired an **affliction** — *"Something new has taken hold. **Dry throat** — By midday
your tongue is thick…"* (day 19), *"You are no better and no worse"* (day 22), *"The worst of it has
eased"* (day 24) — authored in `src/content/packs/core/afflictions/thirst.json`. The tone still never
really turns, but the world no longer shrugs. See §10, item 2.

**The peaks were small, social and specific**, which is where the writing lives:

- Tiro, undoing a splice he had just made: *"Say what you came to say before the wind turns."*
- The starving family on the road: *"Tell her where the water is and walk on"* — I gave the water, 5 → 3,
  and felt the cost more than any fare.
- The driver's parcel: *"Say the parcel was sealed"* — I committed a small lie for a stranger and carried
  it to Emar.
- The temple court: two tablets, a bench, *"The yard is quiet enough to hear the harbor"* — and then I said
  nothing and let the palace copy stand (`emar.count-silent`).

Those four are the game breathing. They are all one-screen, two-choice, low-mechanical moments. The build
is good at those and does not yet trust them to carry the act.

## 2. Was I bored?

**In the middle, honestly yes — and not because there was too little to read.** The caravan is twelve days:
three legs, three road scenes, and a great many presses of *Pass a day*. The day button is the most-used
control in the game and the least alive one: it advances numbers, not the world, and nothing in the fiction
acknowledges that a day went by. The boring part is not the absence of content. It is **waiting rendered
as clicking**.

The other bad stretch was the very first: the discovery wall. That was not boredom but confusion — the
Roads panel empty, no crossings, no visible way to get one, and (D1, map §10) the first working verb being
a *decline*. A player's weakest twenty minutes are also the twenty that decide whether they continue.

## 3. Did Act I end? — the honest answer is no, and this is the biggest finding here

I am asked what I felt *when Act I ended*. I have to report that **I never saw it end**, in any of the
runs, and I do not think that is a coverage failure on my part.

E2 ran to **day 17**: the arc went `refused` with `visibility: "offscreen"`, `pending: null`, no scene, and
`promise.emar.count` still `open`. The screen then offered *Pass a day* again. There was no curtain, no
summary, no *"the season turns"*, no acknowledgement that anything had concluded. The run did not finish;
it **stopped**, when I ran out of branches and coins.

And the content that *would* close an act never announced itself to me in any session:

- `collapse.levant.first-winter` — the copper road closes, the harbor road empties, Amnit scatters, a
  contract's fate is settled. Never triggered in 19 sessions.
- `power.epilogue.hold-road` and `remember-language` — act-scoped epilogue powers. Never offered.

So the question "were you excited for Act 2?" has no clean answer, because there was never an Act 1 door
to watch close. What I got instead was a game that keeps offering a day button.

## 4. Was I excited for the rest of the world?

**Yes — but as an explorer, not as a reader.** Two separate appetites, and only one of them is narrative:

- **Explorer: genuinely hungry.** Seven marks I never resolved — Byblos, Kadesh, Hattusa, Knossos, Pylos,
  Mycenae, Rhodes — all fogged, all named only by what other people said. The map is the best sales
  document in the build, and the collapse content suggests the map is meant to *rearrange itself*, which is
  a promise I would come back for.
- **Reader: not yet, and one accidental hook.** `promise.emar.count` is still `open` after I refused. I want
  to go back to that temple — not because the game invited me, but because it failed to answer me. That is
  a real hook, and I would rather it were deliberate than a symptom of B21.

What I did *not* feel is the thing episodic games live on: the sense that a chapter had cost me something
and the next one would cost more. Nothing carried that weight.

## 5. Did it convince me this is the beginning of a great game worth finishing?

Split, and I do not think the split is unfair.

**Convinced:** the setting has real density — 125 events, 102 dialogues, provenance tags on everything, a
collapse that scatters a character and reforms a faction, labour disputes, tolls, spoiled grain, a seal on
a stranger's parcel. Somebody thought seriously about the Levant in the late Bronze Age, and it shows in a
line about a man undoing his own splice. The prose is better than the systems currently deserve.

**Not convinced:** that it is a *game* yet, as opposed to a beautiful atlas with the last chapter
unwritten. The temple-court choice — refuse the palace, say nothing, hold the count in silence — is
exactly the kind of moment a great game is built on, and in this build it resolves to a flag and a silent
state change while the screen offers another day. A moral decision that costs a line of state instead of a
scene is not yet a decision the player can feel. B21 is the clearest failure of that promise; D1 is the
clearest failure of the first ten minutes; the flat tone under a "THIRSTY" header is the clearest failure
of the middle.

**One sentence, if it has to be one:** *I would recommend the first hour and the map to a friend
immediately, and I would not yet tell them to finish it, because finishing is not something the build
currently offers.*

## 6. What would change the answer

In the order that would move my verdict most:

1. **An act curtain.** Something that says the act is over, what changed, what was left undone, and names
   the next horizon. Even one screen. Without it there is nothing to be excited *past*, and §3 stays true.
2. **Consequence scenes for refusals** — fix B21/B22. The choice I made in the court must come back to me in
   a room, not in `arcStates`.
3. **Make the day earn its click, or compress it.** Twelve caravan days should not be twelve presses of the
   same button with three scenes in them. Either the road scenes multiply, or the legs become one screen
   that spends the days at once.
4. **Give travel a consequence the player can see** — water 0 should mean something, at least once, in text.
5. **Fix D1** (map §10): echo the grant, and stop hanging the first road on a refusal.

None of these are engine rewrites. All five are content and copy, which is the most hopeful thing in this
document: the build's problems are authored, not architectural.

---

## 7. Method note

Sessions behind this verdict: 13 checkpoint sessions (§6–§8 of the main report), 4 contrast-pair passes
(§13), and 7 fresh-seed hand runs (G1/P1/E1/B1/K1/C1/E2, §14). E2 is the load-bearing one — it is the only
run played forward from a fresh seed without a checkpoint, and it is the one I treat as the closest thing
to a stranger's first act. Where I cite a moment, the session is named. Nothing here is inferred from the
code alone; every claim about how something *felt* comes from a session in which I was doing it.

---

## 8. Hooks are the supply; the economy is what is missing

**Citations in this section were re-read at HEAD `a6a40c2` on 2026-12-07, after a 453-file change to
`src/**` since the tree this pass played (`a22f689`). Where a number or a quote moved, the current one is
used and the correction is listed in §8.5. Where the behaviour may have changed under the citation, the
claim is marked `[unverified at HEAD]` rather than dropped or kept on trust.**

The tempting reading of §1–§5 is "we need more narrative hooks". The tree says otherwise: the build's
hook *supply* is already rich, and the deficiency is in the hook *economy* — nothing you owe ever comes due
in front of you.

### 8.1 The ledger is real, and it is good

The Journal's **Threads** tab is not a stub. `deriveThreads` (`src/engine/views/threads.ts:56`) is one view
over three record sources — `'contract' | 'promise' | 'arc'` (`threads.ts:17`) — and the panel renders it at
`App.tsx:4111` with a live count, under this note (`App.tsx:4126-4127`):

> What is open, for whom, and where to return. Read from contracts, promises and stories; nothing here is
> kept as a separate quest record.

It also does something I did not expect before re-reading it: it splits the list into an **"At this port"**
board — *"Only what can be answered here, and never more than five"* (`App.tsx:4134-4147`) — and a full
**"All threads (N)"** disclosure (`App.tsx:4152-4165`). Promises appear there with a named counterparty, a
return place and a due date: `Settle it with ${name}` / `Collect it from ${name}`, and `Opened <date>. Due
<date>.` built from `promise.dueDay` (`threads.ts:97-120`).

So the hook inventory is present, local, dated and legible. In E2, `promise.emar.count` was in that ledger
the whole time I was in Emar. **The build does not lack hooks. It lacks what turns a ledger entry into a
want.**

### 8.2 Deficit 1 — the payoff, not the hook

A ledger entry that survives the choice it was about does not merely fail to satisfy a hook; it teaches the
player that the ledger is decoration. In E2, at day 17, the arc went `refused` with
`visibility: "offscreen"`, `pending: null`, no scene — and `promise.emar.count` was still `open`.
`[settled at HEAD by E4 and E5 (seeds `shekel-and-dust-47`, `barley-and-rain-58`): both halves now play
their closing scene two day-passes later — broken on the refusal, settled on the tell — see §10.2]`

That last tag was load-bearing when it was written, and the tree it pointed at has since been rebuilt.
`src/engine/narrative/director.ts` was rewritten after the run: `runDirector` keeps a `transitioned` set and
resolves a presented beat's next step *after* the scene's effects, with a comment that names exactly this
failure (`director.ts:171-186`):

> A beat presented as a scene stops claiming the player's attention once that scene is finished. Resolve
> its next step here … Without this, an arc that showed one scene could never show the next, and a resolved
> situation would keep re-offering itself.

The fix attempt is in the tree; whether `dlg.emar.temple-count.refused` now plays at HEAD is **not
verified** — it needs one fresh Emar run, and this pass is documentation-only. What has *not* changed is the
content side, and it is worth recording that the loss was never a missing gate: the beat exists, is
`once: true`, and its condition is `flag: emar.count-silent` — the flag E2 set. The gate was satisfied and
the scene still did not play (`arcs/emar-temple-count.json`, beat `refused`). At `a22f689` that is a
director fault, not a content gap; at HEAD it is an open question.

### 8.3 Deficit 2 — a frame for the act boundary

A hook points forward; "forward" needs a here-and-now to point away from. In 19 sessions I never saw an act
terminus: E2's last day offered *Pass a day* again, and the content that would read as a closing beat never
announced itself — `collapse.levant.first-winter` (the copper road closes, the harbor road empties, Amnit
scatters) and both act-scoped powers, `power.epilogue.hold-road` and `remember-language`, each with
`"act": "epilogue"` in its own file. `[unverified at HEAD]`, in the weak sense that this is an absence I
observed on `a22f689` and cannot rule out at HEAD without playing again.

This is the deficit that most directly answers §3 and §4: seven fogged marks are a strong appetite, but they
are appetite without a direction, because nothing told me a chapter had ended and named the next horizon.

### 8.4 Deficit 3 — a voice that wants something

The ledger says *what is open, for whom, and where to return*. It does not say **who is waiting, and what it
costs them if I never come**. That is the difference between a debt table and a person leaning on you, and
it is the same failure at the other end of the road: the one moment that opens the world is phrased as
leaving it.

- `route.ugarit-cyprus` is granted by *"I will think on it."* — `ugarit-tiro-passage.json:671`, whose effects
  set `met.tiro` and `unlockRoute: route.ugarit-cyprus` (`:677`), with `next: null`. Its own `outcome` string
  is *"Tiro names the two crossings and leaves the choice with you."* (`:683`) — the design intent is
  visible in the data and invisible to the player, who reads the line as walking away.
- The companion grant, *"I would sooner work aboard than sit idle."* (`:643`), is gated on
  `languageAtLeast lang.akkadian basic`.
- The inland road is granted on the `inland` node's only choice, *"Then I will ask about it when the caravan
  is full."* (`:204`), and `inland` is reachable only from `again` (`:218`), which is an `entries` node that
  fires when `met.tiro` is already set — i.e. the second visit.

So: hooks are recorded, and almost never *spoken*. The build has clerks where it needs one person to ask.

### 8.5 Ranking, and the corrections this check forced

Hooks are **fourth**:

1. **Closure** — an act curtain that says what changed, what is undone, and what is next.
2. **Consequence** — the payoff scene for a refusal (the B21 family). E4 and E5 settled this at HEAD: the
   scene plays on both halves, two day-passes late (§10, item 2).
3. **Pacing** — make *Pass a day* earn its click, or spend twelve days in one screen.
4. **Hooks** — and then not *more* hooks: give the existing ones a scene to land in and a voice to arrive in.
   Note that the cheapest version of #1 and #4 is the same screen: a curtain that ends with one line naming
   the next horizon does both jobs at once.

Three things from the chat answer did not survive the re-read, and are corrected here rather than quietly
dropped:

- I quoted the Threads subtitle as *"What is open, what the traveler wrote, and everything said since coming
  ashore"*. That is the **Journal panel's** subtitle (`App.tsx:4106-4108`). The Threads ledger's own note is
  the one quoted in §8.1.
- I said the ledger was only *"a table of debts"*. It is better than that: it has the local "At this port"
  board capped at five and a full ledger behind a disclosure. The argument survives in a narrower form — the
  *content* of a row is a debt with a date, not a person's stake in it.
- I cited `App.tsx:1496` for the harbour hint and `:3481` for the empty Roads copy. At HEAD they are
  **`:1500`** and **`:3483`**, with the harbour button's handler at **`:3494`**. The same drift is corrected
  in the branch map's §10 and in §15 of the main report.

What *did* survive, and is the reason this section exists: the supply is not the problem. Nine promises, eight
arcs, eleven contracts and a fogged map are already more hook than one act can pay off — which is exactly why
the next work is economy, not inventory.

---

## 10. The §8.5 curation items, checked against the tree

*(Numbered §10 because §9 below — the Plan v12 recheck — was written into this file by the concurrent
recheck while this session was running.)*

Each item is taken to the code that produces it and called **valid / overstated / not a bug / unverified**.
The calls are made against HEAD `9ae81a7` plus the E4 (`shekel-and-dust-47`, refuse) and E5
(`barley-and-rain-58`, tell/settled) sessions of 2026-12-07; where a call rests on the older `a22f689` or
`a6a40c2` evidence it says so.

### 9.1 Closure — **valid; addressed at the closeout tree**

E4 reached the true end of the Emar arc on seed `shekel-and-dust-47`: the refusal's closing scene played and
`promise.emar.count` closed as `broken` at `closedDay: 18`. **E5 (`barley-and-rain-58`) reached the other
end on the same tree: the tell branch, the settled scene, and `promise.emar.count` closed as `settled` at
`closedDay: 18` — both halves two day-passes late.** At `9ae81a7` the game then offered *Pass a day*: no
curtain, no summary, no name for the next horizon. The finding above is what that tree felt like.
**What closed it:** first arrival at Mycenae now presents `dlg.act1.curtain` at `act.mycena.gate`, the far
end of the Act I road. It names what the road made of the traveller and offers two endings — the people or
the road — each setting `act1.curtain` and its ending flag and writing its own journal entry. The collapse
and the epilogue powers remain later-milestone content; the Act I curtain is authored, presented and tested
(`m9-act1-curtain`, `m9-act1-curtain-road`, `act1-closeout.test.ts`). **Not a bug**, and the largest single
gap is closed.

### 9.2 Consequence — **overstated as of HEAD; valid in its narrow form**

The written claim was "water 0 and the world shrugged". At HEAD that is no longer true: the affliction
`thirst` fires with onset / persistence / easing lines (`src/content/packs/core/afflictions/thirst.json`,
E3 days 19, 22, 24), the refusal moves Bēlessunu's trust (`emar-temple-count.json`, `choice` node,
`relationship … delta −1`, seen as "Bēlessunu is wary of you"), the promise closes `broken` rather than
lingering, and a journal entry is written. **Still valid in a narrow form:** the consequence is text and
state and a closing scene, and the closing scene arrives two day-passes late (§2 of E4 and E5) — so a
player can leave before the world answers. **Not a bug.**

### 9.3 Pacing — **valid**

The caravan is twelve authored days plus the departure day (`src/content/packs/slice/routes/ugarit-emar.json`,
`mode.caravan: 12`), and the journey's `slots` place three events on the whole crossing (E3: days 10, 16,
19). The rest is the *Pass a day* command (`src/engine/kernel/reduce.ts:243-270`, `advanceTime`), which
advances the clock, settles bookings, expires promises and runs the director — and shows the player nothing
but a date line unless a beat happens to be due. E3 spent roughly a dozen day-presses to cross, which is
where the boredom in §2 comes from. **Valid**, and the fix is content-side: more road scenes, or one screen
that spends the empty days at once.

### 9.4 Hooks — **valid: the supply is fine, the economy is thin**

The Threads ledger is real (`App.tsx:4111` tab, note `:4126-4127`, "At this port" board `:4134-4147`, full
ledger `:4152-4165`) and reads promises with `Due …` from `promise.dueDay` (`src/engine/views/threads.ts:97-120`).
A new promise is announced when it opens (`src/store/gameStore.ts:315`). E3 finished with **9 threads** on
the ledger, and at the moment of that observation arcs could only report `open` or `lost` — a resolved arc
kept asking to be revisited. **That half (B22) is fixed in `c6dc48d`:**
`deriveThreads` now reads the arc's authored `resolutionStates` / `failureStates`
(`src/engine/views/threads.ts:134-147`, `state: runtime.stranded ? 'lost' : resolution ? 'closed' : failure
? 'failed' : 'open'`), so an arc closes its thread. **What remains valid** is the other half: rows still carry
a debt and a date rather than a person's stake. Route knowledge now answers with a visible status line
(`RouteLearned` → `routeConfirmation` in `src/store/gameStore.ts`), so the silent-grant half of the
finding is closed too. **Valid, in its narrow form** — the inventory needs no new entries; it needs a voice.

**Ranking unchanged:** closure → consequence → pacing → hooks. Only the second item moved, and it moved in
the game's favour.

---

## 9. Rechecked against the Plan v12 tree (2026-12-07)

This addendum records what changed after the sessions above. It does not rewrite the experience
record: the play happened on the older tree, and the verdict in this file is what that tree felt like.

- **B22 — confirmed, then fixed.** At the start of the recheck `deriveThreads` still emitted
  `state: runtime.stranded ? 'lost' : 'open'` for every arc, so a resolved or failed arc still read
  as an open thread. It now reads the arc's authored `resolutionStates`/`failureStates`: a
  resolved arc is `closed`, a failed arc is `failed`, and a stranded arc stays `lost`. The row's
  next line and last-change line use the authored ending text. `src/content/thread-ledger.test.ts`
  covers both endings.
- **B21 — downgraded, observed at HEAD.** E4 (`shekel-and-dust-47`, the compliant fresh seed)
  refused the count on day 16; the `refused` beat advanced `offscreen` with no scene on the pass
  to day 17, then presented on the pass to day 18. Finishing `dlg.emar.temple-count.refused`
  closed `promise.emar.count` as `broken` at `closedDay: 18`. E3 reproduced the same at days
  24 → 26 on `phase3-emar-22`, a seed the brief excludes. The old “scene lost forever” defect is
  fixed, but the closing   scene still costs two day-passes and can be missed if the player leaves. E5 (`barley-and-rain-58`)
  crossed the other half on the same tree: `settled` `offscreen` on the pass to day 17, the settled scene
  on the pass to day 18, promise `settled` at `closedDay: 18`, journal *Eight measures*.
  The scenarios `m9-arc-emar-count-refused` (and its settled twin) prove the engine path; E4 and E5 are the
  observed UI evidence.
- **Water at zero — the old “no penalty” wording is obsolete.** The current survival rule applies
  `aff.thirst` (and `aff.hunger`) at zero and clears it when supplied; there is still no dedicated
  arrival scene for reaching Emar dry. The condition is real state, not a silent number.
- **Act curtain — closed at the closeout tree.** `evt.mycena.arrival` presents `dlg.act1.curtain`
  at `act.mycena.gate` on first arrival; the two endings set `act1.curtain` plus
  `act1.ending.people`/`act1.ending.road` and write `journal.act1.curtain-people`/
  `journal.act1.curtain-road`. `m9-act1-curtain`, `m9-act1-curtain-road` and
  `act1-closeout.test.ts` hold it, and the 30-run matrix's known-crossing run reaches the scene.
  The collapse and epilogue content remain later milestones, not the Act I curtain.
- **Route grants — closed at the closeout tree.** `unlockRoute` now emits `RouteLearned` when the
  road is newly learned, and the store shows “Road learned — {route} is open. It is on the Roads
  sheet.” `effects.test.ts` proves one event on a first grant and none on a repeat;
  `gameStore.test.ts` proves the visible line.
- **Contracts — the old coverage limit is not a content verdict.** The prior sessions completed
  none; `story:audit` now fails an Act I contract that no scene offers and checks the authored
  completion/settlement path. This says the path exists; it does not claim those old sessions ran it.

No playtest finding on this record is open at the closeout tree. The one retained limitation is B21's
two-day-pass closing-scene deferral: the scene plays and the promise closes, but a player who leaves
before it still ends the act without it. M10 is the next milestone.
