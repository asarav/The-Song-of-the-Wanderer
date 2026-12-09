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
  const travelLabel = (route: (typeof routes)[number], mode: { id: string }) => {
    if (mode.id === 'mode.road-sea') return 'Take the road and boat to'
    if (mode.id === 'mode.caravan') return 'Join the caravan to'
    if (mode.id === 'mode.horse') return 'Ride to'
    if (route.kind === 'sea' || route.kind === 'river') {
      return 'Board the boat to'
    }
    return 'Set out for'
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
      <section className="map-sheet" aria-label="Roads">
        <h2 id="roads-title">Roads you know</h2>
        <p className="empty">
          You know of no crossings yet. Ask Tiro, the shipmaster, at the harbor for the passage
          list; travelers will also tell you where they came from.
        </p>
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
      <section className="map-sheet" aria-label="Roads">
        <h2 id="roads-title">Roads you know</h2>
        <p className="note">Choose a road from {here}. It opens that crossing’s ways to go.</p>
        <div className="actions">
          <button type="button" className="btn small" onClick={onClose}>
            Close
          </button>
        </div>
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
  const ownModes = focused.ownModes
  const hasModes = ownModes.length > 0
  const hasServices = focused.services.length > 0
  const serviceEntries = focused.services.map((service) => {
    const bookedHere = booking?.service === service.id
    const tooHeavy = cargoWeight(state, index) > service.capacity
    const shortFare = state.player.money < service.fare
    const inDays = service.nextDeparture - state.calendar.day
    const sails = inDays <= 0 ? 'today' : inDays === 1 ? 'tomorrow' : `in ${inDays} days`
    const blocked = !focused.usable
      ? (focused.reason ?? 'This crossing is not open.')
      : booking && !bookedHere
        ? 'You already hold a place aboard. Give it up before booking another.'
        : service.cancelled
          ? (service.cancelNote ?? 'The carrier has cancelled this sailing.')
          : !service.available
            ? (service.unavailableNote ?? 'This passage is not open to you yet.')
            : shortFare
              ? 'You cannot pay this fare yet.'
              : tooHeavy
                ? `Your cargo is too heavy; it takes ${service.capacity} minas.`
                : null
    return {
      service,
      bookedHere,
      sails,
      blocked,
      disabled: Boolean(
        booking ||
        !focused.usable ||
        service.cancelled ||
        !service.available ||
        shortFare ||
        tooHeavy,
      ),
    }
  })
  const firstServices = serviceEntries.filter((entry) => entry.blocked === null)
  const otherServices = firstServices.length > 0 ? serviceEntries.filter((e) => e.blocked) : []
  const shownServices = firstServices.length > 0 ? firstServices : serviceEntries
  const serviceCard = (entry: (typeof serviceEntries)[number]) => {
    const { service, bookedHere, sails, blocked, disabled } = entry
    return (
      <article key={service.id} className="service-card" data-service={service.id}>
        <header className="service-head">
          <strong>{service.name}</strong>
          <span className="service-owner">{service.ownerName}</span>
        </header>
        <dl className="option-facts">
          <div>
            <dt>Departs</dt>
            <dd>{sails}</dd>
          </div>
          <div>
            <dt>Fare</dt>
            <dd>{shekels(service.fare)}</dd>
          </div>
          <div>
            <dt>Days</dt>
            <dd>
              {(() => {
                const authored = index.routes.get(focused.id)
                const serviceMode = authored?.modes.find((mode) => mode.id === service.mode)
                return authored && serviceMode ? plannedDays(state, authored, serviceMode) : '—'
              })()}
            </dd>
          </div>
          <div>
            <dt>Cargo</dt>
            <dd>{service.capacity} minas</dd>
          </div>
        </dl>
        {service.delayDays > 0 ? (
          <p className="note">
            {service.delayNote ?? `This sailing is ${service.delayDays} day late.`}
          </p>
        ) : null}
        {blocked ? <p className="note">{blocked}</p> : null}
        {service.description ? (
          <details className="option-more">
            <summary>About this passage</summary>
            <p>{service.description}</p>
          </details>
        ) : null}
        <button
          type="button"
          className="btn small"
          disabled={disabled}
          onClick={() => dispatch({ type: 'book', route: focused.id, service: service.id })}
        >
          {bookedHere ? 'Your place is booked' : 'Book a place'}
        </button>
      </article>
    )
  }
  const modeCard = (mode: (typeof focused.modes)[number]) => {
    const route = index.routes.get(focused.id)
    const days = route ? plannedDays(state, route, mode) : mode.days
    const exertion = exertionOf(mode)
    const supplies = legCost(state, mode)
    const tooWeary = state.player.health < exertion
    const tooHeavy = cargoWeight(state, index) > mode.capacity
    const fare = journeyFare(state, mode)
    const shortFare = state.player.money < fare
    const hazard = focused.hazards[mode.id]
    const blocked = !focused.usable
      ? null
      : tooWeary
        ? `This way asks ${exertion} health; you have ${state.player.health}.`
        : tooHeavy
          ? `This way takes ${mode.capacity} minas of cargo.`
          : shortFare
            ? 'You cannot pay this fare yet.'
            : null
    return (
      <li key={mode.id} className="route-mode">
        <div className="route-mode-head">
          <strong>
            {mode.name}
            {mode.id === 'mode.own-pace' ? <span className="route-mode-tag">Default</span> : null}
          </strong>
          <button
            type="button"
            className="btn small"
            disabled={!focused.usable || shortFare || tooWeary || tooHeavy}
            onClick={() => dispatch({ type: 'travel', route: focused.id, mode: mode.id })}
          >
            {travelLabel(focused, mode)} {focused.toName}
          </button>
        </div>
        <dl className="option-facts">
          <div>
            <dt>Days</dt>
            <dd>{days}</dd>
          </div>
          <div>
            <dt>Fare</dt>
            <dd>{shekels(fare)}</dd>
          </div>
          <div>
            <dt>Cargo</dt>
            <dd>{mode.capacity} minas</dd>
          </div>
          <div>
            <dt>Health</dt>
            <dd>{exertion}</dd>
          </div>
          <div>
            <dt>Food / Water each leg</dt>
            <dd>
              {supplies.food} / {supplies.water} days
            </dd>
          </div>
          <div>
            <dt>Risk</dt>
            <dd>{hazard ? `${hazard.chance}% ${hazard.band}` : 'none known'}</dd>
          </div>
        </dl>
        {blocked ? <p className="note">{blocked}</p> : null}
        {mode.description ? (
          <details className="option-more">
            <summary>About this way</summary>
            <p>{mode.description}</p>
          </details>
        ) : null}
      </li>
    )
  }

  return (
    <section className="map-sheet route-panel" aria-label="Roads">
      <h2 id="roads-title">{focused.toName}</h2>
      <p className="eyebrow">
        From {focused.fromName} · {focused.name}
      </p>
      <div className="actions">
        <button type="button" className="btn small" onClick={onClose}>
          Close
        </button>
        <button type="button" className="btn small" onClick={() => focusTravelRoute(null)}>
          Other roads
        </button>
      </div>
      <p className={focused.usable ? 'route-summary' : 'route-summary is-shut'}>
        {routeKindLabel(focused.kind)}
        {focused.risk ? ` · ${focused.risk} risk` : ''}
        {focused.usable ? '' : ` · ${focused.reason ?? 'Not open'}`}
      </p>
      <p className="route-terms">
        {focusedDays !== null
          ? `${focusedDays} ${focusedDays === 1 ? 'day' : 'days'} ${
              focusedHeadline.ownPace ? 'at your own pace' : 'fastest'
            }`
          : 'Scheduled'}
        {focusedFare !== null ? ` · fares from ${shekels(focusedFare)}` : ''}
      </p>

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
                Board the boat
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
        <h3>{hasModes ? 'Ways to go' : 'Scheduled passages'}</h3>
        {hasModes ? <ul className="route-mode-list">{ownModes.map(modeCard)}</ul> : null}
        {hasServices ? (
          <div className="route-service-block">
            {hasModes ? <h3 className="route-options-subhead">Scheduled passages</h3> : null}
            <div className="route-option-list">{shownServices.map(serviceCard)}</div>
            {otherServices.length > 0 ? (
              <details className="route-alternatives">
                <summary>Other passages ({otherServices.length})</summary>
                <div className="route-option-list">{otherServices.map(serviceCard)}</div>
              </details>
            ) : null}
          </div>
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
