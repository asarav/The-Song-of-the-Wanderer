import { formatDisplayDate } from '@engine/time'
import { useGameStore } from '@store/gameStore'
import { shekels } from './units'

/**
 * A paid place, said in one line. It reads the booking on the save, so a resume shows it
 * again on the map and on the harbour card, with the day it sails and the fare already paid.
 */
export function BookingNotice() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  if (!state) return null
  const booking = state.narrative.booking
  if (!booking) return null
  const route = index.routes.get(booking.route)
  const service = route?.services?.find((entry) => entry.id === booking.service)
  const from = route ? (index.destinations.get(route.from)?.name ?? 'this port') : 'this port'
  const to = route ? (index.destinations.get(route.to)?.name ?? 'the far end') : 'the far end'
  const sails =
    booking.departureDay <= state.calendar.day ? 'today' : formatDisplayDate(booking.departureDay)
  return (
    <p className="note map-booking" aria-label="Booked passage">
      Place held: {service?.name ?? 'a scheduled passage'} · {from} → {to} · sails {sails} · fare
      paid {shekels(booking.farePaid)}.
    </p>
  )
}
