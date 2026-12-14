/**
 * Loads the authored packs into a content index for the browser.
 *
 * Development and tests read the JSON files eagerly so an edit is seen on the next reload
 * and a content mistake shows up in the console exactly as `pnpm content:lint` reports it.
 * A production build writes one `content-index.json` asset instead; the entry waits for it
 * with top-level await, so the rest of the app still calls `loadContentIndex()`
 * synchronously. The same `buildContentIndex` validator runs in both paths.
 */

import {
  buildContentIndex,
  contentErrorCount,
  ENTITY_SCHEMAS,
  type ContentIndex,
  type EntityFolder,
  type RawEntityFile,
  type RawPack,
} from '@engine/content'

type ModuleMap = Record<string, unknown>

function isEntityFolder(value: string | undefined): value is EntityFolder {
  return value !== undefined && Object.hasOwn(ENTITY_SCHEMAS, value)
}

function loadBundledPacks(): RawPack[] {
  const modules = import.meta.glob('../content/packs/**/*.json', {
    eager: true,
    import: 'default',
  }) as ModuleMap
  const packs = new Map<string, { manifest: unknown | null; files: RawEntityFile[] }>()

  for (const [path, data] of Object.entries(modules)) {
    const relative = path.replace(/^\.\.\/content\/packs\//, '')
    const segments = relative.split('/')
    const packId = segments[0]
    if (!packId) continue

    const entry = packs.get(packId) ?? { manifest: null, files: [] }

    if (segments.length === 2 && segments[1] === 'manifest.json') {
      entry.manifest = data
    } else if (segments.length === 3 && isEntityFolder(segments[1]) && segments[2]) {
      entry.files.push({
        folder: segments[1],
        file: segments[2],
        data,
      })
    }

    packs.set(packId, entry)
  }

  return [...packs.values()].flatMap((entry) =>
    entry.manifest === null ? [] : [{ manifest: entry.manifest, files: entry.files }],
  )
}

/**
 * Fetch the built content index. Exported with an injectable fetcher so the failure path a
 * production build takes can be driven in a test instead of reasoned about.
 */
export async function fetchPacks(fetcher: typeof fetch = fetch): Promise<RawPack[]> {
  const response = await fetcher(`${import.meta.env.BASE_URL}content-index.json`, {
    cache: 'no-cache',
  })
  if (!response.ok) {
    throw new Error(`The content index could not be loaded (${response.status}).`)
  }
  return (await response.json()) as RawPack[]
}

/**
 * A build that cannot fetch its story must say so. A rejected fetch would otherwise end
 * module evaluation and leave the page blank, with no message a player could act on.
 */
let failure: string | null = null

const packs = import.meta.env.PROD
  ? await fetchPacks().catch((error: unknown) => {
      failure = error instanceof Error ? error.message : 'The content could not be loaded.'
      return [] as RawPack[]
    })
  : loadBundledPacks()
const built = buildContentIndex(packs)

if (import.meta.env.DEV && contentErrorCount(built.issues) > 0) {
  for (const issue of built.issues) {
    console.error(`content ${issue.level} ${issue.path}: ${issue.message}`)
  }
}

const cached = built.index

export function loadContentIndex(): ContentIndex {
  return cached
}

/** Why the packs did not load, or null when they did. Read once at startup. */
export function contentFailure(): string | null {
  return failure
}
