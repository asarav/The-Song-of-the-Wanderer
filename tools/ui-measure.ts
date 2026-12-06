/**
 * Live viewport measurement for the layout budgets.
 *
 * Starts the real Vite app, opens the deterministic `/measure.html` entry in a headless
 * system browser, renders each of the fifteen gameplay screens at 1280 and 768, and
 * returns `scrollHeight / innerHeight` measured in that run. No hand-recorded height is
 * trusted: `ui:check` and `preflight:m9` compare these numbers with the ceilings in
 * `content/ui-budgets.json`.
 *
 * A missing browser, a page that never becomes ready, or a screen that produces no
 * number is a failed measurement, not a skipped one.
 *
 * `ui:check` also reads the card under the map for chosen places through the same
 * browser, so a card check never depends on a pointer landing on a mark.
 *
 * Usage: `pnpm ui:measure [--json]`
 */

import { spawn, type ChildProcess } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { createServer, type ViteDevServer } from 'vite'

export const MEASURE_SCREENS = [
  'destination',
  'market',
  'cargo',
  'map',
  'routes',
  'journey',
  'characters',
  'status',
  'factions',
  'languages',
  'journal',
  'codex',
  'settings',
  'place',
  'scene',
] as const

export const MEASURE_VIEWPORTS = ['1280', '768'] as const
export const MEASURE_HEIGHT = 900

export type ScreenMeasurement = Record<string, number>
export type LiveMeasurements = Record<string, ScreenMeasurement>

const BROWSERS = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter((path): path is string => Boolean(path))

function browserPath(): string {
  const found = BROWSERS.find((path) => existsSync(path))
  if (!found) {
    throw new Error(
      'ui:measure found no Chrome or Edge. Set CHROME_PATH to a Chromium browser executable.',
    )
  }
  return found
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

class Cdp {
  private readonly socket: WebSocket
  private sequence = 0
  private readonly pending = new Map<
    number,
    { resolve: (value: unknown) => void; reject: (error: Error) => void }
  >()

  constructor(url: string) {
    this.socket = new WebSocket(url)
    this.socket.addEventListener('message', (event) => {
      const message = JSON.parse(String(event.data)) as {
        id?: number
        result?: unknown
        error?: { message?: string }
      }
      if (typeof message.id !== 'number') return
      const waiter = this.pending.get(message.id)
      if (!waiter) return
      this.pending.delete(message.id)
      if (message.error) waiter.reject(new Error(message.error.message ?? 'CDP failure'))
      else waiter.resolve(message.result)
    })
  }

  async open(): Promise<void> {
    if (this.socket.readyState === WebSocket.OPEN) return
    await new Promise<void>((resolve, reject) => {
      this.socket.addEventListener('open', () => resolve(), { once: true })
      this.socket.addEventListener('error', () => reject(new Error('CDP socket failed')), {
        once: true,
      })
    })
  }

  send<T = unknown>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const id = (this.sequence += 1)
      this.pending.set(id, { resolve: resolve as (value: unknown) => void, reject })
      this.socket.send(JSON.stringify({ id, method, params }))
    })
  }

  async evaluate<T = unknown>(expression: string): Promise<T> {
    const result = await this.send<{
      result?: { value?: T }
      exceptionDetails?: { text?: string }
    }>('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    })
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.text ?? 'page evaluation failed')
    }
    return result.result?.value as T
  }

  close(): void {
    this.socket.close()
  }
}

async function waitForFile(path: string): Promise<string> {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      return await readFile(path, 'utf8')
    } catch {
      await sleep(100)
    }
  }
  throw new Error(`browser did not write ${path}`)
}

async function pageTarget(port: number): Promise<string> {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/list`)
      const targets = (await response.json()) as {
        type: string
        webSocketDebuggerUrl?: string
      }[]
      const page = targets.find((target) => target.type === 'page' && target.webSocketDebuggerUrl)
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl
    } catch {
      // The endpoint is not up yet.
    }
    await sleep(100)
  }
  throw new Error('browser exposed no page target')
}

/**
 * Start the real app and a headless browser once, then hand both to `run`. The
 * measurement and the card check share one run, so neither trusts a static page.
 */
async function withBrowser<T>(
  run: (cdp: Cdp, base: string) => Promise<T>,
): Promise<T> {
  const server: ViteDevServer = await createServer({
    server: { host: '127.0.0.1', port: 0, strictPort: false },
    logLevel: 'error',
  })
  let browser: ChildProcess | undefined
  let profile: string | undefined
  let cdp: Cdp | undefined

  try {
    await server.listen()
    const address = server.httpServer?.address()
    if (!address || typeof address === 'string') throw new Error('Vite exposed no TCP port')
    const base = `http://127.0.0.1:${address.port}`

    profile = await mkdtemp(join(tmpdir(), 'sotw-measure-'))
    browser = spawn(
      browserPath(),
      [
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-extensions',
        '--disable-background-networking',
        '--remote-debugging-port=0',
        `--user-data-dir=${profile}`,
        'about:blank',
      ],
      { stdio: 'ignore', windowsHide: true },
    )
    const active = (await waitForFile(join(profile, 'DevToolsActivePort'))).split(/\r?\n/)
    const port = Number(active[0])
    if (!Number.isInteger(port) || port <= 0) throw new Error('browser wrote no debugging port')
    cdp = new Cdp(await pageTarget(port))
    await cdp.open()
    await cdp.send('Page.enable')
    await cdp.send('Runtime.enable')

    return await run(cdp, base)
  } finally {
    cdp?.close()
    browser?.kill()
    await server.close()
    if (profile) await rm(profile, { recursive: true, force: true }).catch(() => undefined)
  }
}

