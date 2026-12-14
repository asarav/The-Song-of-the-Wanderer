/**
 * The quality baseline.
 *
 * Coverage and copy warnings used to be invisible: ten accepted warnings and any number of
 * new ones looked the same. A finding now passes only when it is in the checked-in
 * baseline, keyed by tool, rule (or coverage area), entity, node and message. Every entry
 * carries a reason and a review date, and baselining is an explicit `--update --reason`
 * action rather than a side effect of running the report.
 *
 * Errors are never baselinable. Only warnings are.
 */

import { readFile, writeFile } from 'node:fs/promises'

export const BASELINE_PATH = 'content/quality-baseline.json'

/** How long an accepted exception may stand before it should be reviewed again. */
export const REVIEW_DAYS = 180

export interface FindingLike {
  level: 'error' | 'warning'
  /** Coverage calls this `area`; copy calls it `rule`. */
  rule: string
  entity: string
  node?: string | undefined
  message: string
}

export interface BaselineEntry {
  tool: string
  rule: string
  entity: string
  node?: string | undefined
  message: string
  reason: string
  reviewBy: string
}

export interface BaselineFile {
  version: 1
  entries: BaselineEntry[]
}

export interface BaselineResult<T> {
  accepted: T[]
  unexpected: T[]
  /** Accepted entries whose finding is gone; reported, never silently deleted. */
  stale: BaselineEntry[]
}

/**
 * A report fails on a new finding, and on a stale entry: an exception whose finding is gone
 * must be removed in the same change, or the baseline quietly stops describing the tree.
 */
export function baselineFails(result: { unexpected: unknown[]; stale: unknown[] }): boolean {
  return result.unexpected.length > 0 || result.stale.length > 0
}

export function findingKey(
  tool: string,
  finding: Pick<FindingLike, 'rule' | 'entity' | 'node' | 'message'>,
): string {
  return [tool, finding.rule, finding.entity, finding.node ?? '', finding.message].join('|')
}

export function isoDay(offsetDays = 0, from = new Date()): string {
  const day = new Date(from.getTime() + offsetDays * 24 * 60 * 60 * 1000)
  return day.toISOString().slice(0, 10)
}

export function emptyBaseline(): BaselineFile {
  return { version: 1, entries: [] }
}

export async function loadBaseline(path = BASELINE_PATH): Promise<BaselineFile> {
  try {
    const parsed = JSON.parse(await readFile(path, 'utf8')) as Partial<BaselineFile>
    return {
      version: 1,
      entries: Array.isArray(parsed.entries) ? parsed.entries : [],
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return emptyBaseline()
    throw error
  }
}

/**
 * Split findings into accepted, unexpected and stale. Only this tool's entries take part;
 * another tool's baseline is left alone.
 */
export function applyBaseline<T extends FindingLike>(
  tool: string,
  findings: readonly T[],
  baseline: BaselineFile,
): BaselineResult<T> {
  const entries = baseline.entries.filter((entry) => entry.tool === tool)
  const byKey = new Map<string, BaselineEntry>()
  for (const entry of entries) byKey.set(findingKey(tool, entry), entry)

  const seen = new Set<string>()
  const accepted: T[] = []
  const unexpected: T[] = []
  for (const finding of findings) {
    const key = findingKey(tool, finding)
    seen.add(key)
    if (byKey.has(key)) accepted.push(finding)
    else unexpected.push(finding)
  }

  const stale = entries.filter((entry) => !seen.has(findingKey(tool, entry)))
  return { accepted, unexpected, stale }
}

/**
 * Replace this tool's entries with the current warnings. An existing entry keeps its
 * reason; a new one takes the reason the caller supplied. Sorted so the diff reads.
 */
export function nextEntries(
  tool: string,
  findings: readonly FindingLike[],
  baseline: BaselineFile,
  reason: string,
): BaselineEntry[] {
  const existing = new Map<string, BaselineEntry>()
  for (const entry of baseline.entries) existing.set(findingKey(tool, entry), entry)

  const kept = baseline.entries.filter((entry) => entry.tool !== tool)
  const added: BaselineEntry[] = []
  for (const finding of findings) {
    if (finding.level !== 'warning') continue
    const key = findingKey(tool, finding)
    const previous = existing.get(key)
    added.push({
      tool,
      rule: finding.rule,
      entity: finding.entity,
      ...(finding.node ? { node: finding.node } : {}),
      message: finding.message,
      reason: previous?.reason ?? reason,
      reviewBy: previous?.reviewBy ?? isoDay(REVIEW_DAYS),
    })
  }

  const unique = new Map<string, BaselineEntry>()
  for (const entry of [...kept, ...added]) unique.set(findingKey(entry.tool, entry), entry)
  return [...unique.values()].sort((a, b) =>
    findingKey(a.tool, a).localeCompare(findingKey(b.tool, b)),
  )
}

export function renderBaseline(baseline: BaselineFile): string {
  return `${JSON.stringify({ version: 1, entries: baseline.entries }, null, 2)}\n`
}

export async function saveBaseline(baseline: BaselineFile, path = BASELINE_PATH): Promise<void> {
  await writeFile(path, renderBaseline(baseline))
}

/** `--reason "text"`, required by `--update`. */
export function reasonArgument(args: readonly string[]): string | undefined {
  const index = args.indexOf('--reason')
  if (index < 0) return undefined
  const value = args[index + 1]
  return value && !value.startsWith('--') ? value : undefined
}

/** The review date has passed; still accepted, but worth a look. */
export function expiredEntries(
  entries: readonly BaselineEntry[],
  today = isoDay(),
): BaselineEntry[] {
  return entries.filter((entry) => entry.reviewBy < today)
}
