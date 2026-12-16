import { useRef, type MouseEvent as ReactMouseEvent } from 'react'

import type {
  LocalMapView,
  LocalMarkView,
  LocalQuarterLayout,
  LocalWildView,
  MapFeatureView,
  MapFogCellView,
  MapScaleView,
  TravelMapView,
} from '@engine/views'
import {
  BORDER_PATH,
  LAKE_PATH,
  LAND_PATH,
  RIVER_PATH,
  ROAD_PATH,
  TERRAIN_PATHS,
} from '../engine/geo'
import { placeKindLabel } from './labels'
import { nearestMarkHit } from './mapHit'
import { closedPath, insideWall, localGround, openPath, wallGates } from './localMapGeometry'
import {
  landmarkLabelLayout,
  localLabelsAbove,
  placeLabelLayout,
  regionLabelSize,
} from './mapLabels'
import {
  cityPath,
  coastPath,
  landmarkGlyph,
  landmarkRing,
  localStreetPath,
  peakPath,
  polylinePath,
  polylinePoints,
} from './sketch'

export interface SketchPlace {
  id: string
  name: string
  kind: string
  x: number
  y: number
  current: boolean
  /** Stood in, from the travel deeds: filled, unlike a place only heard of. */
  visited?: boolean
  regionId?: string
}

/** A wild place the traveller knows: ruin, cave, tomb, mountain, forest or canyon. */
export interface SketchLandmark {
  id: string
  name: string
  kind: string
  x: number
  y: number
}

export interface SketchRoute {
  id: string
  name: string
  from: string
  to: string
  path: { x: number; y: number }[]
  open: boolean
  reason?: string | undefined
  days: number
  drawn: boolean
}

interface SketchRegion {
  id: string
  name?: string
  known: boolean
  x: number
  y: number
  radius: number
}

// --- map drawing and local sketch ---

/**
 * The chart's water runs this far past its paper. A port at the eastern edge cannot be
 * framed with margin unless the crop may show a little open sea outside the sketch, and
 * this is the water that crop finds.
 */
export const SEA_MARGIN = 40

/**
 * Half the reach of a place mark, in mark units: the glyph and its halo reach about eight
 * of them out. The mark keeps its size on screen, so this gap must be written in the same
 * inverse of the zoom, or the name of the place underfoot climbs out of the crop at 500%
 * and the traveller loses the one name they most need.
 */
const MARK_CLEAR = 8

/**
 * Where the name of the place underfoot sits. The mark grows with the zoom while the type
 * keeps its size on screen, so the clearance is written in the same inverse units: a
 * zoomed mark never writes over its own name.
 */
function youLabelY(placeY: number, labelScale: number): number {
  return placeY - (MARK_CLEAR + 0.6 * 1.7) * labelScale
}