async function measureScreen(
  cdp: Cdp,
  base: string,
  screen: string,
  width: number,
): Promise<number> {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height: MEASURE_HEIGHT,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await cdp.send('Page.navigate', {
    url: `${base}/measure.html?screen=${encodeURIComponent(screen)}&run=${Date.now()}`,
  })

  for (let attempt = 0; attempt < 200; attempt += 1) {
    const ready = await cdp.evaluate<boolean>(
      `location.search.includes(${JSON.stringify(`screen=${screen}`)}) && window.__measureReady === true`,
    )
    if (ready) break
    if (attempt === 199) throw new Error(`screen ${screen} at ${width} never became ready`)
    await sleep(50)
  }

  const measured = await cdp.evaluate<{ scroll: number; viewport: number }>(
    `(() => {
      const root = document.documentElement;
      const body = document.body;
      return {
        scroll: Math.max(root.scrollHeight, body ? body.scrollHeight : 0),
        viewport: window.innerHeight,
      };
    })()`,
  )
  if (!Number.isFinite(measured.scroll) || !Number.isFinite(measured.viewport) || measured.viewport <= 0) {
    throw new Error(`screen ${screen} at ${width} produced no height`)
  }
  return Math.round((measured.scroll / measured.viewport) * 100000) / 100000
}

/** Render and measure every gameplay screen at both widths in one browser run. */
export async function measureScreens(): Promise<LiveMeasurements> {
  return withBrowser(async (cdp, base) => {
    const measurements: LiveMeasurements = {}
    for (const screen of MEASURE_SCREENS) {
      const row: ScreenMeasurement = {}
      for (const width of MEASURE_VIEWPORTS) {
        row[width] = await measureScreen(cdp, base, screen, Number(width))
      }
      measurements[screen] = row
    }
    return measurements
  })
}

/**
 * The card under the sketch, read for each requested place on the deterministic
 * measure page. The place is chosen through the store seam, so a card check never
 * depends on a pointer landing on a mark.
 */
export async function mapCardTexts(
  places: readonly string[],
): Promise<Record<string, string>> {
  return withBrowser(async (cdp, base) => {
    const cards: Record<string, string> = {}
    for (const place of places) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 1280,
        height: MEASURE_HEIGHT,
        deviceScaleFactor: 1,
        mobile: false,
      })
      await cdp.send('Page.navigate', {
        url: `${base}/measure.html?screen=map&place=${encodeURIComponent(place)}&run=${Date.now()}`,
      })

      for (let attempt = 0; attempt < 200; attempt += 1) {
        const ready = await cdp.evaluate<boolean>(
          `window.__measureReady === true && Boolean(document.querySelector('.map-card'))`,
        )
        if (ready) break
        if (attempt === 199) throw new Error(`the map card for ${place} never rendered`)
        await sleep(50)
      }

      const text = await cdp.evaluate<string>(
        `(() => {
          const card = document.querySelector('.map-card');
          return card ? card.innerText.replace(/\\s+/g, ' ') : '';
        })()`,
      )
      cards[place] = text
    }
    return cards
  })
}

async function main(): Promise<void> {
  const measurements = await measureScreens()
  if (process.argv.includes('--json')) {
    process.stdout.write(`${JSON.stringify(measurements, null, 2)}\n`)
    return
  }
  for (const [screen, row] of Object.entries(measurements)) {
    process.stdout.write(`${screen.padEnd(14)} 1280 ${row['1280']}  768 ${row['768']}\n`)
  }
  process.stdout.write(
    `ui:measure - ${MEASURE_SCREENS.length} screens at ${MEASURE_VIEWPORTS.join('/')} in one browser run\n`,
  )
}

if (process.argv[1]?.endsWith('ui-measure.ts')) {
  await main()
}
