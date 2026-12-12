import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  buildContentIndex,
  contentErrorCount,
  type RawEntityFile,
  type RawPack,
} from '../src/engine/content'
import type { EntityFolder, Manifest } from '../src/engine/content'
import type { ContentIndex } from '../src/engine/content'
import {
  findCargoClaimIssues,
  findDeveloperProseIssues,
  findDialogueDodIssues,
  findLiteralEscapeIssues,
  findScriptReadingIssues,
  findQuotedFareIssues,
  findUnplacedCastIssues,
  lintContentDirectory,
  loadPacks,
} from './content-lint'

const root = join(process.cwd(), 'src', 'content')

// One read of the pack for the whole file. The suite runs this file under coverage and
// in parallel with the rest of the gate, where six separate reads are six slow waits.
let loadedPacks: Awaited<ReturnType<typeof loadPacks>> | undefined
const loadOnce = async (): Promise<Awaited<ReturnType<typeof loadPacks>>> =>
  (loadedPacks ??= await loadPacks(root))
const fixtures = join(root, '__fixtures__')

async function brokenPack(): Promise<RawPack> {
  const packRoot = join(fixtures, 'packs', 'broken')
  const manifest = JSON.parse(await readFile(join(packRoot, 'manifest.json'), 'utf8')) as Manifest

  const files: RawEntityFile[] = []
  for (const folder of ['destinations', 'events', 'dialogues'] as EntityFolder[]) {
    files.push({
      folder,
      file: 'broken.json',
      data: JSON.parse(await readFile(join(packRoot, folder, 'broken.json'), 'utf8')) as unknown,
    })
  }

  return { manifest, files }
}

function loadPack(
  text: string,
  effects: unknown[] = [{ items: { item: 'good.grain', quantity: -1 } }],
): RawPack {
  return {
    manifest: {
      id: 'pack.test',
      contentVersion: 1,
      requires: [],
      entities: { goods: ['good.grain', 'good.olive-oil'], dialogues: ['dlg.test.load'] },
    },
    files: [
      {
        folder: 'goods',
        file: 'grain.json',
        data: {
          id: 'good.grain',
          name: 'Grain',
          art: 'art.good.grain',
          category: 'food',
          weight: 2,
        },
      },
      {
        folder: 'goods',
        file: 'oil.json',
        data: {
          id: 'good.olive-oil',
          name: 'Olive oil',
          art: 'art.good.olive-oil',
          category: 'food',
          weight: 3,
        },
      },
      {
        folder: 'dialogues',
        file: 'load.json',
        data: {
          id: 'dlg.test.load',
          start: 'shift',
          nodes: {
            shift: {
              text,
              choices: [
                {
                  text: 'Let it go.',
                  effects,
                  next: null,
                },
              ],
            },
          },
        },
      },
    ],
  }
}

describe('cargo claims', () => {
  const loss = [{ loseCargo: { quantity: 1 } }]

  it('fails a scene that takes whatever is held but names a good', () => {
    const issues = findCargoClaimIssues([loadPack('One jar of oil goes over the side.', loss)])
    expect(issues).toHaveLength(1)
    expect(issues[0]?.message).toContain('names')
    expect(issues[0]?.message).toContain('{cargo}')
  })

  it('fails a scene that takes cargo without reading the hold', () => {
    const issues = findCargoClaimIssues([loadPack('Something goes over the side.', loss)])
    expect(issues).toHaveLength(1)
    expect(issues[0]?.message).toContain('without naming it')
  })

  it('passes a scene that writes {cargo}', () => {
    expect(
      findCargoClaimIssues([loadPack('By the time you wake, {cargo} is in the water.', loss)]),
    ).toEqual([])
  })

  it('fails a scene that removes a named good the trader may not carry', () => {
    const issues = findCargoClaimIssues([loadPack('You hand over a sack of grain.')])
    expect(issues).toHaveLength(1)
    expect(issues[0]?.message).toContain('without checking')
  })

  it('passes a sale the choice guards with the item', () => {
    const pack = loadPack('You put the grain on the scale.')
    const dialogue = pack.files[2]?.data as {
      nodes: { shift: { choices: { conditions?: unknown }[] } }
    }
    dialogue.nodes.shift.choices[0]!.conditions = {
      itemAtLeast: { item: 'good.grain', quantity: 1 },
    }
    expect(findCargoClaimIssues([pack])).toEqual([])
  })
})

