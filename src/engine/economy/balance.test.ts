import { describe, expect, it } from 'vitest'

import { loadContent } from '../../../tools/simulate'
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

  it('flags a stall price outside the regional band, by good and by category', () => {
    const index = testContent()
    const region = index.regions.get('region.levant')
    expect(region).toBeDefined()
    if (!region) return
    region.economy = 'econ.test'
    index.economies.set('econ.test', {
      id: 'econ.test',
      pack: 'pack.test',
      contentVersion: 1,
      name: 'The test economy',
      region: 'region.levant',
      currency: 'silver',
      bands: [
        { good: 'good.grain', min: 1, max: 3 },
        { category: 'metal', min: 1, max: 9 },
      ],
      provenance: { confidence: 'fictional', sources: [], notes: 'Balance fixture.' },
    })

    // Grain is 4 against a band of 1-3; copper is 15 against a metal band of 1-9.
    const watch = auditBalance(index).findings.filter((entry) => entry.kind === 'price-band')
    expect(watch.map((entry) => entry.id)).toContain('dest.ugarit/good.grain')
    expect(watch.map((entry) => entry.id)).toContain('dest.ugarit/good.copper')
    expect(watch.every((entry) => entry.level === 'watch')).toBe(true)

    // A price inside its band is silent, whatever the category band says.
    const market = index.destinations.get('dest.ugarit')
    if (!market) return
    for (const row of market.market.goods) row.basePrice = 2
    expect(auditBalance(index).findings.filter((entry) => entry.kind === 'price-band')).toEqual([])
  })

  it('reads the shipped contracts and language exposure per day', async () => {
    const report = auditBalance(await loadContent())
    const contracts = report.findings.filter((entry) => entry.kind === 'contract-profit')
    const languages = report.findings.filter((entry) => entry.kind === 'language-pacing')

    expect(contracts.length).toBeGreaterThan(0)
    expect(languages.length).toBeGreaterThan(0)
    for (const entry of contracts) {
      expect(entry.detail).toMatch(/silver over \d+ day\(s\) = \d+\.\d{2}\/day/)
      expect(['ok', 'watch']).toContain(entry.level)
    }
    for (const entry of languages) {
      expect(entry.detail).toMatch(/day\(s\) to conversational by exposure alone/)
    }
    expect(report.counts.watch).toBe(
      report.findings.filter((entry) => entry.level === 'watch').length,
    )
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
