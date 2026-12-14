---
id: the-empty-shelf
status: approved
scenes: [dlg.ugarit.archive.baskets, dlg.ugarit.archive.lamp]
characters: [char.ugarit.yada]
---

# the-empty-shelf

The first story written through the room from a Reader section rather than retrofitted
with one. It is the archive move's consequence: the room is dry, the baskets are labelled,
and Yada's name is not on the tag.

## Premise

The palace is moving its tablets into a dry room off the courtyard. The steward's clay
tag names the scribes who will keep the room; Yada, who taught the steward his signs, is
not one of them. He asks the player to read the tag because his eyes are tired and because
he already suspects. Then he opens the basket from the north, where the text his dead
teacher promised him should be, and finds only the dead man's tag. That night he copies
the room's catalogue line onto a blank tag and writes his own name under it.

## Human want and values

Yada wants to know whether his teaching still counts for anything, and he will not ask the steward to his face. The value is a life's work recognised by the people who inherited it.

## Reader

Assume no knowledge of clay tablets, archive baskets, clay tags or stewards. The story
must teach, in action: tablets are the palace's records and are kept in labelled baskets;
the label is a clay tag tied to the basket; the steward is the official who decides who
works in the room; a copy is not the same as a place on the list. The player needs no
money vocabulary. The tag is read on the page, not explained in a lecture, and the empty
basket is shown before Yada names what is missing. The reader test is whether the player
can say, after the first scene, why a man who taught the steward is reading his own
exclusion from a label.

## Beginning, middle, end

Beginning: Yada asks for a reading and gets one, or a polite evasion, or a question that
makes him say what he expected. Middle: the north basket is opened and the promised text
is not in it; the dead teacher's tag is. End: after the archive is sealed, Yada copies the
room's line and adds his own name. The palace never grants him the room. The tag does not
change the palace; it changes what he can say he did.

## Character arcs

Yada wants the text his teacher promised and a student who does not waste his morning.
He believes a list is a thing that can be answered with another list. He does not stop
believing it. What changes is that he stops waiting to be entered and writes himself a
record instead — small, under the official line, where it can be read as a note rather
than a claim. The story does not reward this with a position.

## Causal outline

The archive is moved, so a dry room and a new list exist. The steward names two scribes,
so Yada is excluded. Yada cannot read the tag in the bad light, so he asks the player.
The north basket was promised to him, so he opens it. The teacher is dead, so the promise
cannot be repaired, only remembered. The room is sealed at dusk, so the only place left
to write is the step outside. The tag dries overnight, so the story ends with an object
that will outlast the conversation.

## Scene outline

- `dlg.ugarit.archive.baskets` — the archive, day; objective: read the steward's tag;
  conflict: the list excludes the man who taught the list-maker; outcome: the truth is
  said or avoided, and the dead teacher's tag is kept.
- `dlg.ugarit.archive.lamp` — the archive step, evening; objective: copy the room's line;
  conflict: the door is sealed and a copy carries no authority; outcome: the player holds
  the lamp, argues, or offers the steward, and Yada writes his name either way.

## Draft

Authored 2026-11-29. Both scenes are live in `src/content/packs/slice/dialogues/`;
journals `journal.slice.archive-baskets` and `journal.slice.archive-lamp` record the two
ends. The day scene is gated behind the existing lesson and runs after the archive move.

## Audit

The outline is met. The tag is read in the scene, the empty basket is shown before it is
named, and the night scene's choice is about the copy's standing, not about a palace
mechanic. The story adds no steward scene and no promotion: the room stays closed. The
`yada.archive-tag` flag is terminal in the slice and is declared in `content/terminals.json`.

## Review

2026-11-29. Read both scenes and both journals against the card and this outline. Reader
test: pass. The tag, the basket, the steward and the copy are each anchored in an action
before the choice; the two names are spoken aloud; the dead man's tag is shown before
Yada explains it. Findings: the day scene's lie branch lets the player avoid the reading
without costing anything, which is deliberate — Yada has already read the tag. The night
scene gives no route to the steward on the page; the offer is refused in the same beat,
which keeps the palace off-stage. Open: whether the copied tag should ever be found by
another character is an M8 archive question, not a slice one.

## Endings

- char.ugarit.yada: read — he hears the two names and keeps the dead man's tag; lied to —
  he lets the tag go and reads it himself later; asked — he says he expected his own name;
  copied — he writes his name under the room's line and sits with the clay until it hardens.
