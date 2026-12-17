import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'

import { deriveKnownPrices, deriveTradeHint, type TradeHintView } from '@engine/economy'
import { formatDisplayDate } from '@engine/time'
import {
  deriveExploreQuotes,
  deriveFogGrid,
  deriveLocalMap,
  deriveMapScale,
  deriveThreads,
  deriveWorldMap,
  TOWN_BOARD_LIMIT,
  type LocalMarkView,
  type LocalWildView,
  type MapPlaceView,
  type ThreadView,
} from '@engine/views'
import { deriveKnownRoutePath, type KnownRoutePath } from '@engine/world'
import { useGameStore } from '@store/gameStore'
import { artFor } from './art'
import { ArtPlate } from './ArtPlate'
import { BookingNotice } from './BookingNotice'
import { Dialog } from './Dialog'
import { exploreQuoteLine, placeKindLabel, wildActionLabel, wildKindLabel } from './labels'
import {
  LOCAL_MARK_KEY,
  LocalSketch,
  MapCompassBadge,
  Sketch,
  localGlyph,
  type SketchLandmark,
  type SketchPlace,
  type SketchRoute,
} from './MapSketch'
import { Market } from './MarketScreen'
import { PlaceCard } from './PlaceCard'
import { Rich } from './reading'
import { Journey, Roads } from './RoadsScreen'
import { shekels } from './units'
import { WildPlate } from './WildPlate'

// --- map cockpit surface ---

/** A crop of the authored 0–100 chart: its centre and how far in it sits. */
interface WorldView {
  x: number
  y: number
  zoom: number
}

/**
 * How far the crop may run into the chart's open water. A port at the eastern edge cannot
 * be framed with margin while the crop is held inside the paper, so the crop may show this
 * much sea past it (`SEA_MARGIN` is the water the sketch draws).
 */
const CROP_MARGIN = 20

const clampCentre = (value: number, half: number): number =>
  Math.min(100 - half + CROP_MARGIN, Math.max(half - CROP_MARGIN, value))

/** The closest the chart may be read. At 1500% one sketch unit is a fifteenth of the crop. */
const MAX_WORLD_ZOOM = 20
/** The last reveal the player has read, so a reload does not repeat the notice. */
const REVEAL_SEEN_KEY = 'sotw.map.revealSeen'

const roundZoom = (zoom: number): number =>
  Math.min(MAX_WORLD_ZOOM, Math.max(1, Math.round(zoom * 100) / 100))

/** Zoom around a point of the chart, so a landmark under the pointer stays put. */
function zoomAt(view: WorldView, factor: number, anchor: { x: number; y: number }): WorldView {
  const zoom = roundZoom(view.zoom * factor)
  if (zoom === view.zoom) return view
  // The fitted crop is the whole chart, whatever the pointer was over.
  if (zoom === 1) return { zoom, x: 50, y: 50 }
  const oldHalf = 50 / view.zoom
  // At the fitted crop the centre is the chart's middle, by definition.
  const oldX = view.zoom > 1 ? clampCentre(view.x, oldHalf) : 50
  const oldY = view.zoom > 1 ? clampCentre(view.y, oldHalf) : 50
  const newHalf = 50 / zoom
  const rx = (anchor.x - (oldX - oldHalf)) / (oldHalf * 2)
  const ry = (anchor.y - (oldY - oldHalf)) / (oldHalf * 2)
  return {
    zoom,
    x: clampCentre(anchor.x + newHalf - rx * newHalf * 2, newHalf),
    y: clampCentre(anchor.y + newHalf - ry * newHalf * 2, newHalf),
  }
}

/** One step in or out, framed on a place rather than on a point of the paper. */
function zoomTo(view: WorldView, nextZoom: number, focus: { x: number; y: number }): WorldView {
  const zoom = roundZoom(nextZoom)
  if (zoom === view.zoom) return view
  if (zoom === 1) return { zoom, x: 50, y: 50 }
  const half = 50 / zoom
  return { zoom, x: clampCentre(focus.x, half), y: clampCentre(focus.y, half) }
}

