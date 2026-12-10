import { cargoWeight } from '@engine/economy'
import { HEALTH_MAX } from '@engine/state'
import { formatDisplayDate } from '@engine/time'
import { deriveAmbient, deriveJourney, deriveTravelMap, type TravelMapView } from '@engine/views'
import {
  deriveKnownRoutes,
  exertionOf,
  journeyFare,
  legCost,
  plannedDays,
  roadActionOptions,
} from '@engine/world'
import { useGameStore } from '@store/gameStore'
import { AmbientPassage } from './PlaceCard'
import { Sketch } from './MapSketch'
import { SurvivalStrip } from './Shell'
import { shekels } from './units'

// --- roads and crossing surface ---

export function Roads({ onClose }: { onClose: () => void }) {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const dispatch = useGameStore((s) => s.dispatch)
  const focusTravelRoute = useGameStore((s) => s.focusTravelRoute)
  const travelRoute = useGameStore((s) => s.travelRoute)

  if (!state) return null
  const routes = deriveKnownRoutes(state, index)
  const here = index.destinations.get(state.player.location)?.name ?? 'here'
  // A road is only a choice from the ground you stand on. A crossing known between two
  // other ports belongs to the map, not to a list of things you can do today.
  const hereRoutes = routes.filter((route) => route.from === state.player.location)
  const focused = travelRoute ? routes.find((route) => route.id === travelRoute) : undefined
  const booking = state.narrative.booking
  const bookedRoute = booking ? routes.find((route) => route.id === booking.route) : undefined
  const bookedService = booking
    ? bookedRoute?.services.find((service) => service.id === booking.service)
    : undefined
  // The last leg decides the verb. A crossing that ends on open water is boarded, not
  // joined, even when its route begins on a road; both facts come from the derived route
  // view. A river leg is a ford crossed on foot or by wagon, so it joins a caravan.
  const lastLeg = focused?.segments.at(-1)?.kind
  const onWater = lastLeg === 'coast' || lastLeg === 'open-water'
  const boardLabel = focused?.kind === 'sea' || onWater ? 'Board the boat' : 'Join the caravan'

  const cheapestFare = (route: (typeof routes)[number]) => {
    const offered = route.services.filter((service) => service.available && !service.cancelled)
    const services = offered.length > 0 ? offered : route.services
    const authored = index.routes.get(route.id)
    const fits = (modeId: string) => {
      const mode = authored?.modes.find((entry) => entry.id === modeId)
      return mode ? cargoWeight(state, index) <= mode.capacity : true
    }
    const fares = [
      ...route.ownModes
        .filter((mode) => cargoWeight(state, index) <= mode.capacity)
        .map((mode) => journeyFare(state, mode)),
      ...services.filter((service) => fits(service.mode)).map((service) => service.fare),
    ]
    return fares.length > 0 ? Math.min(...fares) : null
  }
  const quickestDays = (route: (typeof routes)[number]) => {
    const offered = route.services.filter((service) => service.available && !service.cancelled)
    const services = offered.length > 0 ? offered : route.services
    const authored = index.routes.get(route.id)
    if (!authored) return Number.isFinite(route.days) ? route.days : null
    const days = [
      ...route.ownModes.map((mode) => plannedDays(state, authored, mode)),
      ...services.map((service) => {
        const mode = authored.modes.find((entry) => entry.id === service.mode)
        return mode ? plannedDays(state, authored, mode) : route.days
      }),
    ]
    return days.length > 0 ? Math.min(...days) : Number.isFinite(route.days) ? route.days : null
  }
  const headlineFor = (route: (typeof routes)[number]) => {
    const own = route.ownModes.find((mode) => mode.id === 'mode.own-pace')
    const authored = index.routes.get(route.id)
    return {
      ownPace: Boolean(own),
      days: own ? (authored ? plannedDays(state, authored, own) : own.days) : quickestDays(route),
      fare: own ? journeyFare(state, own) : cheapestFare(route),
    }
  }

  if (routes.length === 0) {
    return (
      <section className="map-sheet route-panel" aria-label="Roads">
        <header className="route-head">
          <div className="route-head-main">
            <h2 id="roads-title">Roads you know</h2>
            <p className="empty">
              You know of no crossings yet. Ask Tiro, the shipmaster, at the harbor for the passage
              list; travelers will also tell you where they came from.
            </p>
          </div>
          <button
            type="button"
            className="dialog-close"
            aria-label="Close roads"
            title="Close"
            onClick={onClose}
          >
            ×
          </button>
        </header>
        <div className="actions">
          <button type="button" className="btn" onClick={onClose}>
            Close and read the harbor
          </button>
        </div>
      </section>
    )
  }

  if (!focused) {
    return (
      <section className="map-sheet route-panel" aria-label="Roads">
        <header className="route-head">
          <div className="route-head-main">
            <h2 id="roads-title">Roads you know</h2>
            <p className="note">Choose a road from {here}. It opens that crossing’s ways to go.</p>
          </div>
          <button
            type="button"
            className="dialog-close"
            aria-label="Close roads"
            title="Close"
            onClick={onClose}
          >
            ×
          </button>
        </header>
        {hereRoutes.length > 0 ? (
          <ul className="road-board" aria-label={`Roads from ${here}`}>
            {hereRoutes.map((route) => {
              const { days, fare, ownPace } = headlineFor(route)
              return (
                <li key={route.id}>
                  <button
                    type="button"
                    className={route.usable ? 'road-board-choice' : 'road-board-choice is-shut'}
                    onClick={() => focusTravelRoute(route.id)}
                  >
                    <strong>{route.toName}</strong>
                    <span className="road-board-route">{route.name}</span>
                    <span className="road-board-terms">
                      {route.usable ? (
                        <>
                          {days !== null
                            ? `${days} ${days === 1 ? 'day' : 'days'} ${
                                ownPace ? 'at your own pace' : 'fastest'
                              }`
                            : 'Scheduled'}
                          {fare !== null ? ` · fares from ${shekels(fare)}` : ''}
                        </>
                      ) : (
                        'Closed'
                      )}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="empty">
            No road you know begins in {here}. Open the map to see where they run.
          </p>
        )}
      </section>
    )
  }

  const focusedHeadline = headlineFor(focused)
  const focusedDays = focusedHeadline.days
  const focusedFare = focusedHeadline.fare
  const weight = cargoWeight(state, index)
  const routeDef = index.routes.get(focused.id)
  const riskText = (hazard: { chance: number; band: string } | undefined) =>
    hazard ? `${hazard.chance}% ${hazard.band}` : 'none known'
  type FitChip = { ok: boolean; label: string }
  // One rule for every way: the fare, the hold and the health are checked, and the
  // shortfall says what is missing. Green is a fit; red is a shortfall, with a word too.
  const fitChips = (
    fare: number,
    capacity: number,
    exertion: number | null,
    extra: FitChip | null = null,
  ): FitChip[] => {
    const shortFare = fare - state.player.money
    const overWeight = weight - capacity
    const healthOk = exertion === null || state.player.health >= exertion
    const chips: FitChip[] = [
      {
        ok: shortFare <= 0,
        label: shortFare <= 0 ? `Fare ${shekels(fare)}` : `Fare short ${shekels(shortFare)}`,
      },
      {
        ok: overWeight <= 0,
        label: overWeight <= 0 ? `Hold ${weight} of ${capacity}` : `Hold over ${overWeight}`,
      },
      {
        ok: healthOk,
        label:
          exertion === null
            ? 'Health —'
            : healthOk
              ? `Health ${exertion}`
              : `Health ${state.player.health} of ${exertion}`,
      },
    ]
    return extra ? [...chips, extra] : chips
  }
  type ChoiceRow = {
    id: string
    className: string
    serviceId?: string
    name: string
    owner: string
    tag?: string | undefined
    note?: string | null
    chips: FitChip[]
    departs: string
    days: string
    fare: string
    hold: string
    condition: string
    risk: string
    supplies: string
    description?: string | undefined
    disabled: boolean
    actionLabel: string
    action: () => void
  }
  const rows: ChoiceRow[] = []

  for (const mode of focused.modes) {
    const days = routeDef ? plannedDays(state, routeDef, mode) : mode.days
    const exertion = exertionOf(mode)
    const fare = journeyFare(state, mode)
    const supplies = legCost(state, mode)
    const hazard = focused.hazards[mode.id]
    rows.push({
      id: mode.id,
      className: 'route-mode',
      name: mode.name,
      owner: 'You set the pace',
      tag: mode.id === 'mode.own-pace' ? 'Default' : undefined,
      note: focused.usable ? null : (focused.reason ?? 'This crossing is not open.'),
      chips: fitChips(
        fare,
        mode.capacity,
        exertion,
        focused.usable ? null : { ok: false, label: 'Road closed' },
      ),
      departs: 'When you choose',
      days: String(days),
      fare: shekels(fare),
      hold: `${mode.capacity} minas`,
      condition: `Health ${exertion} · Food/Water ${supplies.food}/${supplies.water} · risk ${riskText(hazard)}`,
      risk: riskText(hazard),
      supplies: `${supplies.food}/${supplies.water} each leg`,
      description: mode.description,
      disabled:
        !focused.usable ||
        state.player.money < fare ||
        weight > mode.capacity ||
        state.player.health < exertion,
      actionLabel: 'Set out',
      action: () => dispatch({ type: 'travel', route: focused.id, mode: mode.id }),
    })
  }

  for (const service of focused.services) {
    const bookedHere = booking?.service === service.id
    const serviceMode = routeDef?.modes.find((mode) => mode.id === service.mode)
    const days = routeDef && serviceMode ? plannedDays(state, routeDef, serviceMode) : '—'
    const exertion = serviceMode ? exertionOf(serviceMode) : null
    const supplies = serviceMode ? legCost(state, serviceMode) : null
    const hazard = focused.hazards[service.mode]
    const inDays = service.nextDeparture - state.calendar.day
    const sails = inDays <= 0 ? 'today' : inDays === 1 ? 'tomorrow' : `in ${inDays} days`
    const special = !focused.usable
      ? { ok: false, label: 'Road closed' }
      : booking
        ? { ok: bookedHere, label: bookedHere ? 'Booked here' : 'Place held elsewhere' }
        : service.cancelled
          ? { ok: false, label: 'Cancelled' }
          : !service.available
            ? { ok: false, label: 'Not open' }
            : null
    const note = !focused.usable
      ? (focused.reason ?? 'This crossing is not open.')
      : booking && !bookedHere
        ? 'You already hold a place aboard. Give it up before booking another.'
        : service.cancelled
          ? (service.cancelNote ?? 'The carrier has cancelled this sailing.')
          : !service.available
            ? (service.unavailableNote ?? 'This passage is not open to you yet.')
            : service.delayDays > 0
              ? (service.delayNote ?? `This sailing is ${service.delayDays} day late.`)
              : null
    rows.push({
      id: service.id,
      className: 'service-card',
      serviceId: service.id,
      name: service.name,
      owner: service.ownerName,
      note,
      chips: fitChips(service.fare, service.capacity, exertion, special),
      departs: sails,
      days: String(days),
      fare: shekels(service.fare),
      hold: `${service.capacity} minas`,
      condition: `Health ${exertion ?? '—'} · Food/Water ${supplies ? `${supplies.food}/${supplies.water}` : '—'} · risk ${riskText(hazard)}`,
      risk: riskText(hazard),
      supplies: supplies ? `${supplies.food}/${supplies.water} each leg` : '—',
      description: service.description,
      disabled: Boolean(
        booking ||
        !focused.usable ||
        service.cancelled ||
        !service.available ||
        state.player.money < service.fare ||
        weight > service.capacity ||
        (exertion !== null && state.player.health < exertion),
      ),
      actionLabel: bookedHere ? 'Booked' : 'Book a place',
      action: () => dispatch({ type: 'book', route: focused.id, service: service.id }),
    })
  }

  const choiceRow = (row: ChoiceRow) => (
    <li
      key={row.id}
      className={`route-choice ${row.className}${row.disabled ? ' is-blocked' : ''}`}
      data-service={row.serviceId}
    >
      <div className="route-choice-way">
        <div className="route-choice-title">
          <strong>{row.name}</strong>
          {row.tag ? <span className="route-mode-tag">{row.tag}</span> : null}
          {row.description ? (
            <details className="option-more route-choice-more">
              <summary aria-label={`About ${row.name} to ${focused.toName}`}>About</summary>
              <p>{row.description}</p>
              <p>Food / Water each leg: {row.supplies}</p>
            </details>
          ) : null}
        </div>
        <span className="route-choice-owner">{row.owner}</span>
        <div className="route-choice-fit">
          {row.chips.map((chip) => (
            <span key={chip.label} className={chip.ok ? 'fit-chip is-ready' : 'fit-chip is-short'}>
              <span className="fit-chip-mark" aria-hidden="true">
                {chip.ok ? '✓' : '!'}
              </span>
              {chip.label}
            </span>
          ))}
        </div>
        {row.note ? <p className="route-choice-note note">{row.note}</p> : null}
        <p className="route-choice-mobile-line">
          {row.departs === 'When you choose' ? 'Any day' : row.departs} · {row.days} days ·{' '}
          {row.risk}
        </p>
      </div>
      <dl className="route-choice-facts">
        <div>
          <dt>Departs</dt>
          <dd>{row.departs}</dd>
        </div>
        <div>
          <dt>Days</dt>
          <dd>{row.days}</dd>
        </div>
        <div>
          <dt>Fare</dt>
          <dd>{row.fare}</dd>
        </div>
        <div>
          <dt>Hold</dt>
          <dd>{row.hold}</dd>
        </div>
        <div className="route-choice-condition">
          <dt>Condition</dt>
          <dd>{row.condition}</dd>
        </div>
      </dl>
      <div className="route-choice-go">
        <button
          type="button"
          className="btn small route-go"
          aria-label={
            row.className === 'service-card'
              ? row.actionLabel === 'Booked'
                ? `Booked on ${row.name} to ${focused.toName}`
                : `Book a place to ${focused.toName} on ${row.name}`
              : `Set out for ${focused.toName} on ${row.name}`
          }
          disabled={row.disabled}
          onClick={row.action}
        >
          {row.actionLabel}
        </button>
      </div>
    </li>
  )
  // A short screen cannot compare seven ways at once. Keep the first own way and every
  // scheduled passage in the main comparison; put the remaining own ways behind one
  // disclosure. A five-row road keeps every way in the open.
  const primaryRows =
    rows.length > 5
      ? rows.filter((row, index) => index === 0 || (row.className === 'service-card' && !row.note))
      : rows
  const secondaryRows = rows.length > 5 ? rows.filter((row) => !primaryRows.includes(row)) : []

  return (
    <section className="map-sheet route-panel" aria-label="Roads">
      <header className="route-head">
        <div className="route-head-main">
          <p className="eyebrow">
            From {focused.fromName} · {focused.name}
          </p>
          <h2 id="roads-title">{focused.toName}</h2>
          <p className="route-summary">
            <span className={focused.usable ? 'route-state is-open' : 'route-state is-closed'}>
              {focused.usable ? 'Open' : 'Closed'}
            </span>
            <span>{routeKindLabel(focused.kind)}</span>
            {focused.risk ? <span>{focused.risk} risk</span> : null}
            {!focused.usable ? (
              <span className="route-shut-reason">{focused.reason ?? 'Not open'}</span>
            ) : null}
          </p>
          <p className="route-terms">
            {focusedDays !== null
              ? `${focusedDays} ${focusedDays === 1 ? 'day' : 'days'} ${
                  focusedHeadline.ownPace ? 'at your own pace' : 'fastest'
                }`
              : 'Scheduled'}
            {focusedFare !== null ? ` · fares from ${shekels(focusedFare)}` : ''}
          </p>
        </div>
        <div className="route-head-actions">
          <button
            type="button"
            className="btn small route-back"
            onClick={() => focusTravelRoute(null)}
          >
            ← Other roads
          </button>
          <button
            type="button"
            className="dialog-close"
            aria-label="Close roads"
            title="Close"
            data-autofocus
            onClick={onClose}
          >
            ×
          </button>
        </div>
      </header>

      {booking && booking.route === focused.id ? (
        <aside className="passage-booking" aria-label="Booked passage">
          <h3>Your place aboard</h3>
          <p className="booking-line">
            {bookedService?.name ?? 'A scheduled passage'} · {focused.fromName} → {focused.toName}.
          </p>
          <p className="option-line">
            Departs {formatDisplayDate(booking.departureDay)} · fare paid{' '}
            {shekels(booking.farePaid)}
          </p>
          <div className="actions">
            {state.calendar.day < booking.departureDay ? (
              <button
                type="button"
                className="btn small"
                onClick={() => dispatch({ type: 'advanceTime', days: 1 })}
              >
                Wait one day
              </button>
            ) : (
              <button
                type="button"
                className="btn small"
                onClick={() =>
                  dispatch({ type: 'travel', route: booking.route, mode: booking.mode })
                }
              >
                {boardLabel}
              </button>
            )}
            <button
              type="button"
              className="btn small"
              onClick={() => dispatch({ type: 'giveUpBooking' })}
            >
              Give up your place
            </button>
          </div>
          <p className="note">Giving up a place forfeits the fare.</p>
        </aside>
      ) : null}
      {booking && booking.route !== focused.id ? (
        <aside className="passage-booking" aria-label="Booked passage elsewhere">
          <h3>Your place is on another road</h3>
          <p className="booking-line">
            {bookedService?.name ?? 'A scheduled passage'} · {bookedRoute?.fromName ?? 'this port'}{' '}
            → {bookedRoute?.toName ?? 'the far end'}.
          </p>
          <div className="actions">
            <button
              type="button"
              className="btn small"
              onClick={() => focusTravelRoute(booking.route)}
            >
              See your booked road
            </button>
          </div>
        </aside>
      ) : null}

      <section className="route-options">
        <div className="route-options-head">
          <h3>Ways to go</h3>
          <p className="route-options-note">
            <span className="fit-chip is-ready">
              <span className="fit-chip-mark" aria-hidden="true">
                ✓
              </span>
              Ready
            </span>
            <span className="fit-chip is-short">
              <span className="fit-chip-mark" aria-hidden="true">
                !
              </span>
              Short
            </span>
            <span>
              Scheduled passages and own pace, compared against your purse, hold and health.
            </span>
          </p>
        </div>
        <div className="route-compare-head" aria-hidden="true">
          <span>Way</span>
          <span>Departs</span>
          <span>Days</span>
          <span>Fare</span>
          <span>Hold</span>
          <span>Condition</span>
          <span>Go</span>
        </div>
        <ul className="route-mode-list route-compare-list" aria-label="Ways to go">
          {primaryRows.map(choiceRow)}
        </ul>
        {secondaryRows.length > 0 ? (
          <details className="route-more-ways">
            <summary
              aria-label={`Other ways (${secondaryRows.length}): ${secondaryRows
                .map((row) => row.name)
                .join(', ')}`}
            >
              Other ways ({secondaryRows.length})
            </summary>
            <ul
              className="route-mode-list route-compare-list route-compare-more"
              aria-label="Other ways"
            >
              {secondaryRows.map(choiceRow)}
            </ul>
          </details>
        ) : null}
      </section>

      <details className="route-way">
        <summary>The way there</summary>
        {focused.segments.length > 0 ? (
          <p className="note">
            Legs: {focused.segments.map((segment) => segment.name).join(' → ')}
          </p>
        ) : null}
        {focused.waypoints.length > 0 ? (
          <p className="note">
            Stops: {focused.waypoints.map((waypoint) => waypoint.name).join(' · ')}
          </p>
        ) : null}
      </details>
      <details className="route-legend">
        <summary>What a passage asks</summary>
        <p>
          A passage spends its fare and the health the departure asks. Food and Water are spent at
          each leg boundary; they are day-counts, not cargo for sale. <strong>Health</strong> is
          sleep and nerve in one number; your health is {state.player.health} of {HEALTH_MAX} now,
          and Rest restores 6 over three days while spending 2 Food and 2 Water.
        </p>
      </details>
    </section>
  )
}

function routeKindLabel(kind: string): string {
  switch (kind) {
    case 'sea':
      return 'By sea'
    case 'river':
      return 'By river'
    case 'road':
      return 'By road'
    case 'pass':
      return 'Through the pass'
    case 'canyon':
      return 'Through the canyon'
    case 'desert':
      return 'Across the desert'
    case 'steppe':
      return 'Across the steppe'
    case 'coastal':
      return 'Along the coast'
    default:
      return kind
  }
}
function TravelMap({ view }: { view: TravelMapView }) {
  const percent = Math.round(view.progress * 100)
  const stopsLeft = view.stops.filter((stop) => !stop.reached).length
  const next = view.nextStop ? `Next: ${view.nextStop}` : 'The destination is in sight.'

  return (
    <figure
      className="travel-map"
      aria-label={`The crossing from ${view.origin.name} to ${view.destination.name}`}
    >
      <div className="travel-map-head">
        <p className="eyebrow">The crossing</p>
        <p className="travel-map-ends">
          {view.origin.name} to {view.destination.name}
        </p>
      </div>
      <Sketch
        regions={[]}
        places={[]}
        routes={[]}
        features={[]}
        label={`The crossing from ${view.origin.name} to ${view.destination.name}, day ${view.day.current} of ${view.day.total}`}
        viewBox={view.viewBox}
        travel={view}
      />
      <figcaption className="travel-map-note">
        <span>
          Day {view.day.current} of {view.day.total} · {view.daysRemaining}{' '}
          {view.daysRemaining === 1 ? 'day' : 'days'} remaining
        </span>
        <span>
          {next}
          {stopsLeft > 0 ? ` · ${stopsLeft} ${stopsLeft === 1 ? 'stop' : 'stops'} left` : ''}
        </span>
      </figcaption>
      <progress
        className="travel-progress"
        max={100}
        value={percent}
        aria-label={`Progress: ${percent}% of the crossing`}
      >
        {percent}%
      </progress>
    </figure>
  )
}

export function Journey() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)

  if (!state) return null
  const view = deriveJourney(state, index)
  if (!view) return <p className="empty">You are not traveling.</p>
  const map = deriveTravelMap(state, index)

  return (
    <section className="panel journey-panel">
      <header className="journey-head">
        <div>
          <p className="eyebrow">On the road</p>
          <h2>{view.routeName}</h2>
          <p className="journey-route">
            {view.modeName}, from {view.origin} to {view.destination}. Due {view.arrivesAt}.
          </p>
        </div>
      </header>

      <div className="journey-overview">
        {map ? <TravelMap view={map} /> : null}
        <div className="journey-brief">
          <SurvivalStrip
            health={view.health}
            healthMax={view.healthMax}
            food={view.food}
            water={view.water}
            grain={view.grain}
          />
          <p className="note">
            The crossing pauses when something happens. Answer the scene and the boat goes on.
          </p>
        </div>
      </div>

      <details className="status-fold">
        <summary>
          <h3>Stops, water and road work ({view.stops.length})</h3>
        </summary>
        <AmbientPassage
          entry={deriveAmbient(state, index, 'travel')}
          label="On the water"
          showArt={false}
        />
        {view.stops.length > 0 ? (
          <ul className="list">
            {view.stops.map((stop) => (
              <li key={stop.id}>
                <strong>{stop.name}</strong>
                <span>
                  {stop.kind} · {stop.date}
                  {stop.reached ? ' · passed' : ''}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <RoadActions />
      </details>
    </section>
  )
}

/**
 * The road's authored work, kept behind the one fold so the default crossing stays
 * within its layout budget. Each button states its day cost and its visible risk.
 */
function RoadActions() {
  const state = useGameStore((s) => s.state)
  const dispatch = useGameStore((s) => s.dispatch)
  if (!state) return null
  const options = roadActionOptions(state)

  return (
    <div className="road-actions">
      <p className="note">
        A day of road work is a choice, not a turn. A failed hunt or a dry well makes the next leg
        dearer; it does not end the run.
      </p>
      <div className="road-action-grid">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="btn"
            disabled={!option.available}
            title={option.reason ?? `${option.cost} · ${option.risk}`}
            onClick={() => dispatch({ type: 'survivalAction', action: option.id })}
          >
            {option.label}
            <small>
              {option.cost} · {option.reason ?? option.risk}
            </small>
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * The traveller's own record: what is working on them, what they owe, what they
 * promised, and what the road has taught them. It lives under People because every one
 * of those things is a relation to a person or an institution.
 */

// --- end roads and crossing surface ---
