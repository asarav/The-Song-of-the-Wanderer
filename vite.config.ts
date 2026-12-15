import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath, URL } from 'node:url'

import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vitest/config'

const CONTENT_ROOT = fileURLToPath(new URL('./src/content/packs', import.meta.url))

interface ContentPackFile {
  manifest: unknown
  files: { folder: string; file: string; data: unknown }[]
}

/**
 * The authored packs as one deterministic data asset. The browser used to receive every
 * JSON file inside the initial JavaScript bundle; at this size that was most of the
 * download. The app still validates the packs itself, so this is transport, not a second
 * source of truth. `src/store/content.ts` reads the same shape from the dev glob.
 */
async function readContentPacks(): Promise<ContentPackFile[]> {
  const packs: ContentPackFile[] = []
  const entries = (await readdir(CONTENT_ROOT, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('__'))
    .sort((a, b) => a.name.localeCompare(b.name))

  for (const entry of entries) {
    const root = join(CONTENT_ROOT, entry.name)
    const manifest = JSON.parse(await readFile(join(root, 'manifest.json'), 'utf8')) as unknown
    const files: ContentPackFile['files'] = []
    const folders = (await readdir(root, { withFileTypes: true }))
      .filter((folder) => folder.isDirectory())
      .sort((a, b) => a.name.localeCompare(b.name))

    for (const folder of folders) {
      const names = (await readdir(join(root, folder.name), { withFileTypes: true }))
        .filter((file) => file.isFile() && file.name.endsWith('.json'))
        .sort((a, b) => a.name.localeCompare(b.name))
      for (const file of names) {
        files.push({
          folder: folder.name,
          file: file.name,
          data: JSON.parse(await readFile(join(root, folder.name, file.name), 'utf8')),
        })
      }
    }

    packs.push({ manifest, files })
  }

  return packs
}

function contentIndexAsset(): Plugin {
  return {
    name: 'sotw-content-index-asset',
    apply: 'build',
    async generateBundle() {
      const packs = await readContentPacks()
      this.emitFile({
        type: 'asset',
        fileName: 'content-index.json',
        source: `${JSON.stringify(packs)}\n`,
      })
    },
  }
}

const alias = {
  '@engine': fileURLToPath(new URL('./src/engine', import.meta.url)),
  '@content': fileURLToPath(new URL('./src/content', import.meta.url)),
  '@ui': fileURLToPath(new URL('./src/ui', import.meta.url)),
  '@store': fileURLToPath(new URL('./src/store', import.meta.url)),
}

export default defineConfig({
  plugins: [react(), contentIndexAsset()],
  resolve: { alias },
  build: {
    // The content index is fetched at the top level of the store, so the entry waits for
    // it; top-level await is ES2022. The rest of the bundle is already this modern.
    target: 'es2022',
  },
  server: {
    port: 5173,
    host: '127.0.0.1',
    // Coverage reports are written into the tree while a playtest server is running. They
    // are output, not source: watching them reloaded the page mid-session and lost play.
    watch: { ignored: ['**/coverage/**'] },
  },
  test: {
    environment: 'node',
    // Every test file runs in its own worker and the content-heavy ones validate the whole
    // pack on their first test. With ~48 workers starting at once that cold load passes the
    // 5 s default on a busy machine (three suite tests flaked this way); 15 s leaves the
    // assertion failing promptly without failing the load.
    // Headroom for `pnpm check`, where the suite runs beside typecheck and lint. The
    // worker budget in tools/check.mjs removes the contention; this absorbs the rest.
    testTimeout: 30_000,
    // `beforeAll` loads the whole pack in several suites. The default 10 s hook timeout is
    // measured while three other gates compile and lint on the same machine, and it flaked
    // in `pnpm check` under that load even though the suite passed alone.
    hookTimeout: 60_000,
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'tools/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      // Only executable source counts. `src/engine/scenarios/*.json` and the pack data under
      // `src/engine` are authored content that a test never executes, so V8 reports every one
      // of their lines as missed; counting them made each new scenario lower the total floor
      // without a line of code losing its test. The per-module floors are unchanged.
      include: ['src/engine/**/*.ts'],
      // `json-summary` is what `pnpm coverage:floors` reads; without it a plain coverage run
      // would clean the file the floors generator needs.
      reporter: ['text', 'json-summary', 'html'],
      // Remapping 222 engine files is a queue of small jobs; the default (16) leaves the
      // remap phase waiting. 32 measured fastest (82.9 s against 94.5 s at 4); 64 oversubscribes.
      processingConcurrency: 32,
      /*
       * Floors are enforced per module by `coverage-floors.ts --check`, which `test:coverage`
       * runs right after the suite. Vitest's own threshold option is off because checking 127
       * per-file globs inside the coverage run cost about 16 s; the check reads the same
       * summary in under a second and names the file and metric that slipped.
       */
    },
  },
})
