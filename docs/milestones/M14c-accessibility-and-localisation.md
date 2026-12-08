# M14c — Accessibility and localisation readiness

**Outcome:** access and translation are properties of the five-region build, not
a retrofit after the endings.
**Depends on:** M14b. **Feeds:** M15–M19.

M15–M17 add collapse states, changed places, long jumps and endings. Retrofitting
text size, contrast, focus, key remapping and string extraction after those
surfaces exist is expensive and tends to produce exceptions. This gate makes the
current contracts hold before the world gets one more layer of state.

## Tasks

- [ ] Render every current surface at 200% text size and repair clipping,
      overlap and unreadable contrast at 1280 and 768.
- [ ] Verify keyboard focus, reduced motion, dialogue log, colour independence
      and frequent autosave across map, ledgers and scene.
- [ ] Add remappable controls and document the input contract.
- [ ] Extract every player-visible string; check placeholders and text expansion.
- [ ] Review translated names and forms of address against the cultural notes.
- [ ] Extend `ui:a11y` to every current surface and make a serious contrast or
      semantics finding a gate failure.

## Acceptance

- [ ] `pnpm ui:a11y` reports zero problems at both widths and 200% text.
- [ ] No player-facing string lives only in a component.
- [ ] A full run is possible with keyboard alone.
- [ ] M18 can polish the presentation without discovering a new access contract.
