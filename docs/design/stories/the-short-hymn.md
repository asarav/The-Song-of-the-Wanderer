---
id: the-short-hymn
status: approved
scenes: [dlg.ugarit.temple.hymn-short]
characters: [char.ugarit.belet]
---

# the-short-hymn

The feast arrives with a palace-cut hymn. Belet has to decide whether the four lines with
Ninshubur in them are hers to keep.

## Premise

The palace has sent a shorter version of the feast hymn. The short version cuts the four
lines that carry the name Ninshubur — the name from the east that Belet already explained
to the player. Her sister sang the long version at her funeral a year ago. On the last
rehearsal before the feast, Belet sings both and asks which the goddess would hear. The
feast happens off-stage; the story is the choice, not the performance.

## Human want and values

Belet wants her sister's name kept in the hymn, and she will not trade grief for a smoother feast. The value is memory that costs the singer something.

## Reader

Assume the player has already heard the name Ninshubur explained in the mystery scene and
remembers that it would not leave Belet. The story must teach: the feast is close; the
palace has sent its own version; the short version removes four specific lines; the long
version is the one her sister sang at her funeral. It must not explain the name's meaning;
canon forbids that. The reader test is whether the player can say what each version costs
before choosing: the short one keeps the temple's peace and loses the name; the long one
keeps the name and risks the temple's displeasure.

## Beginning, middle, end

Beginning: Belet states the palace's version and her part in it. Middle: she sings both,
short then long, and the missing lines are audible as a room opening. End: she asks the
player to choose. The player can keep the name, cut it, or refuse; a refusal becomes the
short version by her own decision. The feast is never shown.

## Character arcs

Belet wants the feast sung properly and wants to know why the name will not leave her.
She believes the temple's version is easier and her sister's is a reason, and she cannot
tell which of those should win. She does not resolve the name's meaning. What changes is
her permission to choose one over the other in public. The player's answer gives her a
sentence to use, or takes the choice away.

## Causal outline

The feast is close, so the palace sends a version. The palace's version is shorter, so the
four lines with the name are cut. Belet's sister sang the long version at her funeral, so
the cut is not only editorial. Belet asks the player, so the choice has a witness. The
temple expects the short version, so either answer has a cost that the scene names.

## Scene outline

- `dlg.ugarit.temple.hymn-short` — the temple, evening; objective: hear both versions;
  conflict: the palace's cut and the sister's long hymn; outcome: the name is kept, cut, or
  refused, and Belet says which she will sing.

## Draft

Authored 2026-11-29. The scene is live in `src/content/packs/slice/dialogues/`; the two
journals are `journal.slice.hymn-kept` and `journal.slice.hymn-cut`. It is gated on the
mystery journal, so the name has already been explained once.

## Audit

The outline is met. Both versions are sung in the scene; the four lines are described as
missing rather than quoted; the feast remains off-stage. The refusal branch does not
create a third hymn: Belet chooses the short version herself, and the journal is the cut
one. The name's meaning stays unexplained, per canon. `belet.hymn-kept` and
`belet.hymn-cut` are terminal in the slice.

## Review

2026-11-29. Read the scene, both journals and the existing mystery scene for continuity.
Reader test: pass. The palace's version, the four missing lines, the sister's funeral and
the temple's expectation are all stated before the choice. Findings: the scene says the
feast is close rather than naming a day, because the event can fire on any eligible
evening and the calendar already owns the date. The refusal branch is a real outcome, not
a null choice. Open: the feast itself is deliberately not staged; if a later milestone
stages it, the journal's tense will need to change from future to past.

## Endings

- char.ugarit.belet: kept — she will sing the long hymn and tell the temple the name would
  not leave it; cut — she will sing the palace's version and let the four lines go;
  refused — she chooses the short version herself, without relief.
