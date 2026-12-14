/**
 * Fixture-only scaffolds for the M8 authoring generators.
 *
 * Every output is valid against the same schemas as shipped content and carries
 * `fictional` provenance and a `fixture` tag. It is written under `src/content/fixtures`
 * (or `src/engine/fixtures/scenarios`), never into a pack manifest and never onto a
 * player route. Promoting a fixture is a deliberate copy plus real provenance, not a
 * side effect of running a generator.
 *
 * Usage:
 *   pnpm new:region region.fixture.example --write
 *   pnpm new:object obj.fixture.tablet --write
 *   pnpm new:route route.fixture.example --write
 *   pnpm new:scenario scenario.fixture.example --write
 */

import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  ArcSchema,
  CharacterSchema,
  DestinationSchema,
  EventSchema,
  ManifestSchema,
  ObjectSchema,
  RegionSchema,
  RouteSchema,
  type EntityFolder,
} from '../src/engine/content'

export const NEW_KINDS = [
  'pack',
  'region',
  'destination',
  'character',
  'arc',
  'event',
  'object',
  'route',
  'scenario',
] as const
export type NewKind = (typeof NEW_KINDS)[number]

const FIXTURE_PACK = 'pack.fixture'
const NOTE =
  'Generated fixture scaffold. Not canon; do not add it to a shipped manifest or a player route.'

const provenance = {
  confidence: 'fictional' as const,
  sources: [],
  notes: NOTE,
}

const envelope = {
  pack: FIXTURE_PACK,
  contentVersion: 1,
  tags: ['fixture'],
  provenance,
}

const FOLDERS: Partial<Record<NewKind, EntityFolder>> = {
  region: 'regions',
  destination: 'destinations',
  character: 'characters',
  arc: 'arcs',
  event: 'events',
  object: 'objects',
  route: 'routes',
}

function slug(id: string): string {
  return id.split('.').filter(Boolean).at(-1) ?? id
}

function assertId(kind: NewKind, id: string): void {
  if (!/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(id)) {
    throw new Error(`${kind}: "${id}" is not a lower-case dotted id`)
  }
  if (
    kind !== 'pack' &&
    kind !== 'scenario' &&
    !id.startsWith(kind === 'object' ? 'obj.' : `${kind}.`)
  ) {
    throw new Error(`${kind}: a fixture id must start with "${kind === 'object' ? 'obj' : kind}."`)
  }
}

export function fixturePath(kind: NewKind, id: string, root = process.cwd()): string {
  if (kind === 'pack')
    return join(root, 'src', 'content', 'fixtures', 'packs', slug(id), 'manifest.json')
  if (kind === 'scenario') {
    return join(root, 'src', 'engine', 'fixtures', 'scenarios', `${slug(id)}.json`)
  }
  return join(root, 'src', 'content', 'fixtures', FOLDERS[kind] ?? kind, `${slug(id)}.json`)
}

