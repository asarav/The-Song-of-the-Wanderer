---
id: the-weighing
status: approved
scenes: [dlg.ugarit.market.weighing]
characters: [char.ugarit.amnit]
---

# the-weighing

A caravan's grain is one measure short. Amnit asks the player to hold the beam, and the
story is what the player's hand is worth.

## Premise

Amnit is weighing a caravan's grain at the market beam scale. Her tally is one measure
short of the sacks, and she asks the player to hold the beam and call it level while she
writes. The player can call it true, shade it with a thumb on the pan, or refuse. The
missing measure went to Sibtu's household; Amnit never says so, but a blue thread on the
short measure's wrap is Sibtu's.

## Human want and values

Amnit wants the count right and Sibtu's household fed, and she will not say aloud that she chose between them. The value is truth kept in a small measure.

## Reader

Assume no knowledge of beam scales, weighed grain or a measure. The story must teach: grain
is sold by weight; the scale is a beam with a pan at each end and a fixed stone; the clerk
calls "level" when it balances; a measure is a standard basket, about a week's grain for a
household; Amnit's tally is one short. Shading is a thumb on the pan's rim, or calling
level a finger early, which makes her grain weigh heavier. The reader test is whether the
player can say what each choice does to the count and to Amnit before choosing.

## Beginning, middle, end

Beginning: the scale, the clerk, the fixed stone, the sacks and Amnit's request. Middle:
the player holds the beam and calls it true, shades it, or refuses; Amnit pays three
shekels, five, or nothing. End: the caravan moves on, Amnit writes the last line, and the
blue thread on the short measure's wrap is left without comment. The grain is counted; the
favour is not resolved.

## Character arcs

Amnit wants a grain contract that survives the winter and her household's name kept clean.
She believes a count can be made to serve the household without becoming a lie. She does
not confess or explain the missing measure. What changes is what she knows about the
player's hand: whether it can be trusted with a weight, and what that trust costs. The
story does not tell the player whether she was right to ask.

## Causal outline

The caravan sells by weight, so the beam decides the price. The tally is one measure short,
so someone must make it up or the count must be shaded. Amnit has to write, so she asks
the player to call the beam. The player's hand changes the count, so the payment changes.
The short measure is wrapped with a blue thread, so the player who knows Sibtu can guess
where it went without being told.

## Scene outline

- `dlg.ugarit.market.weighing` — the market, day; objective: get the caravan's grain
  counted; conflict: one measure is missing; outcome: true (three shekels, trust up),
  shaded (five shekels, trust up, merchants' standing down), refused (no pay, trust down).

## Draft

Authored 2026-11-29. The scene is live in `src/content/packs/slice/dialogues/`; the three
journals are `journal.slice.weighing-true`, `-shaded` and `-refused`. It fires once after
`journal.slice.amnit-met`.

## Audit

The outline is met. The beam, the fixed stone, the level call and the measure are anchored
in the first beat; shading is described as a thumb, not a rule. The payment matches the
spoken price in the node that names it. The blue thread is shown, never explained. No new
character, good or faction is created; the merchants' standing effect uses the existing
faction. Open: the missing measure's destination is an inference for the player, not a
fact the scene confirms.

## Review

2026-11-29. Read the scene, the three journals and the existing Amnit meeting for the
household's situation. Reader test: pass. Findings: the shaded branch raises trust and
lowers merchants' standing at once, which is the intended ambiguity — Amnit is helped and
the quarter's honest weight is not. The refusal branch has no silver and no lecture. The
blue thread is legible only to a player who has done Sibtu's story, which is the intended
reward. Open: the tally's short measure is never audited; a later market story could
reopen it.

## Endings

- char.ugarit.amnit: true — she makes up the measure from her own grain and pays three
  shekels; shaded — the caravan loses a measure, she pays five and says the rest is
  between her and the measure; refused — she calls the beam herself, makes up the measure
  and pays nothing.
