/**
 * All-content browser layout tour for Act I.
 *
 * Renders every dialogue node in the slice pack in the real app at 360x640, 390x844,
 * 768x640 and 1280x800. Each beat is checked for picture/text overlap, horizontal
 * overflow at rest and focus, clipped or unreachable prose and choices, bounded picture
 * height, fetched plates, and readable contrast. The tour runs inside the same Vite +
 * headless browser harness as `ui:measure`, so it measures what a player sees.
 *
 * Usage: `pnpm ui:tour [--json]`
 */

import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { withBrowser, type Cdp } from './ui-measure'

export const TOUR_VIEWPORTS: readonly { width: number; height: number }[] = [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 640 },
  { width: 1280, height: 800 },
]

export interface TourNode {
  dialogue: string
  node: string
}

export interface TourFailure {
  viewport: string
  dialogue: string
  node: string
  errors: string[]
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

export async function loadTourNodes(): Promise<TourNode[]> {
  const dir = 'src/content/packs/slice/dialogues'
  const nodes: TourNode[] = []
  for (const file of await readdir(dir)) {
    if (!file.endsWith('.json')) continue
    const doc = JSON.parse(await readFile(join(dir, file), 'utf8')) as {
      id?: string
      nodes?: Record<string, unknown>
    }
    if (!doc.id || !doc.nodes) continue
    for (const node of Object.keys(doc.nodes).sort()) nodes.push({ dialogue: doc.id, node })
  }
  return nodes
}

async function openTourPage(cdp: Cdp, base: string): Promise<void> {
  await cdp.send('Page.navigate', { url: `${base}/measure.html?screen=scene&run=${Date.now()}` })
  for (let attempt = 0; attempt < 240; attempt += 1) {
    if (await cdp.evaluate<boolean>('window.__measureReady === true')) return
    await sleep(25)
  }
  throw new Error('the layout tour page never became ready')
}

async function auditViewport(
  cdp: Cdp,
  viewport: { width: number; height: number },
  nodes: readonly TourNode[],
): Promise<TourFailure[]> {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: 1,
    mobile: false,
  })
  const payload = JSON.stringify(nodes)
  return cdp.evaluate<TourFailure[]>(
    `(async () => {
      const nodes = ${payload};
      const failures = [];
      const label = '${viewport.width}x${viewport.height}';
      for (const entry of nodes) {
        await window.__measureDialogueNode(entry.dialogue, entry.node);
        const errors = window.__measureSceneAudit();
        if (errors.length > 0) failures.push({ viewport: label, ...entry, errors });
        if (failures.length >= 40) break;
      }
      return failures;
    })()`,
  )
}

export async function tourActOneLayout(nodes?: readonly TourNode[]): Promise<TourFailure[]> {
  const all = nodes ?? (await loadTourNodes())
  return withBrowser(async (cdp, base) => {
    await openTourPage(cdp, base)
    const failures: TourFailure[] = []
    for (const viewport of TOUR_VIEWPORTS) {
      failures.push(...(await auditViewport(cdp, viewport, all)))
      if (failures.length >= 40) break
    }
    return failures
  })
}

async function main(): Promise<void> {
  const nodes = await loadTourNodes()
  const failures = await tourActOneLayout(nodes)
  if (process.argv.includes('--json')) {
    process.stdout.write(`${JSON.stringify({ nodes: nodes.length, failures }, null, 2)}\n`)
  } else {
    for (const failure of failures) {
      process.stdout.write(
        `ui:tour ${failure.viewport} ${failure.dialogue}/${failure.node}: ${failure.errors.join('; ')}\n`,
      )
    }
    process.stdout.write(
      `ui:tour - ${nodes.length} dialogue nodes at ${TOUR_VIEWPORTS.map((v) => `${v.width}x${v.height}`).join(', ')}, ${failures.length} failing beats\n`,
    )
  }
  if (failures.length > 0) process.exitCode = 1
}

if (process.argv[1]?.endsWith('ui-tour.ts')) {
  await main()
}
