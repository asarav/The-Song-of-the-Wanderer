/**
 * One index for the capture evidence.
 *
 * The three capture runners (`ui:capture`, `roads:capture`, `local:capture`) each record
 * the claim their images prove here, so `docs/STATUS.md` and the reaudit cite one file
 * rather than a folder. Entries merge by path: re-running a runner replaces its own claims
 * and leaves the other runners' claims alone.
 *
 * Images that a runner does not produce (the title, the market sheet and the place card,
 * which need a driven app session rather than the measure page) are listed in
 * `REVIEWED_BY_HAND` and included only while the file exists, so the index never claims an
 * image that is not there.
 */

import { access, mkdir, readFile, writeFile } from 'node:fs/promises'

import { format, resolveConfig } from 'prettier'

export interface CaptureClaim {
  /** Path relative to the repository root, as the runner writes it. */
  file: string
  /** What the image proves, in one sentence. */
  claim: string
  /** The surface the image shows. */
  surface: string
  /** Viewport width in CSS pixels, or null when the image is not width-specific. */
  width: number | null
  /** The runner that produced it, or `manual-review` for a hand-captured image. */
  run: string
}

const root = 'docs/playtests/plan-v12'
const indexPath = `${root}/capture-index.json`
const markdownPath = `${root}/capture-index.md`

const REVIEWED_BY_HAND: readonly CaptureClaim[] = [
  {
    file: `${root}/live-title-1280.png`,
    claim: 'The title screen renders its menu, new-journey form and actions.',
    surface: 'title',
    width: 1280,
    run: 'manual-review',
  },
  {
    file: `${root}/live-title-768.png`,
    claim: 'The title screen renders its menu, new-journey form and actions at the narrow width.',
    surface: 'title',
    width: 768,
    run: 'manual-review',
  },
  {
    file: `${root}/live-market-1280.png`,
    claim:
      "The market sheet, opened from the market building's card, renders its table and trade controls.",
    surface: 'market',
    width: 1280,
    run: 'manual-review',
  },
  {
    file: `${root}/live-market-768.png`,
    claim: 'The market sheet renders its table and trade controls at the narrow width.',
    surface: 'market',
    width: 768,
    run: 'manual-review',
  },
  {
    file: `${root}/live-placecard-1280.png`,
    claim: 'The place card, opened from the market mark, renders its reading and actions.',
    surface: 'place card',
    width: 1280,
    run: 'manual-review',
  },
  {
    file: `${root}/live-placecard-768.png`,
    claim: 'The place card renders its reading and actions at the narrow width.',
    surface: 'place card',
    width: 768,
    run: 'manual-review',
  },
  {
    file: `${root}/live-world-1280.png`,
    claim:
      'The world chart at rest draws unknown ground as a dotted fog grid with no region hatching, ' +
      'and one name for the place the traveller is in.',
    surface: 'map (world)',
    width: 1280,
    run: 'manual-review',
  },
  {
    file: `${root}/live-world-768.png`,
    claim: 'The world chart at rest draws its fog grid and single place name at the narrow width.',
    surface: 'map (world)',
    width: 768,
    run: 'manual-review',
  },
  {
    file: `${root}/live-roads-1280.png`,
    claim:
      'The roads sheet for the Byblos–Kadesh passage renders its own-pace run, scheduled passages ' +
      'and their book actions.',
    surface: 'roads',
    width: 1280,
    run: 'manual-review',
  },
  {
    file: `${root}/live-roads-768.png`,
    claim: 'The roads sheet renders its passage sections at the narrow width.',
    surface: 'roads',
    width: 768,
    run: 'manual-review',
  },
]

async function exists(path: string): Promise<boolean> {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

async function readIndex(): Promise<CaptureClaim[]> {
  try {
    const parsed = JSON.parse(await readFile(indexPath, 'utf8')) as { entries?: CaptureClaim[] }
    return Array.isArray(parsed.entries) ? parsed.entries : []
  } catch {
    return []
  }
}

/** Merge the given claims into the index and rewrite both the JSON and the Markdown table. */
export async function recordCaptures(entries: readonly CaptureClaim[]): Promise<string> {
  const merged = new Map<string, CaptureClaim>()
  for (const entry of await readIndex()) merged.set(entry.file, entry)
  for (const entry of entries) merged.set(entry.file, entry)
  for (const entry of REVIEWED_BY_HAND) {
    if (!merged.has(entry.file) && (await exists(entry.file))) merged.set(entry.file, entry)
  }
  const ordered = [...merged.values()].sort((left, right) => left.file.localeCompare(right.file))
  const generatedAt = new Date().toISOString()

  await mkdir(root, { recursive: true })
  await writeFile(
    indexPath,
    `${JSON.stringify({ generatedAt, entries: ordered }, null, 2)}\n`,
    'utf8',
  )

  const lines = [
    '# Capture index',
    '',
    'One entry per evidence image: what it shows and the claim it proves. Written by the',
    'capture runners (`pnpm ui:capture`, `pnpm roads:capture`, `pnpm local:capture`,',
    '`pnpm map:capture`); the title, market, place card, world chart and roads sheet are',
    'recorded as `manual-review` because they need a driven app session rather than the',
    'measure page.',
    '',
    `Generated: ${generatedAt} · ${ordered.length} images.`,
    '',
    '| Image | Surface | Width | Claim | Run |',
    '| --- | --- | --- | --- | --- |',
    ...ordered.map(
      (entry) =>
        `| \`${entry.file}\` | ${entry.surface} | ${entry.width ?? '-'} | ${entry.claim} | ${entry.run} |`,
    ),
    '',
  ]
  // The table is generated, and the repository formats its Markdown. Format it here so a
  // capture run leaves the tree `format:check` clean instead of dirtying the index.
  const markdown = `${lines.join('\n')}\n`
  const options = (await resolveConfig(markdownPath)) ?? {}
  await writeFile(
    markdownPath,
    await format(markdown, { ...options, filepath: markdownPath }),
    'utf8',
  )
  return indexPath
}