describe('authored content', () => {
  it('has no errors through the same validator the game uses', async () => {
    const loaded = await loadOnce()
    const built = buildContentIndex(loaded.packs)

    expect(loaded.issues.filter((issue) => issue.level === 'error')).toEqual([])
    expect(contentErrorCount(built.issues)).toBe(0)
    expect(built.counts.packs).toBe(2)
  })

  it('agrees between the CLI and the runtime on a broken pack', async () => {
    const runtime = buildContentIndex([await brokenPack()])
    const cli = await lintContentDirectory(fixtures, { skipFixtures: false })

    const runtimeMessages = runtime.issues
      .filter((issue) => issue.level === 'error')
      .map((issue) => issue.message)
    const cliMessages = cli.issues
      .filter((issue) => issue.level === 'error')
      .map((issue) => issue.message)

    expect(runtimeMessages.length).toBeGreaterThan(0)
    for (const message of runtimeMessages) {
      expect(cliMessages).toContain(message)
    }
  })

  it('names the specific faults in the broken fixture', async () => {
    const cli = await lintContentDirectory(fixtures, { skipFixtures: false })
    const text = cli.issues.map((issue) => `${issue.path}: ${issue.message}`).join('\n')

    expect(text).toMatch(/cast/)
    expect(text).toMatch(/conditions/)
    expect(text).toMatch(/nowhere/)
  })

  it('gives every authored word in another script its reading', async () => {
    const loaded = await loadOnce()

    expect(findScriptReadingIssues(loaded.packs)).toEqual([])
  })

  it('writes every player-facing word for the player', async () => {
    const loaded = await loadOnce()

    expect(findDeveloperProseIssues(loaded.packs)).toEqual([])
  })
})

function wordPack(text: string): RawPack {
  const manifest: Manifest = {
    id: 'pack.words',
    contentVersion: 1,
    requires: [],
    entities: {},
  }

  return {
    manifest,
    files: [{ folder: 'codex', file: 'words.json', data: { id: 'codex.words', text } }],
  }
}

describe('player-facing prose', () => {
  it('accepts in-world text', () => {
    expect(
      findDeveloperProseIssues([wordPack('The harbour takes coin and the gate shuts at dark.')]),
    ).toEqual([])
  })

  it('warns when the text talks about the build instead of the world', () => {
    const issues = findDeveloperProseIssues([
      wordPack('The slice shows one harbour. The player can read this later.'),
    ])

    expect(issues.length).toBe(2)
    expect(issues.map((issue) => issue.message).join(' ')).toContain('the slice')
    expect(issues.every((issue) => issue.level === 'warning')).toBe(true)
  })

  it('leaves design notes and ids alone', () => {
    const pack = wordPack('A harbour.')
    pack.files.push({
      folder: 'codex',
      file: 'notes.json',
      data: {
        id: 'codex.notes',
        text: 'A harbour.',
        provenance: {
          confidence: 'fictional',
          sources: ['the slice'],
          notes: 'The slice is a placeholder.',
        },
      },
    })

    expect(findDeveloperProseIssues([pack])).toEqual([])
  })
})

describe('unplaced cast', () => {
  it('accepts the shipped content: every dialogue has a place to stand in', async () => {
    const loaded = await loadOnce()
    const { index } = buildContentIndex(loaded.packs)

    expect(findUnplacedCastIssues(index)).toEqual([])
  })

  it('errors when a destination casts a speaker no place lists', () => {
    const index = {
      destinations: new Map([
        [
          'dest.test',
          {
            id: 'dest.test',
            name: 'Test port',
            cast: ['char.test.speaker'],
            places: [{ id: 'act.test.harbour', cast: [] }],
          },
        ],
      ]),
      characters: new Map([
        [
          'char.test.speaker',
          { id: 'char.test.speaker', name: 'Speaker', dialogue: 'dlg.test.meet' },
        ],
      ]),
      byId: new Map([
        ['dest.test', { folder: 'destinations', path: 'pack/destinations/test.json' }],
      ]),
    } as unknown as ContentIndex

    const issues = findUnplacedCastIssues(index)

    expect(issues).toHaveLength(1)
    expect(issues[0]?.level).toBe('error')
    expect(issues[0]?.path).toBe('pack/destinations/test.json')
    expect(issues[0]?.message).toContain('no place lists them')
  })

  it('errors when a phase state casts a speaker no place lists', () => {
    const index = {
      destinations: new Map([
        [
          'dest.test',
          {
            id: 'dest.test',
            name: 'Test port',
            cast: [],
            places: [{ id: 'act.test.harbour', cast: [] }],
            phaseStates: [
              {
                phase: 'phase.test',
                cast: [{ character: 'char.test.speaker', presence: 'visitor' }],
              },
            ],
          },
        ],
      ]),
      characters: new Map([
        [
          'char.test.speaker',
          { id: 'char.test.speaker', name: 'Speaker', dialogue: 'dlg.test.meet' },
        ],
      ]),
      byId: new Map([
        ['dest.test', { folder: 'destinations', path: 'pack/destinations/test.json' }],
      ]),
    } as unknown as ContentIndex

    const issues = findUnplacedCastIssues(index)

    expect(issues).toHaveLength(1)
    expect(issues[0]?.message).toContain('Test port casts Speaker')
  })

  it('errors when a place lists someone the destination cast does not', () => {
    const index = {
      destinations: new Map([
        [
          'dest.test',
          {
            id: 'dest.test',
            name: 'Test port',
            cast: [],
            places: [{ id: 'act.test.harbour', cast: ['char.test.visitor'] }],
          },
        ],
      ]),
      characters: new Map([
        [
          'char.test.visitor',
          { id: 'char.test.visitor', name: 'Visitor', dialogue: 'dlg.test.meet' },
        ],
      ]),
      byId: new Map([
        ['dest.test', { folder: 'destinations', path: 'pack/destinations/test.json' }],
        ['char.test.visitor', { folder: 'characters', path: 'pack/characters/visitor.json' }],
      ]),
    } as unknown as ContentIndex

    const issues = findUnplacedCastIssues(index)

    expect(issues).toHaveLength(1)
    expect(issues[0]?.message).toContain('not in the destination')
  })
})