export function Map({ active }: { active: boolean }) {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const dispatch = useGameStore((s) => s.dispatch)
  const visitPlace = useGameStore((s) => s.visitPlace)
  const focusTravelRoute = useGameStore((s) => s.focusTravelRoute)
  const travelRoute = useGameStore((s) => s.travelRoute)
  const scale = useGameStore((s) => s.mapDepth)
  const setScale = useGameStore((s) => s.setMapDepth)
  const actCardDismissed = useGameStore((s) => s.actCardDismissed)
  const dismissActCard = useGameStore((s) => s.dismissActCard)
  const [markedPoint, setMarkedPoint] = useState<{ x: number; y: number } | null>(null)
  const [tripRefusal, setTripRefusal] = useState<string | null>(null)
  const [selectedWild, setSelectedWild] = useState<SketchLandmark | null>(null)
  // Each sheet remembers the place it was opened from, so opening another place closes it
  // without an effect: the sheet simply stops matching. `'map'` is the key for a passage
  // opened from the world side, where there is no quarter place yet.
  const [marketOpenAt, setMarketOpenAt] = useState<string | null>(null)
  const [roadsOpenAt, setRoadsOpenAt] = useState<string | null>(null)
  const [hoveredMark, setHoveredMark] = useState<LocalMarkView | null>(null)
  const [hoveredPlace, setHoveredPlace] = useState<SketchPlace | null>(null)
  // A wild place under the pointer reads like a port does: its kind, its name and a
  // picture of what that kind looks like from the road.
  const [hoveredLandmark, setHoveredLandmark] = useState<SketchLandmark | null>(null)
  // The world crop, in the authored 0–100 sketch: where it is centred and how far in.
  // Presentation only — the scroll wheel, the − and + controls and Fit all write it.
  // The sheet is the whole Old World, so it opens framed on the traveller rather than on
  // all of it. Read once from the store as the view is created: a later effect that
  // recentres would fight every pan the reader makes.
  const [worldView, setWorldView] = useState(() => {
    const stored = useGameStore.getState()
    const place = stored.state
      ? deriveWorldMap(stored.state, stored.index).places.find((mark) => mark.current)
      : null
    return place ? { x: place.x, y: place.y, zoom: 3 } : { x: 50, y: 50, zoom: 1 }
  })
  const worldCanvas = useRef<HTMLDivElement | null>(null)
  // The drag handler reads the crop as it stands at pointer-down, not as it stood when
  // the listener was attached.
  const viewRef = useRef(worldView)
  useEffect(() => {
    viewRef.current = worldView
  }, [worldView])

  // Arrow keys and W A S D move the crop, for a reader without a wheel. One press moves a
  // tenth of what the crop shows, so a step never jumps a whole bay. At Fit there is
  // nothing to move, and the clamp keeps the crop on the paper.
  const panWorld = useCallback((dx: number, dy: number): void => {
    setWorldView((view) => {
      if (view.zoom <= 1) return view
      const reach = 50 / view.zoom
      const step = reach * 2 * 0.1
      return {
        ...view,
        x: clampCentre(view.x + dx * step, reach),
        y: clampCentre(view.y + dy * step, reach),
      }
    })
  }, [])

  useEffect(() => {
    if (scale !== 'world' || !active) return undefined
    const onKey = (event: KeyboardEvent): void => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target
      if (
        target instanceof HTMLElement &&
        target.closest('input, textarea, select, [contenteditable="true"]')
      )
        return
      // A card or a passage owns the keys while it is open.
      if (document.querySelector('[role="dialog"]')) return
      const move: Record<string, [number, number]> = {
        arrowleft: [-1, 0],
        arrowright: [1, 0],
        arrowup: [0, -1],
        arrowdown: [0, 1],
        a: [-1, 0],
        d: [1, 0],
        w: [0, -1],
        s: [0, 1],
      }
      const step = move[event.key.toLowerCase()]
      if (!step) return
      event.preventDefault()
      panWorld(step[0], step[1])
    }
    globalThis.addEventListener('keydown', onKey)
    return () => globalThis.removeEventListener('keydown', onKey)
  }, [scale, active, panWorld])
  // Fit letterboxes the square chart in a wide frame, so the chart is drawn smaller than
  // the crop of a zoomed view. A mark compensates for the chart's own scale — pixels per
  // sketch unit — which keeps its size on screen the same at Fit and at 150%, 200% and 400%.
  const [chartScale, setChartScale] = useState(1)
  // The canvas the chart is drawn in, so the sketch knows which part of its crop the
  // reader actually sees: `slice` cuts the viewBox to the frame's shape.
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const node = worldCanvas.current
    if (!node) return undefined
    const measure = (): void => {
      const svg = node.querySelector('svg')
      const box = svg?.viewBox.baseVal
      const rect = svg?.getBoundingClientRect()
      if (!svg || !box || !box.width || !rect || rect.width <= 0) return
      const drawn = rect.width / box.width
      const also = rect.height / box.height
      // `slice` crops, `meet` letterboxes; the chart uses one or the other, never both.
      const slice = (svg.getAttribute('preserveAspectRatio') ?? '').includes('slice')
      const perUnit = slice ? Math.max(drawn, also) : Math.min(drawn, also)
      if (perUnit > 0) setChartScale(rect.width / 100 / perUnit)
      setCanvasSize({ width: rect.width, height: rect.height })
    }
    measure()
    // A frame with no ResizeObserver (jsdom, an old engine) still measures once above.
    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [scale, worldView.zoom])
  // The one place chosen on the world sketch and the one building chosen in the quarter.
  // Both are presentation only and neither is saved; `placeId` is also the seam a card
  // check uses, so the card can be read without a pointer landing on a mark.
  const chosenPlace = useGameStore((s) => s.mapPlace)
  const setChosenPlace = useGameStore((s) => s.setMapPlace)
  const placeId = useGameStore((s) => s.placeId)
  const sceneExit = useGameStore((s) => s.sceneExit)
  const dismissSceneExit = useGameStore((s) => s.dismissSceneExit)

  // Opening a place closes the other reading surface; the mark itself is the control. The
  // reset happens while rendering, which is React's documented way to adjust state when a
  // prop changes: an effect would paint the old sheet for a frame and cascade a second render.
  const sheetPlace = placeId ?? 'map'
  // The chart is a record of what the traveller has seen, so a crossing that clears fog
  // has to say so: the new names are what the days bought. The engine writes the names it
  // added to a flag, because the map is not on screen while the crossing runs.
  const freshFlagRaw = state?.player.flags['map.fresh']
  const freshFlag = typeof freshFlagRaw === 'string' ? freshFlagRaw : undefined
  const [dismissedReveal, setDismissedReveal] = useState<string | null>(null)
  const seenReveal =
    typeof window === 'undefined' ? null : window.localStorage.getItem(REVEAL_SEEN_KEY)
  const freshPlaces =
    freshFlag && freshFlag !== dismissedReveal && freshFlag !== seenReveal
      ? freshFlag.split(',').map((id) => index.destinations.get(id)?.name ?? id)
      : []
  const [sheetsFor, setSheetsFor] = useState(sheetPlace)
  if (sheetsFor !== sheetPlace) {
    setSheetsFor(sheetPlace)
    setMarketOpenAt(null)
    setRoadsOpenAt(null)
  }
  const marketOpen = marketOpenAt !== null && marketOpenAt === sheetPlace
  const roadsOpen = roadsOpenAt !== null && roadsOpenAt === sheetPlace

  // A wheel is the way most people reach for a map, and it has to refuse the page scroll,
  // so it is a native listener beside React. It sits above the early returns and gives its
  // work to the same two pure functions the − and + controls use.
  useEffect(() => {
    const node = worldCanvas.current
    if (!node) return undefined
    const onWheel = (event: WheelEvent): void => {
      const svg = node.querySelector('svg')
      const matrix = svg?.getScreenCTM()
      if (!svg || !matrix) return
      event.preventDefault()
      const point = svg.createSVGPoint()
      point.x = event.clientX
      point.y = event.clientY
      const onChart = point.matrixTransform(matrix.inverse())
      const factor = event.deltaY < 0 ? 1.25 : 0.8
      setWorldView((view) => zoomAt(view, factor, { x: onChart.x, y: onChart.y }))
    }
    node.addEventListener('wheel', onWheel, { passive: false })

    // A zoomed chart is dragged too: the hand moves the crop by the same clamp the wheel
    // obeys, so a port stays framed and the paper plus its margin is never left behind.
    let drag: { id: number; px: number; py: number; view: WorldView; scale: number } | null = null
    let moved = false
    const onPointerDown = (event: PointerEvent): void => {
      const view = viewRef.current
      if (view.zoom <= 1 || event.button !== 0) return
      const svg = node.querySelector('svg')
      if (!svg) return
      const rect = svg.getBoundingClientRect()
      drag = {
        id: event.pointerId,
        px: event.clientX,
        py: event.clientY,
        view,
        scale: rect.width / (100 / view.zoom),
      }
      moved = false
      // The capture is taken when the hand actually moves, not on the press: a capture on
      // the press retargets the click to the canvas, and a mark under a zoomed chart would
      // never receive it.
    }
    const onPointerMove = (event: PointerEvent): void => {
      if (!drag || drag.id !== event.pointerId) return
      const dx = (event.clientX - drag.px) / drag.scale
      const dy = (event.clientY - drag.py) / drag.scale
      if (!moved && Math.hypot(dx, dy) * drag.scale < 4) return
      if (!moved) {
        node.setPointerCapture(event.pointerId)
        node.classList.add('is-dragging')
      }
      moved = true
      const half = 50 / drag.view.zoom
      setWorldView({
        zoom: drag.view.zoom,
        x: clampCentre(drag.view.x - dx, half),
        y: clampCentre(drag.view.y - dy, half),
      })
    }
    const endDrag = (event: PointerEvent): void => {
      if (!drag || drag.id !== event.pointerId) return
      drag = null
      node.classList.remove('is-dragging')
      if (node.hasPointerCapture(event.pointerId)) node.releasePointerCapture(event.pointerId)
    }
    // A drag that ends on a mark must not also open it: the first click after a drag is
    // swallowed at the canvas, before the mark's own handler sees it.
    const swallowClick = (event: MouseEvent): void => {
      if (!moved) return
      moved = false
      event.stopPropagation()
      event.preventDefault()
    }
    node.addEventListener('pointerdown', onPointerDown)
    node.addEventListener('pointermove', onPointerMove)
    node.addEventListener('pointerup', endDrag)
    node.addEventListener('pointercancel', endDrag)
    node.addEventListener('click', swallowClick, true)
    return () => {
      node.removeEventListener('wheel', onWheel)
      node.removeEventListener('pointerdown', onPointerDown)
      node.removeEventListener('pointermove', onPointerMove)
      node.removeEventListener('pointerup', endDrag)
      node.removeEventListener('pointercancel', endDrag)
      node.removeEventListener('click', swallowClick, true)
    }
  }, [scale])

  if (!state) return null
  // The crossing is the map's first face while it is under way; when it ends the
  // traveller is returned to the quarter, not to a separate page.
  if (state.narrative.journey) {
    return (
      <section className="map-world map-journey" aria-label="The crossing">
        <Journey />
      </section>
    )
  }
  const local = deriveLocalMap(state, index)
  // The key is the quarter's own marks, not a fixed list of everything a city could have.
  const localKey = local
    ? [
        ...new Set([
          ...local.marks.map(localGlyph),
          // A wild place on the town's ground is one of the quarter's own marks, so the
          // key names it too (ADR-0090).
          ...local.wilds.map((wild) => wild.kind),
        ]),
      ]
        .map((glyph) => LOCAL_MARK_KEY[glyph] ?? placeKindLabel(glyph))
        .join(' · ')
    : ''
  const world = deriveWorldMap(state, index)
  const fog = deriveFogGrid(state, index)
  const mapScaleView = deriveMapScale(state, index)
  const savedMark = state.player.flags['map.markedPoint']
  const savedPoint =
    typeof savedMark === 'string' ? savedMark.split(',').map((value) => Number(value)) : []
  const readingMark =
    markedPoint ??
    (savedPoint.length === 2 && Number.isFinite(savedPoint[0]) && Number.isFinite(savedPoint[1])
      ? { x: savedPoint[0] as number, y: savedPoint[1] as number }
      : null)
  const here = index.destinations.get(state.player.location)?.name ?? 'here'
  // Travel choices are measured from the ground you are standing on, not from the
  // sketch's current crop: a sea road must stay choosable on the world view.
  const directRoutes = world.routes.filter(
    (route) => route.from === state.player.location && route.drawn,
  )
  const routeTo = new globalThis.Map(directRoutes.map((route) => [route.to, route]))
  // A mark is a control only when there is an open road to it (or it is the ground
  // underfoot). A known place with no open road still reads on hover, but cannot be
  // chosen as if walking there were possible.
  const reachable = new Set([
    state.player.location,
    ...directRoutes.filter((route) => route.open).map((route) => route.to),
  ])
  // Every mark on the chart answers the pointer, road or no road: a known place is a
  // reading. Only the reachable ones are offered a walk, and the card says which.
  const knownMarks = new Set(world.places.map((place) => place.id))
  const roadless = new Set([...knownMarks].filter((id) => !reachable.has(id)))

  const scaleTabs: { id: 'local' | 'world'; label: string }[] = [
    { id: 'local', label: here },
    { id: 'world', label: 'World Map' },
  ]
  const features = world.features
  const places = world.places
  const chosen = chosenPlace ? places.find((place) => place.id === chosenPlace) : undefined
  const chosenRoute = chosen ? routeTo.get(chosen.id) : undefined
  const chosenPath = chosen && !chosenRoute ? deriveKnownRoutePath(state, index, chosen.id) : null
  // A price at a port the traveller has never traded in is knowledge they do not have;
  // the hint says so instead of reading the market's truth.
  const hint =
    chosen && chosen.id !== state.player.location ? deriveTradeHint(state, index, chosen.id) : null
  const returning = chosen
    ? deriveThreads(state, index).filter(
        (thread) =>
          thread.returnPlace === chosen.id &&
          (thread.state === 'open' || thread.state === 'waiting'),
      )
    : []
  // A road chosen from the Roads sheet still highlights its far end on the sketch.
  const roadTarget = directRoutes.find((route) => route.id === travelRoute)?.to
  const selectedId = chosen?.id ?? roadTarget
  // A convenience once earned: hovering a mark names the prices the traveller knows
  // there for goods already in the hold — stood in, or told, and nothing else.
  const carried = new Set(
    state.player.inventory.filter((entry) => entry.quantity > 0).map((entry) => entry.item),
  )
  const placeTips = new globalThis.Map<string, string>()
  for (const place of places) {
    const known = deriveKnownPrices(state, index, place.id).filter((entry) =>
      carried.has(entry.item),
    )
    if (known.length === 0) continue
    placeTips.set(
      place.id,
      [
        place.name,
        ...known.map(
          (entry) =>
            `${entry.name}: ${shekels(entry.sell)}${
              entry.told ? ` told on day ${entry.day ?? '?'}` : ''
            }`,
        ),
      ].join('\n'),
    )
  }

  // Hover and focus feed one quiet readout in the chart's margin. The map itself stays
  // uncluttered; a mark is a control, and the reading is a sentence or two, not a page.
  const localSelected = local?.marks.find((mark) => mark.id === placeId)
  // A wild place that stands on the town's ground is chosen the same way a building is:
  // the mark is the control, and its card is the door into it (ADR-0090).
  const localWild = local?.wilds.find((wild) => wild.id === placeId)
  // While the place card is open, the margin inspector would print the same description
  // a second time over the chart. One reading surface at a time.
  const placeCardOpen = Boolean(
    active &&
    placeId &&
    !localWild &&
    !chosen &&
    !selectedWild &&
    !sceneExit &&
    !marketOpen &&
    !roadsOpen &&
    !travelRoute,
  )
  const wildCardOpen = Boolean(
    active &&
    localWild &&
    !chosen &&
    !selectedWild &&
    !sceneExit &&
    !marketOpen &&
    !roadsOpen &&
    !travelRoute,
  )
  const readMark = hoveredMark ?? (placeCardOpen ? undefined : localSelected)
  const readPlace = hoveredPlace
  const readWild = readPlace ? undefined : hoveredLandmark
  const readRoute = readPlace ? routeTo.get(readPlace.id) : undefined
  const readCurrent = readPlace?.id === state.player.location
  // A port's trade is the first thing a trader wants from a name on the chart: what to
  // buy here and where it sells. The card carries the full table; the margin reading
  // carries the one line.
  const readTrade = readPlace && !readCurrent ? deriveTradeHint(state, index, readPlace.id) : null
  const readBest = readTrade?.lines
    .filter((line) => line.margin !== null)
    .sort((a, b) => (b.margin ?? 0) - (a.margin ?? 0))[0]
  const inspection = readPlace
    ? {
        name: readPlace.name,
        kind: placeKindLabel(readPlace.kind),
        text: readCurrent
          ? 'You are standing here.'
          : readRoute
            ? readRoute.open
              ? `${readRoute.name} · ${readRoute.days} ${readRoute.days === 1 ? 'day' : 'days'} from ${here}.`
              : (readRoute.reason ?? 'This road is closed.')
            : `A known place. Ask in ${here} for the road.`,
        note: readPlace.current ? 'You are here' : undefined,
        trade: readPlace.current
          ? undefined
          : readBest
            ? `Buy in ${here} · sell in ${readPlace.name}. ${readBest.name}: +${readBest.margin} on a unit.`
            : `Buy in ${here} · sell in ${readPlace.name}. Prices there are unknown.`,
      }
    : readWild
      ? {
          name: readWild.name,
          kind: wildKindLabel(readWild.kind),
          text:
            index.wilds.get(readWild.id)?.variants[0]?.text ??
            'Wild ground, known by the road that passes it.',
          note: 'Known from the road',
        }
      : readMark
        ? {
            name: readMark.name,
            kind: placeKindLabel(readMark.kind),
            text: readMark.description,
            note: undefined,
          }
        : null

  // The mark carries its own picture. If it has none, the readout says so rather than
  // borrowing a picture of somewhere else.
  const inspectionArt = readPlace ? index.destinations.get(readPlace.id)?.art : readMark?.art
  const inspectionImage = artFor(inspectionArt)
  // A wild place has no photograph and no painting of its own; the chart draws the
  // silhouette its kind is known by, so the reading is never an empty frame.
  const inspectionWild = readWild?.kind

  // Zoom keeps the place underfoot in the middle of the crop until the reader centres
  // it elsewhere, and never lets the crop leave the authored 0–100 sketch. It is
  // presentation only; no save field changes.
  const worldZoom = worldView.zoom
  const zoomFocus = world.places.find((place) => place.current) ?? world.places[0]
  const half = 50 / worldZoom
  // A wide frame crops the square crop top and bottom, so the mark's own name — written
  // above it — would be cut at high zoom. The crop sits a little above the mark instead.
  const labelBias = worldZoom > 1 ? Math.min(1.2, half * 0.06) : 0
  const centreX = worldZoom > 1 ? clampCentre(worldView.x, half) : 50
  const centreY = worldZoom > 1 ? clampCentre(worldView.y - labelBias, half) : 50
  const worldViewBox = `${centreX - half} ${centreY - half} ${half * 2} ${half * 2}`

  // The buttons frame the place underfoot: a reader who presses + wants their own port
  // larger, not the middle of the chart. A wheel keeps the point under the pointer still
  // instead, which is what a hand on a wheel expects.
  const zoomWorld = (nextZoom: number, anchor?: { x: number; y: number }): void => {
    const focus = { x: zoomFocus?.x ?? 50, y: zoomFocus?.y ?? 50 }
    setWorldView((view) =>
      anchor ? zoomAt(view, nextZoom / view.zoom, anchor) : zoomTo(view, nextZoom, focus),
    )
  }

  // Fit shows the whole chart, so a wide frame letterboxes it in its own sea rather than
  // cutting the north and south edges away; a zoomed crop fills the frame instead.
  const worldFit = worldZoom > 1 ? 'xMidYMid slice' : 'xMidYMid meet'

  // What the reader can actually see of the crop. `slice` cuts the square viewBox to the
  // frame's shorter side, so the visible chart is not the viewBox: a name near the long
  // edge would be drawn half outside it and read as a fragment.
  const visibleChart = (() => {
    const left = centreX - half
    const top = centreY - half
    const width = half * 2
    const height = half * 2
    if (worldZoom <= 1 || canvasSize.width <= 0 || canvasSize.height <= 0) {
      return { left, top, right: left + width, bottom: top + height }
    }
    const scale = Math.max(canvasSize.width / width, canvasSize.height / height)
    const seenWidth = canvasSize.width / scale
    const seenHeight = canvasSize.height / scale
    const seenLeft = left + (width - seenWidth) / 2
    const seenTop = top + (height - seenHeight) / 2
    return {
      left: seenLeft,
      top: seenTop,
      right: seenLeft + seenWidth,
      bottom: seenTop + seenHeight,
    }
  })()

  // The readout floats on the side away from the mark, so it never covers the thing
  // being read. The chart itself never reflows when the pointer moves.
  const inspectorSide =
    readPlace && readPlace.x > 65
      ? 'left'
      : readWild && readWild.x > 62
        ? 'left'
        : readMark && readMark.x > 62
          ? 'left'
          : 'right'

  // One click on the chart asks the engine's own plan both ways. The player does not have
  // to say how they travel: the ground under the mark says it. A sea mark is sailed and a
  // land mark is walked; when both plans reach the same shore, the shorter one leads.
  const trip = markedPoint ? deriveExploreQuotes(state, index, markedPoint) : null
  // The days, food and water come from the same leg plan the command runs, so the price
  // on the mark is the price paid.
  const wayLine = exploreQuoteLine
  const canWalk = Boolean(trip && trip.foot.days !== null && !trip.foot.blocker)
  const canSail = Boolean(trip && trip.boat.days !== null && !trip.boat.blocker)
  let planned: 'foot' | 'boat' | null = null
  if (canWalk && canSail) {
    planned = (trip?.foot.days ?? 0) <= (trip?.boat.days ?? 0) ? 'foot' : 'boat'
  } else if (canWalk) {
    planned = 'foot'
  } else if (canSail) {
    planned = 'boat'
  } else if (trip?.foot.days !== null) {
    planned = 'foot'
  } else if (trip?.boat.days !== null) {
    planned = 'boat'
  }
  // A sea leg is not one boat: the crossing has its own modes, each with a fare and a
  // length, and the harbour has scheduled passages on top of them. The card names them
  // instead of charging the first boat in the list.
  // The authored crossing, not the drawn one: a landfall can be known while its road is
  // not, and the boats on it are still the boats that sail it.
  const boatRouteDef = trip?.boat.landfallId
    ? [...index.routes.values()].find(
        (route) => route.from === state.player.location && route.to === trip.boat.landfallId,
      )
    : undefined
  const boatServices = boatRouteDef?.services ?? []
  // A passage can only be chosen from the sheet when the crossing is known.
  const boatKnown = Boolean(trip?.boat.landfallId && routeTo.has(trip.boat.landfallId))
  const openPassage = (): void => {
    if (!boatRouteDef || !boatKnown) return
    setMarkedPoint(null)
    setRoadsOpenAt(sheetPlace)
    focusTravelRoute(boatRouteDef.id)
  }
  const closeTrip = (): void => {
    setMarkedPoint(null)
    setTripRefusal(null)
  }
  const setOut = (mode: 'foot' | 'boat'): void => {
    if (!markedPoint) return
    const before = useGameStore.getState().state
    dispatch({ type: 'explore', x: markedPoint.x, y: markedPoint.y, mode })
    const after = useGameStore.getState()
    if (after.state !== before) {
      setMarkedPoint(null)
      setTripRefusal(null)
      return
    }
    setTripRefusal(after.feedback ?? 'That way cannot be taken now.')
  }

  return (
    <section
      className={`${active ? 'map-world' : 'map-world map-world-passive'} map-${scale}-view${inspection ? ' has-reading' : ''}`}
      style={{ '--world-label-inverse': 1 / worldZoom } as CSSProperties}
      aria-label="The map"
    >
      <h1 className="sr-only">Map of {here}</h1>

      {freshPlaces.length > 0 ? (
        <p className="map-reveal" role="status">
          <strong>New on the chart:</strong> {freshPlaces.join(', ')}.
          <button
            type="button"
            className="btn small"
            onClick={() => {
              if (freshFlag && typeof window !== 'undefined') {
                window.localStorage.setItem(REVEAL_SEEN_KEY, freshFlag)
              }
              setDismissedReveal(freshFlag ?? null)
            }}
          >
            Noted
          </button>
        </p>
      ) : null}

      <header className="map-hud">
        <div className="map-cartouche">
          <p className="map-context">{scale === 'local' ? 'Here' : 'The known world'}</p>
          <h2>{scale === 'local' ? here : 'World Map'}</h2>
          <p className="map-date">{formatDisplayDate(state.calendar.day)}</p>
        </div>

        <div className="map-controls">
          <div className="map-tabs" role="group" aria-label="Map scale">
            {scaleTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={scale === tab.id ? 'map-tab active' : 'map-tab'}
                aria-pressed={scale === tab.id}
                onClick={() => {
                  setScale(tab.id)
                  setHoveredMark(null)
                  setHoveredPlace(null)
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="map-days" role="group" aria-label="Time">
            <button
              type="button"
              className="map-day-action map-day-pass"
              title="Pass a day (errands, no recovery)"
              onClick={() => dispatch({ type: 'advanceTime', days: 1 })}
            >
              Pass a day
            </button>
            <button
              type="button"
              className="map-day-action map-day-rest"
              title={
                state.player.food >= 2 && state.player.water >= 2
                  ? 'Rest three days (heals 6, uses 2 Food and Water)'
                  : 'You need 2 Food and 2 Water to rest three days.'
              }
              disabled={state.player.food < 2 || state.player.water < 2}
              onClick={() => dispatch({ type: 'rest', days: 3 })}
            >
              Rest three days
            </button>
          </div>

          {scale === 'world' ? (
            <div className="map-zoom" role="group" aria-label="World zoom">
              <button
                type="button"
                className="map-tool"
                aria-label="Zoom out"
                title="Zoom out"
                disabled={worldZoom <= 1}
                onClick={() => zoomWorld(worldZoom - 0.5)}
              >
                −
              </button>
              <span className="map-zoom-value" aria-live="polite">
                {Math.round(worldZoom * 100)}%
              </span>
              <button
                type="button"
                className="map-tool"
                aria-label="Zoom in"
                title="Zoom in (or scroll the chart)"
                disabled={worldZoom >= MAX_WORLD_ZOOM}
                onClick={() => zoomWorld(worldZoom + 0.5)}
              >
                +
              </button>
              <button
                type="button"
                className="map-tool map-zoom-fit"
                aria-label="Fit the whole world"
                title="Fit the whole world"
                disabled={worldZoom === 1}
                onClick={() => setWorldView({ x: 50, y: 50, zoom: 1 })}
              >
                Fit
              </button>
            </div>
          ) : null}
        </div>
      </header>

      {scale === 'local' ? (
        local ? (
          <div className="map-canvas map-canvas-local">
            <LocalSketch
              view={local}
              selectedId={placeId ?? undefined}
              onVisit={(entry) => {
                setChosenPlace(null)
                visitPlace(entry.id)
              }}
              onVisitWild={(wild) => {
                setChosenPlace(null)
                visitPlace(wild.id)
              }}
              onHover={setHoveredMark}
            />
          </div>
        ) : (
          <p className="map-empty">There is no quarter to walk until you land.</p>
        )
      ) : null}

      {scale === 'world' ? (
        <div
          className="map-canvas map-canvas-world"
          ref={worldCanvas}
          data-zoomed={worldZoom > 1 ? 'true' : undefined}
        >
          <Sketch
            regions={world.regions}
            places={world.places}
            landmarks={world.landmarks}
            routes={world.routes}
            features={features}
            label="Sketch of the regions and places you know"
            labelScale={1 / worldZoom}
            // Marks shrink as the chart is pulled back: at Fit a port is a small sign, and
            // it grows to full size by 300%. Three ports a few units apart stay three
            // separate marks instead of one gold clot.
            markScale={chartScale * Math.min(1, 0.4 + 0.2 * worldZoom)}
            // At Fit the whole Old World is in frame and its marks crowd each other, so
            // the chart draws the coarse reading until the traveller zooms in.
            detail={worldZoom >= 2.5 ? 'full' : 'coarse'}
            crop={visibleChart}
            // The compass lives in the legend on this sheet: a rose drawn on the paper
            // slides out of the crop as soon as the reader zooms or pans.
            compass={false}
            // Ports a couple of units apart keep their screen size at every zoom, so at Fit
            // their glyphs sit on each other. The chart picks the mark nearest the pointer.
            nearestHit
            onSelect={(place) => {
              visitPlace(null)
              setChosenPlace(place.id)
            }}
            selectable={knownMarks}
            roadless={roadless}
            selectedId={selectedId}
            placeTips={placeTips}
            viewBox={worldViewBox}
            preserveAspectRatio={worldFit}
            scale={mapScaleView}
            fog={fog}
            markedPoint={readingMark ?? undefined}
            onHover={setHoveredPlace}
            onHoverLandmark={setHoveredLandmark}
            onSelectWild={(mark) => {
              setSelectedWild(mark)
              setMarkedPoint(null)
              setChosenPlace(null)
              visitPlace(null)
            }}
            onMark={(point) => {
              // First the mark, then the plan: a click anywhere fixes the point and opens
              // the card, and the card is what spends the days. A click on a mark is
              // resolved by the chart before this, so a port still opens its own card.
              setMarkedPoint(point)
              setTripRefusal(null)
              setSelectedWild(null)
              setChosenPlace(null)
              // The card of the last scene would otherwise hold the chart: the click is
              // the player saying they are done with that moment, and the trip card is
              // what they asked for.
              if (sceneExit) dismissSceneExit()
            }}
          />
        </div>
      ) : null}

      {scale === 'world' && active ? (
        <p className="map-click-prompt" role="note">
          Click a place or mark on the chart to plan a route.
        </p>
      ) : null}

      {active && !chosen && !selectedWild && !sceneExit && !marketOpen && !roadsOpen && trip ? (
        <Dialog labelledBy="map-trip-title" onClose={closeTrip}>
          <section className="map-trip" aria-describedby="map-trip-load">
            <header className="place-card-head">
              <div>
                <p className="place-context">From {here}</p>
                <h2 id="map-trip-title">Set out</h2>
              </div>
              <button
                type="button"
                className="dialog-close"
                aria-label="Close"
                title="Close"
                data-autofocus
                onClick={closeTrip}
              >
                ×
              </button>
            </header>

            {/* One row per way, in the order the chart would take them. A way that cannot
                make the mark says why in one sentence: a walk that meets water names the
                port the traveller has to reach first. */}
            <ul className="map-trip-ways">
              {(['foot', 'boat'] as const).map((mode) => {
                const quote = trip[mode]
                const open = quote.days !== null
                return (
                  <li
                    key={mode}
                    className={`map-trip-way${planned === mode ? ' is-planned' : ''}${open ? '' : ' is-closed'}`}
                  >
                    <strong>{mode === 'foot' ? 'On foot' : 'By boat'}</strong>
                    <span>
                      {open ? wayLine(quote) : (quote.reason ?? 'no way')}
                      {open && quote.blocker ? (
                        <span className="map-trip-blocker">{quote.blocker}</span>
                      ) : null}
                      {open && (quote.shortFood > 0 || quote.shortWater > 0) ? (
                        <span className="map-trip-short">
                          <span aria-hidden="true">⚠ </span>Missing{' '}
                          {[
                            quote.shortFood > 0 ? `${quote.shortFood} food` : null,
                            quote.shortWater > 0 ? `${quote.shortWater} water` : null,
                          ]
                            .filter(Boolean)
                            .join(' and ')}
                          .
                        </span>
                      ) : null}
                      {quote.note ? <em className="map-trip-note">{quote.note}</em> : null}
                    </span>
                  </li>
                )
              })}
            </ul>

            {boatRouteDef && (boatRouteDef.modes.length > 0 || boatServices.length > 0) ? (
              <div className="map-trip-boats">
                {boatRouteDef.modes.length > 0 ? (
                  <>
                    <p className="map-trip-boats-head">Boats on this crossing</p>
                    <ul>
                      {boatRouteDef.modes.map((mode) => (
                        <li key={mode.id}>
                          <strong>{mode.name}</strong>
                          <span>
                            {mode.days} {mode.days === 1 ? 'day' : 'days'} · {mode.baseCost}
                            {mode.baseCost === 1 ? ' shekel' : ' shekels'} · {mode.description}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
                {boatServices.length > 0 ? (
                  <>
                    <p className="map-trip-boats-head">Scheduled passages</p>
                    <ul>
                      {boatServices.map((service) => (
                        <li key={service.id}>
                          <strong>{service.name}</strong>
                          <span>
                            {service.fare} {service.fare === 1 ? 'shekel' : 'shekels'} ·{' '}
                            {service.every === 1 ? 'sails daily' : `every ${service.every} days`}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
                {boatKnown ? (
                  <button type="button" className="btn small" onClick={openPassage}>
                    Choose a passage
                  </button>
                ) : null}
              </div>
            ) : null}

            <p className="map-trip-load" id="map-trip-load">
              {`You carry ${state.player.food} ${state.player.food === 1 ? 'day' : 'days'} of food and ${state.player.water} of water.`}
              {planned && (trip[planned].shortFood > 0 || trip[planned].shortWater > 0) ? (
                <span className="map-trip-short">
                  {' '}
                  <span aria-hidden="true">⚠ </span>Short for this way:{' '}
                  {[
                    trip[planned].shortFood > 0 ? `${trip[planned].shortFood} food` : null,
                    trip[planned].shortWater > 0 ? `${trip[planned].shortWater} water` : null,
                  ]
                    .filter(Boolean)
                    .join(' and ')}
                  .
                </span>
              ) : null}
              {planned
                ? ''
                : trip.foot.reason === trip.boat.reason
                  ? ` Neither way reaches this mark. ${trip.foot.reason} Pick a point closer to a known road or coast.`
                  : ` Neither way reaches this mark. On foot: ${trip.foot.reason} By boat: ${trip.boat.reason} Pick a point closer to a known road or coast.`}
            </p>

            {tripRefusal ? (
              <p className="map-trip-refusal" role="alert">
                {tripRefusal}
              </p>
            ) : null}

            <div className="map-trip-actions">
              {/* The way the chart would take leads, so a player who does not care which
                  it is can press the first button and go. */}
              {(planned === 'boat' ? (['boat', 'foot'] as const) : (['foot', 'boat'] as const)).map(
                (mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={`btn${planned === mode ? ' map-trip-go' : ''}`}
                    disabled={mode === 'foot' ? !canWalk : !canSail}
                    title={trip[mode].blocker ?? trip[mode].reason}
                    onClick={() => setOut(mode)}
                  >
                    {mode === 'foot' ? 'Set out on foot' : 'Set out by boat'}
                  </button>
                ),
              )}
              <button type="button" className="btn" onClick={closeTrip}>
                Not now
              </button>
            </div>
          </section>
        </Dialog>
      ) : null}

      <footer className="map-footer">
        <div className="map-key" aria-label="Map key">
          <span>
            <i className="map-key-you" /> you are here
          </span>
          <span>
            <i className="map-key-place" /> a place you know
          </span>
          <span>
            <i className="map-key-route" /> a crossing
          </span>
          {scale === 'world' && features.some((feature) => feature.kind === 'mountains') ? (
            <span>
              <i className="map-key-ridge" /> a ridge
            </span>
          ) : null}
          {scale === 'world' && features.some((feature) => feature.kind === 'river') ? (
            <span>
              <i className="map-key-river" /> a river
            </span>
          ) : null}
          {scale === 'world' && features.some((feature) => feature.kind === 'border') ? (
            <span>
              <i className="map-key-border" /> a border of knowledge
            </span>
          ) : null}
          {scale === 'world' ? (
            <span>
              <i className="map-key-fog" /> unexplored
            </span>
          ) : null}
          {scale === 'world' ? (
            <span className="map-key-compass">
              <MapCompassBadge />
              north
            </span>
          ) : null}
          {scale === 'local' ? <span className="map-kind-legend">{localKey}</span> : null}
        </div>
        <BookingNotice />
        <p className="map-caption">
          {scale === 'local'
            ? `${local?.plan?.note ?? 'Every named shape is a place.'} Choose a mark to read it.`
            : 'Click the chart to set a point: the map works out whether you walk or sail. Scroll or use − and + to zoom.'}
        </p>
      </footer>
      {state.player.flags['act1.curtain'] ? (
        <>
          {actCardDismissed ? null : (
            <aside className="act-complete" aria-label="Act I complete" role="status">
              <p className="act-complete-kicker">The first road</p>
              <h3>Act I is complete</h3>
              <p>
                {formatDisplayDate(state.calendar.day)} · {shekels(state.player.money)} ·{' '}
                {
                  deriveThreads(state, index).filter(
                    (thread) => thread.state === 'closed' || thread.state === 'failed',
                  ).length
                }{' '}
                threads closed or failed.
              </p>
              <p className="note">
                What you carried and what you learned go with you. The roads you know stay open, and
                the act does not take them back.
              </p>
              <button type="button" className="btn small" onClick={dismissActCard}>
                Keep walking
              </button>
            </aside>
          )}
          <p className="map-act-close">Act I is complete; the roads stay open. The Nile is next.</p>
        </>
      ) : null}

      {inspection ? (
        <aside
          className={`map-inspector side-${inspectorSide}`}
          aria-live="polite"
          aria-label="Chart reading"
        >
          <div className="map-inspector-head">
            <p className="map-inspector-kind">{inspection.kind}</p>
            {inspection.note ? <p className="map-inspector-note">{inspection.note}</p> : null}
          </div>
          <h3>{inspection.name}</h3>
          <figure className="map-inspector-figure" aria-hidden="true">
            {inspectionWild ? (
              <WildPlate kind={inspectionWild} />
            ) : inspectionImage ? (
              <ArtPlate art={inspectionImage} />
            ) : (
              <span className="map-inspector-fallback">{inspection.name.slice(0, 1)}</span>
            )}
            <figcaption>
              {(inspectionWild ?? inspectionImage) ? inspection.name : 'No view recorded'}
            </figcaption>
          </figure>
          <p className="map-inspector-text">
            <Rich text={inspection.text} />
          </p>
          {inspection.trade ? <p className="map-inspector-trade">{inspection.trade}</p> : null}
          <p className="map-inspector-hint">
            {scale === 'local'
              ? chosen
                ? 'The card is open: Go in takes you there.'
                : 'Choose a mark to enter it.'
              : readWild
                ? 'Wild ground is walked to, not entered from the chart.'
                : 'Choose a mark to read its roads.'}
          </p>
        </aside>
      ) : null}

      {placeCardOpen ? (
        <Dialog labelledBy="place-card-title" onClose={() => visitPlace(null)}>
          <PlaceCard
            onTrade={() => setMarketOpenAt(sheetPlace)}
            onRoad={() => setRoadsOpenAt(sheetPlace)}
            onClose={() => visitPlace(null)}
          />
        </Dialog>
      ) : null}

      {active && marketOpen ? (
        <Dialog
          labelledBy="market-title"
          className="dialog-wide"
          onClose={() => setMarketOpenAt(null)}
        >
          <Market onClose={() => setMarketOpenAt(null)} />
        </Dialog>
      ) : null}

      {active && (roadsOpen || travelRoute) ? (
        <Dialog
          labelledBy="roads-title"
          className="dialog-wide"
          onClose={() => {
            setRoadsOpenAt(null)
            focusTravelRoute(null)
          }}
        >
          <Roads
            onClose={() => {
              setRoadsOpenAt(null)
              focusTravelRoute(null)
            }}
          />
        </Dialog>
      ) : null}

      {wildCardOpen && localWild ? (
        <Dialog labelledBy="wild-card-title" onClose={() => visitPlace(null)}>
          <WildCard
            wild={localWild}
            onEnter={() => {
              visitPlace(null)
              dispatch({ type: 'enterWild', place: localWild.id })
            }}
            onClose={() => visitPlace(null)}
          />
        </Dialog>
      ) : null}

      {active && selectedWild && !chosen && !marketOpen && !roadsOpen ? (
        <Dialog labelledBy="map-place-title" onClose={() => setSelectedWild(null)}>
          <WildPlaceCard
            wild={selectedWild}
            onClose={() => setSelectedWild(null)}
            onOpenQuarter={(destinationId) => {
              setSelectedWild(null)
              setChosenPlace(destinationId)
            }}
            onEnter={() => {
              setSelectedWild(null)
              dispatch({ type: 'enterWild', place: selectedWild.id })
            }}
          />
        </Dialog>
      ) : null}

      {active && chosen && !selectedWild && !sceneExit && !marketOpen && !roadsOpen ? (
        <Dialog labelledBy="map-place-title" onClose={() => setChosenPlace(null)}>
          <MapPlaceCard
            place={chosen}
            here={here}
            current={chosen.id === state.player.location}
            route={chosenRoute}
            path={chosenPath}
            hint={hint}
            threads={returning.slice(0, TOWN_BOARD_LIMIT)}
            hiddenThreads={Math.max(0, returning.length - TOWN_BOARD_LIMIT)}
            onPassage={(routeId) => {
              const id = routeId ?? chosenRoute?.id
              if (!id) return
              setChosenPlace(null)
              setRoadsOpenAt(sheetPlace)
              focusTravelRoute(id)
            }}
            onQuarter={() => {
              setChosenPlace(null)
              setScale('local')
            }}
            onTravel={() => {
              setChosenPlace(null)
              setMarkedPoint({ x: chosen.x, y: chosen.y })
            }}
            onClose={() => setChosenPlace(null)}
          />
        </Dialog>
      ) : null}
    </section>
  )
}

/** "mine and harvest", "mine, harvest and forage" — a list a person would say aloud. */
function listWords(words: readonly string[]): string {
  if (words.length <= 1) return words[0] ?? ''
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`
}

/**
 * A wild place that stands on the town's ground: the tomb cut into the slope above the
 * landing. Its card is the door — the mark names it, the card says what it is and what
 * can be done there, and one press walks in (ADR-0090).
 */
function WildCard({
  wild,
  onEnter,
  onClose,
}: {
  wild: LocalWildView
  onEnter: () => void
  onClose: () => void
}) {
  const index = useGameStore((s) => s.index)
  const def = index.wilds.get(wild.id)
  const actions = (def?.actions ?? []).map((action) => wildActionLabel(action))

  return (
    <aside className="map-card wild-card" aria-label={`${wild.name} on the quarter`}>
      <header className="place-card-head">
        <div>
          <p className="place-context">{wildKindLabel(wild.kind)}</p>
          <h2 id="wild-card-title">{wild.name}</h2>
        </div>
        <button
          type="button"
          className="dialog-close"
          aria-label="Close"
          title="Close"
          data-autofocus
          onClick={onClose}
        >
          ×
        </button>
      </header>

      <div className="map-place-grid">
        <div className="map-place-main">
          <p className="place-lead">{wild.text}</p>
          {actions.length > 0 ? (
            <p className="note">There you can {listWords(actions.map((a) => a.toLowerCase()))}.</p>
          ) : null}
        </div>
        <figure className="map-place-figure" aria-hidden="true">
          <WildPlate kind={wild.kind} />
        </figure>
      </div>

      <div className="actions">
        <button type="button" className="btn primary" onClick={onEnter}>
          Go in
        </button>
        <button type="button" className="btn" onClick={onClose}>
          Stay outside
        </button>
      </div>
    </aside>
  )
}

/**
 * One place on the chart, read over it: the road to it, the prices the traveller has
 * actually seen, and the threads that answer there. The chart stays the centre of the
 * screen; this reading is laid on it, not appended below it.
 */

/** The card reads an authored intro as plain prose: no markup, one paragraph. */
function plainIntro(text: string): string {
  return text
    .replace(/\*\*/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .trim()
}

function WildPlaceCard({
  wild,
  onOpenQuarter,
  onEnter,
  onClose,
}: {
  wild: SketchLandmark
  onOpenQuarter: (destinationId: string) => void
  onEnter: () => void
  onClose: () => void
}) {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  if (!state) return null
  const def = index.wilds.get(wild.id)
  const anchorId = def?.at
  const anchor = anchorId ? index.destinations.get(anchorId) : undefined
  const current = Boolean(anchorId && anchorId === state.player.location)
  const path = anchorId && !current ? deriveKnownRoutePath(state, index, anchorId) : null
  return (
    <aside className="map-card map-place-card" aria-label={`${wild.name} on the map`}>
      <header className="place-card-head">
        <div>
          <p className="place-context">{wildKindLabel(wild.kind)}</p>
          <h2 id="map-place-title">{wild.name}</h2>
        </div>
        <button
          type="button"
          className="dialog-close"
          aria-label="Close"
          title="Close"
          data-autofocus
          onClick={onClose}
        >
          ×
        </button>
      </header>
      <div className="map-place-grid">
        <div className="map-place-main">
          {!anchor ? (
            <p className="note">No town has an authored approach to this place yet.</p>
          ) : current ? (
            <>
              <p className="place-lead">
                {wild.name} lies on the ground of {anchor?.name ?? 'this town'}. You are there now.
              </p>
              <p className="note">Walk out and go in; no time passes on the quarter.</p>
            </>
          ) : path && path.legs.length > 0 ? (
            <>
              <p className="map-card-road">
                <strong>Known route to {anchor?.name ?? 'the town'}</strong> ·{' '}
                {path.open
                  ? `${path.legs.map((leg) => `${leg.fromName} → ${leg.toName} (${leg.days} ${leg.days === 1 ? 'day' : 'days'}${leg.kind === 'sea' ? ', by boat' : ''})`).join(', then ')}. Total ${path.totalDays} days.`
                  : `Closed: ${path.reason ?? 'one leg is not open.'}`}
              </p>
              <p className="note">
                Reach {anchor?.name ?? 'the town'} first, then walk to {wild.name} from its quarter.
              </p>
            </>
          ) : (
            <p className="note">
              {wild.name} lies near {anchor?.name ?? 'a town'}. You know no open route there yet.
            </p>
          )}
        </div>
        <figure className="map-place-figure" aria-hidden="true">
          <WildPlate kind={wild.kind} />
        </figure>
      </div>
      <div className="actions">
        {current ? (
          <button type="button" className="btn primary" onClick={onEnter}>
            Walk to {wild.name}
          </button>
        ) : path?.open && anchorId ? (
          <button type="button" className="btn primary" onClick={() => onOpenQuarter(anchorId)}>
            Route to {anchor?.name ?? 'the town'}
          </button>
        ) : null}
        <button type="button" className="btn" onClick={onClose}>
          Close
        </button>
      </div>
    </aside>
  )
}

function MapPlaceCard({
  place,
  here,
  current,
  route,
  path,
  hint,
  threads,
  hiddenThreads,
  onPassage,
  onQuarter,
  onTravel,
  onClose,
}: {
  place: MapPlaceView
  here: string
  current: boolean
  route?: SketchRoute | undefined
  path?: KnownRoutePath | null | undefined
  hint: TradeHintView | null
  threads: ThreadView[]
  hiddenThreads: number
  onPassage: (routeId?: string) => void
  onQuarter: () => void
  /** Set out toward this place, when no road you know runs to it. */
  onTravel: () => void
  onClose: () => void
}) {
  const index = useGameStore((s) => s.index)
  const routeDef = route ? index.routes.get(route.id) : undefined
  return (
    <aside className="map-card map-place-card" aria-label={`${place.name} on the map`}>
      <header className="place-card-head">
        <div>
          <p className="place-context">{placeKindLabel(place.kind)}</p>
          <h2 id="map-place-title">{place.name}</h2>
        </div>
        <button
          type="button"
          className="dialog-close"
          aria-label="Close"
          title="Close"
          data-autofocus
          onClick={onClose}
        >
          ×
        </button>
      </header>

      <div className="map-place-grid">
        <div className="map-place-main">
          {current ? (
            <p className="place-lead">
              {place.intro
                ? `You are standing here. ${plainIntro(place.intro)}`
                : 'You are standing here. Its roads, its market and its people are the ground under you.'}
            </p>
          ) : route ? (
            <>
              <p className="map-card-road">
                <strong>{route.name}</strong> ·{' '}
                {route.open
                  ? `${route.days} ${route.days === 1 ? 'day' : 'days'} from ${here}`
                  : (route.reason ?? 'This road is closed')}
              </p>
              {route.open && routeDef ? (
                <ul className="map-place-ways">
                  {routeDef.modes.map((mode) => (
                    <li key={mode.id}>
                      <span>
                        <strong>{routeDef.kind === 'sea' ? 'By sea' : 'By road'}</strong> ·{' '}
                        {mode.name} · {mode.days} {mode.days === 1 ? 'day' : 'days'}
                      </span>
                      <button type="button" className="btn small" onClick={() => onPassage()}>
                        Choose a passage
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          ) : path && path.legs.length > 0 ? (
            <>
              <p className="map-card-road">
                <strong>
                  {path.legs.length > 1
                    ? `Route via ${path.legs
                        .slice(0, -1)
                        .map((leg) => leg.toName)
                        .join(', then ')}`
                    : 'Known route'}
                </strong>{' '}
                ·{' '}
                {path.legs
                  .map(
                    (leg) =>
                      `${leg.fromName} → ${leg.toName} (${leg.days} ${leg.days === 1 ? 'day' : 'days'}${leg.kind === 'sea' ? ', by boat' : ''})`,
                  )
                  .join(', then ')}
                . Total {path.totalDays} days.
              </p>
              {path.open ? (
                <p className="note">
                  First leg: {path.legs[0]?.fromName} → {path.legs[0]?.toName}.
                </p>
              ) : (
                <p className="map-trip-short">
                  <span aria-hidden="true">⚠ </span>
                  Closed: {path.reason ?? 'one leg is not open.'}
                </p>
              )}
            </>
          ) : (
            <>
              <p className="note">
                No known route runs from {here} to {place.name}. Ask at the harbor and among
                travelers, or set out toward it: the chart takes the nearest road and coast.
              </p>
              {/* A known place with no drawn road is still somewhere a traveller can head
                  for: the chart quotes the crossing and the trip card decides the way. */}
              <button type="button" className="btn map-card-travel" onClick={onTravel}>
                Set out toward it
              </button>
            </>
          )}

          {hint ? (
            <section
              className="map-card-section"
              aria-label={`Prices from ${here} to ${place.name}`}
            >
              <h3>
                Buy in {here} · sell in {place.name}
              </h3>
              {hint.lines.length > 0 ? (
                <ul className="map-card-prices">
                  {hint.lines.map((line) => (
                    <li key={line.item}>
                      <strong>{line.name}</strong>
                      <span>
                        {line.buyHere === null ? 'no price here' : `${shekels(line.buyHere)} here`}{' '}
                        ·{' '}
                        {line.sellThere === null
                          ? 'nobody there buys it'
                          : line.heard
                            ? `${shekels(line.sellThere)} there, told on day ${line.heard.day}`
                            : `${shekels(line.sellThere)} there`}
                      </span>
                      <span className="map-card-margin">
                        {line.margin === null ? 'no margin' : `+${line.margin} on a unit`} ·{' '}
                        {line.quantity} fit your hold
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="note">{hint.note}</p>
              )}
            </section>
          ) : null}

          {hint && hint.tips.length > 0 ? (
            <section
              className="map-card-section"
              aria-label={`What you were told of ${place.name}`}
            >
              <h3>Told to you there</h3>
              <ul className="map-card-prices map-card-tips">
                {hint.tips.map((tip) => (
                  <li key={tip.item}>
                    <strong>{tip.name}</strong>
                    <span>
                      {shekels(tip.price)} there, told on day {tip.day}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="note">A told price is not a promise.</p>
            </section>
          ) : null}
        </div>

        <aside className="map-place-side">
          <section className="map-card-section" aria-label={`Threads that answer in ${place.name}`}>
            {/* A heading over "no work" reads as a contradiction, so it appears only with work. */}
            {threads.length > 0 ? <h3>Work waiting here</h3> : null}
            {threads.length > 0 ? (
              <ul className="map-card-threads">
                {threads.map((thread) => (
                  <li key={thread.id}>
                    <strong>{thread.title}</strong>
                    <span>{thread.next}</span>
                    <small>
                      {thread.giverName} · {thread.lastChange}
                    </small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="note">No work for you in {place.name}.</p>
            )}
            {hiddenThreads > 0 ? (
              <p className="note">
                And {hiddenThreads} more {hiddenThreads === 1 ? 'thread' : 'threads'} for this port,
                folded into the Journal.
              </p>
            ) : null}
          </section>

          <div className="actions map-place-actions">
            {current ? (
              <>
                <button
                  type="button"
                  className="btn small"
                  title="Opens the local map only. No time passes."
                  onClick={onQuarter}
                >
                  View {place.name} quarter — no time passes
                </button>
                <p className="note">This only opens the local map. No time passes.</p>
              </>
            ) : null}
            {route?.open ? (
              <button type="button" className="btn small" onClick={() => onPassage()}>
                Choose a passage
              </button>
            ) : path?.open && path.legs[0] ? (
              <button
                type="button"
                className="btn small"
                onClick={() => onPassage(path.legs[0]?.id)}
              >
                Plan first leg: {path.legs[0].fromName} → {path.legs[0].toName}
              </button>
            ) : null}
          </div>
        </aside>
      </div>
    </aside>
  )
}

/** A signed count for a gain or loss, without repeating the unit on every row. */

// --- end map cockpit surface ---
