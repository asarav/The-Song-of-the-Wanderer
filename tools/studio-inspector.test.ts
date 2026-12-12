import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { reduce } from '../src/engine/kernel'
import { inspectState } from '../src/engine/qa'
import { createInitialState } from '../src/engine/state'
import { runScenario } from '../src/engine/testing/scenario'
import {
  NEW_KINDS,
  fixturePath,
  fixtureScaffold,
  validateFixture,
  writeFixture,
  type NewKind,
} from './new'
import { loadContent } from './simulate'

const FACT = 'amnit.buys-copper-on-the-island'

function initial(index: Awaited<ReturnType<typeof loadContent>>) {
  return createInitialState({
    seed: 'studio-inspector',
    location: 'dest.ugarit',
    money: 40,
    health: 8,
    capacity: 20,
    knownDestinations: [...index.destinations.keys()],
    knownRoutes: [...index.routes.keys()],
  })
}

// Loading every pack and rendering the whole inspector takes a while under coverage, where
// every worker pays for its own module graph: the default 30 s is a load limit, not a slow
// assertion.
describe('studio state inspector', { timeout: 90_000 }, () => {
  it('renders saved, derived, truth and holder knowledge from one real state', async () => {
    const index = await loadContent()
    const state = initial(index)
    state.knowledge.entries.push({
      fact: FACT,
      learnedAt: 0,
      source: 'told',
      reliability: 0.6,
      belief: 'believed',
    })
    state.narrative.characterStates['char.ugarit.amnit'] = {
      ...(state.narrative.characterStates['char.ugarit.amnit'] ?? {
        status: 'alive',
        location: 'dest.ugarit',
        age: 30,
        relationships: {},
        flags: {},
      }),
      memory: { knows: [FACT], believes: { [FACT]: 'doubted' } },
    }

    const inspection = inspectState(state, index)
    expect(inspection.saved.calendar.day).toBe(0)
    expect(inspection.derived.day.day).toBe(0)
    expect(inspection.derived.self.money).toBe(40)
    expect(inspection.knowledge.player.knows.some((entry) => entry.fact === FACT)).toBe(true)
    expect(inspection.truth.facts.some((entry) => entry.fact === FACT)).toBe(false)
    const amnit = inspection.knowledge.holders.find((holder) => holder.id === 'char.ugarit.amnit')
    expect(amnit?.believes[FACT]).toBe('doubted')
    expect(inspection.continuity.filter((entry) => entry.severity === 'error')).toEqual([])
  })

  it('advances the clock deterministically through the ordinary command', async () => {
    const index = await loadContent()
    const first = reduce(initial(index), { type: 'advanceTime', days: 30 }, index)
    const second = reduce(initial(index), { type: 'advanceTime', days: 30 }, index)
    expect(first.rejected).toBeUndefined()
    expect(first.state.calendar.day).toBe(30)
    expect(JSON.stringify(first.state)).toBe(JSON.stringify(second.state))
    expect(inspectState(first.state, index).date).toBe(inspectState(second.state, index).date)
  })
})

describe('fixture-only authoring generators', () => {
  it('scaffolds every kind as schema-valid, fictional, fixture-only data', async () => {
    const index = await loadContent()
    for (const kind of NEW_KINDS) {
      const id =
        kind === 'object'
          ? 'obj.fixture.example'
          : kind === 'pack'
            ? 'pack.fixture.example'
            : kind === 'scenario'
              ? 'scenario.fixture.example'
              : `${kind}.fixture.example`
      const data = fixtureScaffold(kind, id)
      expect(validateFixture(kind, data), kind).toEqual([])
      const path = fixturePath(kind, id).replaceAll('\\', '/')
      expect(path).toContain('/fixtures/')
      expect(path).not.toContain('/packs/slice/')
      const text = JSON.stringify(data)
      expect(text).not.toContain('TODO')
      if (kind !== 'pack' && kind !== 'scenario') {
        expect((data.provenance as { confidence: string }).confidence).toBe('fictional')
        expect(data.tags).toContain('fixture')
      }
      if (kind === 'scenario') {
        const result = runScenario(data as unknown as Parameters<typeof runScenario>[0], index)
        expect(result.ok, JSON.stringify(result.failures)).toBe(true)
      }
    }
  })

  it('writes deterministically and refuses to overwrite', async () => {
    const root = await mkdtemp(join(tmpdir(), 'sotw-new-'))
    try {
      const first = await writeFixture('region', 'region.fixture.twice', { root, write: true })
      expect(first.wrote).toBe(true)
      const text = await readFile(first.path, 'utf8')
      await expect(
        writeFixture('region', 'region.fixture.twice', { root, write: true }),
      ).rejects.toThrow('already exists')
      const second = await writeFixture('region', 'region.fixture.twice', { root })
      expect(second.wrote).toBe(false)
      expect(`${JSON.stringify(second.data, null, 2)}\n`).toBe(text)
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })

  it('rejects an id that would pretend to be shipped content', () => {
    for (const kind of ['region', 'route', 'event'] as NewKind[]) {
      expect(() => fixtureScaffold(kind, 'ship.this')).toThrow('must start with')
    }
  })
})
