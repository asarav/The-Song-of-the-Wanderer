/**
 * Content build: validate every pack, write one deterministic index, and report the
 * budget. This is the file the studio and offline review read; the game still loads the
 * packs itself, so the build never becomes a second source of truth.
 *
 * Usage: `pnpm content:build`
 */

import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { loadContent } from './simulate'

export const CONTENT_BUILD_DIR = join(process.cwd(), 'dist', 'content')

async function main(): Promise<void> {
  const started = performance.now()
  const index = await loadContent()

  const entities = [...index.byId.entries()]
    .map(([id, entry]) => ({
      id,
      folder: entry.folder,
      path: entry.path ?? null,
      entity: entry.entity,
    }))
    .sort((a, b) => a.id.localeCompare(b.id))

  const byFolder: Record<string, number> = {}
  for (const entity of entities) byFolder[entity.folder] = (byFolder[entity.folder] ?? 0) + 1

  const manifest = {
    generatedAt: new Date().toISOString(),
    packs: index.packs,
    contentVersions: index.contentVersions,
    counts: { entities: entities.length, byFolder },
    entities: entities.map(({ id, folder, path }) => ({ id, folder, path })),
  }

  await mkdir(CONTENT_BUILD_DIR, { recursive: true })
  await writeFile(join(CONTENT_BUILD_DIR, 'index.json'), `${JSON.stringify(manifest, null, 2)}\n`)
  await writeFile(
    join(CONTENT_BUILD_DIR, 'entities.json'),
    `${JSON.stringify(entities, null, 2)}\n`,
  )

  const elapsed = Math.round(performance.now() - started)
  process.stdout.write(
    `content:build - ${entities.length} entities in ${index.packs.length} packs, ${elapsed}ms\n`,
  )
  process.stdout.write(`content:build - wrote ${CONTENT_BUILD_DIR}\n`)
  if (elapsed > 10_000) {
    process.stderr.write('content:build: over the 10 second budget\n')
    process.exitCode = 1
  }
}

void main()