export function Sketch({
  regions,
  places,
  landmarks,
  routes,
  features,
  label,
  viewBox = '0 0 100 100',
  preserveAspectRatio = 'xMidYMid meet',
  travel,
  placeTips,
  onSelect,
  onHover,
  selectable,
  roadless,
  selectedId,
  fog,
  markedPoint,
  onMark,
  onProbe,
  onHoverLandmark,
  onSelectWild,
  scale,
  labelScale = 1,
  markScale = 1,
  detail = 'full',
  crop,
  compass = true,
  nearestHit,
  tileScale = false,
}: {
  regions: SketchRegion[]
  places: SketchPlace[]
  landmarks?: SketchLandmark[]
  routes: SketchRoute[]
  features: MapFeatureView[]
  label: string
  fog?: MapFogCellView[]
  markedPoint?: { x: number; y: number } | undefined
  onMark?: ((point: { x: number; y: number }) => void) | undefined
  /** The point under the pointer while a travel mode is armed; reads distance, never moves. */
  onProbe?: ((point: { x: number; y: number } | null) => void) | undefined
  /** A wild place under the pointer or keyboard focus, for the chart's reading. */
  onHoverLandmark?: ((mark: SketchLandmark | null) => void) | undefined
  /** A known wild place chosen on the chart; its card names the approach from a town. */
  onSelectWild?: ((mark: SketchLandmark) => void) | undefined
  scale?: MapScaleView
  viewBox?: string
  preserveAspectRatio?: string
  /**
   * How much the chart is zoomed, as the inverse of its zoom: the type keeps its size on
   * screen, so every label's clearance from its own mark is written in these units.
   */
  labelScale?: number
  /** The glyph scale: marks keep one size on screen at Fit and at every zoom. */
  markScale?: number
  /**
   * Whether the sea, grid and fog tiles take the inverse zoom. A road journey is read
   * close up, so its ground keeps the size it has at Fit; a crossing is read whole, and
   * its tiles stay in chart units, as they always were.
   */
  tileScale?: boolean
  /**
   * How much of the chart to draw. `coarse` is the world seen from a distance: smaller
   * marks, no kind line under a name, no wild-place glyphs, and a name that cannot be set
   * clear of the others is left out rather than written over them.
   */
  detail?: 'full' | 'coarse'
  /**
   * The part of the sketch the reader can see, in sketch units. A name, a ring or the
   * halo that cannot be drawn whole inside it is left out rather than shown as a
   * fragment at the edge of the chart.
   */
  crop?: { left: number; top: number; right: number; bottom: number }
  /**
   * Whether the compass is drawn on the chart. The world chart keeps it in the legend
   * instead, because a mark fixed to the paper slides out of the crop when the reader
   * zooms or pans, and a compass that leaves the screen is no use as a compass.
   */
  compass?: boolean
  /**
   * Whether the mark under the pointer is chosen by distance rather than by painting order.
   * Two marks a couple of chart units apart keep their screen size at every zoom, so their
   * glyphs and hit discs overlap at Fit; the chart then hands the click to the mark the
   * reader is aiming at, and to open land when no mark is within reach.
   */
  nearestHit?: boolean
  /** One journey on the same atlas: its route, stops and day marker. */
  travel?: TravelMapView
  /** Prices already seen or told for a place; hovered, never a route into it. */
  placeTips?: Map<string, string>
  /** A place mark that can be chosen; the mark itself is the control. */
  onSelect?: (place: SketchPlace) => void
  /** A place mark under the pointer or keyboard focus, for the chart's readout. */
  onHover?: (place: SketchPlace | null) => void
  selectable?: Set<string>
  /**
   * Marks the traveller knows but has no open road to. They open their reading when chosen,
   * and the mark says so, because a mark that cannot be walked to is still a thing to know.
   */
  roadless?: Set<string>
  selectedId?: string | undefined
}) {
  const coarse = detail === 'coarse'
  // The crop the reader looks through. A name, a ring or the halo that cannot be drawn
  // whole inside it is left out: a fragment reads as a different name, and the mark keeps
  // its name as hover text until the chart is panned to it.
  const [cropX = 0, cropY = 0, cropWidth = 100, cropHeight = 100] = viewBox
    .split(/[\s,]+/)
    .map(Number)
  const frame = crop ?? {
    left: cropX,
    top: cropY,
    right: cropX + cropWidth,
    bottom: cropY + cropHeight,
  }
  const insideCrop = (box: { left: number; right: number; top: number; bottom: number }): boolean =>
    box.left >= frame.left &&
    box.right <= frame.right &&
    box.top >= frame.top &&
    box.bottom <= frame.bottom
  const circleInsideCrop = (x: number, y: number, radius: number): boolean =>
    x - radius >= frame.left &&
    x + radius <= frame.right &&
    y - radius >= frame.top &&
    y + radius <= frame.bottom
  // The name of the place you stand in is written above its halo, not by the label
  // layout, so the layout is told that box is taken: a port beside it must move rather
  // than write its name through yours.
  const currentPlace = places.find((place) => place.current)
  const youBox = currentPlace
    ? (() => {
        const y = youLabelY(currentPlace.y, labelScale)
        const half = (currentPlace.name.length * 1.6 * labelScale) / 2
        return {
          left: currentPlace.x - half,
          right: currentPlace.x + half,
          top: y - 2 * labelScale,
          bottom: y + 1 * labelScale,
        }
      })()
    : null
  const labels = placeLabelLayout(places, {
    strict: coarse,
    frame,
    taken: youBox ? [youBox] : [],
    // Type keeps its size on screen, so its box and its gap from the mark shrink with the
    // zoom. Without this a name sits a fixed seven chart units above its mark, which is
    // most of the screen at 1000%: the name drifts away from the icon it belongs to.
    scale: labelScale,
  })
  // A distant chart draws its marks smaller, so a cluster of ports reads as a cluster and
  // not as one monument on top of another.
  const glyphScale = coarse ? markScale * 0.72 : markScale

  const svgRef = useRef<SVGSVGElement | null>(null)
  /**
   * The mark the pointer is aiming at, in chart units. Two ports stand a couple of units
   * apart and a mark keeps its size on screen, so at Fit their glyphs and discs overlap and
   * the painting order decides the click -- which can be a different mark from the one under
   * the finger. The nearest selectable mark within a glyph's reach takes the click instead;
   * past that reach the ground stays ground.
   */
  const chartAt = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const svg = svgRef.current
    const matrix = svg?.getScreenCTM()
    if (!svg || !matrix) return null
    const point = svg.createSVGPoint()
    point.x = clientX
    point.y = clientY
    const at = point.matrixTransform(matrix.inverse())
    if (at.x < 0 || at.x > 100 || at.y < 0 || at.y > 100) return null
    return { x: at.x, y: at.y }
  }
  /**
   * A click belongs to what the player can see: the glyph or the name under the pointer,
   * or the nearest selectable mark within a 24 × 24 CSS px target around its glyph. A disc
   * that grew with the zoom caught clicks a hand's width away, so the target is measured
   * in screen pixels and the nearest mark wins instead of painting order. Past that box
   * the open ground marks a point.
   */
  const takeAimedClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (!nearestHit) return
    const target = event.target instanceof Element ? event.target : null
    const placeId = target?.closest('[data-place-id]')?.getAttribute('data-place-id')
    if (placeId && onSelect) {
      const place = places.find((candidate) => candidate.id === placeId)
      if (place && (!selectable || selectable.has(place.id))) {
        event.stopPropagation()
        onSelect(place)
        return
      }
    }
    const wildId = target?.closest('[data-wild-id]')?.getAttribute('data-wild-id')
    if (wildId && (onSelectWild || onMark)) {
      const wild = (landmarks ?? []).find((mark) => mark.id === wildId)
      if (wild) {
        event.stopPropagation()
        if (onSelectWild) onSelectWild(wild)
        else onMark?.({ x: wild.x, y: wild.y })
        return
      }
    }

    const svg = svgRef.current
    const matrix = svg?.getScreenCTM()
    if (svg && matrix) {
      const toScreen = (mark: { x: number; y: number }): { x: number; y: number } => {
        const point = svg.createSVGPoint()
        point.x = mark.x
        point.y = mark.y
        const mapped = point.matrixTransform(matrix)
        return { x: mapped.x, y: mapped.y }
      }
      const candidates: (
        | { kind: 'place'; place: SketchPlace; x: number; y: number }
        | { kind: 'wild'; wild: SketchLandmark; x: number; y: number }
      )[] = []
      if (onSelect) {
        for (const place of places) {
          if (selectable && !selectable.has(place.id)) continue
          candidates.push({ kind: 'place', place, ...toScreen(place) })
        }
      }
      if (!coarse && (onSelectWild || onMark)) {
        for (const wild of landmarks ?? []) {
          candidates.push({ kind: 'wild', wild, ...toScreen(wild) })
        }
      }
      const hit = nearestMarkHit({ x: event.clientX, y: event.clientY }, candidates)
      if (hit) {
        event.stopPropagation()
        if (hit.kind === 'place') onSelect?.(hit.place)
        else if (onSelectWild) onSelectWild(hit.wild)
        else onMark?.({ x: hit.wild.x, y: hit.wild.y })
        return
      }
    }

    const at = chartAt(event.clientX, event.clientY)
    if (!at) return
    // Nothing under the pointer: the ground itself is the answer, so the click marks it
    // here rather than waiting for a rect below the land to catch it.
    if (onMark) {
      event.stopPropagation()
      onMark(at)
    }
  }
  // A cluster of wild places writes its names over each other unless each name takes the
  // first row the place names left free.
  const landmarkLabels = landmarkLabelLayout(
    places,
    (landmarks ?? []).map((mark) => ({
      id: mark.id,
      name: mark.name,
      x: mark.x,
      y: mark.y,
      radius: 2.4 * markScale,
    })),
    labelScale,
    frame,
  )
  // Every name already set, in chart units. A name that would land on one of these is
  // dropped: two names written over each other read as neither, and the mark's own
  // <title> still reads the place. Places come first, then regions, then wild places.
  const nameBoxes: { left: number; right: number; top: number; bottom: number }[] = [
    ...[...labels.values()].map((box) => ({
      left: box.left,
      right: box.right,
      top: box.top,
      bottom: box.bottom,
    })),
  ]
  if (currentPlace && youBox) {
    const y = youLabelY(currentPlace.y, labelScale)
    const width = currentPlace.name.length * 1.6 * labelScale
    nameBoxes.push({
      left: currentPlace.x - width / 2,
      right: currentPlace.x + width / 2,
      top: y - 2 * labelScale,
      bottom: y + 1 * labelScale,
    })
  }
  const clearOfNames = (box: {
    left: number
    right: number
    top: number
    bottom: number
  }): boolean =>
    nameBoxes.every(
      (other) =>
        !(
          box.left < other.right &&
          other.left < box.right &&
          box.top < other.bottom &&
          other.top < box.bottom
        ),
    )
  const travelStart = travel?.points[0]
  const travelEnd = travel?.points.at(-1)
  // A keyboard player cannot supply a pointer position, so activation marks the centre of
  // whatever the chart is showing: the same control, an input every player has.
  const markCentre = (): void => {
    if (!onMark) return
    const [x = 0, y = 0, width = 100, height = 100] = viewBox.split(/[\s,]+/).map(Number)
    onMark({ x: x + width / 2, y: y + height / 2 })
  }
  /** Where the pointer is on the authored 0–100 sketch, or nothing off its paper. */
  const chartPoint = (event: ReactMouseEvent<SVGRectElement>): { x: number; y: number } | null => {
    const svg = event.currentTarget.ownerSVGElement
    const matrix = svg?.getScreenCTM()
    if (!svg || !matrix) return null
    const point = svg.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    const local = point.matrixTransform(matrix.inverse())
    if (local.x < 0 || local.x > 100 || local.y < 0 || local.y > 100) return null
    return { x: local.x, y: local.y }
  }
  const markPoint = (event: ReactMouseEvent<SVGRectElement>) => {
    if (!onMark) return
    const local = chartPoint(event)
    if (local) onMark(local)
  }
  return (
    <div className="map-frame" onClickCapture={takeAimedClick}>
      <div className="map-frame-label">
        <span>{travel ? 'Coast and route' : 'Known ground'}</span>
        <span>
          {travel
            ? 'Natural Earth · road schematic'
            : scale
              ? `${scale.barUnits} units ≈ ${scale.leagues} leagues · ${scale.days} days`
              : 'Not to scale'}
        </span>
      </div>
      <svg
        ref={svgRef}
        viewBox={viewBox}
        preserveAspectRatio={preserveAspectRatio}
        className={tileScale ? 'map-tiles-fit' : undefined}
        role="img"
        aria-label={label}
      >
        <defs>
          {/* A tile written in chart units spreads with the zoom, so a road journey — the
              one sheet a reader zooms to follow a road — takes the inverse zoom and keeps
              its waves, grid and fog the size they have at Fit. The world chart, the
              quarter plan and a sea crossing keep their tiles in chart units, as they
              always were. */}
          <pattern
            id="map-grid"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform={tileScale ? `scale(${labelScale})` : undefined}
          >
            <path d="M 10 0 L 0 0 0 10" className="map-grid-line" />
          </pattern>
          {/* The stipple is written in chart units, so it grows with every zoom. A fine,
              close pattern stays a texture at 1500% instead of a field of grey discs. */}
          <pattern
            id="map-fog"
            width="4"
            height="4"
            patternUnits="userSpaceOnUse"
            patternTransform={tileScale ? `scale(${labelScale})` : undefined}
          >
            <rect width="4" height="4" className="map-fog-ground" />
            <circle cx="2" cy="2" r="0.12" className="map-fog-speck" />
          </pattern>
          <pattern
            id="map-water"
            width="14"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform={tileScale ? `scale(${labelScale})` : undefined}
          >
            <path d="M 0 5 Q 3.5 2.8 7 5 T 14 5" className="map-sea-line" />
          </pattern>
          {/* In user space, so the sea keeps its shading when the chart runs past its paper. */}
          <linearGradient
            id="map-sea-depth"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="85"
            y2="100"
          >
            <stop offset="0" stopColor="#1b3f4a" />
            <stop offset="0.52" stopColor="#2f6466" />
            <stop offset="1" stopColor="#5d7f7c" />
          </linearGradient>
        </defs>
        <rect
          x={-SEA_MARGIN}
          y={-SEA_MARGIN}
          width={100 + SEA_MARGIN * 2}
          height={100 + SEA_MARGIN * 2}
          className="map-sea"
        />
        <rect
          x={-SEA_MARGIN}
          y={-SEA_MARGIN}
          width={100 + SEA_MARGIN * 2}
          height={100 + SEA_MARGIN * 2}
          fill="url(#map-water)"
        />
        <rect
          x={-SEA_MARGIN}
          y={-SEA_MARGIN}
          width={100 + SEA_MARGIN * 2}
          height={100 + SEA_MARGIN * 2}
          fill="url(#map-grid)"
        />

        <path d={LAND_PATH} className="map-land" fillRule="evenodd" />
        {TERRAIN_PATHS.map((patch) => (
          <path
            key={`${patch.kind}:${patch.path.slice(0, 36)}`}
            d={patch.path}
            className={`map-terrain map-terrain-${patch.kind}`}
          />
        ))}
        <path d={LAKE_PATH} className="map-lake-natural" />
        <path d={ROAD_PATH} className="map-road-natural" />
        <path d={BORDER_PATH} className="map-border-natural" />
        <path d={RIVER_PATH} className="map-river-natural" />

        {regions.map((region, regionIndex) => {
          const coast = coastPath(
            region.x,
            region.y,
            region.radius,
            region.radius * 0.72,
            regionIndex,
          )
          if (!region.known) {
            return <path key={region.id} d={coast} className="map-region fog" />
          }
          // The region you stand in is already named by the place under the halo. A
          // second name at its centre writes across the mark and its label.
          if (region.id === currentPlace?.regionId) return null
          const name = region.name ?? 'Known ground'
          const size = regionLabelSize(name, region.radius)
          const width = name.length * size * 0.55
          const box = {
            left: region.x - width / 2,
            right: region.x + width / 2,
            top: region.y + 0.5 - size,
            bottom: region.y + 0.5 + size * 0.3,
          }
          if (!insideCrop(box) || !clearOfNames(box)) return null
          // A region name set on top of a town mark reads as that town's name. The mark
          // keeps its ground; the region name waits for a clearer zoom.
          const onAMark = places.some(
            (place) =>
              Math.abs(place.x - region.x) < 4 + width / 2 &&
              Math.abs(place.y - (region.y + 0.5)) < 4,
          )
          if (onAMark) return null
          nameBoxes.push(box)
          return (
            <text
              key={region.id}
              x={region.x}
              // The name sits in its own ground, just under the centre of the shape. It
              // used to be lifted above the shape by a fixed offset tuned to the old
              // sheet, which put it over the neighbouring coast once the sheet widened.
              y={region.y + 0.5}
              className="map-region-label"
              fontSize={size}
            >
              {name}
            </text>
          )
        })}

        {features.map((feature) => {
          if (feature.kind === 'mountains') {
            return (
              <g key={feature.id}>
                <path d={peakPath(feature.points, 7, 4.8)} className="map-mountains-back" />
                <path d={peakPath(feature.points)} className="map-mountains" />
              </g>
            )
          }

          return (
            <g key={feature.id}>
              {feature.kind === 'river' ? (
                <path d={polylinePath(feature.points)} className="map-river-bank" />
              ) : null}
              <path
                d={polylinePath(feature.points)}
                className={feature.kind === 'river' ? 'map-river' : 'map-border'}
              />
            </g>
          )
        })}

        {/* Fog is where ground is unlearned, and the whole sheet starts unlearned. The sea
            past the paper is fog too: the chart is one sheet, not a lit square on a bright
            sea, so a player cannot read a coast the traveller has never been near. */}
        {fog && fog.length > 0 ? (
          <g className="map-fog-layer">
            <rect
              x={-SEA_MARGIN}
              y={-SEA_MARGIN}
              width={100 + SEA_MARGIN * 2}
              height={SEA_MARGIN}
              className="map-fog-cell"
            />
            <rect
              x={-SEA_MARGIN}
              y={100}
              width={100 + SEA_MARGIN * 2}
              height={SEA_MARGIN}
              className="map-fog-cell"
            />
            <rect x={-SEA_MARGIN} y={0} width={SEA_MARGIN} height={100} className="map-fog-cell" />
            <rect x={100} y={0} width={SEA_MARGIN} height={100} className="map-fog-cell" />
            {fog.map((cell) => (
              <rect
                key={`fog:${cell.x}:${cell.y}`}
                x={cell.x}
                y={cell.y}
                width={cell.size}
                height={cell.size}
                className="map-fog-cell"
                style={{ opacity: cell.opacity }}
              />
            ))}
          </g>
        ) : null}
        {onMark ? (
          <rect
            width="100%"
            height="100%"
            fill="transparent"
            className="map-mark-target"
            role="button"
            tabIndex={0}
            aria-label="Mark a point in the fog"
            onClick={markPoint}
            onPointerMove={(event) => onProbe?.(chartPoint(event))}
            onPointerLeave={() => onProbe?.(null)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return
              event.preventDefault()
              markCentre()
            }}
          />
        ) : null}
        {markedPoint ? (
          // The cross is a mark, not a chart feature: it keeps the size of a mark on
          // screen, or at 300% it covers a third of the sheet.
          <g
            className="map-mark-point"
            transform={`translate(${markedPoint.x} ${markedPoint.y}) scale(${glyphScale})`}
          >
            <path d="M 0 -3.2 L 0 -1.5 M 0 1.5 L 0 3.2 M -3.2 0 L -1.5 0 M 1.5 0 L 3.2 0" />
            <circle r="1.5" />
          </g>
        ) : null}

        {routes.map((route) => {
          if (!route.drawn || route.path.length < 2) return null
          const middle = route.path[Math.floor(route.path.length / 2)]
          if (!middle) return null
          const points = polylinePoints(route.path)
          // The casing, the line and its dashes keep one weight on screen at every zoom:
          // that is set in CSS with `non-scaling-stroke`, in the space of the frame.
          return (
            <g key={route.id}>
              <polyline points={points} className="map-route-casing" />
              <polyline points={points} className={route.open ? 'map-route' : 'map-route closed'} />
              <text x={middle.x} y={middle.y - 2} className="map-route-label" textAnchor="middle">
                {route.open ? `${route.days} ${route.days === 1 ? 'day' : 'days'}` : 'closed'}
              </text>
            </g>
          )
        })}

        {travel ? (
          <g className="map-travel">
            <polyline points={polylinePoints(travel.points)} className="map-travel-route-casing" />
            <polyline points={polylinePoints(travel.points)} className="map-travel-route" />
            {travel.stops.map((stop) => (
              <g
                key={stop.id}
                className={
                  stop.reached
                    ? 'map-travel-stop passed'
                    : stop.current
                      ? 'map-travel-stop next'
                      : 'map-travel-stop'
                }
              >
                {/* The dots of the crossing are signs as well. A radius written in chart
                    units is a disc the size of a bay at 1300%, over the water it marks. */}
                {stop.current ? (
                  <circle
                    cx={stop.x}
                    cy={stop.y}
                    r={0.11 * glyphScale}
                    className="map-travel-next-ring"
                  />
                ) : null}
                <circle cx={stop.x} cy={stop.y} r={0.05 * glyphScale} />
                <title>{`${stop.name}, day ${stop.day}`}</title>
              </g>
            ))}
            {travelStart ? (
              <circle
                cx={travelStart.x}
                cy={travelStart.y}
                r={0.11 * glyphScale}
                className="map-travel-origin"
              />
            ) : null}
            {travelEnd ? (
              <>
                <circle
                  cx={travelEnd.x}
                  cy={travelEnd.y}
                  r={0.17 * glyphScale}
                  className="map-travel-destination-ring"
                />
                <circle
                  cx={travelEnd.x}
                  cy={travelEnd.y}
                  r={0.06 * glyphScale}
                  className="map-travel-destination"
                />
              </>
            ) : null}
            <circle
              cx={travel.marker.x}
              cy={travel.marker.y}
              r={0.18 * glyphScale}
              className="map-travel-halo"
            />
            <circle
              cx={travel.marker.x}
              cy={travel.marker.y}
              r={0.07 * glyphScale}
              className="map-travel-marker"
            />
          </g>
        ) : null}

        {places.map((place) => {
          const canChoose = Boolean(onSelect && selectable?.has(place.id))
          return (
            <g
              key={place.id}
              className={`map-place-mark ${canChoose ? 'is-choice' : 'is-out-of-reach'} ${
                place.current || place.visited ? 'is-visited' : 'is-known-only'
              }`}
              data-place-id={place.id}
              role={canChoose ? 'button' : undefined}
              tabIndex={canChoose ? 0 : undefined}
              aria-label={
                place.current
                  ? `${place.name}, where you are`
                  : roadless?.has(place.id)
                    ? `${place.name}, known but no open road from here`
                    : canChoose
                      ? `Show ${place.name} on the map`
                      : `${place.name}, known but no open road from here`
              }
              aria-pressed={canChoose ? selectedId === place.id : undefined}
              onMouseEnter={() => onHover?.(place)}
              onMouseLeave={() => onHover?.(null)}
              onFocus={() => onHover?.(place)}
              onBlur={() => onHover?.(null)}
              // With nearest-hit the pointer is resolved for the whole chart at once, so a
              // mark does not take a click by painting order. The keyboard still does, and
              // a click on open ground is left for whatever else the chart offers.
              onClick={canChoose && !nearestHit ? () => onSelect?.(place) : undefined}
              onKeyDown={
                canChoose
                  ? (event) => {
                      if (event.key !== 'Enter' && event.key !== ' ') return
                      event.preventDefault()
                      onSelect?.(place)
                    }
                  : undefined
              }
            >
              {placeTips?.get(place.id) ? <title>{placeTips.get(place.id)}</title> : null}
              {selectedId === place.id ? (
                // One cue for the chosen mark, drawn at the size of the mark itself. A
                // dashed ring six units wide said nothing about the place and swallowed
                // its neighbours; a small solid ring says only "this one is chosen".
                <circle
                  cx={place.x}
                  cy={place.y}
                  r={2.9 * glyphScale}
                  className="map-place-target selected"
                />
              ) : null}
              {/* The drawn mark keeps its size on screen while the chart grows: the whole
                  glyph is written in the inverse zoom, so a city is not a monument at
                  400%. The hit target above stays in chart units, which keeps it easy
                  to reach at any zoom. */}
              <g
                transform={`translate(${place.x} ${place.y}) scale(${glyphScale}) translate(${-place.x} ${-place.y})`}
              >
                {/* The keyboard's cue, drawn with the glyph so it keeps the mark's size.
                    A browser outline on the group is measured in chart units and covers
                    the sheet at 300%. */}
                <circle cx={place.x} cy={place.y} r={2.1} className="map-place-focus" />
                {/* The halo is drawn with the glyph, in mark units: a halo written in chart
                    units is a 200-pixel ring round the town at 700%. */}
                {place.current && circleInsideCrop(place.x, place.y, 3.4 * glyphScale) ? (
                  <circle cx={place.x} cy={place.y} r={3.4} className="map-place-halo" />
                ) : null}
                {coarse ? (
                  // From a distance a place is a small disc, not a little city. Three ports
                  // a couple of units apart then draw three separate discs; three city
                  // glyphs at that spacing draw one gold clot.
                  <>
                    <circle
                      cx={place.x}
                      cy={place.y + 0.5}
                      r={place.current ? 1.5 : 1.15}
                      className="map-place-shadow"
                    />
                    <circle
                      cx={place.x}
                      cy={place.y}
                      r={place.current ? 1.5 : 1.15}
                      className={place.current ? 'map-place current' : 'map-place'}
                    />
                  </>
                ) : place.kind === 'city' || place.kind === 'port' ? (
                  <>
                    <path
                      d={cityPath(place.x, place.y, place.current ? 1.12 : 1)}
                      className="map-city-shadow"
                      transform="translate(0 0.6)"
                    />
                    <path
                      d={cityPath(place.x, place.y, place.current ? 1.12 : 1)}
                      className={place.current ? 'map-city current' : 'map-city'}
                    />
                  </>
                ) : (
                  <>
                    <circle
                      cx={place.x}
                      cy={place.y + 0.6}
                      r={place.current ? 3.4 : 2.4}
                      className="map-place-shadow"
                    />
                    <circle
                      cx={place.x}
                      cy={place.y}
                      r={place.current ? 3.4 : 2.4}
                      className={place.current ? 'map-place current' : 'map-place'}
                    />
                  </>
                )}
              </g>
              {place.current
                ? // The place you stand in keeps its name only when the name is whole on the
                  // chart; the halo and the mark still say where you are.
                  (() => {
                    const y = youLabelY(place.y, labelScale)
                    const half = (place.name.length * 1.6 * labelScale) / 2
                    return insideCrop({
                      left: place.x - half,
                      right: place.x + half,
                      top: y - 2 * labelScale,
                      bottom: y + 1 * labelScale,
                    }) ? (
                      <text
                        x={place.x}
                        y={y}
                        className="map-you"
                        textAnchor={labels.get(place.id)?.anchor ?? 'middle'}
                      >
                        {place.name}
                      </text>
                    ) : null
                  })()
                : // No row inside the crop means no name at all, never the fallback row:
                  // a fallback writes the name half past the edge, which is its own kind of
                  // lie. The mark's own <title> still reads it.
                  (() => {
                    const box = labels.get(place.id)
                    if (!box) return null
                    return (
                      <>
                        <text
                          x={place.x}
                          y={box.nameY}
                          className="map-label"
                          textAnchor={box.anchor}
                        >
                          {place.name}
                        </text>
                        {coarse ? null : (
                          <text
                            x={place.x}
                            y={box.kindY}
                            className="map-kind"
                            textAnchor={box.anchor}
                          >
                            {placeKindLabel(place.kind)}
                          </text>
                        )}
                      </>
                    )
                  })()}
            </g>
          )
        })}
        {/* A known wild place: its own diamond and glyph, named once, at any zoom. From a
            distance the chart shows the towns and leaves the ruins for a closer look. */}
        {(coarse ? [] : (landmarks ?? [])).map((mark) => (
          <g
            key={mark.id}
            data-wild-id={mark.id}
            className={`map-landmark is-${mark.kind}`}
            transform={`translate(${mark.x} ${mark.y}) scale(${glyphScale}) translate(${-mark.x} ${-mark.y})`}
            role={onSelectWild ? 'button' : undefined}
            tabIndex={onSelectWild ? 0 : undefined}
            aria-label={onSelectWild ? `Show ${mark.name} and how to reach it` : mark.name}
            onMouseEnter={onHoverLandmark ? () => onHoverLandmark(mark) : undefined}
            onMouseLeave={onHoverLandmark ? () => onHoverLandmark(null) : undefined}
            onFocus={onHoverLandmark ? () => onHoverLandmark(mark) : undefined}
            onBlur={onHoverLandmark ? () => onHoverLandmark(null) : undefined}
            onClick={onSelectWild && !nearestHit ? () => onSelectWild(mark) : undefined}
            onKeyDown={
              onSelectWild
                ? (event) => {
                    if (event.key !== 'Enter' && event.key !== ' ') return
                    event.preventDefault()
                    onSelectWild(mark)
                  }
                : undefined
            }
          >
            <title>{mark.name}</title>
            <path d={landmarkRing(mark.x, mark.y)} className="map-landmark-ring" />
            <path d={landmarkGlyph(mark.x, mark.y, mark.kind)} className="map-landmark-glyph" />
          </g>
        ))}
        {(coarse ? [] : (landmarks ?? [])).map((mark) => {
          const spot = landmarkLabels.get(mark.id)
          // No room for this name: the mark's own <title> still reads it.
          if (!spot) return null
          const width = mark.name.length * 0.62
          const box = {
            left: spot.x - width / 2,
            right: spot.x + width / 2,
            top: spot.y - 1.3,
            bottom: spot.y + 0.4,
          }
          if (!clearOfNames(box)) return null
          nameBoxes.push(box)
          return (
            <text
              key={`${mark.id}:name`}
              data-wild-id={mark.id}
              x={spot.x}
              y={spot.y}
              className="map-landmark-label"
              textAnchor="middle"
            >
              {mark.name}
            </text>
          )
        })}
        {/* The rose is a drawing, not a mark: half a rose at the edge of the crop is a
            puzzle, so it is drawn only when it fits whole. */}
        {travel || !compass ? null : circleInsideCrop(88, 66, 6.6 * glyphScale) ? (
          <MapCompass scale={glyphScale} />
        ) : null}
      </svg>
    </div>
  )
}

