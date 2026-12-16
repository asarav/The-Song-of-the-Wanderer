import { readFileSync } from 'node:fs'

import { beforeAll, describe, expect, it } from 'vitest'

import {
  audit,
  checkCandidate,
  loadSceneTypes,
  parseCatalog,
  type AuditReport,
} from './art-ownership'

interface Bands {
  rejectRules?: Record<string, string>
  types?: Record<string, { bands?: Record<string, { min: number; max: number }> }>
}

const REQUIRED_RULES = ['signature', 'metal-hinges', 'chimney', 'lateen-sail', 'gull-on-water']

let result: AuditReport

beforeAll(() => {
  result = audit()
}, 120_000)

describe('art ownership contract', () => {
  it('classifies every shipped plate in one of the six scene types', () => {
    const entries = parseCatalog()
    const sceneTypes = loadSceneTypes()
    // 305 plates at the 2026-12-13 art pass, plus the 26 beat plates authored that day for the
    // beats that had no plate of their own, the dying man's own plate (M9q-T16, 2026-12-14),
    // and four terrain-matched land road plates (2026-12-16).
    expect(entries).toHaveLength(373)
    expect(Object.keys(sceneTypes.plates)).toHaveLength(entries.length)
    for (const entry of entries) expect(sceneTypes.plates[entry.id]).toBeTruthy()
  })

  it('passes every shipped plate against its derived band and keeps the shipped inventory exact', () => {
    expect(result.stale).toEqual([])
    expect(result.inventoryProblems).toEqual([])
    expect(result.contentProblems).toEqual([])
    expect(result.shipped).toBe(373)
    expect(result.shippedFailures).toEqual([])
  }, 120_000)

  it('rejects all four quarantined repaints for a named measure and documents their defects', () => {
    expect(result.repaints).toHaveLength(5)
    for (const repaint of result.repaints.slice(0, 4)) {
      expect(repaint.rejected, repaint.id).toBe(true)
      expect(repaint.failures.length, repaint.id).toBeGreaterThan(0)
      expect(repaint.defects.length, repaint.id).toBeGreaterThan(0)
      const measures = repaint.failures.map((failure) => failure.measure)
      for (const expected of repaint.expectedFailures) {
        expect(measures, `${repaint.id} expected ${expected}`).toContain(expected)
      }
    }
    expect(result.repaintProblems).toEqual([])
  }, 120_000)

  it('covers every required reject rule with a fixture and a description', () => {
    const bands = JSON.parse(readFileSync('content/art-ownership.json', 'utf8')) as Bands
    for (const rule of REQUIRED_RULES) {
      expect(bands.rejectRules?.[rule], rule).toBeTruthy()
    }
    const codes = new Set(
      result.repaints.flatMap((repaint) => repaint.defects.map((defect) => defect.code)),
    )
    for (const rule of REQUIRED_RULES) expect(codes.has(rule), rule).toBe(true)
  })

  it('checks a candidate against the current band before installation', () => {
    const candidate = checkCandidate(
      'tools/fixtures/art-ownership/quarantine/cyprus-landing-v2.jpg',
      'water',
    )
    expect(candidate.ok).toBe(false)
    expect(candidate.failures.map((failure) => failure.measure)).toEqual(
      expect.arrayContaining(['meanV', 'paper']),
    )
  })

  it('derives non-degenerate bands with a named light direction for every type', () => {
    const bands = JSON.parse(readFileSync('content/art-ownership.json', 'utf8')) as Bands
    const types = Object.entries(bands.types ?? {})
    expect(types).toHaveLength(6)
    for (const [type, band] of types) {
      expect(band.bands?.meanS, type).toBeTruthy()
      expect(band.bands?.meanS?.max, type).toBeGreaterThan(band.bands?.meanS?.min ?? 0)
      expect(band.bands?.paper?.max, type).toBeGreaterThanOrEqual(band.bands?.paper?.min ?? 0)
    }
  })
})
