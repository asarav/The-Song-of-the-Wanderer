---
status: draft
---

# The interface: a chart you inhabit

**Status:** working design · 2026-12-06
**Decision:** [ADR-0073](../DECISIONS/ADR-0073-the-chart-is-the-world.md) · [ADR-0074](../DECISIONS/ADR-0074-ledgers-are-screens-and-the-world-zooms.md)

The game does not have a map screen. The chart is the game's representation of the
world, and everything the traveller can read is laid on it.

## 1. One chart, two depths

```
The world  ──  Here (the place's name)
  \             /
   \   one chart
    \  one rail
     \ one reading
```

- **The world** shows what the traveller has heard of: regions, crossings, fog.
- **Here** is the quarter: named buildings around the mark where they stand. Its tab
  carries the place's own name (Ugarit, not "This place"), and the name in the rail is
  a control that returns to this depth.

The depth switch sits in the chart's top-right instrument cluster. The world has its own
zoom controls: the chart is cropped around the traveller instead of opening a third
"coast" depth. The selected depth and zoom are the chart's state, not a route in the URL
and not a saved location.

## 2. Marks are the only place controls

A place or building is a mark. Hovering or focusing it writes a short readout in the
chart's right margin: the place's picture, name, kind and one or two sentences. The
margin is reserved and empty until a mark is read, so the readout never covers a mark, a
label or the chart key and the chart does not jump when the pointer moves. There is no
default "What you have heard of" section. Choosing a mark with an open road (or the
ground underfoot) opens a reading over the chart; a known place with no open road is
readable on hover but disabled as a destination; unknown places are fog.

There is no second list of places, no numbered menu beside the sketch, no "Enter" row.
The map must be legible enough to be the menu.

## 3. The reading

A reading is a modal page, not an appended card. It has:

- a place context line, a large name, and one close control;
- a measured reading column with an editorial lead (serif, 68ch maximum, generous
  leading, a restrained drop cap);
- a side column for the picture, the folded "Today at …" passage, and other work;
- actions that stay close to the prose; people are listed with their roles, not as
  another grid of cards.

Market, Roads and a chosen crossing use the same modal layer. A reading never grows the
page below the chart, and there is no Clear/Back pair: one close control, Escape, or a
click outside the reading.

## 4. The rail

The left rail is a chart instrument, not a page header. It carries:

1. date, place, purse, weather, health/food/water;
2. five groups: **Map · Caravan · People · Journal · Settings**;
3. sound and text size.

Caravan, People, Journal and Settings are **dedicated screens**. The rail remains the
only persistent navigation; each ledger fills the viewport, scrolls internally when its
list is long, and never grows the document. The map is not dimmed behind a sheet and
there is no sheet close control; the Map group is the way back.

The Journal is a sectioned ledger with a real tablist: **Threads · Entries · Codex ·
Conversation**. It opens on Threads when active work exists and on Entries otherwise.
Threads are a master-detail index, not a folded list: the left pane holds the active
ledger and its filters, and the selected thread appears beside it with the next step,
giver, return place and deadline. A return place can be opened on the world chart without
leaving the Journal through a separate search. Arrow keys move between Journal sections.

## 5. Typography and colour

| Role                | Face                       | Use                                    |
| ------------------- | -------------------------- | -------------------------------------- |
| Names, chart titles | Palatino / Iowan / Georgia | Place names, cartouche, reading titles |
| Long prose          | Georgia                    | Leads, passages, journal entries       |
| Metadata            | Trebuchet MS               | Date, kind, purse, keys, small labels  |

- The interface has one owner per surface. The cockpit, rail and title share warm
  charcoal (`--surface-cockpit`, `--surface-title`); long reading surfaces are muted
  limestone with dark ink (`--surface-stone`, `--surface-ledger-back`); the chart, local
  map and title panel each own their named token, and plates, portraits and thumbnails
  share the one art-frame surface. A surface is painted once: no later palette era,
  duplicate token, inset ring or translucent layer repaints it.
- Terracotta, olive, lapis and muted gold are accents, not grounds. Neither a luminous
  cream page nor a green-black field owns the screen.
- The chart is painted rather than tinted, with limestone plain, fallow and field, forest,
  slate mountains, blue water, terracotta roads and roofs, and stone paths. Gold is an
  accent and a rule, not the ground.
- Hue never carries knowledge on its own. Labels, marks and the fog pattern remain the
  read; colour is the world's material, not a legend the player has to decode.
- The chart fills the stage left to it. It is not a square card floating in a page, and
  the readout has its own margin instead of sitting on the drawing.
- Gold is a rule and a state, not a fill for every element.
- The title is readable from its own opaque band, not from a sheet over the picture. At
  1280 the band owns the text side and the artwork is untouched to its right; at 768 a
  strip of artwork remains visible. No `filter`, `backdrop-filter`, blend mode or
  translucent colour sheet sits on a plate, portrait, thumbnail, backdrop or ambient
  art: a picture's palette is made in the picture.
- Saturation stays restrained and values stay deep. Prefer a cool shadow and a named
  local colour. Never grade artwork with CSS; a scrim is not a surface.
- Uppercase is reserved for short metadata. Section headings are sentence case.
- No generic card grids, no decorative chrome, no second accent colour per screen.

## 6. Motion

- Chart depth changes fade the new drawing in over 180–220ms.
- Readings rise 10px and settle over the chart. No bounce.
- Hover on a mark is a 1.035 scale at most; the readout changes text, not layout.
- Motion is removed under `prefers-reduced-motion`.

## 7. Viewport contract

| Bound           | Value       | What happens                                              |
| --------------- | ----------- | --------------------------------------------------------- |
| Minimum width   | 360 px      | Rail becomes a top strip; chart and reading remain usable |
| Minimum desktop | 1280 × 720  | Full chart, rail, readout and modal; no page scroll       |
| Reference       | 1920 × 1080 | Full chart and side readout                               |
| Maximum         | 3840 × 2160 | Chart grows; type clamps; readout widens                  |
| Gameplay height | 100dvh      | Only sheets scroll internally                             |

The chart and its reserved reading margin use the available height (`calc(100dvh - …)`)
rather than a fixed pixel box.
At 4K the chart grows with the viewport; the reading column stays near 68ch so prose
does not become a wall. At 720p the rail, cartouche and readout compress; the chart is
still the largest object on screen.

## 8. What this rejects

- Caravaneer/Fallout-style walls of text in a panel below the map.
- A map that is one tab among pages.
- Repeating the same places as both marks and a list.
- A Clear/Back pair that leaves the player managing panels instead of travelling.
- Cards inside cards, ornamental borders, and labels in all caps.
