---
status: canon
---

# 06 — Observances, seasons and the sky in 1230

What content may assume about the calendar, and what it must not claim.

## 1. Seasons

The playable year has five seasons in the Levant and on Cyprus, authored in
`seasons/*` as day-of-year bands that tile 365 days exactly:

| Season       | Days    | What it is for                                        |
| ------------ | ------- | ----------------------------------------------------- |
| Winter       | 0–89    | Rain, low roads, thin markets; the year's quiet       |
| Spring       | 90–149  | Green hills, sailing opens, first-fruits near the end |
| Early summer | 150–209 | Grain, dry wind, hard light                           |
| Late summer  | 210–299 | Dust, low streams, heat, the hardest inland roads     |
| Autumn       | 300–364 | First rain, harvest, returning green                  |

A season may carry a market multiplier, a road-risk delta and its own weather copy. Those
are **playable approximations**, not a palaeoclimate reconstruction; the design palette is
`05-the-world-in-1230.md` §2.

## 2. Observances

Three observances are authored for the slice:

- **The first fruits** — two days in month 5, at Ugarit and the Levant. A plausible kind of
  agricultural festival; the date and the wording are authored.
- **The pouring** — one day in month 6, on Cyprus. An invented observance in a real
  industry. It claims no attested rite.
- **The harbor market day** — one day in month 9, at Ugarit. An ordinary market day; the
  price effect is authored.

The rule for new copy: an observance records what people **do** and what they **say**.
It never asserts a metaphysical fact. A ritual, a fast, a procession, an omen and an
interpretation are all in scope; "a god appeared" is not.

## 3. The sky

One astronomical event is authored, and it is a **report**:

- `astro.levant.reported-eclipse` — "word comes that the sun was eaten for a while
  yesterday". Visible in the Levant and on Cyprus. `reported: true`.

It is marked `confidence: fictional` with no sources, because it is not a claim that any
dated eclipse was observed at Ugarit. The Ugaritic omen material and later eclipse
candidates are genuinely disputed in the literature; a game that silently picked a date
would be inventing a historical claim. What is authored here is the _social_ fact: people
heard of a darkening and asked what it meant.

Any future astronomical entry follows the same rule: either it cites a source with a
confidence the canon register accepts, or it is `fictional` and says so in its provenance.

## 4. Weather

Weather is presentation. It is chosen by hashing the seed, the day and the region against
the season's authored `weather` copy, so it is stable for a save, never draws from the
seeded streams and never changes state. Reading the sky cannot change an encounter.

## 5. What content may rely on

- `seasonAt`, `phaseAt`, `eraAt` and `activeObservancesAt` are derived from the day; a scene
  may gate on `{ "season": "season.late-summer" }` instead of a flag.
- A region's phase names which destinations exist and which climate they are lived in.
  A destination its phase does not list has no screen.
- Prices and road risk already include the timeline. Content should not add a second
  festival multiplier by hand.
