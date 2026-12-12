# ADR-0091 — The game is not a document

- **Status:** accepted
- **Date:** 2026-12-11
- **Related:** ADR-0090 (a wild place can stand on a town's ground)

## Context

The interface is built from HTML, so the browser gives it the browser's own habits. Nothing
in the stylesheets said otherwise, so every heading, every line of prose, every map label and
the chart itself took a text selection: a drag across the screen painted a blue highlight, a
double-click selected a word, and the pointer turned into an I-beam over the story. A player
who dragged the chart to look at it selected the town names instead.

The keyboard had the same problem in a smaller way. A `tabindex` makes anything a Tab stop, and
the journal's reading panel carried one although it does not scroll on its own: the page
scrolls, so the stop did nothing but draw a ring around a whole panel. The world chart's wild
landmarks drew a pointer cursor, which promises a press, but a landmark is read by hovering it
and a press on it does nothing.

## Decision

1. **The page does not take a text selection.** `html` and `body` set `user-select: none` and
   `cursor: default`. Prose, headings, labels, the chart and the chrome inherit both, so a drag
   is a drag and the pointer stays the arrow the game draws.
2. **A field a player types in keeps the text cursor.** `input`, `textarea`, `select`,
   `[contenteditable="true"]` and an explicit `.selectable` class set `user-select: text` and
   `cursor: auto`. The seed on the new-run screen is a field, so it can still be copied; nothing
   else can.
3. **A Tab stop must be something a player can operate.** The accessibility gate now reads every
   surface and fails when a visible Tab stop is not a control — a button, a link, a field, a
   disclosure, or a widget role — or a `tabpanel` that actually scrolls. The journal's panel lost
   its `tabindex`, because it does not scroll and every control inside it is already reachable.
4. **The pointer follows the promise.** A mark that opens something takes `cursor: pointer`; a
   mark that is only read by hovering does not. The world chart's wild landmarks lost their
   pointer cursor; the same marks on a town's quarter keep it, because there they are doors
   (ADR-0090).
5. **The gate proves both directions.** `POINTER_POLICY` in `tools/ui-a11y.ts` is read on all 126
   measured surfaces at 1280 and 768. It reports the body's selection and cursor, every visible
   piece of prose that still selects, every Tab stop that is not operable, and every field or
   copyable string that the page-wide rule has swallowed. Forcing a violation on a live page
   makes it report three problems; the shipped page reports none.
6. **A Tab stop must do something when it is pressed.** A second reading, `activationProblems`,
   walks the Tab order of the title screen and the nine measured screens at 1280, presses Enter
   and then Space on each stop, and compares the DOM, the pressed/selected/current state, the
   dialogs, the storage a save writes and the focus before and after. A field is typed into and
   a select is stepped instead, because that is how a player uses them. A stop that is already in
   the state it sets — a pressed toggle, the current tab, the chosen row — is not asked to change
   anything. A stop that changes nothing is a problem. Making the Credits button inert makes the
   gate fail with its name.
7. **A focus cue that cannot be read is a failure, not a tally.** The gate used to count a
   control whose focus paints no outline, border, shadow or stroke as `unmeasured` and pass it.
   All 24 such readings were one stop, the chart's mark-a-point target, whose only cue was an
   outline on its ancestor frame; a reader looking at the stop itself saw nothing. The target now
   paints its own dashed ink stroke with `non-scaling-stroke`, so the cue is a few pixels at every
   zoom instead of a forty-pixel band at 300%, and the count of unmeasured indicators is zero.
   An unreadable cue is now a problem that names the stop, for example
   `button.map-day-action.map-day-pass "Pass a day (errands, no recovery)"`, and the label reads the
   element's name, class and text, so a finding always says which stop it means.
8. **The one copyable string is the seed.** The Settings screen now shows the run's seed as a
   `.selectable` line, because the seed is how a run is shared and the page-wide rule would
   otherwise swallow it. A real drag over it selects the seed; a real drag over the prose beside
   it selects nothing. The new-run screen's seed field still selects, because it is a field.

## Consequences

- Keyboard navigation is unchanged where it matters: the map's marks, the chart's mark-a-point
  target, the tabs, the fields and every button are still Tab stops with a visible focus cue.
- A player can no longer copy a line of story text with the mouse. That is the intended trade:
  the game reads as a game, not as a document. If a surface ever needs copying, it gets the
  `.selectable` class and the gate allows it there.
- The rule is one place in `theme.css` and two checks in the gate, so a new screen inherits it
  without work.
- Every focus indicator the gate reads is now a cue the gate can see. A fill-only highlight is no
  longer accepted: it either gains an edge the gate can measure or the gate fails and names it.
- The wild mark on a town's quarter had no focus cue: its ring kept the same stroke when it was
  focused. It now darkens to the same focus ink a building mark uses, so a keyboard player can
  see which mark is about to open.
