import { describe, expect, it } from 'vitest'

import { testContent } from '../testing'
import { auditBalance, BALANCE_THRESHOLDS } from './balance'

describe('balance report', () => {
  it('reads the slice timing notes without inventing values', () => {
    const report = auditBalance(testContent())
    expect(BALANCE_THRESHOLDS.maxRouteCostPerDay).toBe(5)
    expect(report.findings.some((entry) => entry.kind === 'route-cost')).toBe(true)
    expect(report.counts.ok).toBeGreaterThan(0)
    expect(report.counts.ok + report.counts.watch).toBe(report.findings.length)
  })

  it('flags a route that costs more per day than the tuned ceiling', () => {
    const index = testContent()
    const route = index.routes.get('route.ugarit-cyprus')
    expect(route).toBeDefined()
    if (!route) return
    route.modes[0]!.baseCost = 500
    const report = auditBalance(index)
    expect(
      report.findings.some(
        (entry) =>
          entry.kind === 'route-cost' && entry.level === 'watch' && entry.id.startsWith(route.id),
      ),
    ).toBe(true)
  })
})
