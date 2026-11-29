import { describe, expect, it } from 'vitest'

import { loadContent } from '../../../tools/simulate'
import { auditTrade, ECONOMY_AUDIT_CEILING } from './audit'

describe('trade audit', () => {
  it('reports same-day margins inside the documented ceiling', async () => {
    const index = await loadContent()
    const rows = auditTrade(index)

    expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) {
      expect(row.marginPerWeight, row.item).toBeLessThanOrEqual(ECONOMY_AUDIT_CEILING.perWeight)
      if (row.marginPerDay !== null) {
        expect(row.marginPerDay, row.item).toBeLessThanOrEqual(ECONOMY_AUDIT_CEILING.perDay)
      }
    }
  })

  it('finds the copper crossing and nothing at a single stall', async () => {
    const index = await loadContent()
    const copper = auditTrade(index).find((row) => row.item === 'good.copper')

    expect(copper).toMatchObject({
      minBuyAt: 'dest.cyprus',
      bestSellAt: 'dest.ugarit',
    })
    expect(copper?.days).toBe(3)
    expect(copper?.marginPerDay).toBeLessThanOrEqual(ECONOMY_AUDIT_CEILING.perDay)
  })
})
