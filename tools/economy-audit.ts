/**
 * What the authored prices allow a perfectly informed trader to make.
 *
 * Read-only like `depth:audit`: rows above the documented ceiling are tuning evidence,
 * not a failed build. Usage: `pnpm economy:audit`
 */

import { auditTrade, ECONOMY_AUDIT_CEILING } from '../src/engine/economy/audit'
import { loadContent } from './simulate'

async function main(): Promise<void> {
  const index = await loadContent()
  const rows = auditTrade(index)

  process.stdout.write(
    `economy:audit - ${rows.length} goods with a positive margin; ceiling ${ECONOMY_AUDIT_CEILING.perWeight}/weight, ${ECONOMY_AUDIT_CEILING.perDay}/day\n`,
  )
  for (const row of rows) {
    const over =
      row.marginPerWeight > ECONOMY_AUDIT_CEILING.perWeight ||
      (row.marginPerDay !== null && row.marginPerDay > ECONOMY_AUDIT_CEILING.perDay)
    process.stdout.write(
      `${over ? '!' : ' '} ${row.name}: buy ${row.minBuy} at ${row.minBuyAt}, sell ${row.bestSell} at ${row.bestSellAt}, margin ${row.margin} (${row.marginPerWeight.toFixed(
        2,
      )}/weight, ${row.marginPerDay === null ? 'no route' : `${row.marginPerDay.toFixed(2)}/day`})\n`,
    )
  }
  process.stdout.write('Read-only report; tune prices or bands, never a hidden mechanic.\n')
}

void main()
