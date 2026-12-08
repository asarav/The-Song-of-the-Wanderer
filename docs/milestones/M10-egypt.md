# M10 — Egypt and the Nile

**Outcome:** Egypt is many destinations on one river, not one capital: a court, a temple
estate, a frontier, a Delta harbor, a valley town and the river that connects them.
**Depends on:** M9i (foundation hardening), M9d–M9h. **Feeds:** M11, M14b.

## Tasks

### M10-T00 — Entry from Act I

An authored route chain from the Aegean end of Act I to the Delta, with a known crossing
or a fogged point, an authored landfall and a first Egyptian scene.

- [ ] Author the bridge route and its decks; the Act I curtain's promise of the Nile must
      resolve into a crossing, not a menu choice.
- [ ] The first scene names a person, a stake and one thing that can only be learned in
      Egypt.

### M10-T01 — Geography

The Nile, Delta, desert edge, Red Sea coast and their place marks pass the map gate.

- [ ] Author the region geometry: coast, river, terrain, lakes/seas, roads, place marks,
      local water, distance scale and fog grid.
- [ ] `pnpm map:accuracy` and `pnpm map:check` pass for the new region at 1280 and 768.

### M10-T02 — Destinations and institutions

Five destinations with different institutions, prices and ordinary work.

- [ ] Memphis: royal court, audience and service.
- [ ] Thebes: temple estate, festival cycle and scribal office.
- [ ] A Delta harbor: shipping, taxation and a different food economy.
- [ ] Elephantine or a southern frontier town: garrison, frontier law and a different
      price.
- [ ] An agricultural Nile settlement: harvest, water and a household that is not a
      palace.

### M10-T03 — River and generated travel

The Nile is a road with current, wind, ports and seasons.

- [ ] Author Nile modes and a boat where the map requires one; a river crossing cannot be
      made overland where the map says water.
- [ ] Author distance, pace, segments, decks and one-to-two draws on the M9e/M9f grammar.
- [ ] A river leg is slower than a road; the current and wind change the days, not a
      second script.
- [ ] Every arrival is an authored landfall.

### M10-T04 — Cast and arcs

Every recurring person has a place and a life that continues when the traveller leaves.

- [ ] A scribe family split between court and province.
- [ ] A soldier returning from the frontier.
- [ ] A priestess who recognizes a name.
- [ ] A Nubian intermediary navigating two worlds.
- [ ] Local recurring people in households, crafts, markets and temple service.

### M10-T05 — Supply and grain

Nile provisioning and water stops work through the one supply owner.

- [ ] Food and Water are spent at authored leg boundaries; grain is cargo until Food is
      short, then opens with the spoken transition from ADR-0080.
- [ ] Water stops and market provisioning are authored scenes, not a meter.
- [ ] A dry or hungry arrival has a named condition and a visible next choice.

### M10-T06 — Unknown

Nubia and the Red Sea are first a fogged point or a told name, not a menu.

- [ ] A fogged point resolves only to an authored Egyptian landfall and its scene.
- [ ] Nubia and the Red Sea are told before they are marks; no route is invented from a
      bearing or a distance.

### M10-T07 — Content systems

The region carries the common deliverables, not only five places.

- [ ] Codex, journal, rumors, ambient, contests and place events with provenance.
- [ ] Contracts, promises, situations and the Thread ledger; every major situation has a
      non-violent route and deferral or a stated deadline.
- [ ] Art, beat art, portraits, local water and audio ownership recorded.
- [ ] Cast briefs and dossiers under `docs/design/` before content.

### M10-T08 — Chronology

Egypt's phases run from the opening state to its end state; M15 breaks this region with
the rest.

- [ ] Author the phase table, world-event hooks and destination states.
- [ ] Egypt's survival and exhaustion are legible in people and prices, not exposition.

### M10-T09 — Verification

- [ ] `pnpm check` passes.
- [ ] `map:accuracy`, `road:audit`, `explore:audit`, `story:audit`, `prose:lint` pass.
- [ ] A five-destination reachability run completes; one Egyptian character reappears in
      Nubia.
- [ ] `pnpm ui:check` and `ui:a11y` pass at 1280 and 768; a capture index names the
      evidence.
- [ ] Scale and access numbers are entered into M14b/M14c.

## Acceptance

- [ ] Egypt has **five** destinations with different institutions and prices.
- [ ] A river crossing cannot be made overland where the map requires a boat.
- [ ] Every destination has a dossier, cast, hero, intro, night and provenance.
- [ ] The region adds its geography, decks, cast, codex, journal, provenance, art, audio,
      situations, scale and access to the common deliverables.
- [ ] At least one Egyptian character reappears in Nubia.
- [ ] `pnpm content:lint`, `pnpm map:accuracy`, `pnpm road:audit` and `pnpm explore:audit`
      pass.