describe('quoted fares', () => {
  function routePack(description: string): RawPack {
    return {
      manifest: {
        id: 'pack.test',
        contentVersion: 1,
        requires: [],
        entities: { routes: ['route.test'] },
      },
      files: [
        {
          folder: 'routes',
          file: 'test.json',
          data: { id: 'route.test', services: [{ id: 'service.test', description }] },
        },
      ],
    } as unknown as RawPack
  }

  it('accepts the shipped passages: the fare row is the only place a fare is stated', async () => {
    const loaded = await loadOnce()

    expect(findQuotedFareIssues(loaded.packs)).toEqual([])
  })

  it('errors when a passage description quotes a fare the knack can lower', () => {
    const issues = findQuotedFareIssues([
      routePack('Eight shekels buys a place and twenty minas on the road.'),
    ])

    expect(issues).toHaveLength(1)
    expect(issues[0]?.level).toBe('error')
    expect(issues[0]?.path).toBe('pack.test/routes/test.json')
    expect(issues[0]?.message).toContain('fare row')
  })

  it('catches a digit as well as a number word', () => {
    expect(findQuotedFareIssues([routePack('A place for 8 shekels.')])).toHaveLength(1)
  })
})

describe('literal escapes', () => {
  it('accepts a real paragraph break', () => {
    const pack = wordPack('The harbor is older than the warehouses.\n\nBelow it, porters move.')

    expect(findLiteralEscapeIssues([pack])).toEqual([])
  })

  it('errors when an escaped newline would reach the player as backslashes', () => {
    const escaped = String.fromCharCode(92, 92, 110, 92, 92, 110)
    const pack = wordPack(`The harbor is older.${escaped}Below it, porters move.`)

    const issues = findLiteralEscapeIssues([pack])

    expect(issues).toHaveLength(1)
    expect(issues[0]?.level).toBe('error')
    expect(issues[0]?.path).toBe('pack.words/codex/words.json')
    expect(issues[0]?.message).toContain('real newline')
  })

  it('still accepts the shipped content', async () => {
    const loaded = await loadOnce()

    expect(findLiteralEscapeIssues(loaded.packs)).toEqual([])
  })
})

describe('script words', () => {
  it('accepts a sign run followed by its reading in parentheses', () => {
    const issues = findScriptReadingIssues([
      wordPack('The tablets write 𐀁𐀔𐀀 (e-ma-a₂, read Ermahas) and 𒀭𒎏𒋚 (Ninshubur).'),
    ])

    expect(issues).toEqual([])
  })

  it('warns, naming the word, when the reading is missing', () => {
    const issues = findScriptReadingIssues([wordPack('The tablets write 𐀁𐀔𐀀.')])

    expect(issues).toHaveLength(1)
    expect(issues[0]?.level).toBe('warning')
    expect(issues[0]?.path).toBe('pack.words/codex/words.json')
    expect(issues[0]?.message).toContain('𐀁𐀔𐀀')
    expect(issues[0]?.message).toContain('reading in parentheses')
  })

  it('is deterministic: the same pack gives the same issues', () => {
    const pack = wordPack('Ugarit is 𐎜𐎂𐎗𐎚 and its name is 𐎜𐎂𐎗𐎚 (ugrt).')

    expect(findScriptReadingIssues([pack])).toEqual(findScriptReadingIssues([pack]))
    expect(findScriptReadingIssues([pack])).toHaveLength(1)
  })
})

describe('dialogue definition of done', () => {
  it('counts a destination landfall scene as reachable', async () => {
    const index = {
      dialogues: new Map([['dlg.test.arrival', { id: 'dlg.test.arrival', nodes: {} }]]),
      routes: new Map(),
      events: new Map([
        ['evt.test.arrival', { id: 'evt.test.arrival', scene: 'dlg.test.arrival' }],
      ]),
      destinations: new Map([['dest.test', { id: 'dest.test', onArrival: 'evt.test.arrival' }]]),
      byId: new Map(),
    } as unknown as ContentIndex

    await expect(findDialogueDodIssues(index)).resolves.toEqual([])
  })

  it('refuses a dialogue no scenario reaches and no baseline reasons', async () => {
    const index = {
      dialogues: new Map([['dlg.test.unscripted', { id: 'dlg.test.unscripted', nodes: {} }]]),
      byId: new Map(),
    } as unknown as ContentIndex
    const issues = await findDialogueDodIssues(index)
    expect(issues).toHaveLength(1)
    expect(issues[0]?.level).toBe('error')
    expect(issues[0]?.message).toContain(
      'dlg.test.unscripted: no scenario reaches this dialogue and no quality baseline gives a reason',
    )
  })
})
