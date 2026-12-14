---
id: the-shelf
status: approved
scenes: [dlg.cyprus.yard.pouring]
characters: [char.cyprus.ada]
---

# the-shelf

Ada's best blade is deliberately useless. The story is the hour before it goes on the
shelf, and the girl who carries it there.

## Premise

A man from the harbor promised a blade to the goddess and then did not want to give up a
good one. Ada made him a beautiful blade too weak to use, and the buyer comes at dusk.
Before he does, the blade goes on the yard's shelf with a cup of oil. Ada's daughter wants
to carry it. The player can give oil, hold the blade, or ask who promised it; whatever
happens, the girl carries the blade and Ada lets her.

## Human want and values

Ada wants the promise to the goddess kept without giving up work worth giving, and she will not be pushed by a man's convenience. The value is craft honesty against a promise used as pressure.

## Reader

Assume no knowledge of votives, household shrines or oil offerings. The story must teach:
a votive is a gift promised to a god, not goods for sale; the blade is beautiful and
deliberately not strong enough to use; the buyer promised it; the shelf in the yard is the
shrine; poured oil is an offering. No goddess is named. The reader test is whether the
player can say why Ada is proud of a blade that would fail in a fight, and why the girl
carrying it matters.

## Beginning, middle, end

Beginning: the blade on the bench, the shelf, the jar, and the buyer's expected hour.
Middle: the player gives oil, holds the blade, or asks who promised it; Ada pours and the
girl takes the blade before Ada can. End: the blade is on the shelf, the buyer will take
it in the morning, and Ada says the best thing she makes is the thing nobody uses.

## Character arcs

Ada wants tin enough to finish the season and her daughter to learn the trade properly.
She believes a votive is not a waste if the work is seen. She does not soften toward the
buyer or explain the goddess. What changes is the girl's place in the ritual: she is not
watching from the door, she is carrying the best work in the yard. Ada's permission is
the whole arc.

## Causal outline

The buyer promised a blade, so Ada owes a votive. He would not give a good blade, so she
made a beautiful bad one. The buyer comes at dusk, so the blade must go on the shelf
before he arrives. The girl is in the yard, so she can carry it. Ada lets her, so the
story's ending is about the daughter, not the buyer.

## Scene outline

- `dlg.cyprus.yard.pouring` — the yard, evening; objective: put the blade on the shelf;
  conflict: the girl is small and the blade is not; outcome: oil given, blade held, or the
  promise questioned; the girl carries it and the journal records the shelf.

## Draft

Authored 2026-11-29. The scene is live in `src/content/packs/slice/dialogues/`; the journal
is `journal.slice.votive`. It is gated on `ada.blade-asked` or `ada.watched-blade`, so the
blade has already been seen or discussed.

## Audit

The outline is met. The votive is on the page for the first time, closing the open from
`ada-tin`. The oil is a real item cost; holding the blade and asking are social choices
with no money. The buyer never appears, and the goddess is not named. `ada.votive` is
terminal in the slice. No new object is created; the blade stays a described votive rather
than an inventory item.

## Review

2026-11-29. Read the scene, the journal and the existing smithy scenes for the blade's
continuity. Reader test: pass. The shelf, the cup, the jar and the buyer's hour are shown
before any choice; the oil's purpose is stated by Ada in the pouring beat. Findings: the
"ask who promised it" branch repeats information Ada gives in the smithy, but it lets a
player who did not ask there hear it here; the repetition is bounded and in her voice.
Open: the buyer's morning collection is off-stage and has no journal; if a later Cypriot
story needs him, he is still only a promise.

## Endings

- char.cyprus.ada: oil given — the player pays into the offering and she lets the girl
  carry the blade; held — the player steadies the blade while she pours; asked — she says
  the promise plainly and still lets the girl carry it.
