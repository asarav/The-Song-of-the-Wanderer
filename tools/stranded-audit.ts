/**
 * Report every reachable state at a destination with no legal way forward.
 *
 * Usage: `pnpm stranded:audit`. The enumeration covers the destination, body, purse,
 * supplies, the empty hold, one measure of every good, heavy, full-capacity and mixed
 * holds, and one day per (season, phase) pair the packs define. A non-empty report is a
 * dead end, not a number.
 */

import { auditStranded, enumerateStates, holdsOf } from './lib/stranded'
import { loadContent } from './simulate'

const index = await loadContent()
const states = enumerateStates(index)
const stranded = auditStranded(index)

for (const state of stranded) {
  process.stdout.write(
    `stranded:audit - ${state.destination} day ${state.day} (${state.season || 'no season'} / ` +
      `${state.phase || 'no phase'}), health ${state.health}, money ${state.money}, ` +
      `food ${state.food}, water ${state.water}, hold ${state.hold}\n`,
  )
  for (const refusal of state.refusals) process.stdout.write(`  ${refusal}\n`)
}

process.stdout.write(
  `stranded:audit - ${stranded.length} stranded of ${states.length} enumerated states ` +
    `across ${holdsOf(index).length} holds\n`,
)
if (stranded.length > 0) process.exit(1)
