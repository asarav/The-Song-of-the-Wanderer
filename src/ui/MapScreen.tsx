import { useState, type CSSProperties } from 'react'

import { deriveKnownPrices, deriveTradeHint, type TradeHintView } from '@engine/economy'
import { formatDisplayDate } from '@engine/time'
import {
  deriveFogGrid,
  deriveLocalMap,
  deriveMapScale,
  deriveThreads,
  deriveWorldMap,
  TOWN_BOARD_LIMIT,
  type LocalMarkView,
  type MapPlaceView,
  type ThreadView,
} from '@engine/views'
import { useGameStore } from '@store/gameStore'
import { artFor } from './art'
import { ArtPlate } from './ArtPlate'
import { Dialog } from './Dialog'
import { placeKindLabel } from './labels'
import {
  LOCAL_MARK_KEY,
  LocalSketch,
  Sketch,
  localGlyph,
  type SketchPlace,
  type SketchRoute,
} from './MapSketch'
import { Market } from './MarketScreen'
import { PlaceCard } from './PlaceCard'
import { Rich } from './reading'
import { Journey, Roads } from './RoadsScreen'
import { shekels } from './units'

// --- map cockpit surface ---

export function Map({ active }: { active: boolean }) {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const dispatch = useGameStore((s) => s.dispatch)
  const visitPlace = useGameStore((s) => s.visitPlace)
  const focusTravelRoute = useGameStore((s) => s.focusTravelRoute)
  const travelRoute = useGameStore((s) => s.travelRoute)
  const scale = useGameStore((s) => s.mapDepth)
  const setScale = useGameStore((s) => s.setMapDepth)
  const [markMode, setMarkMode] = useState<'foot' | 'boat' | null>(null)
  const actCardDismissed = useGameStore((s) => s.actCardDismissed)
  const dismissActCard = useGameStore((s) => s.dismissActCard)
  const [markedPoint, setMarkedPoint] = useState<{ x: number; y: number } | null>(null)
  // Each sheet remembers the place it was opened from, so opening another place closes it
  // without an effect: the sheet simply stops matching. `'map'` is the key for a passage
  // opened from the world side, where there is no quarter place yet.
  const [marketOpenAt, setMarketOpenAt] = useState<string | null>(null)
  const [roadsOpenAt, setRoadsOpenAt] = useState<string | null>(null)
  const [hoveredMark, setHoveredMark] = useState<LocalMarkView | null>(null)
  const [hoveredPlace, setHoveredPlace] = useState<SketchPlace | null>(null)
  const [worldZoom, setWorldZoom] = useState(1)
  // The one place chosen on the world sketch and the one building chosen in the quarter.
  // Both are presentation only and neither is saved; `placeId` is also the seam a card
  // check uses, so the card can be read without a pointer landing on a mark.
  const chosenPlace = useGameStore((s) => s.mapPlace)
  const setChosenPlace = useGameStore((s) => s.setMapPlace)
  const placeId = useGameStore((s) => s.placeId)
  const sceneExit = useGameStore((s) => s.sceneExit)

  // Opening a place closes the other reading surface; the mark itself is the control. The
  // reset happens while rendering, which is React's documented way to adjust state when a
  // prop changes: an effect would paint the old sheet for a frame and cascade a second render.
  const sheetPlace = placeId ?? 'map'
  const [sheetsFor, setSheetsFor] = useState(sheetPlace)
  if (sheetsFor !== sheetPlace) {
    setSheetsFor(sheetPlace)
    setMarketOpenAt(null)
    setRoadsOpenAt(null)
  }
  const marketOpen = marketOpenAt !== null && marketOpenAt === sheetPlace
  const roadsOpen = roadsOpenAt !== null && roadsOpenAt === sheetPlace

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
    ? [...new Set(local.marks.map(localGlyph))]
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

  const scaleTabs: { id: 'local' | 'world'; label: string }[] = [
    { id: 'local', label: here },
    { id: 'world', label: 'World Map' },
  ]
  const features = world.features
  const places = world.places
  const chosen = chosenPlace ? places.find((place) => place.id === chosenPlace) : undefined
  const chosenRoute = chosen ? routeTo.get(chosen.id) : undefined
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
  // While the place card is open, the margin inspector would print the same description
  // a second time over the chart. One reading surface at a time.
  const placeCardOpen = Boolean(
    active && placeId && !chosen && !sceneExit && !marketOpen && !roadsOpen && !travelRoute,
  )
  const readMark = hoveredMark ?? (placeCardOpen ? undefined : localSelected)
  const readPlace = hoveredPlace
  const readRoute = readPlace ? routeTo.get(readPlace.id) : undefined
  const readCurrent = readPlace?.id === state.player.location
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

  // Zoom keeps the place underfoot in the middle of the crop, but never lets the crop
  // leave the authored 0–100 sketch. It is presentation only; no save field changes.
  const zoomFocus = world.places.find((place) => place.current) ?? world.places[0]
  const half = 50 / worldZoom
  const zoomX = Math.min(100 - half, Math.max(half, zoomFocus?.x ?? 50))
  const zoomY = Math.min(100 - half, Math.max(half, zoomFocus?.y ?? 50))
  const worldViewBox = `${zoomX - half} ${zoomY - half} ${half * 2} ${half * 2}`
  // The readout floats on the side away from the mark, so it never covers the thing
  // being read. The chart itself never reflows when the pointer moves.
  const inspectorSide =
    readPlace && readPlace.x > 65 ? 'left' : readMark && readMark.x > 62 ? 'left' : 'right'

  return (
    <section
      className={`${active ? 'map-world' : 'map-world map-world-passive'}${inspection ? ' has-reading' : ''}`}
      style={{ '--world-label-inverse': 1 / worldZoom } as CSSProperties}
      aria-label="The map"
    >
      <h1 className="sr-only">Map of {here}</h1>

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
              className="map-day-action"
              title="Pass a day (errands, no recovery)"
              onClick={() => dispatch({ type: 'advanceTime', days: 1 })}
            >
              Pass a day
            </button>
            <button
              type="button"
              className="map-day-action"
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
                onClick={() => setWorldZoom((value) => Math.max(1, value - 0.25))}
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
                title="Zoom in"
                disabled={worldZoom >= 2.5}
                onClick={() => setWorldZoom((value) => Math.min(2.5, value + 0.25))}
              >
                +
              </button>
            </div>
          ) : null}

          {scale === 'world' ? (
            <div className="map-mark-tools" role="group" aria-label="Travel into the fog">
              <button
                type="button"
                className={markMode === 'foot' ? 'map-tool active' : 'map-tool'}
                aria-pressed={markMode === 'foot'}
                onClick={() => setMarkMode(markMode === 'foot' ? null : 'foot')}
              >
                On foot
              </button>
              <button
                type="button"
                className={markMode === 'boat' ? 'map-tool active' : 'map-tool'}
                aria-pressed={markMode === 'boat'}
                onClick={() => setMarkMode(markMode === 'boat' ? null : 'boat')}
              >
                By boat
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
              onHover={setHoveredMark}
            />
          </div>
        ) : (
          <p className="map-empty">There is no quarter to walk until you land.</p>
        )
      ) : null}

      {scale === 'world' ? (
        <div className="map-canvas map-canvas-world">
          <Sketch
            regions={world.regions}
            places={world.places}
            routes={world.routes}
            features={features}
            label="Sketch of the regions and places you know"
            onSelect={(place) => {
              visitPlace(null)
              setChosenPlace(place.id)
            }}
            selectable={reachable}
            selectedId={selectedId}
            placeTips={placeTips}
            viewBox={worldViewBox}
            preserveAspectRatio="xMidYMid slice"
            scale={mapScaleView}
            fog={fog}
            markedPoint={readingMark ?? undefined}
            onHover={setHoveredPlace}
            onMark={
              markMode
                ? (point) => {
                    setMarkedPoint(point)
                    dispatch({ type: 'explore', x: point.x, y: point.y, mode: markMode })
                  }
                : undefined
            }
          />
        </div>
      ) : null}

      {markMode ? (
        <p className="map-mode" role="status">
          Click the chart to mark the point, or press Enter to mark its center.
        </p>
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
          {scale === 'local' ? <span className="map-kind-legend">{localKey}</span> : null}
        </div>
        <p className="map-caption">
          {scale === 'local'
            ? 'Every named shape is a place. Choose one to read it.'
            : 'A fogged point is marked, never measured.'}
        </p>
      </footer>
      {state.player.flags['act1.curtain'] ? (
        <>
          {actCardDismissed ? null : (
            <aside className="act-complete" aria-label="Act I complete" role="status">
              <p className="act-complete-kicker">The first road</p>
              <h3>Act I is complete</h3>
              <p>
                Day {state.calendar.day} · {shekels(state.player.money)} ·{' '}
                {
                  deriveThreads(state, index).filter(
                    (thread) => thread.state === 'closed' || thread.state === 'failed',
                  ).length
                }{' '}
                threads closed or failed.
              </p>
              <p className="note">
                The Nile is M10 work. The roads you know stay open, and the act does not take them
                back.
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
            {inspectionImage ? (
              <ArtPlate art={inspectionImage} />
            ) : (
              <span className="map-inspector-fallback">{inspection.name.slice(0, 1)}</span>
            )}
            <figcaption>{inspectionImage ? inspection.name : 'No view recorded'}</figcaption>
          </figure>
          <p className="map-inspector-text">
            <Rich text={inspection.text} />
          </p>
          <p className="map-inspector-hint">
            {scale === 'local' ? 'Choose a mark to enter it.' : 'Choose a mark to read its roads.'}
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

      {active && chosen && !sceneExit && !marketOpen && !roadsOpen ? (
        <Dialog labelledBy="map-place-title" onClose={() => setChosenPlace(null)}>
          <MapPlaceCard
            place={chosen}
            here={here}
            current={chosen.id === state.player.location}
            route={chosenRoute}
            hint={hint}
            threads={returning.slice(0, TOWN_BOARD_LIMIT)}
            hiddenThreads={Math.max(0, returning.length - TOWN_BOARD_LIMIT)}
            onPassage={() => {
              if (!chosenRoute) return
              setRoadsOpenAt(sheetPlace)
              focusTravelRoute(chosenRoute.id)
            }}
            onQuarter={() => {
              setChosenPlace(null)
              setScale('local')
            }}
            onClose={() => setChosenPlace(null)}
          />
        </Dialog>
      ) : null}
    </section>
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

function MapPlaceCard({
  place,
  here,
  current,
  route,
  hint,
  threads,
  hiddenThreads,
  onPassage,
  onQuarter,
  onClose,
}: {
  place: MapPlaceView
  here: string
  current: boolean
  route?: SketchRoute | undefined
  hint: TradeHintView | null
  threads: ThreadView[]
  hiddenThreads: number
  onPassage: () => void
  onQuarter: () => void
  onClose: () => void
}) {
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
            <p className="map-card-road">
              <strong>{route.name}</strong> ·{' '}
              {route.open
                ? `${route.days} ${route.days === 1 ? 'day' : 'days'} from ${here}`
                : (route.reason ?? 'This road is closed')}
            </p>
          ) : (
            <p className="note">
              No road you know runs from {here} to {place.name}. Ask at the harbor and among
              travelers.
            </p>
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
            <h3>Work waiting here</h3>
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
              <p className="note">No thread you hold answers in {place.name}.</p>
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
              <button type="button" className="btn small" onClick={onQuarter}>
                Walk this place
              </button>
            ) : null}
            {route?.open ? (
              <button type="button" className="btn small" onClick={onPassage}>
                Choose a passage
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
