---
name: SotW UI and Read Models
description: Build the map cockpit and final UI for The Song of the Wanderer — React screens, Zustand adapters, read models, accessibility, text extraction, and truth-vs-knowledge discipline. Use when touching src/ui, src/store, screens, or player-facing views.
---

# UI and read models

Read `docs/ARCHITECTURE.md` §1, §3, and §8 before touching UI. This skill is the working
procedure.

## Core rules

- UI never mutates `GameState`. It dispatches commands.
- The store contains no rules. It is an adapter plus memoised selectors.
- Player-facing views read **knowledge**, never world truth.
- No rules in components. Rules belong in the engine.
- No hard-coded player text. All strings live in content or `src/ui/strings.ts`.
- The map is the base and the cockpit. Do not add a Port page or a Place page.

## Map cockpit

- One map at two depths: **World** and **This place**, with the world zoomable in
  place instead of a separate coast scale.
- Hover or focus floats a reading over the chart; choosing a reachable mark opens a
  reading. The chart itself never reflows, and there is no permanent default panel.
- Known places with no open road are readable but disabled as destinations; unknown
  places stay in fog. Fog covers the whole world at the start.
- A scene is the other full-stage interlude; it returns to the map.
- The rail keeps five groups: **Map · Caravan · People · Journal · Settings**. Caravan,
  People, Journal and Settings are dedicated screens, not sheets over the chart.
- The Caravan screen reads known routes and generated legs; it does not promise a fixed
  waypoint checkpoint or a patrol on every road.
- The place reading reads known prices, threads and the two map actions; an unlearned
  price is absent, never shown as world truth.

## Read models

| View            | Built from                                        | Must not reveal                                  |
| --------------- | ------------------------------------------------- | ------------------------------------------------ |
| Journal         | knowledge entries + journal content               | facts the protagonist never learned              |
| Character index | knowledge + character defs                        | current status if unknown                        |
| Map             | known destinations/routes + rumor state           | closed routes the player has not heard about     |
| Codex           | phase-appropriate authored entries                | deliberate ambiguity resolutions                 |
| Market          | derived destination state + player knowledge      | hidden modifiers without an in-world reason      |
| Day context     | calendar + phases + active events                 | events the protagonist has not learned of        |
| Route view      | route def + route state + knowledge               | unknown closures, fixed waypoints or dangers     |
| Place card      | chosen place + knowledge + derived market/threads | prices or closures the traveller has not learned |

A "no truth leak" test suite is mandatory from M5.

## Component rules

- Components render read models and emit intents.
- Selectors are memoised and side-effect free.
- Loading, empty, and error states are explicit.
- Every unavailable option explains why in-world.
- Forms and lists survive 150–200% text size.
- Color is never the only indicator; use text and shape.

## Accessibility baseline

- Keyboard-only path through every screen.
- Dialogue log available.
- Reduced motion respected.
- Text size control.
- Color-independent indicators.
- Save/load and settings reachable without a mouse.

## Localisation readiness

- Extract every string with a stable key.
- Named placeholders only; no positional interpolation.
- No concatenated sentences for grammar.
- Write variants instead of grammatical hacks.
- Check text expansion in key screens.

## Commands and dispatch

- Components call store actions, never engine functions directly.
- Store actions dispatch commands and expose selectors.
- Async work is UI-level only; engine commands remain synchronous.

## Common mistakes

| Symptom                         | Fix                                       |
| ------------------------------- | ----------------------------------------- |
| Component contains a rule       | Move the rule to the engine and test it   |
| Journal shows an unlearned fact | Read knowledge, not facts                 |
| Map reveals a closed route      | Gate route state by knowledge             |
| Text overflows at 150%          | Use flexible layout and extracted strings |
| Button only works with a mouse  | Add keyboard handlers and focus styles    |
| Hard-coded JSX string           | Move it to content or `strings.ts`        |
| Store mutates state             | Dispatch a command instead                |

## Checklist

- [ ] Screen renders from read models only.
- [ ] No truth leaks into player-facing views.
- [ ] Keyboard path works.
- [ ] Text survives 150% size.
- [ ] Strings are extracted.
- [ ] No rules in components.
- [ ] No Port/Place page was reintroduced.
- [ ] Map cockpit, place card, scene and dedicated ledgers are measured by `pnpm ui:check` at 1280/768.
- [ ] `pnpm check` passes.
