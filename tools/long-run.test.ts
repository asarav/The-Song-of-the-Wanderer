/**
 * The long-run harness is a shipped QA tool with its own gate, and the engine had no unit
 * test for it. A one-year run is enough to prove what the harness promises: the world
 * advances by the same command a player uses, the persona answers every open scene, the
 * save round-trips at a checkpoint, and the same seed gives the same run.
 */

import { describe, expect, it } from 'vitest'

import { PERSONAS, personaById, runLongRun } from '../src/engine/qa/long-run'
import { loadContentIndex } from '@store/content'

const index = loadContentIndex()

describe('long-run harness', () => {
  it('has a persona for each way a player answers a scene', () => {
    expect(Object.keys(PERSONAS).sort()).toEqual(['curious', 'helper', 'trader'])
    expect(personaById('helper').intent).toBe('help')
    expect(() => personaById('nonexistent')).toThrow(RangeError)
  })

  it('runs a year without a continuity error and with the save intact', () => {
    const report = runLongRun(
      { seed: 'long-run-test', persona: 'helper', years: 5, checkpointYears: 1 },
      index,
    )

    expect(report.years).toBe(5)
    expect(report.toDay).toBeGreaterThan(report.fromDay)
    expect(report.findings.filter((finding) => finding.severity === 'error')).toEqual([])
    expect(report.checkpoints).toBeGreaterThanOrEqual(1)
    expect(report.destinationsVisited.length).toBeGreaterThan(0)
    expect(Number.isFinite(report.finalMoney)).toBe(true)
  })

  it('carries every persona through a year without a continuity error', () => {
    for (const persona of ['trader', 'curious', 'helper'] as const) {
      const report = runLongRun(
        { seed: `long-run-${persona}`, persona, years: 1, checkpointYears: 1 },
        index,
      )
      expect(report.persona).toBe(persona)
      expect(report.findings.filter((finding) => finding.severity === 'error')).toEqual([])
      expect(report.openingMoney).toBeGreaterThanOrEqual(0)
    }
  })

  it('gives the same run from the same seed', () => {
    const first = runLongRun({ seed: 'long-run-test', persona: 'trader', years: 1 }, index)
    const second = runLongRun({ seed: 'long-run-test', persona: 'trader', years: 1 }, index)

    expect(second.toDay).toBe(first.toDay)
    expect(second.finalMoney).toBe(first.finalMoney)
    expect(second.scenesResolved).toBe(first.scenesResolved)
  })
})
