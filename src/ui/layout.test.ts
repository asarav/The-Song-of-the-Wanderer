import { describe, expect, it } from 'vitest'

import { readUiCss, readUiSource } from './sourceText'

/**
 * Layout promises that jsdom cannot measure: the page is a viewport, not a document.
 * Charts, ledgers and scenes each get one full-height surface and scroll internally
 * where a list or a passage is longer than the room. These read the one stylesheet for
 * the declarations a regression would quietly break.
 */
const CSS = readUiCss().replace(/\s+/g, ' ')

function block(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  // Match complete selectors, not a suffix of a descendant selector such as
  // `.stage-scene .beat-art .art-plate` for `.art-plate`.
  const matches = [
    ...CSS.matchAll(new RegExp(`(?:^|[}{]|\\*/)\\s*${escaped}\\s*\\{([^}]*)\\}`, 'g')),
  ]
  return matches.map((match) => match[1]).join(' ')
}

describe('viewport layout', () => {
  it('keeps the chart and the traveller rail as one viewport', () => {
    expect(block('.game-atlas')).toContain('height: 100dvh')
    expect(block('.game-atlas')).toContain('overflow: hidden')
    const columns = CSS.match(
      /\.game \{ display: grid;.*?grid-template-columns: clamp\(([\d.]+)rem/,
    )
    expect(columns).not.toBeNull()
    // 10rem starved the header to 122 px at 816 px; 11.5rem leaves the words room.
    expect(Number(columns?.[1])).toBeGreaterThanOrEqual(11.5)
  })

  it('gives each ledger a screen of its own without growing the document', () => {
    expect(block('.game-atlas .stage-ledger')).toContain('position: absolute')
    expect(block('.game-atlas .stage-ledger')).toContain('overflow: hidden')
    expect(CSS).toContain('.ledger-screen { width: 100%; height: 100%; overflow: auto;')
    expect(CSS).toContain('.ledger-screen .panel { width: min(100rem, 100%); min-height: 100%;')
    expect(CSS).not.toContain('.rail-sheet {')
  })

  it('makes the scene its own viewport instead of a page under the rail', () => {
    expect(block('.game-scene')).toContain('height: 100dvh')
    expect(block('.game-scene')).toContain('overflow: hidden')
    expect(block('.game-scene .stage-scene')).toContain('position: absolute')
    expect(CSS).toContain(
      '.stage-scene .scene { width: min(100%, 96rem); height: 100%; min-height: 0;',
    )
    expect(CSS).not.toContain('calc(100dvh - 8rem)')
    expect(block('.stage-scene .scene > .story')).toContain('overflow-y: auto')
  })

  it('keeps the skip link off the picture until a keyboard reaches it', () => {
    // G21: the link is the first tab stop, not a label on the play surface.
    const link = block('.skip-link')
    expect(link).toContain('position: absolute')
    expect(link).toMatch(/top: -\d/)
    const focused = block('.skip-link:focus')
    expect(focused).toMatch(/top: \d/)
  })

  it('shows the whole picture inside its column while leaving its ratio to the image', () => {
    const plate = block('.art-plate')
    expect(plate).toContain('width: 100%')
    expect(plate).toContain('height: auto')
    expect(plate).toContain('max-height: none')
    expect(plate).toContain('object-fit: contain')
    expect(plate).not.toContain('object-fit: cover')
    expect(CSS).not.toContain('max-height: min(44svh, 28rem)')
    expect(CSS).toContain('grid-template-columns: minmax(0, clamp(16rem, 38vw, 36rem))')
  })

  it('scrolls the scene itself on narrow screens instead of clipping its end', () => {
    expect(block('.stage-scene .scene')).toContain('overflow-y: auto')
    expect(block('.stage-scene .scene')).not.toContain('justify-content: center')
    expect(CSS).toContain('@media (max-width: 64rem) { .stage-scene .scene {')
    expect(CSS).toContain('.stage-scene .scene > .story { flex: 0 0 auto; overflow-y: visible;')
    expect(CSS).toContain(
      '.stage-scene .beat-art .art-plate { width: 100%; height: auto; max-height: none;',
    )
  })

  it('lets the local sketch fill the canvas rather than letterboxing a square', () => {
    const frame = block('.map-canvas-local .map-frame')
    expect(frame).toContain('width: 100%')
    expect(frame).toContain('height: 100%')
    expect(frame).toContain('aspect-ratio: auto')
  })

  it('keeps the quarter’s reading whole on a narrow screen', () => {
    // The section carries both scales, so the world's column rule is more specific than the
    // bare 52rem media rule. Without the local override the quarter's card stayed a flex
    // column capped at 9.8rem: the plate drew at its own height and the reading was clipped.
    const flexRule = CSS.indexOf('.map-world.has-reading .map-inspector {')
    const localGrid = CSS.indexOf('.map-world.has-reading:has(.map-canvas-local) .map-inspector')
    expect(flexRule).toBeGreaterThan(-1)
    expect(localGrid).toBeGreaterThan(flexRule)
    expect(CSS).toContain('.map-inspector-figure .art-plate')
    expect(CSS).toContain('height: 4.6rem')
  })

  it('keeps the world chart’s reading whole in its bottom bar', () => {
    // Below 64rem the world reading sits in a 10rem bar. As a flex column the picture took a
    // row of its own and a reading of more than two lines ran past the bar's clipped edge.
    expect(CSS).toContain('.map-world:has(.map-canvas-world) .map-inspector')
    expect(CSS).toContain(
      "grid-template-areas: 'figure head' 'figure title' 'figure text' 'figure trade' 'figure hint'",
    )
    expect(CSS).toContain('max-height: 10rem')
    expect(CSS).toContain('.map-world:has(.map-canvas-world) .map-inspector-figure figcaption')
  })

  it('floats the reading over the chart without resizing it', () => {
    expect(block('.map-world .map-canvas')).toContain('right: 0')
    expect(CSS).toContain('.map-world .map-inspector.side-left')
    expect(CSS).toContain('pointer-events: none')
    expect(CSS).not.toContain('.map-world:not(.has-reading) .map-canvas')
    expect(CSS).toContain('.map-fog-ground')
  })

  it('keeps every sign on every chart one weight on screen at every zoom', () => {
    // A stroke in chart units is multiplied by the zoom: a road casing is wider than the
    // strait it crosses, the coast a black band over its own shore. Every line that is a
    // sign rather than ground is painted in the frame's space instead, on the world
    // chart, on the crossing's chart and on the quarter's plan.
    const lines = [
      '.map-canvas-world .map-land',
      '.map-canvas-world .map-terrain',
      '.map-canvas-world .map-lake-natural',
      '.map-canvas-world .map-road-natural',
      '.map-canvas-world .map-border-natural',
      '.map-canvas-world .map-river-natural',
      '.map-canvas-world .map-river-bank',
      '.map-canvas-world .map-mountains-back',
      '.map-canvas-world .map-mountains',
      '.map-canvas-world .map-region.fog',
      '.map-canvas-world .map-route-casing',
      '.map-canvas-world .map-route',
      '.map-canvas-world .map-route.closed',
      '.travel-map .map-land',
      '.travel-map .map-terrain',
      '.travel-map .map-lake-natural',
      '.travel-map .map-road-natural',
      '.travel-map .map-border-natural',
      '.travel-map .map-river-natural',
      '.travel-map .map-river-bank',
      '.travel-map .map-mountains-back',
      '.travel-map .map-mountains',
      '.map-travel-route-casing',
      '.map-travel-route',
      '.map-travel-stop circle',
      '.map-travel-stop.next .map-travel-next-ring',
      '.map-travel-origin',
      '.map-travel-destination-ring',
      '.map-travel-destination',
      '.map-travel-marker',
      '.map-canvas-local .map-local-boundary',
      '.map-canvas-local .map-local-wall',
      '.map-canvas-local .map-local-inner-wall',
      '.map-canvas-local .map-local-road-edge',
      '.map-canvas-local .map-local-road',
      '.map-canvas-local .map-street',
      '.map-canvas-local .map-street-line',
      '.map-canvas-local .map-local-water-body',
      '.map-canvas-local .map-local-water-shore',
      '.map-canvas-local .map-local-mole-edge',
    ]
    for (const selector of lines) {
      const rule = block(selector)
      expect(rule, selector).toContain('vector-effect: non-scaling-stroke')
      expect(rule, selector).toMatch(/stroke-width: [\d.]+px/)
    }
  })

  it('draws every dash on every chart in the frame space as well', () => {
    // A dash list in chart units is a row of ninety-pixel bars at 1300%; a dashed line is
    // read as a band, not as a line. Each dashed stroke on a chart names its dashes in px.
    const dashed = [
      '.map-canvas-world .map-border-natural',
      '.map-canvas-world .map-region.fog',
      '.map-canvas-world .map-route',
      '.map-canvas-world .map-route.closed',
      '.travel-map .map-border-natural',
      '.map-travel-route',
      '.map-travel-stop.next .map-travel-next-ring',
      '.map-canvas-local .map-street-line',
    ]
    for (const selector of dashed) {
      expect(block(selector), selector).toMatch(/stroke-dasharray: [\d.]+px/)
    }
  })

  it('scales a road journey’s tiles only, and leaves every other chart as it was', () => {
    // A tile written in chart units spreads with the zoom: at 1300% the sea is one flat
    // colour and the water, the grid and the fog are gone from between the marks. A road
    // journey is the sheet a reader zooms to follow a road, so it scales each tile by the
    // inverse zoom and writes its tile strokes in tile units — a pixel width inside a
    // scaled tile paints a tenth of a pixel. The world chart, the quarter plan and a sea
    // crossing keep their tiles in chart units, so their strokes stay px in the frame.
    for (const selector of [
      '.map-canvas-world .map-grid-line',
      '.map-canvas-world .map-sea-line',
      '.travel-map .map-grid-line',
      '.travel-map .map-sea-line',
    ]) {
      const rule = block(selector)
      expect(rule, selector).toMatch(/stroke-width: [\d.]+px/)
      expect(rule, selector).toContain('vector-effect: non-scaling-stroke')
    }
    for (const selector of [
      '.travel-map .map-tiles-fit .map-grid-line',
      '.travel-map .map-tiles-fit .map-sea-line',
    ]) {
      const rule = block(selector)
      expect(rule, selector).toMatch(/stroke-width: [\d.]+;/)
      expect(rule, selector).not.toContain('vector-effect')
    }
    const source = readUiSource()
    const scaled = source.match(
      /patternTransform=\{tileScale \? `scale\(\$\{labelScale\}\)` : undefined\}/g,
    )
    expect(scaled?.length ?? 0).toBe(3)
    expect(source.match(/patternTransform=/g)?.length ?? 0).toBe(3)
    // The distinction is the route's own kind: a road is a journey, a sea route a crossing.
    expect(source).toContain("tileScale={routeKind === 'road'}")
    expect(source).toContain('index.routes.get(view.routeId)?.kind')
  })

  it('never fills a route, so no route closes into a wedge', () => {
    // A polyline fills its own closing edge when no fill is named, and a three-point route
    // closes into a black wedge over the sea — a band where the road should be a line.
    for (const selector of [
      '.map-route-casing',
      '.map-route',
      '.map-travel-route-casing',
      '.map-travel-route',
    ]) {
      expect(block(selector), selector).toContain('fill: none')
    }
  })

  it('pins the world chart, the quarter plan and the crossing chart to their weights', () => {
    // These are the widths recorded for those three surfaces before the journey chart's
    // tiles were scaled. A shared-sketch edit, or a chart drifting back to chart units,
    // fails here rather than in a screenshot nobody took.
    const recorded: Array<[string, string]> = [
      ['.map-canvas-world .map-land', '1.3px'],
      ['.map-canvas-world .map-route-casing', '5.2px'],
      ['.map-canvas-world .map-route', '2.3px'],
      ['.map-canvas-world .map-border-natural', '1.1px'],
      ['.travel-map .map-land', '1.2px'],
      ['.travel-map .map-grid-line', '1.4px'],
      ['.travel-map .map-sea-line', '1.2px'],
      ['.map-travel-route-casing', '2.6px'],
      ['.map-travel-route', '1.5px'],
      ['.map-travel-destination-ring', '2px'],
      ['.map-canvas-local .map-local-wall', '6px'],
      ['.map-canvas-local .map-street', '12px'],
    ]
    for (const [selector, width] of recorded) {
      expect(block(selector), selector).toContain(`stroke-width: ${width}`)
      expect(block(selector), selector).toContain('vector-effect: non-scaling-stroke')
    }
  })

  it('sizes every mark the journey view can draw, and knows the ones it cannot', () => {
    // The journey chart draws one route for every travel mode: `TravelMapView` carries no
    // mode, so caravan, horse, own pace, coastal and open water all reach the same five
    // marks. This list is the whole set the overlay can paint — route casing, route, stop
    // dots, the next stop's ring, the origin, the destination's ring and dot, the halo and
    // the traveller — plus the ground its road is read over.
    const strokes = [
      '.map-travel-route-casing',
      '.map-travel-route',
      '.map-travel-stop circle',
      '.map-travel-stop.next .map-travel-next-ring',
      '.map-travel-origin',
      '.map-travel-destination-ring',
      '.map-travel-destination',
      '.map-travel-marker',
      '.travel-map .map-land',
      '.travel-map .map-terrain',
      '.travel-map .map-lake-natural',
      '.travel-map .map-road-natural',
      '.travel-map .map-border-natural',
      '.travel-map .map-river-natural',
      '.travel-map .map-river-bank',
      '.travel-map .map-mountains-back',
      '.travel-map .map-mountains',
    ]
    for (const selector of strokes) {
      const rule = block(selector)
      expect(rule, selector).toContain('vector-effect: non-scaling-stroke')
      expect(rule, selector).toMatch(/stroke-width: [\d.]+px/)
    }
    for (const selector of [
      '.map-travel-route',
      '.map-travel-stop.next .map-travel-next-ring',
      '.travel-map .map-border-natural',
    ]) {
      expect(block(selector), selector).toMatch(/stroke-dasharray: [\d.]+px/)
    }
    // A radius is written in chart units, so each one takes the mark scale: the halo, the
    // dots and rings keep the size they have at Fit when the chart is close.
    const source = readUiSource()
    const overlay = source.slice(
      source.indexOf('map-travel-route-casing'),
      source.indexOf('map-travel-marker'),
    )
    const radii = [...overlay.matchAll(/r=\{[^}]+\}/g)].map((match) => match[0])
    expect(radii.length).toBeGreaterThanOrEqual(5)
    for (const radius of radii) expect(radius).toContain('glyphScale')
    // Nothing else is drawn: no direction arrow, no legend inside the chart, no second
    // style per mode. If one of these arrives, this fails and it has to be sized first.
    expect(source).not.toContain('marker-end')
    expect(source).toContain('travel || !compass')
    expect(CSS).not.toMatch(/\.map-travel-[a-z-]*(arrow|legend|key)/)
  })

  it('draws the crossing dots in the sheet cream, not the panel black', () => {
    // `--parchment` on the crossing surface is the panel's near-black (#1a1917), so a dot
    // filled with it was a black disc twenty to forty pixels across over the coast.
    for (const selector of [
      '.travel-map .map-travel-stop circle',
      '.travel-map .map-travel-origin',
      '.travel-map .map-travel-destination-ring',
    ]) {
      expect(block(selector), selector).toContain('fill: #f7f1e2')
      expect(block(selector), selector).not.toContain('var(--parchment)')
    }
  })
})

describe('the crossing fits one window', () => {
  // The crossing is one screen at every size a player uses. Measured on the staged Cyprus
  // crossing at 1280x700, 1024x600, 768x600 and 390x664, `.map-journey` had
  // scrollHeight === clientHeight with the day control and all four choices inside the
  // viewport. These are the rules that gave the height back, and a regression that drops one
  // puts a scrollbar back on the crossing.
  it('restyles the crossing instead of letting it scroll on a short window', () => {
    expect(block('.journey-panel')).toContain('padding: 0.65rem 0.75rem')
    const overview = block('.journey-panel .journey-overview')
    expect(overview).toContain("'map brief' 'map day'")
    expect(overview).toContain("'map brief' 'day day'")
    expect(overview).toContain('grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr)')
  })

  it('takes the height from the chart and never from the day', () => {
    const chart = block('.journey-panel .travel-map svg')
    expect(chart).toMatch(/max-height: 17vh/)
    expect(chart).toMatch(/max-height: 11vh/)
    // Two across on the narrowest phone keeps the four choices two rows high, not four.
    expect(block('.journey-panel .road-action-grid')).toContain(
      'grid-template-columns: repeat(2, minmax(0, 1fr))',
    )
    // The control and its button row are still there; the day is never folded away.
    expect(block('.journey-panel .road-day-on')).toContain('font-size: 0.78rem')
    expect(block('.journey-panel .road-action-grid .btn')).toContain('padding: 0.2rem 0.35rem')
  })

  it('keeps the status band off the day it reports', () => {
    // The crossing's controls sit at the bottom of the panel, so the narrow-screen band that
    // reported a day's work landed on Sail on. Over the crossing it docks under the heading.
    const band = block('.game-atlas:has(.journey-panel) .feedback')
    expect(band).toContain('top: 7rem')
    expect(band).toContain('bottom: auto')
  })
})

describe('the pre-human audit fixes', () => {
  it('lets a click pass through the active-place ring to the mark beneath it', () => {
    // In Miletus the market square sits under "you are here"; the ring swallowed the click.
    expect(block('.map-you-mark')).toContain('pointer-events: none')
  })

  it('keeps the one-time hint off the map caption and off the feedback toast', () => {
    expect(CSS).toContain('.game-atlas:has(.first-step-hint) .map-local-view .map-caption')
    expect(CSS).toContain('.game-atlas .first-step-hint { bottom: 5rem; }')
    expect(CSS).toContain('.game-atlas:has(.feedback) .first-step-hint')
    expect(CSS).toContain('opacity: 0')
  })

  it('gives a short screen a readable quarter instead of a thumbnail', () => {
    expect(CSS).toContain('@media (max-width: 52rem) and (max-height: 34rem)')
    expect(CSS).toContain('max(18rem, calc((100dvh - 24rem) * 1.5))')
    expect(block('.game-atlas .stage-map')).toContain('flex: 0 0 34rem')
  })

  it('lets the run tabs wrap when a large text size needs a second row', () => {
    expect(block('.tabs')).toContain('flex-wrap: wrap')
  })
})
