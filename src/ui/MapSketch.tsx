import type { MouseEvent as ReactMouseEvent } from 'react'

import type {
  LocalMapView,
  LocalMarkView,
  LocalQuarterLayout,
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
import { LOCAL_BLOCKS, LOCAL_FIELDS, LOCAL_TREES, LOCAL_WALL_TOWERS } from './localMapGeometry'
import { localLabelsAbove, placeLabelLayout, regionLabelSize } from './mapLabels'
import {
  cityPath,
  coastPath,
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
  regionId?: string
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

export function Sketch({
  regions,
  places,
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
  selectedId,
  fog,
  markedPoint,
  onMark,
  scale,
}: {
  regions: SketchRegion[]
  places: SketchPlace[]
  routes: SketchRoute[]
  features: MapFeatureView[]
  label: string
  fog?: MapFogCellView[]
  markedPoint?: { x: number; y: number } | undefined
  onMark?: ((point: { x: number; y: number }) => void) | undefined
  scale?: MapScaleView
  viewBox?: string
  preserveAspectRatio?: string
  /** One journey on the same atlas: its route, stops and day marker. */
  travel?: TravelMapView
  /** Prices already seen or told for a place; hovered, never a route into it. */
  placeTips?: Map<string, string>
  /** A place mark that can be chosen; the mark itself is the control. */
  onSelect?: (place: SketchPlace) => void
  /** A place mark under the pointer or keyboard focus, for the chart's readout. */
  onHover?: (place: SketchPlace | null) => void
  selectable?: Set<string>
  selectedId?: string | undefined
}) {
  const labels = placeLabelLayout(places)
  const travelStart = travel?.points[0]
  const travelEnd = travel?.points.at(-1)
  // A keyboard player cannot supply a pointer position, so activation marks the centre of
  // whatever the chart is showing: the same control, an input every player has.
  const markCentre = (): void => {
    if (!onMark) return
    const [x = 0, y = 0, width = 100, height = 100] = viewBox.split(/[\s,]+/).map(Number)
    onMark({ x: x + width / 2, y: y + height / 2 })
  }
  const markPoint = (event: ReactMouseEvent<SVGRectElement>) => {
    const svg = event.currentTarget.ownerSVGElement
    const matrix = svg?.getScreenCTM()
    if (!svg || !matrix || !onMark) return
    const point = svg.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    const local = point.matrixTransform(matrix.inverse())
    if (local.x < 0 || local.x > 100 || local.y < 0 || local.y > 100) return
    onMark({ x: local.x, y: local.y })
  }
  return (
    <div className="map-frame">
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
        viewBox={viewBox}
        preserveAspectRatio={preserveAspectRatio}
        role="img"
        aria-label={label}
      >
        <defs>
          <pattern id="map-grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" className="map-grid-line" />
          </pattern>
          <pattern id="map-fog" width="8" height="8" patternUnits="userSpaceOnUse">
            <rect width="8" height="8" className="map-fog-ground" />
            <circle cx="4" cy="4" r="0.32" className="map-fog-speck" />
          </pattern>
          <pattern id="map-water" width="14" height="10" patternUnits="userSpaceOnUse">
            <path d="M 0 5 Q 3.5 2.8 7 5 T 14 5" className="map-sea-line" />
          </pattern>
          <linearGradient id="map-sea-depth" x1="0" y1="0" x2="0.85" y2="1">
            <stop offset="0" stopColor="#1b3f4a" />
            <stop offset="0.52" stopColor="#2f6466" />
            <stop offset="1" stopColor="#5d7f7c" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" className="map-sea" />
        <rect width="100" height="100" fill="url(#map-water)" />
        <rect width="100" height="100" fill="url(#map-grid)" />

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
          if (region.id === places.find((place) => place.current)?.regionId) return null
          const name = region.name ?? 'Known ground'
          return (
            <text
              key={region.id}
              x={region.x}
              y={region.y - region.radius * 0.72 - 2.5}
              className="map-region-label"
              fontSize={regionLabelSize(name, region.radius)}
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

        {fog?.map((cell) => (
          <rect
            key={`fog:${cell.x}:${cell.y}`}
            x={cell.x}
            y={cell.y}
            width={cell.size}
            height={cell.size}
            className="map-fog-cell"
          />
        ))}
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
            onKeyDown={(event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return
              event.preventDefault()
              markCentre()
            }}
          />
        ) : null}
        {markedPoint ? (
          <g className="map-mark-point" transform={`translate(${markedPoint.x} ${markedPoint.y})`}>
            <path d="M 0 -3.2 L 0 -1.5 M 0 1.5 L 0 3.2 M -3.2 0 L -1.5 0 M 1.5 0 L 3.2 0" />
            <circle r="1.5" />
          </g>
        ) : null}

        {routes.map((route) => {
          if (!route.drawn || route.path.length < 2) return null
          const middle = route.path[Math.floor(route.path.length / 2)]
          if (!middle) return null
          const points = polylinePoints(route.path)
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
                {stop.current ? (
                  <circle cx={stop.x} cy={stop.y} r="0.22" className="map-travel-next-ring" />
                ) : null}
                <circle cx={stop.x} cy={stop.y} r="0.1" />
                <title>{`${stop.name}, day ${stop.day}`}</title>
              </g>
            ))}
            {travelStart ? (
              <circle
                cx={travelStart.x}
                cy={travelStart.y}
                r="0.22"
                className="map-travel-origin"
              />
            ) : null}
            {travelEnd ? (
              <>
                <circle
                  cx={travelEnd.x}
                  cy={travelEnd.y}
                  r="0.34"
                  className="map-travel-destination-ring"
                />
                <circle
                  cx={travelEnd.x}
                  cy={travelEnd.y}
                  r="0.12"
                  className="map-travel-destination"
                />
              </>
            ) : null}
            <circle
              cx={travel.marker.x}
              cy={travel.marker.y}
              r="0.35"
              className="map-travel-halo"
            />
            <circle
              cx={travel.marker.x}
              cy={travel.marker.y}
              r="0.14"
              className="map-travel-marker"
            />
          </g>
        ) : null}

        {places.map((place) => {
          const canChoose = Boolean(onSelect && selectable?.has(place.id))
          return (
            <g
              key={place.id}
              className={canChoose ? 'map-place-mark is-choice' : 'map-place-mark is-out-of-reach'}
              role={canChoose ? 'button' : undefined}
              tabIndex={canChoose ? 0 : undefined}
              aria-label={
                place.current
                  ? `${place.name}, where you are`
                  : canChoose
                    ? `Show ${place.name} on the map`
                    : `${place.name}, known but no open road from here`
              }
              aria-pressed={canChoose ? selectedId === place.id : undefined}
              onMouseEnter={() => onHover?.(place)}
              onMouseLeave={() => onHover?.(null)}
              onFocus={() => onHover?.(place)}
              onBlur={() => onHover?.(null)}
              onClick={canChoose ? () => onSelect?.(place) : undefined}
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
              {canChoose ? (
                <circle
                  cx={place.x}
                  cy={place.y}
                  r="6.4"
                  className={
                    selectedId === place.id ? 'map-place-target selected' : 'map-place-target'
                  }
                />
              ) : null}
              {place.current ? (
                <circle cx={place.x} cy={place.y} r="7" className="map-place-halo" />
              ) : null}
              {place.kind === 'city' || place.kind === 'port' ? (
                <>
                  <path
                    d={cityPath(place.x, place.y, place.current ? 1.25 : 1)}
                    className="map-city-shadow"
                    transform="translate(0 0.6)"
                  />
                  <path
                    d={cityPath(place.x, place.y, place.current ? 1.25 : 1)}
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
              {place.current ? (
                <text
                  x={place.x}
                  y={place.y - 5}
                  className="map-you"
                  textAnchor={labels.get(place.id)?.anchor ?? 'middle'}
                >
                  {place.name}
                </text>
              ) : (
                <>
                  <text
                    x={place.x}
                    y={labels.get(place.id)?.nameY ?? place.y + 7}
                    className="map-label"
                    textAnchor={labels.get(place.id)?.anchor ?? 'middle'}
                  >
                    {place.name}
                  </text>
                  <text
                    x={place.x}
                    y={labels.get(place.id)?.kindY ?? place.y + 11}
                    className="map-kind"
                    textAnchor={labels.get(place.id)?.anchor ?? 'middle'}
                  >
                    {placeKindLabel(place.kind)}
                  </text>
                </>
              )}
            </g>
          )
        })}
        {travel ? null : <MapCompass />}
      </svg>
    </div>
  )
}

/** The compass rose shared by every sketch. */
function MapCompass() {
  return (
    <g className="map-compass" aria-hidden="true" transform="translate(88 66)">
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
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 3.4} L ${left + 1.2} ${top} L ${right - 1.2} ${top} L ${right} ${top + 3.4} Z`}
          />
          <line
            x1={left + 1}
            y1={top + 3.4}
            x2={left + 1}
            y2={bottom}
            className="map-building-line"
          />
          <line
            x1={right - 1}
            y1={top + 3.4}
            x2={right - 1}
            y2={bottom}
            className="map-building-line"
          />
          <path
            d={`M ${left + 2.6} ${bottom - 2.4} L ${right - 2.6} ${bottom - 2.4} L ${right - 2.6} ${bottom} L ${left + 2.6} ${bottom} Z`}
          />
        </g>
      )
    case 'harbour':
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 1.4} L ${right} ${top + 1.4} L ${right - 2.4} ${bottom} L ${left + 2.4} ${bottom} Z`}
          />
          <line x1={left + 3} y1={top} x2={left + 3} y2={top + 4.5} className="map-building-line" />
          <line
            x1={right - 3}
            y1={top}
            x2={right - 3}
            y2={top + 4.5}
            className="map-building-line"
          />
          <path
            d={`M ${left + 5} ${bottom - 2.2} Q ${x} ${bottom - 4.2} ${right - 5} ${bottom - 2.2}`}
            className="map-building-line"
          />
        </g>
      )
    case 'palace':
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 4} L ${right} ${top + 4} L ${right} ${bottom} L ${left} ${bottom} Z`}
          />
          <path
            d={`M ${left + width * 0.28} ${top} L ${right - width * 0.28} ${top} L ${right - width * 0.28} ${top + 4} L ${left + width * 0.28} ${top + 4} Z`}
          />
          <path
            d={`M ${left + width * 0.22} ${top + 4} L ${left + width * 0.32} ${top + 4} L ${left + width * 0.32} ${top + 6.2} L ${left + width * 0.22} ${top + 6.2} Z M ${right - width * 0.32} ${top + 4} L ${right - width * 0.22} ${top + 4} L ${right - width * 0.22} ${top + 6.2} L ${right - width * 0.32} ${top + 6.2} Z`}
          />
          <path
            d={`M ${x - 1.4} ${bottom} L ${x - 1.4} ${bottom - 3} L ${x + 1.4} ${bottom - 3} L ${x + 1.4} ${bottom} Z`}
            className="map-building-door-shape"
          />
        </g>
      )
    case 'temple':
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 2.4} L ${left + 3} ${top + 2.4} L ${left + 3} ${bottom} L ${left} ${bottom} Z M ${right - 3} ${top + 2.4} L ${right} ${top + 2.4} L ${right} ${bottom} L ${right - 3} ${bottom} Z`}
          />
          <path
            d={`M ${left + 4} ${bottom - 3} L ${right - 4} ${bottom - 3} L ${right - 4} ${bottom} L ${left + 4} ${bottom} Z`}
          />
          <line x1={x} y1={top + 3.6} x2={x} y2={bottom - 4.5} className="map-building-line" />
        </g>
      )
    case 'archive':
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 1.6} L ${right} ${top + 1.6} L ${right} ${bottom} L ${left} ${bottom} Z`}
          />
          <path
            d={`M ${left + 2} ${top + 4} L ${right - 2} ${top + 4} M ${left + 2} ${top + 6.6} L ${right - 2} ${top + 6.6}`}
            className="map-building-line"
          />
          <path
            d={`M ${x - 1} ${bottom} L ${x - 1} ${bottom - 2.2} L ${x + 1} ${bottom - 2.2} L ${x + 1} ${bottom} Z`}
          />
        </g>
      )
    case 'workshop':
      return (
        <g className={className}>
          <path
            d={`M ${left} ${top + 3} L ${x - 2} ${top} L ${right - 1} ${top + 3} L ${right - 1} ${bottom} L ${left} ${bottom} Z`}
          />
          <path
            d={`M ${right - 4} ${top - 2} L ${right - 4} ${top + 1.2} L ${right - 2.2} ${top + 1.2} L ${right - 2.2} ${top - 2} Z`}
          />
          <path
            d={`M ${x - 1.2} ${bottom} L ${x - 1.2} ${bottom - 2.5} L ${x + 1.2} ${bottom - 2.5} L ${x + 1.2} ${bottom} Z`}
          />
          {/* The chimney and its two curls are the workshop's own silhouette. */}
          <path
            d={`M ${right - 3.3} ${top - 3.6} C ${right - 5} ${top - 5.2} ${right - 1.8} ${top - 5.8} ${right - 3.4} ${top - 7.2} M ${right - 1.5} ${top - 4.3} C ${right - 0.2} ${top - 6} ${right - 3.2} ${top - 6.4} ${right - 1.8} ${top - 8}`}
            className="map-building-smoke"
          />
        </g>
      )
    case 'high-city':
      return (
        <g className={className}>
          {/* A stepped acropolis with retaining walls, towers and one central tower. */}
          <path
            d={`M ${left - 1} ${bottom} L ${left + 1.4} ${top + 4.8} L ${left + 4.6} ${top + 4.8} L ${left + 6.2} ${bottom} Z`}
          />
          <path
            d={`M ${left + 5.4} ${top + 4.8} L ${left + 7.2} ${top + 1.6} L ${x + 2.4} ${top + 1.6} L ${x + 4.2} ${top + 4.8} Z`}
          />
          <path
            d={`M ${x + 2.4} ${top + 1.6} L ${right - 4.4} ${top + 1.6} L ${right - 2.2} ${top + 4.8} L ${x + 4.2} ${top + 4.8} Z`}
          />
          <path
            d={`M ${left + 3.2} ${top + 4.8} L ${right - 3.2} ${top + 4.8} L ${right - 3.2} ${bottom} L ${left + 3.2} ${bottom} Z`}
          />
          <path
            d={`M ${x - 2.4} ${top + 1.6} L ${x + 2.4} ${top + 1.6} L ${x + 2.4} ${bottom - 2.2} L ${x - 2.4} ${bottom - 2.2} Z`}
          />
          <path
            d={`M ${left + 1.6} ${top + 4.8} L ${left + 1.6} ${top + 7.2} M ${right - 1.6} ${top + 4.8} L ${right - 1.6} ${top + 7.2}`}
            className="map-building-line"
          />
          <path
            d={`M ${x - 1.2} ${bottom} L ${x - 1.2} ${bottom - 3.2} L ${x + 1.2} ${bottom - 3.2} L ${x + 1.2} ${bottom} Z`}
            className="map-building-door-shape"
          />
        </g>
      )
    case 'quarter':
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

export function LocalSketch({
  view,
  selectedId,
  onVisit,
  onHover,
}: {
  view: LocalMapView
  /** The one mark chosen on the sketch; the reading above it carries the choice. */
  selectedId?: string | undefined
  onVisit: (mark: LocalMarkView) => void
  onHover: (mark: LocalMarkView | null) => void
}) {
  const water = view.water
  const waterPath = water?.outline ?? ''
  const core = LOCAL_CORES[view.layout]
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
          <pattern id="map-local-wave-pattern" width="16" height="10" patternUnits="userSpaceOnUse">
            <path d="M 0 5 Q 4 2.6 8 5 T 16 5" className="map-local-wave" />
            <path d="M -5 10 Q -1 7.6 3 10 T 11 10" className="map-local-wave" />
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
        </defs>
        <rect width="150" height="100" className="map-ground" />

        <g className="map-local-country" aria-hidden="true">
          {LOCAL_FIELDS.map((field) => (
            <g key={field.d}>
              <path d={field.d} className={`map-local-field map-local-field-${field.tone}`} />
              <path d={field.d} className="map-local-field-furrows" />
            </g>
          ))}
          {LOCAL_TREES.map(([x, y]) => (
            <g key={`tree:${x}:${y}`} className="map-local-tree" transform={`translate(${x} ${y})`}>
              <path d="M 0 2 L 0 -2" />
              <circle cx="-1.2" cy="-3" r="1.7" />
              <circle cx="1.1" cy="-3.7" r="2" />
              <circle cx="0.7" cy="-1.3" r="1.5" />
            </g>
          ))}
          {LOCAL_BLOCKS.map(([x, y, width, height]) => (
            <rect
              key={`block:${x}:${y}`}
              x={x}
              y={y}
              width={width}
              height={height}
              rx="1.3"
              transform={`rotate(${((x * 7 + y * 3) % 13) - 6} ${x + width / 2} ${y + height / 2})`}
              className="map-local-block"
            />
          ))}
        </g>

        <rect width="150" height="100" fill="url(#map-local-grain)" />
        <rect width="150" height="100" fill="url(#map-local-hatch)" />
        <rect width="150" height="100" fill="url(#map-grid)" />

        <g transform="translate(25 0)" className={`map-local-core map-local-core-${view.layout}`}>
          <path d={core.boundary} className="map-local-boundary" />
          <path d={core.wall} className="map-local-wall" />
          {core.innerWall ? <path d={core.innerWall} className="map-local-inner-wall" /> : null}
          {LOCAL_WALL_TOWERS.map(([x, y]) => (
            <rect
              key={`tower:${x}:${y}`}
              x={x - 1.3}
              y={y - 1.3}
              width="2.6"
              height="2.6"
              className="map-local-tower"
            />
          ))}

          {core.roads.map((road) => (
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

          {core.ring ? (
            <>
              <circle cx="50" cy="50" r={core.ring} className="map-ring-road" />
              <circle cx="50" cy="50" r={core.ring} className="map-ring-road-edge" />
            </>
          ) : null}
          <circle cx="50" cy="50" r="4.2" className="map-local-plaza" />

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