/** The compass rose, drawn as a badge of the legend rather than a mark on the paper. */
export function MapCompassBadge() {
  return (
    <svg className="map-compass-badge" viewBox="-9 -9 18 18" aria-hidden="true" focusable="false">
      <circle r="6.6" className="map-compass-ring" />
      <circle r="4.9" className="map-compass-inner-ring" />
      <path d="M 0 -4.8 L 1.1 0 L 0 4.8 L -1.1 0 Z" className="map-compass-rose" />
      <path d="M -4.8 0 L 0 1.1 L 4.8 0 L 0 -1.1 Z" className="map-compass-cross" />
      <path d="M 0 -4.8 L 1.1 0 L 0 1.3 L -1.1 0 Z" className="map-compass-needle" />
      <circle r="0.65" className="map-compass-pin" />
      <text y="-7.9" className="map-compass-north">
        N
      </text>
    </svg>
  )
}

/** The compass rose shared by every sketch. */
function MapCompass({ scale = 1 }: { scale?: number }) {
  // The rose is a reference sign, not a mark: drawn smaller than a place mark, and at the
  // same size on screen at every zoom as the other marks are.
  const sized = scale * 0.62
  return (
    <g className="map-compass" aria-hidden="true" transform={`translate(88 66) scale(${sized})`}>
      <circle r="6.6" className="map-compass-ring" />
      <circle r="4.9" className="map-compass-inner-ring" />
      <path d="M 0 -4.8 L 1.1 0 L 0 4.8 L -1.1 0 Z" className="map-compass-rose" />
      <path d="M -4.8 0 L 0 1.1 L 4.8 0 L 0 -1.1 Z" className="map-compass-cross" />
      <path d="M 0 -4.8 L 1.1 0 L 0 1.3 L -1.1 0 Z" className="map-compass-needle" />
      <circle r="0.65" className="map-compass-pin" />
      <text y="-7.9" className="map-compass-north">
        N
      </text>
    </g>
  )
}