export function fixtureScaffold(kind: NewKind, id: string): Record<string, unknown> {
  assertId(kind, id)
  switch (kind) {
    case 'pack':
      return {
        id: id.startsWith('pack.') ? id : `pack.fixture.${slug(id)}`,
        contentVersion: 1,
        requires: [],
        entities: {},
      }
    case 'region':
      return {
        ...envelope,
        id,
        name: `Fixture region ${slug(id)}`,
        cultures: [],
        languages: [],
        destinations: [],
        routes: [],
      }
    case 'destination':
      return {
        ...envelope,
        id,
        name: `Fixture place ${slug(id)}`,
        kind: 'camp',
        size: 'small',
        region: 'region.levant',
        waterAccess: { kind: 'dry', note: 'A fixture camp with no public water.' },
        intro: 'A fixture camp. It exists only to exercise the schema.',
        cast: [],
        places: [],
        market: { priceModifier: 1, goods: [] },
        routes: [],
      }
    case 'character':
      return {
        ...envelope,
        id,
        name: `Fixture character ${slug(id)}`,
        languages: ['lang.akkadian'],
        home: 'dest.ugarit',
        tier: 'local',
        roles: ['fixture'],
      }
    case 'arc':
      return {
        ...envelope,
        id,
        owner: 'char.ugarit.amnit',
        title: `Fixture arc ${slug(id)}`,
        premise: 'A fixture premise.',
        stakes: 'A fixture stake.',
        beats: [
          {
            id: 'open',
            scene: 'dlg.ugarit.yada.lesson',
            next: 'close',
          },
          {
            id: 'close',
            scene: 'dlg.ugarit.yada.lesson',
          },
        ],
        resolutionStates: [{ id: 'resolved', beat: 'close', text: 'The fixture resolves.' }],
        failureStates: [{ id: 'failed', beat: 'close', text: 'The fixture fails.' }],
      }
    case 'event':
      return {
        ...envelope,
        id,
        kind: 'storylet',
        title: `Fixture event ${slug(id)}`,
        description: 'A fixture event used to exercise the schema.',
        conditions: { all: [] },
        priority: 10,
        major: false,
        cooldownDays: 7,
        pool: 'market',
        effects: [],
      }
    case 'object':
      return {
        ...envelope,
        id,
        name: `Fixture object ${slug(id)}`,
        description: 'A fixture object with no placement in shipped content.',
        kind: 'token',
        location: 'dest.ugarit',
        condition: 'sound',
      }
    case 'route':
      return {
        ...envelope,
        id,
        name: `Fixture route ${slug(id)}`,
        kind: 'road',
        from: 'dest.ugarit',
        to: 'dest.cyprus',
        modes: [
          {
            id: 'mode.fixture',
            name: 'Fixture walk',
            days: 2,
            baseCost: 1,
            capacity: 4,
            description: 'A fixture mode that is not on any shipped road.',
          },
        ],
        encounters: [],
        encountersPerJourney: { min: 0, max: 0 },
      }
    case 'scenario':
      return {
        id: id.startsWith('scenario.') ? id : `scenario.fixture.${slug(id)}`,
        seed: `fixture-${slug(id)}`,
        newGame: false,
        start: {
          date: '1230-01-01',
          location: 'dest.ugarit',
          money: 40,
          capacity: 20,
          knownRoutes: [],
          knownDestinations: ['dest.ugarit'],
        },
        commands: [{ type: 'advanceTime', days: 1 }],
        assert: [{ target: 'state', path: 'calendar.day', equals: 1 }],
      }
    default: {
      const exhaustive: never = kind
      return exhaustive
    }
  }
}

export function validateFixture(kind: NewKind, data: unknown): string[] {
  if (kind === 'scenario') {
    const value = data as { id?: unknown; commands?: unknown }
    const problems: string[] = []
    if (typeof value.id !== 'string') problems.push('id is required')
    if (!Array.isArray(value.commands)) problems.push('commands must be an array')
    return problems
  }
  if (kind === 'pack') {
    const parsed = ManifestSchema.safeParse(data)
    return parsed.success
      ? []
      : parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`)
  }
  const schema =
    kind === 'region'
      ? RegionSchema
      : kind === 'destination'
        ? DestinationSchema
        : kind === 'character'
          ? CharacterSchema
          : kind === 'arc'
            ? ArcSchema
            : kind === 'event'
              ? EventSchema
              : kind === 'object'
                ? ObjectSchema
                : RouteSchema
  const parsed = schema.safeParse(data)
  return parsed.success
    ? []
    : parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`)
}

export interface FixtureWrite {
  path: string
  wrote: boolean
  data: Record<string, unknown>
}

export async function writeFixture(
  kind: NewKind,
  id: string,
  options: { root?: string; write?: boolean } = {},
): Promise<FixtureWrite> {
  const data = fixtureScaffold(kind, id)
  const problems = validateFixture(kind, data)
  if (problems.length > 0) throw new Error(`${kind} fixture is invalid:\n${problems.join('\n')}`)
  const path = fixturePath(kind, id, options.root)
  if (!options.write) return { path, wrote: false, data }
  if (existsSync(path)) throw new Error(`${path} already exists; refusing to overwrite`)
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, `${JSON.stringify(data, null, 2)}\n`)
  return { path, wrote: true, data }
}

async function main(): Promise<void> {
  const args = process.argv.slice(2).filter((arg) => arg !== '--')
  const kind = args[0] as NewKind | undefined
  const id = args[1]
  const write = args.includes('--write')
  const json = args.includes('--json')
  if (!kind || !NEW_KINDS.includes(kind) || !id) {
    throw new Error(`usage: pnpm new:<${NEW_KINDS.join('|')}> <id> [--write]`)
  }
  const result = await writeFixture(kind, id, { write })
  process.stdout.write(
    json
      ? `${JSON.stringify({ kind, id, ...result }, null, 2)}\n`
      : `new:${kind} - ${result.wrote ? 'wrote' : 'dry run'} ${result.path}\n` +
          (result.wrote
            ? ''
            : 'Add --write to create this fixture. It is never added to a shipped pack.\n'),
  )
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  main().catch((error: unknown) => {
    process.stderr.write(`new: ${(error as Error).message}\n`)
    process.exitCode = 1
  })
}
