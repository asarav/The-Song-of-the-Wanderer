---
status: canon
---

# Stakes and provisioning in the slice

**Status:** implemented in the playable slice · 2026-11-27
**Decision:** [ADR-0014](../DECISIONS/ADR-0014-one-reserve-and-grain.md)
**Companion:** [Afflictions and road hazards](afflictions-and-road-hazards.md) (ADR-0015) · [The three roads](difficulty.md) (ADR-0016)

## What the player feels

The route screen now says what a passage asks of the body as well as the purse:

```
Coastal — 5 days · 8 shekels · carries 20 minas · 2 Health · 1 Food / 1 Water
Open water — 3 days · 14 shekels · carries 20 minas · 3 Health · 1 Food / 1 Water
```

The player may buy grain in Ugarit or Cyprus before leaving, but it stays cargo. A leg or a
rest spends Food first; only when Food is short does the game open exactly enough carried
grain, one measure for one missing day. It never opens at a market, at booking or at
boarding, and it never opens while Food still covers the cost. When it happens the road
says so: “Your Food ran out. You opened 2 measures of grain; one measure remains.” This is
the last-resort reserve, not a second food counter. A crossing can also go wrong: roughly
one in five at the opening state. A hazard scene may
rescue the traveller, leave a condition, cost health, or force the return. The chance is
derived from the road, the mode, language, known roads, ties, health and world pressure,
not stored; see [Afflictions and road hazards](afflictions-and-road-hazards.md).

A traveller who has spent every shekel on cargo can sell
something, rest, or take a day's work on the quay: three shekels, one day, one Health.
The wage is deliberately poor — enough to buy a passage and a grain ration, never enough
to make labour a better trade than a good crossing.

On the road, a choice can cost Health. Bailing in a squall costs one; going over the side
after a shifting load costs three. If the last point goes while the journey is open, the
scene ends and the road returns the traveller to the port they left. Two days pass. One
cargo item is gone. They wake at 2 of 8 with the shrine scene, not a game-over screen.

## Why this is not a survival meter

There is one **Health** bar, and it is not continuously drained. It changes at authored
moments: boarding, rest, a hard choice, a failed road route. The journey also shows
**Food** and **Water** as days remaining, spent when a leg begins. They are supplies, not
body bars: there is no per-step hunger, thirst, temperature or disease simulation. At zero Food with no grain, or zero Water,
hunger or thirst is a named condition with a stated health cost and a visible penalty on
the next leg. Food at zero while grain remains is a reserve state, and the interface says
so. The design's §21 exclusion on per-step meters still holds; the road's middle ground
is one health bar and two day-counts, not a survival sim.

## Where water comes from

Water is not a trade good; water access is a property of the stop. Every destination
declares `waterAccess`: a named river, well, spring or coast, or an explicit dry marker
with a note. At a stop with a source, the first waterskin of each day is free. Every
further skin that day is bought from a seller for 1 shekel. At a dry stop there is no
free skin: every skin costs 1 shekel, and the market note says why. Mycenae is the Act 1
dry stop. Food stays at 2 shekels a day.

Food and Water are their own bucket. They are day-counts, not minas, and they never take
space in the cargo hold. Their shared limit is `supplyCapacity(state)` in
`src/engine/world/survival.ts`: six tenths of the caravan's hold, rounded, and never
above the schema's 12-day ceiling. At the starting 20 minas that is 12 days; a smaller
caravan carries fewer spare days. The market shows the same number it enforces (“water 5
of 12”) and blocks the draw at it. The free skin is a daily trickle, so a long crossing
still needs bought skins or days spent waiting.

## Why failure is a return

The period gives the failure a shape: a roadside shrine, a votive bowl, a lamp kept by
someone else, and time you cannot account for. The run is not deleted. The player loses
the crossing, the cargo and two days — enough to matter, not enough to make the story
unrecoverable. Permanent endings remain reserved for explicit irreversible choices, which
the slice does not yet contain.

## Tuning knobs

- `STAMINA_MAX` in `src/engine/state/schema.ts`
- `exertionOf` default in `src/engine/world/routes.ts`
- per-mode `exertion` in the route content
- `spendSupplies`, `supplyCapacity` and the `good.grain` reserve rule in
  `src/engine/world/survival.ts`
- `rest` restores `days × 2` and spends `ceil(days / 2)` Food and Water in
  `src/engine/kernel/reduce.ts`; a three-day rest is +6 health for 2 of each supply
- collapse restores 2 and costs 2 days in `src/engine/narrative/journey.ts`

## What is deliberately absent

- No combat HP, attack roll, initiative or combat skill. Health is a consequence track;
  wounds exist as named afflictions with authored remedies, not hit points or body-part
  damage.
- No separate hunger, thirst, fatigue or disease bars. Food and Water are day-counts on the
  journey; starvation, thirst and fever are discrete conditions with treatment tags and do
  not tick down on their own.
- No random death, no forced game over, no “you starved” screen.
- No physical development system yet. The road's skills (Foraging, Wayfinding, Watch,
  Parley) are authored edges that change risk and cost, not a stat sheet or a grind. Raising
  Health or lowering exertion through training still needs its own design and save field.
