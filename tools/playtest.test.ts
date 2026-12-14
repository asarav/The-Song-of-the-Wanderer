import { readFile } from 'node:fs/promises'

import { describe, expect, it } from 'vitest'

import { runScenario } from '../src/engine/testing'
import { loadContent, loadScenario } from './simulate'

interface Checkpoint {
  id: string
  scenario: string
  steps: number
}

async function definitions(): Promise<Checkpoint[]> {
  const raw = JSON.parse(await readFile('tools/playtest/checkpoints.json', 'utf8')) as Checkpoint[]
  return raw
}

/**
 * The build replayed a prefix of every checkpoint. A definition that asked for more
 * steps than its scenario wrote crashed the whole build ("asks for 10 steps, but ...
 * has only 9"), which is G20 in the 2026-12-13 pass. These two cases catch that before
 * the build runs.
 */
describe('playtest checkpoints', () => {
  it('asks for no more steps than its scenario writes', async () => {
    const checkpoints = await definitions()
    const over: string[] = []
    for (const checkpoint of checkpoints) {
      const scenario = await loadScenario(checkpoint.scenario)
      if (checkpoint.steps > scenario.commands.length) {
        over.push(`${checkpoint.id}: ${checkpoint.steps} of ${scenario.commands.length}`)
      }
    }
    expect(over).toEqual([])
  })

  it('replays every prefix without a rejected step', async () => {
    const index = await loadContent()
    const checkpoints = await definitions()
    const failures: string[] = []
    for (const checkpoint of checkpoints) {
      const scenario = await loadScenario(checkpoint.scenario)
      const result = runScenario(
        {
          ...scenario,
          id: checkpoint.id,
          commands: scenario.commands.slice(0, checkpoint.steps),
          assert: [],
        },
        index,
      )
      const rejected = result.steps.filter((step) => !step.accepted)
      if (!result.ok || rejected.length > 0) {
        failures.push(
          `${checkpoint.id}: ${rejected
            .map((step) => `step ${step.index} ${step.reason ?? 'rejected'}`)
            .join('; ')}`,
        )
      }
    }
    expect(failures).toEqual([])
  }, 180_000)
})