/**
 * The authored place kinds collapse two distinct quarters into `quarter`: the workshop
 * quarter and the high city. The map names them, so the drawing can distinguish them
 * without adding a new content kind (and without pretending the data says more than it
 * does).
 */
type LocalGlyph = LocalMarkView['kind'] | 'high-city'

export function localGlyph(mark: LocalMarkView): LocalGlyph {
  if (mark.kind !== 'quarter') return mark.kind
  if (/workshop/i.test(mark.name) || /workshop/i.test(mark.id)) return 'workshop'
  if (/high city|upper city|acropolis|citadel/i.test(mark.name)) return 'high-city'
  return 'quarter'
}

/** A place mark on the quarter sketch, clickable by pointer and keyboard. */
function LocalBuildingGlyph({
  kind,
  x,
  y,
  width,
  height,
}: {
  kind: LocalGlyph
  x: number
  y: number
  width: number
  height: number
}) {
  const left = x - width / 2
  const right = x + width / 2
  const top = y - height / 2
  const bottom = top + height
  const className = `map-building ${kind}`

  switch (kind) {
    case 'market':
      // An open yard inside a low wall, with two awning bars over the stalls. A gable
      // and posts read as a European hall; a market in this world is shade on a walled
      // patch of ground, so the mark is the yard and the cloth.
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 1.6} L ${right} ${top + 1.6} L ${right} ${bottom} L ${left} ${bottom} Z`}
          />
          <path
            d={`M ${left + 1.2} ${top + 4.4} L ${right - 1.2} ${top + 4.4} M ${left + 1.2} ${top + 7.4} L ${right - 1.2} ${top + 7.4}`}
            className="map-building-line"
          />
          <circle cx={left + 2} cy={top + 5.8} r="0.35" className="map-building-dot" />
          <circle cx={right - 2} cy={top + 5.8} r="0.35" className="map-building-dot" />
        </g>
      )
    case 'harbour':
      // A mole: a stone arm out into the water with a quay along the shore. No roof and
      // no gable, because what a landing has is a wall of stones and a place to tie up.
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 3.4} L ${right} ${top + 3.4} L ${right} ${top + 5.4} L ${left} ${top + 5.4} Z`}
          />
          <path
            d={`M ${x - 1.4} ${top + 5.4} L ${x - 1.4} ${bottom} L ${x + 1.4} ${bottom} L ${x + 1.4} ${top + 5.4} Z`}
          />
          <path
            d={`M ${left + 4} ${top + 3.4} Q ${x} ${bottom - 1.6} ${right - 4} ${top + 3.4}`}
            className="map-building-line"
          />
          <circle cx={left + 2.4} cy={top + 6.6} r="0.4" className="map-building-dot" />
          <circle cx={right - 2.4} cy={top + 6.6} r="0.4" className="map-building-dot" />
        </g>
      )
    case 'palace':
      // A courtyard house: a block around an open court, with one gate tower on the
      // approach. The tower is square and flat-roofed, the way a palace gate is built.
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 4.2} L ${right} ${top + 4.2} L ${right} ${bottom} L ${left} ${bottom} Z`}
          />
          <path
            d={`M ${left + width * 0.3} ${top + 6} L ${right - width * 0.3} ${top + 6} L ${right - width * 0.3} ${bottom - 2.4} L ${left + width * 0.3} ${bottom - 2.4} Z`}
            className="map-building-court"
          />
          <path
            d={`M ${x - 2.6} ${top + 4.2} L ${x + 2.6} ${top + 4.2} L ${x + 2.6} ${top} L ${x - 2.6} ${top} Z`}
          />
          <path
            d={`M ${x - 0.9} ${top + 4.2} L ${x - 0.9} ${top + 0.9} L ${x + 0.9} ${top + 0.9} L ${x + 0.9} ${top + 4.2} Z`}
            className="map-building-door-shape"
          />
        </g>
      )
    case 'temple':
      // A broad-room shrine: one long roof, a porch of two pillars at the door and a step.
      // There is no pediment and no colonnade; the roof is flat and the walls are thick.
      return (
        <g className={className}>
          <path
            d={`M ${left + 1} ${top + 2.6} L ${right - 1} ${top + 2.6} L ${right - 1} ${bottom - 1.6} L ${left + 1} ${bottom - 1.6} Z`}
          />
          <path
            d={`M ${left} ${top + 2.6} L ${right} ${top + 2.6}`}
            className="map-building-roof-line"
          />
          <path
            d={`M ${x - 3} ${top + 5.4} L ${x - 3} ${bottom - 1.6} M ${x + 3} ${top + 5.4} L ${x + 3} ${bottom - 1.6}`}
            className="map-building-line"
          />
          <path
            d={`M ${x - 3} ${top + 5.4} L ${x + 3} ${top + 5.4}`}
            className="map-building-roof-line"
          />
          <path
            d={`M ${left + 0.4} ${bottom - 1.6} L ${right - 0.4} ${bottom - 1.6}`}
            className="map-building-line"
          />
        </g>
      )
    case 'archive':
      // A storeroom block with one court and two rows of shelves read as lines. Tablets
      // are shelved in a flat-roofed room; nothing here is a roof of tiles.
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 1.4} L ${right} ${top + 1.4} L ${right} ${bottom} L ${left} ${bottom} Z`}
          />
          <path
            d={`M ${left + 1.6} ${top + 3.4} L ${right - 1.6} ${top + 3.4} L ${right - 1.6} ${bottom - 1.6} L ${left + 1.6} ${bottom - 1.6} Z`}
            className="map-building-court"
          />
          <path
            d={`M ${left + 2.6} ${top + 5} L ${right - 2.6} ${top + 5} M ${left + 2.6} ${top + 7} L ${right - 2.6} ${top + 7}`}
            className="map-building-line"
          />
        </g>
      )
    case 'workshop':
      // A low shed with a domed kiln beside it. A furnace in this world is a clay dome with
      // a stoke hole; a tall stack and its smoke belong to a later workshop.
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 3.2} L ${x + 1} ${top + 3.2} L ${x + 1} ${bottom} L ${left} ${bottom} Z`}
          />
          <path d={`M ${x + 3.4} ${bottom} A 3.6 3.6 0 0 1 ${right - 0.6} ${bottom} Z`} />
          <path
            d={`M ${left + 1} ${top + 5.4} L ${x} ${top + 5.4}`}
            className="map-building-line"
          />
          <path
            d={`M ${right - 3.4} ${bottom - 0.2} L ${right - 3.4} ${bottom - 1.8} L ${right - 2.2} ${bottom - 1.8} L ${right - 2.2} ${bottom - 0.2} Z`}
            className="map-building-door-shape"
          />
        </g>
      )
    case 'high-city':
      // Two flat platforms cut into the hill, each behind its own retaining wall, with one
      // low gate tower. The crown of a tell is a walled shelf, not a stepped pyramid.
      return (
        <g className={className}>
          <path
            d={`M ${left - 1} ${bottom} L ${left - 0.4} ${top + 6} L ${right + 0.4} ${top + 6} L ${right + 1} ${bottom} Z`}
          />
          <path
            d={`M ${left + 2.4} ${top + 6} L ${left + 3} ${top + 1.4} L ${right - 3} ${top + 1.4} L ${right - 2.4} ${top + 6} Z`}
          />
          <path
            d={`M ${left + 2.4} ${top + 6} L ${right - 2.4} ${top + 6} M ${left + 3.6} ${top + 8.4} L ${right - 3.6} ${top + 8.4}`}
            className="map-building-line"
          />
          <path
            d={`M ${x - 2.2} ${top + 1.4} L ${x + 2.2} ${top + 1.4} L ${x + 2.2} ${top - 1.2} L ${x - 2.2} ${top - 1.2} Z`}
          />
          <path
            d={`M ${x - 0.8} ${top + 1.4} L ${x - 0.8} ${top - 0.2} L ${x + 0.8} ${top - 0.2} L ${x + 0.8} ${top + 1.4} Z`}
            className="map-building-door-shape"
          />
        </g>
      )
    case 'quarter':
      // A run of flat-roofed houses with their parapets, one of them with a court. The
      // silhouette is three low blocks, never a row of gables.
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 3.5} L ${left + 5.2} ${top + 3.5} L ${left + 5.2} ${bottom} L ${left} ${bottom} Z`}
          />
          <path
            d={`M ${left + 6} ${top + 1.5} L ${x + 2} ${top + 1.5} L ${x + 2} ${bottom - 1.5} L ${left + 6} ${bottom - 1.5} Z`}
          />
          <path
            d={`M ${x + 3} ${top + 4.5} L ${right} ${top + 4.5} L ${right} ${bottom} L ${x + 3} ${bottom} Z`}
          />
          <path
            d={`M ${left + 1.2} ${top + 5} L ${left + 4} ${top + 5} M ${x + 4.4} ${top + 6.2} L ${right - 1.2} ${top + 6.2}`}
            className="map-building-line"
          />
          <path
            d={`M ${left + 7.4} ${top + 3.4} L ${x + 0.6} ${top + 3.4} L ${x + 0.6} ${bottom - 3.4} L ${left + 7.4} ${bottom - 3.4} Z`}
            className="map-building-court"
          />
        </g>
      )
    default:
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top} L ${right} ${top} L ${right} ${bottom} L ${left} ${bottom} Z`}
          />
        </g>
      )
  }
}

/** A place mark on the quarter sketch, clickable by pointer and keyboard. */
function LocalBuilding({
  mark,
  building,
  index,
  selected,
  labelAbove,
  onVisit,
  onHover,
}: {
  mark: LocalMarkView
  building: LocalMapView['buildings'][number]
  index: number
  selected: boolean
  labelAbove: boolean
  onVisit: (mark: LocalMarkView) => void
  onHover: (mark: LocalMarkView | null) => void
}) {
  const { width, height } = building
  const glyph = localGlyph(mark)
  const top = mark.y - height / 2
  const nearCentre = Math.hypot(mark.x - 50, mark.y - 50) < 18
  // A label below a central mark would sit on the player ring; nudge it clear to the
  // right rather than letting the centre of the sketch become a pile of words.
  const labelDx = !labelAbove && nearCentre ? 5 : 0
  // Two short lines read on the sketch where one long line used to run through a
  // neighboring roof. The full name remains the mark's accessible label and title.
  const words = mark.name.split(' ')
  const lines =
    words.length > 1 && mark.name.length > 12
      ? [
          words.slice(0, Math.ceil(words.length / 2)).join(' '),
          words.slice(Math.ceil(words.length / 2)).join(' '),
        ]
      : [mark.name]
  const labelY = labelAbove ? top - 1.7 - (lines.length - 1) * 2 : mark.y + height / 2 + 3.1

  return (
    <g
      className={selected ? 'map-building-group selected' : 'map-building-group'}
      role="button"
      tabIndex={0}
      aria-label={mark.name}
      aria-pressed={selected}
      onMouseEnter={() => onHover(mark)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(mark)}
      onBlur={() => onHover(null)}
      onClick={() => onVisit(mark)}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        onVisit(mark)
      }}
    >
      <title>{mark.name}</title>
      <rect
        x={mark.x - width / 2 + 0.35}
        y={top + 0.75}
        width={width}
        height={height}
        rx="0.9"
        className="map-building-shadow"
      />
      <LocalBuildingGlyph kind={glyph} x={mark.x} y={mark.y} width={width} height={height} />
      <circle cx={mark.x} cy={mark.y} r="3" className="map-mark-badge" />
      <text x={mark.x} y={mark.y + 1} className="map-mark-index" textAnchor="middle">
        {index + 1}
      </text>
      <text className="map-building-label" textAnchor={labelDx > 0 ? 'start' : 'middle'}>
        {lines.map((line, lineIndex) => (
          <tspan key={line} x={mark.x + labelDx} y={labelY + lineIndex * 2}>
            {lineIndex === 0 && lines.length > 1 ? `${line} ` : line}
          </tspan>
        ))}
      </text>
    </g>
  )
}

/** The quarter around the player: authored marks, with a map's grain around them. */
/**
 * The key names the kind of place a shape stands for, not a shape borrowed from Ugarit.
 * A river landing is not a harbor mole and an elders' court is not a palace tower, so the
 * words stay true at every port while the drawing keeps its own vocabulary.
 */
export const LOCAL_MARK_KEY: Record<string, string> = {
  market: 'market',
  harbour: 'landing',
  palace: 'seat of power',
  temple: 'temple',
  archive: 'archive',
  workshop: 'workshop',
  'high-city': 'high city',
  quarter: 'quarter',
  // A wild place on the town's ground keeps the chart's own words for its kind.
  tomb: 'tomb',
  cave: 'cave',
  ruin: 'ruin',
  forest: 'wood',
  canyon: 'canyon',
  mountain: 'high pass',
}

interface LocalCoreShape {
  boundary: string
  wall: string
  innerWall?: string
  roads: string[]
  ring: number | null
}

const LOCAL_CORES: Record<LocalQuarterLayout, LocalCoreShape> = {
  coastal: {
    boundary: 'M 18 52 L 22 30 L 36 14 L 62 9 L 84 16 L 96 34 L 94 58 L 82 78 L 58 88 L 34 80 Z',
    wall: 'M 15 55 L 19 29 L 35 11 L 63 6 L 87 14 L 99 34 L 97 60 L 84 82 L 57 91 L 31 83 Z',
    roads: [
      'M -24 62 C 2 57 20 53 50 50 C 76 47 100 49 124 42',
      'M 50 -12 L 48 22 L 50 50 L 46 78 L 50 112',
    ],
    ring: 15,
  },
  river: {
    boundary: 'M 12 32 L 54 22 L 96 30 L 106 48 L 98 70 L 52 78 L 14 70 Z',
    wall: 'M 9 33 L 53 19 L 99 28 L 109 48 L 100 72 L 53 81 L 12 72 Z',
    roads: [
      'M -20 72 C 20 64 55 70 110 60 C 125 57 136 58 151 54',
      'M 52 -10 L 54 34 L 52 54 L 50 110',
      'M 30 26 L 31 70',
    ],
    ring: null,
  },
  highland: {
    boundary: 'M 22 30 L 45 18 L 72 20 L 94 34 L 90 58 L 74 76 L 42 78 L 20 60 Z',
    wall: 'M 19 30 L 44 15 L 74 17 L 98 33 L 93 60 L 75 80 L 41 82 L 17 61 Z',
    innerWall: 'M 35 37 L 50 28 L 66 30 L 78 40 L 74 54 L 58 62 L 40 57 Z',
    roads: [
      'M -20 50 C 15 42 34 48 50 44 C 72 39 100 46 130 38',
      'M 50 -10 L 49 30 L 52 44 L 47 76 L 50 112',
    ],
    ring: 12,
  },
}

/**
 * A wild place that stands on the town's ground, drawn with the chart's own wild marks so
 * the tomb above the landing reads the same on the quarter as it does on the world chart.
 */
function LocalWildMark({
  wild,
  selected,
  onVisit,
}: {
  wild: LocalWildView
  selected: boolean
  onVisit: (wild: LocalWildView) => void
}) {
  return (
    <g
      className={selected ? 'map-landmark-group selected' : 'map-landmark-group'}
      role="button"
      tabIndex={0}
      aria-label={wild.name}
      aria-pressed={selected}
      onClick={() => onVisit(wild)}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        onVisit(wild)
      }}
    >
      <title>{wild.name}</title>
      <path d={landmarkRing(wild.x, wild.y, 3)} className="map-landmark-ring" />
      <path d={landmarkGlyph(wild.x, wild.y, wild.kind)} className="map-landmark-glyph" />
      {/* A place near the frame's edge keeps its name inside the frame. */}
      <text
        x={wild.x > 70 ? wild.x + 3 : wild.x < 30 ? wild.x - 3 : wild.x}
        y={wild.y + 6.4}
        className="map-building-label"
        style={{ textAnchor: wild.x > 70 ? 'end' : wild.x < 30 ? 'start' : 'middle' }}
      >
        {wild.name}
      </text>
    </g>
  )
}

export function LocalSketch({
  view,
  selectedId,
  onVisit,
  onVisitWild,
  onHover,
}: {
  view: LocalMapView
  /** The one mark chosen on the sketch; the reading above it carries the choice. */
  selectedId?: string | undefined
  onVisit: (mark: LocalMarkView) => void
  onVisitWild: (wild: LocalWildView) => void
  onHover: (mark: LocalMarkView | null) => void
}) {
  const water = view.water
  const waterPath = water?.outline ?? ''
  const core = LOCAL_CORES[view.layout]
  // A town's ground is its own: the tower ring follows how many quarters it has, and the
  // country around it is a seeded sample of the shared bank, mirrored for some towns.
  const ground = localGround(view.destination.id, view.marks.length, view.destination.kind)
  // The authored plan is the backbone: where the wall runs, what stands inside it and
  // which streets lead out. Without one, the shared core shape is the fallback.
  const plan = view.plan
  const wallPath = plan ? closedPath(plan.wall) : core.wall
  const innerWallPath = plan?.citadel ? closedPath(plan.citadel) : plan ? undefined : core.innerWall
  const molePath = plan?.mole ? openPath(plan.mole) : undefined
  // A lane runs to the wall and stops there: the plan's street line may reach out past
  // the gate to meet the road, and drawn whole it reads as a paved road through fields.
  const lanes = plan?.streets
    ? plan.streets.map((street) => {
        const kept = street.filter((point) => insideWall(plan.wall, point))
        const outside = street.find((point) => !insideWall(plan.wall, point))
        return outside && kept.length > 0 ? [...kept, outside] : kept.length > 1 ? kept : street
      })
    : null
  const roads = lanes ? lanes.map(openPath) : core.roads
  // Gates stand where the roads leave the wall and where a mole meets the shore. The
  // circuit is not decorated with towers at even spacing: a Bronze Age rampart is a bank
  // of earth and stone, and its gates are the only places it has to show.
  const gates = plan
    ? wallGates(plan.wall, plan.streets ?? [], plan.mole ?? [])
    : ground.towers.map(([x, y]) => ({ x, y, angle: 0 }))
  const ring = plan ? null : core.ring
  const labelsAbove = localLabelsAbove(view.marks)
  const highCity = view.marks.find((mark) =>
    /high city|upper city|acropolis|citadel/i.test(mark.name),
  )

  return (
    <div className="map-frame map-frame-local" data-destination={view.destination.id}>
      <div className="map-frame-label">
        <span>{view.destination.name}</span>
        <span>What people here would name</span>
      </div>
      <svg
        viewBox="0 0 150 100"
        preserveAspectRatio="xMidYMid slice"
        role="group"
        aria-label={`Sketch of the places people name around ${view.destination.name}`}
      >
        <defs>
          <pattern id="map-grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" className="map-grid-line" />
          </pattern>
          <pattern id="map-local-grain" width="7" height="7" patternUnits="userSpaceOnUse">
            <circle cx="1.4" cy="2.1" r="0.16" className="map-local-grain-dot" />
            <circle cx="5.2" cy="5.6" r="0.11" className="map-local-grain-dot" />
          </pattern>
          <pattern id="map-local-hatch" width="9" height="9" patternUnits="userSpaceOnUse">
            <path d="M -2 9 L 9 -2 M 2 11 L 11 2" className="map-local-hatch-line" />
          </pattern>
          <pattern id="map-local-furrow" width="4" height="4" patternUnits="userSpaceOnUse">
            <path d="M 0 4 L 4 0" className="map-local-furrow-line" />
          </pattern>
          {/* Ripples, not whitecaps: a line of swell every few units, the weight of a pen
              rather than the froth of an illustrated tourist chart. */}
          <pattern id="map-local-wave-pattern" width="5" height="3.4" patternUnits="userSpaceOnUse">
            <path d="M 0 1.7 Q 1.2 0.9 2.5 1.7 T 5 1.7" className="map-local-wave" />
            <path d="M -2.5 3.4 Q -1.3 2.6 0 3.4 T 2.5 3.4" className="map-local-wave" />
          </pattern>
          <linearGradient id="map-local-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="map-sea-deep" />
            <stop offset="1" className="map-sea-light" />
          </linearGradient>
          <radialGradient id="map-local-wash" cx="42%" cy="36%" r="74%">
            <stop offset="0" className="map-wash-light" />
            <stop offset="0.62" className="map-wash-mid" />
            <stop offset="1" className="map-wash-deep" />
          </radialGradient>
          {/* The light a quarter sits in. One soft highlight and a darker rim keep the
              parchment from reading as a single flat colour. */}
          <radialGradient id="map-local-light" cx="38%" cy="30%" r="78%">
            <stop offset="0" className="map-light-face" />
            <stop offset="0.55" className="map-light-mid" />
            <stop offset="1" className="map-light-rim" />
          </radialGradient>
          {/* The ground's own light: warm in the middle of the quarter, cooler at the
              rim, so the parchment carries a hue from one edge to the other. */}
          <radialGradient id="map-local-ground" cx="40%" cy="34%" r="82%">
            <stop offset="0" className="map-ground-warm" />
            <stop offset="0.55" className="map-ground-mid" />
            <stop offset="1" className="map-ground-cool" />
          </radialGradient>
          <linearGradient id="map-local-tint" x1="0" y1="0.2" x2="1" y2="0.8">
            <stop offset="0" className="map-tint-warm" />
            <stop offset="0.5" className="map-tint-none" />
            <stop offset="1" className="map-tint-cool" />
          </linearGradient>
          <linearGradient id="map-local-sheen" x1="0" y1="0" x2="0.15" y2="1">
            <stop offset="0" className="map-sheen-high" />
            <stop offset="0.55" className="map-sheen-none" />
            <stop offset="1" className="map-sheen-low" />
          </linearGradient>
          {/* Every face takes light from the upper left, so roof, field, canopy and
              block each carry their own wash instead of one flat fill. */}
          {['market', 'harbour', 'palace', 'temple', 'quarter', 'workshop', 'archive'].map(
            (kind) => (
              <linearGradient
                key={kind}
                id={`map-local-fill-${kind}`}
                x1="0.08"
                y1="0"
                x2="0.92"
                y2="1"
              >
                <stop offset="0" className={`map-fill-${kind}-light`} />
                <stop offset="1" className={`map-fill-${kind}-deep`} />
              </linearGradient>
            ),
          )}
          {['a', 'b', 'c'].map((tone) => (
            <linearGradient
              key={tone}
              id={`map-local-fill-field-${tone}`}
              x1="0"
              y1="0"
              x2="0.55"
              y2="1"
            >
              <stop offset="0" className={`map-fill-field-${tone}-light`} />
              <stop offset="1" className={`map-fill-field-${tone}-deep`} />
            </linearGradient>
          ))}
          <radialGradient id="map-local-fill-tree" cx="36%" cy="30%" r="72%">
            <stop offset="0" className="map-fill-tree-light" />
            <stop offset="1" className="map-fill-tree-deep" />
          </radialGradient>
          <linearGradient id="map-local-fill-block" x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0" className="map-fill-block-light" />
            <stop offset="1" className="map-fill-block-deep" />
          </linearGradient>
        </defs>
        <rect width="150" height="100" className="map-ground" />
        <rect width="150" height="100" className="map-local-tint" />
        <rect width="150" height="100" className="map-local-light" />

        <g
          className="map-local-country"
          aria-hidden="true"
          transform={ground.mirrored ? 'translate(150 0) scale(-1 1)' : undefined}
        >
          {ground.fields.map((field) => (
            <g key={field.d}>
              <path d={field.d} className={`map-local-field map-local-field-${field.tone}`} />
              <path d={field.d} className="map-local-field-furrows" />
            </g>
          ))}
          {/* A tree here is an olive or a thorn: a low crown of three small lobes on the
              ground, not a lollipop on a stick. */}
          {ground.trees.map(([x, y]) => (
            <g key={`tree:${x}:${y}`} className="map-local-tree" transform={`translate(${x} ${y})`}>
              <ellipse cx="0" cy="0.2" rx="2.4" ry="1" />
              <circle cx="-1" cy="-0.6" r="1.1" />
              <circle cx="1" cy="-0.5" r="1.2" />
              <circle cx="0.1" cy="-1.2" r="0.9" />
            </g>
          ))}
          {/* Sheds and yards outside the wall: flat-topped mudbrick blocks with a court
              line, so the country reads as a town's own outskirts, not a field of cards. */}
          {ground.blocks.map(([x, y, width, height]) => (
            <g
              key={`block:${x}:${y}`}
              transform={`rotate(${((x * 7 + y * 3) % 13) - 6} ${x + width / 2} ${y + height / 2})`}
            >
              {/* Sheds are small beside a wall four times their size, so they draw at
                  two thirds of their bank footprint and read as outbuildings. */}
              <rect
                x={x}
                y={y}
                width={width * 0.68}
                height={height * 0.68}
                className="map-local-block"
              />
              <rect
                x={x + 0.7}
                y={y + 0.7}
                width={Math.max(0.5, width * 0.68 - 1.4)}
                height={Math.max(0.5, height * 0.68 - 1.4)}
                className="map-local-block-court"
              />
            </g>
          ))}
        </g>

        <rect width="150" height="100" fill="url(#map-local-grain)" />
        <rect width="150" height="100" fill="url(#map-local-hatch)" />
        <rect width="150" height="100" fill="url(#map-grid)" />

        <g transform="translate(25 0)" className={`map-local-core map-local-core-${view.layout}`}>
          {/* The wall is the town's own line when content authors one: its plan, not a
              shape shared by every town of the same kind. It is drawn as a rampart — a
              band with a dark face and a hatched core — because a mudbrick wall is a bank
              of earth and stone, not a thin curtain with a chain of towers. */}
          <path d={wallPath} className="map-local-boundary" />
          <path d={wallPath} className="map-local-rampart" />
          <path d={wallPath} className="map-local-wall" />
          <path d={wallPath} className="map-local-wall-core" />
          {innerWallPath ? <path d={innerWallPath} className="map-local-inner-wall" /> : null}
          {molePath ? (
            <g className="map-local-mole">
              <path d={molePath} />
              <path d={molePath} className="map-local-mole-edge" />
            </g>
          ) : null}
          {gates.map((gate) => (
            <g
              key={`gate:${gate.x}:${gate.y}`}
              className="map-local-gate"
              transform={`translate(${gate.x} ${gate.y}) rotate(${gate.angle})`}
            >
              <rect x="-2.2" y="-1.6" width="4.4" height="3.2" />
              <rect x="-0.6" y="-1.6" width="1.2" height="3.2" className="map-local-gate-slot" />
            </g>
          ))}

          {roads.map((road) => (
            <g key={`core-road:${road}`}>
              <path d={road} className="map-local-road-edge" />
              <path d={road} className="map-local-road" />
            </g>
          ))}

          {highCity ? (
            <g className="map-local-high-city-ground" aria-hidden="true">
              <ellipse cx={highCity.x} cy={highCity.y + 3} rx="22" ry="15" />
              <ellipse cx={highCity.x} cy={highCity.y + 2} rx="16" ry="10" />
              <ellipse cx={highCity.x} cy={highCity.y + 1} rx="10" ry="6" />
            </g>
          ) : null}

          {ring ? (
            <>
              <circle cx="50" cy="50" r={ring} className="map-ring-road" />
              <circle cx="50" cy="50" r={ring} className="map-ring-road-edge" />
            </>
          ) : null}
          {/* A small worn patch at the crossing of the lanes, not a roundabout. */}
          <circle cx="50" cy="50" r="3" className="map-local-plaza" />

          {view.marks.map((mark, position) => (
            <g key={`street-${mark.id}`}>
              <path
                d={localStreetPath(mark.x, mark.y, position % 2 === 0 ? 1 : -1)}
                className="map-street"
              />
              <path
                d={localStreetPath(mark.x, mark.y, position % 2 === 0 ? 1 : -1)}
                className="map-street-line"
              />
            </g>
          ))}
        </g>

        {water ? (
          <g className="map-local-water">
            <title>{water.name}</title>
            <path d={waterPath} className="map-local-water-body" />
            <path d={waterPath} className="map-local-water-sheen" />
            <path d={waterPath} className="map-local-water-waves" />
            <path d={waterPath} className="map-local-water-shore" />
          </g>
        ) : null}

        <g transform="translate(25 0)" className="map-local-core">
          {view.marks.map((mark, position) => {
            const building = view.buildings.find((entry) => entry.id === mark.id)
            return building ? (
              <LocalBuilding
                key={mark.id}
                mark={mark}
                building={building}
                index={position}
                selected={selectedId === mark.id}
                labelAbove={labelsAbove.has(mark.id)}
                onVisit={onVisit}
                onHover={onHover}
              />
            ) : null
          })}

          {view.wilds.map((wild) => (
            <LocalWildMark
              key={wild.id}
              wild={wild}
              selected={selectedId === wild.id}
              onVisit={onVisitWild}
            />
          ))}

          <g className="map-you-mark" aria-hidden="true">
            <circle cx="50" cy="50" r="7" className="map-you-ring" />
            <circle cx="50" cy="50" r="4.4" className="map-place current" />
            <circle cx="50" cy="50" r="1.5" className="map-you-dot" />
            <text x="43.5" y="51" textAnchor="end" className="map-local-you">
              you
            </text>
          </g>
        </g>
        <MapCompass />
      </svg>
    </div>
  )
}

// --- end map drawing and local sketch ---
