/**
 * Export the authored content and save schemas as JSON Schema.
 *
 * The Zod schemas are the machine truth; this derives a checked-in document from them so
 * another tool (an editor, a generator, a reviewer) can answer "what shape is a dialogue?"
 * without reading TypeScript, and so schema drift becomes a failing gate instead of a
 * surprise.
 *
 * Every schema is converted inside one combined root so Zod can hoist the definitions the
 * schemas share (conditions, effects, provenance, envelopes) into a single `$defs` table.
 * The 29 top-level schemas are moved into that same table and referenced by `$ref`; without
 * that step each schema body would still be inlined once in `schemas`, duplicating every
 * nested definition per entry and growing the file past 1 MB.
 *
 * Usage: `pnpm schema:export` (write) or `pnpm schema:check` (compare, exit 1 on drift)
 */

import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { z } from 'zod'

import * as content from '../src/engine/content'
import * as state from '../src/engine/state'

const OUT = 'docs/design/schema.json'

/** The shapes a content author or tool actually needs, not every internal helper. */
const CONTENT = [
  'CultureSchema',
  'LanguageSchema',
  'FactionSchema',
  'RegionSchema',
  'EraSchema',
  'SeasonSchema',
  'ObservanceSchema',
  'AstronomicalEventSchema',
  'RegionPhaseSchema',
  'FactSchema',
  'RumorSchema',
  'DestinationSchema',
  'RouteSchema',
  'GoodSchema',
  'ObjectSchema',
  'CurrencySchema',
  'RegionalEconomySchema',
  'ContractSchema',
  'AfflictionSchema',
  'CharacterSchema',
  'FamilySchema',
  'EventSchema',
  'AmbientObservationSchema',
  'DialogueSchema',
  'JournalSchema',
  'CodexSchema',
  'ArcSchema',
  'ManifestSchema',
] as const

const STATE = ['GameStateSchema'] as const

type SchemaModule = Record<string, unknown>
type JsonObject = Record<string, unknown>

/** JSON Pointer escaping for a `$defs` key (`~` and `/` are the only escapes). */
function pointer(key: string): string {
  return key.replaceAll('~', '~0').replaceAll('/', '~1')
}

function collect(
  module: SchemaModule,
  names: readonly string[],
  prefix: string,
): Record<string, z.ZodType> {
  const schemas: Record<string, z.ZodType> = {}
  for (const name of names) {
    const value = module[name]
    if (!(value instanceof z.ZodType)) {
      throw new Error(`${prefix}.${name} is not exported as a Zod schema`)
    }
    schemas[`${prefix}.${name}`] = value
  }
  return schemas
}

export interface SchemaDocument extends JsonObject {
  $schema: string
  title: string
  note: string
  schemas: Record<string, { $ref: string }>
  $defs: Record<string, unknown>
}

/**
 * Build the document.
 *
 * `reused: 'ref'` makes Zod emit every definition used more than once into the root
 * `$defs`. Each named schema still appears once inline under `properties`, so it is moved
 * into `$defs` as well; the public `schemas` map is then nothing but `$ref` pointers into
 * the one shared table. There is no per-schema `$defs` and no duplicated definition.
 */
export function buildSchemaDocument(): SchemaDocument {
  const shape: Record<string, z.ZodType> = {
    ...collect(content as unknown as SchemaModule, CONTENT, 'content'),
    ...collect(state as unknown as SchemaModule, STATE, 'state'),
  }
  if (Object.keys(shape).length !== CONTENT.length + STATE.length) {
    throw new Error('schema names collide between the content and state modules')
  }

  const root = z.object(shape)
  const generated = z.toJSONSchema(root, {
    io: 'input',
    unrepresentable: 'any',
    reused: 'ref',
  }) as {
    properties?: Record<string, unknown>
    $defs?: Record<string, unknown>
  }

  const properties = generated.properties ?? {}
  const names = Object.keys(shape)
  if (Object.keys(properties).length !== names.length) {
    throw new Error('Zod did not emit every named schema as a root property')
  }

  const defs: Record<string, unknown> = { ...(generated.$defs ?? {}) }
  const schemas: Record<string, { $ref: string }> = {}
  for (const name of names) {
    const body = properties[name]
    if (body === undefined) throw new Error(`Zod emitted no schema for ${name}`)
    if (defs[name] !== undefined) {
      throw new Error(`schema ${name} collides with a shared $defs entry of the same name`)
    }
    defs[name] = body
    schemas[name] = { $ref: `#/$defs/${pointer(name)}` }
  }

  return {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'The Song of the Wanderer content and save schemas',
    note: 'Generated from the Zod schemas by `pnpm schema:export`. Every schema is a $ref into the shared $defs table. Do not edit by hand.',
    schemas,
    $defs: defs,
  }
}

export function renderSchemaDocument(): string {
  return `${JSON.stringify(buildSchemaDocument(), null, 2)}\n`
}

async function main(): Promise<void> {
  const text = renderSchemaDocument()
  if (process.argv.includes('--check')) {
    let actual = ''
    try {
      actual = await readFile(OUT, 'utf8')
    } catch {
      // Reported below as drift.
    }
    if (actual !== text) {
      process.stdout.write(`schema:check ${OUT} is stale; run pnpm schema:export\n`)
      process.exitCode = 1
      return
    }
    process.stdout.write(`schema:check - ${OUT} matches the Zod schemas\n`)
    return
  }

  await writeFile(OUT, text)
  process.stdout.write(
    `schema:export - wrote ${OUT} (${(Buffer.byteLength(text) / 1024).toFixed(1)} KiB)\n`,
  )
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  await main()
}
