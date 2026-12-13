---
id: the-net
status: approved
scenes: [dlg.cyprus.harbour.net]
characters: [char.cyprus.shipti]
---

# the-net

A neighbor's net is caught on the mooring stake with the tide coming in. Shipti says it is
not hers, and does not move.

## Premise

A fishing net lies on the shingle with one edge caught on the mooring stake. The tide is
turning and will drag it. The knot is one Shipti did not tie, and the owner is inland.
Shipti stands at the top of the beach and says the net is not hers. The player can hold
the edge, work the knot, cut it free, or ask whose it is. There is no pay; the ending is
Shipti's account of what the tide did.

## Human want and values

Shipti wants the net saved without claiming it, and she will not say whose it is. The value is right action where nobody is watching and no reward is offered.

## Reader

Assume no knowledge of nets, mooring stakes or tides. The story must teach: the net is
pegged out to dry; the mooring stake is the post boats tie to; the tide is turning and
will drag it; the knot is one Shipti did not tie, so cutting it ruins a neighbor's net and
a week's catch; the owner is inland. The reader test is whether the player can say what
cutting the line costs and why Shipti will not be the one to touch it first.

## Beginning, middle, end

Beginning: the net, the stake, the incoming water and Shipti's disclaimer. Middle: the
player holds, works, cuts or asks; Shipti helps or watches, and the net is saved or torn.
End: she walks up the beach with it and says she will tell the owner the tide did it. The
brother is not mentioned; this is not his errand.

## Character arcs

Shipti wants travelers who pay on time and news from the mainland. She believes a neighbor
who leaves a net out has already accepted the tide's answer. She does not become generous
or sentimental. What changes is the story she will tell: if the player helps, she can say
the tide did it and mean something else; if the player cuts, the same sentence covers a
tear. She keeps the neighborhood's account in her own hands.

## Causal outline

The net is pegged out, so the stake can catch it. The tide turns, so the net will be
dragged. The knot is not Shipti's, so touching it is a claim on a neighbor's work. The
owner is inland, so no one can ask permission. The player acts, so Shipti has a version of
the story that does not make her the one who interfered.

## Scene outline

- `dlg.cyprus.harbour.net` — the harbor shingle, day; objective: free the net before the
  tide; conflict: a knot Shipti did not tie; outcome: net saved (held or worked) or torn
  (cut), and Shipti's account of the tide.

## Draft

Authored 2026-11-29. The scene is live in `src/content/packs/slice/dialogues/`; the journal
is `journal.slice.net`. It is a harbor-pool event with a short cooldown, not gated on the
inn conversation.

## Audit

The outline is met. The net, the stake, the turning tide, the knot and the inland owner are
all stated before the choice; the cost of cutting is named as a week's catch. The brother
is absent. No money and no item changes hands. The saved and torn branches share one
journal because the journal records the event, not the verdict; Shipti's closing line
carries the difference.

## Review

2026-11-29. Read the scene and journal against Shipti's existing inn scenes. Reader test:
pass. Findings: the "ask whose it is" branch delays the tide without costing a beat; that
is deliberate, because the question is the reason she is standing there. The cut branch
does not produce a repair scene or a compensation mechanic; the tear is carried in
Shipti's line and the journal. Open: the neighbor is never seen, and the net is not an
inventory object; a later harbor story can decide whether he believes her.

## Endings

- char.cyprus.shipti: held — the player holds the edge while she works the knot and the net
  comes free; worked — the player frees the knot and she notices the hands that did it;
  cut — the net tears, and she folds it over her arm and blames the tide.
