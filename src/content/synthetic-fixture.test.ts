import { describe, expect, it } from 'vitest'

import {
  buildContentIndex,
  contentErrorCount,
  createDslContent,
  type RawEntityFile,
  type RawPack,
} from '@engine/content'
import { RngCursor } from '@engine/rng'
import { runEffects } from '@engine/dsl/effects'
import { createInitialState } from '@engine/state'
import { runScenario, type Scenario } from '@engine/testing'
import { deriveObjects } from '@engine/views'

import manifest from './__fixtures__/packs/synthetic/manifest.json'
import culture from './__fixtures__/packs/synthetic/cultures/expanse.json'
import language from './__fixtures__/packs/synthetic/languages/thal.json'
import faction from './__fixtures__/packs/synthetic/factions/assembly.json'
import region from './__fixtures__/packs/synthetic/regions/expanse.json'
import destination from './__fixtures__/packs/synthetic/destinations/expanse.json'
import good from './__fixtures__/packs/synthetic/goods/salt.json'
import object from './__fixtures__/packs/synthetic/objects/ledger.json'
import scenario from './__fixtures__/packs/synthetic/scenarios/fixture.json'

function file(folder: RawEntityFile['folder'], name: string, data: unknown): RawEntityFile {
  return { folder, file: `${name}.json`, data }
}

const pack: RawPack = {
  manifest,
  files: [
    file('cultures', 'expanse', culture),
    file('languages', 'thal', language),
    file('factions', 'assembly', faction),
    file('regions', 'expanse', region),
    file('destinations', 'expanse', destination),
    file('goods', 'salt', good),
    file('objects', 'ledger', object),
  ],
}

describe('synthetic fixture pack', () => {
  it('loads with no engine change and no shipped canon', () => {
    const built = buildContentIndex([pack])
    expect(built.issues.filter((issue) => issue.level === 'error')).toEqual([])
    expect(contentErrorCount(built.issues)).toBe(0)
    expect(built.index.regions.get('region.synthetic.expanse')?.name).toContain('test fixture')
    expect(built.index.objects.get('obj.synthetic.ledger')?.kind).toBe('writing')
  })

  it('runs the fixture scenario through new game, a day and a save round trip', () => {
    const { index } = buildContentIndex([pack])
    const result = runScenario(scenario as Scenario, index)
    expect(result.failures).toEqual([])
    expect(result.ok).toBe(true)
  })

  it('moves the fixture object and reveals it only through knowledge', () => {
    const { index } = buildContentIndex([pack])
    const state = createInitialState({
      seed: 'synthetic-object',
      location: 'dest.synthetic.expanse',
    })
    const before = deriveObjects(index, state)
    expect(before).toEqual([])

    const moved = runEffects(
      state,
      [{ object: { id: 'obj.synthetic.ledger', holder: { kind: 'player' }, learn: true } }],
      createDslContent(index),
      new RngCursor(state.rng),
    )
    expect(moved.state.world.objects).toEqual([
      { id: 'obj.synthetic.ledger', holder: { kind: 'player' } },
    ])
    expect(deriveObjects(index, moved.state)[0]).toMatchObject({
      name: 'The knotted debt ledger (test fixture)',
      holder: 'You',
      condition: 'worn',
    })
  })
})
