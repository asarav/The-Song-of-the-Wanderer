import { readFile } from 'node:fs/promises'

import { describe, expect, it } from 'vitest'

import { runScenario } from '../src/engine/testing'
import { loadContent, loadScenario } from './simulate'

interface Checkpoint {
  id: string
  title?: string
  description?: string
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

  it('keeps the road-conflict checkpoint able to draw the Argolid ambush', async () => {
    const index = await loadContent()
    const checkpoint = (await definitions()).find((entry) => entry.id === 'road-conflict')
    if (!checkpoint) throw new Error('the road-conflict checkpoint is missing')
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
    expect(result.ok).toBe(true)
    expect(result.finalState.player.location).toBe('dest.pylos')
    expect(result.finalState.knowledge.knownRoutes).toContain('route.pylos-mycenae')
    expect(result.finalState.player.flags['act1.ambush.road']).toBeFalsy()
    expect(result.finalState.narrative.pending).toBeNull()
  })

  /**
   * A card's description is a promise about the save it loads. The 2026-12-14 pass found
   * two that lied (`ugarit-arrival` said 120 silver against a purse of 117;
   * `crossing-journey` promised a waiting scene where the save held a paid booking and no
   * scene). The description is checked against the replayed state, one rule per fact it
   * can name: a purse figure, the place the traveller stands in, a paid passage, a waiting
   * scene.
   */
  it('describes the save it loads: purse, standing place, booking, waiting scene', async () => {
    const index = await loadContent()
    const checkpoints = await definitions()
    const lies: string[] = []
    for (const checkpoint of checkpoints) {
      const description = checkpoint.description ?? ''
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
      const state = result.finalState
      const purse = description.match(/(\d+)\s+(?:silver|shekels?)/i)
      if (purse && Number(purse[1]) !== state.player.money) {
        lies.push(`${checkpoint.id}: says ${purse[0]}, the save holds ${state.player.money}`)
      }
      const stands = description.match(/stands in ([A-Z][a-z]+)/)
      if (stands) {
        const name = index.destinations.get(state.player.location)?.name ?? state.player.location
        if (!name.startsWith(stands[1]!)) {
          lies.push(`${checkpoint.id}: says ${stands[0]}, the save stands in ${name}`)
        }
      }
      if (/passage paid/i.test(description) && !state.narrative.booking) {
        lies.push(`${checkpoint.id}: says a passage is paid, the save holds no booking`)
      }
      if (/journey scene is waiting/i.test(description) && !state.narrative.pending) {
        lies.push(`${checkpoint.id}: promises a waiting scene, the save holds none`)
      }
    }
    expect(lies).toEqual([])
  }, 120_000)
})
