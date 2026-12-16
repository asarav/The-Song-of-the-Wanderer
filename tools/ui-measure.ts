/**
 * Live viewport measurement for the layout budgets.
 *
 * Starts the real Vite app, opens the deterministic `/measure.html` entry in a headless
 * system browser, renders each measured gameplay screen at 1280 and 768, and
 * returns `scrollHeight / innerHeight` measured in that run. The Roads sheet is the one
 * modal surface: it returns its panel's content/visible fit ratio, so internal scrolling
 * or clipping fails instead of disappearing into the fixed page. No hand-recorded height
 * is trusted: `ui:check` and `preflight:m9` compare these numbers with the ceilings in
 * `content/ui-budgets.json`.
 *
 * A missing browser, a page that never becomes ready, or a screen that produces no
 * number is a failed measurement, not a skipped one.
 *
 * `ui:check` also reads the chart reading for chosen places through the same browser,
 * so a reading check never depends on a pointer landing on a mark.
 *
 * Usage: `pnpm ui:measure [--json]`
 */

import { spawn, type ChildProcess } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { createServer, type ViteDevServer } from 'vite'

import { MEASURE_HEIGHT, MEASURE_SCREENS, MEASURE_VIEWPORTS } from '../src/ui/measureScreens'

export { MEASURE_HEIGHT, MEASURE_SCREENS, MEASURE_VIEWPORTS }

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

export class Cdp {
  private readonly socket: WebSocket
  private sequence = 0
  private readonly pending = new Map<
    number,
    { resolve: (value: unknown) => void; reject: (error: Error) => void }
  >()
  private readonly listeners = new Map<string, Set<(params: unknown) => void>>()

  constructor(url: string) {
    this.socket = new WebSocket(url)
    this.socket.addEventListener('message', (event) => {
      const message = JSON.parse(String(event.data)) as {
        id?: number
        method?: string
        params?: unknown
        result?: unknown
        error?: { message?: string }
      }
      if (typeof message.id === 'number') {
        const waiter = this.pending.get(message.id)
        if (!waiter) return
        this.pending.delete(message.id)
        if (message.error) waiter.reject(new Error(message.error.message ?? 'CDP failure'))
        else waiter.resolve(message.result)
        return
      }
      if (typeof message.method !== 'string') return
      for (const listener of this.listeners.get(message.method) ?? []) {
        listener(message.params)
      }
    })
  }

  /** Subscribe to a CDP event; returns an unsubscribe function. */
  on<T>(method: string, listener: (params: T) => void): () => void {
    const listeners = this.listeners.get(method) ?? new Set<(params: unknown) => void>()
    const wrapped = (params: unknown): void => listener(params as T)
    listeners.add(wrapped)
    this.listeners.set(method, listeners)
    return () => listeners.delete(wrapped)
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
      exceptionDetails?: { text?: string; exception?: { description?: string } }
    }>('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    })
    if (result.exceptionDetails) {
      throw new Error(
        result.exceptionDetails.exception?.description ??
          result.exceptionDetails.text ??
          'page evaluation failed',
      )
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
export async function withBrowser<T>(run: (cdp: Cdp, base: string) => Promise<T>): Promise<T> {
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
        // The checks render the real app, and its audio layer would otherwise be audible
        // on the machine running them. Nothing here listens; silence is the correct output.
        '--mute-audio',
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

/** Load the deterministic measure page once; later screens are store updates, not reloads. */
async function openMeasurePage(cdp: Cdp, base: string): Promise<void> {
  await cdp.send('Page.navigate', {
    url: `${base}/measure.html?screen=map&run=${Date.now()}`,
  })
  for (let attempt = 0; attempt < 200; attempt += 1) {
    if (await cdp.evaluate<boolean>('window.__measureReady === true')) return
    await sleep(25)
  }
  throw new Error('the measure page never became ready')
}

async function setViewport(cdp: Cdp, width: number): Promise<void> {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height: MEASURE_HEIGHT,
    deviceScaleFactor: 1,
    mobile: false,
  })
}

async function measureScreen(cdp: Cdp, screen: string, width: number): Promise<number> {
  await setViewport(cdp, width)
  await cdp.evaluate<void>(
    `window.__measureScreen?.(${JSON.stringify(screen)}).then(() => {
      if (window.__measureReady !== true) throw new Error('screen did not signal ready')
    })`,
  )

  if (screen === 'journal') {
    // Journal is the one measured screen with an opening rule: it must be showing the
    // populated Threads master-detail view, not the empty Entries fallback. Without this
    // assertion the height gate could pass while measuring a different screen.
    const journal = await cdp.evaluate<{ tab: string; detail: boolean }>(
      `(() => {
        const tab = document.querySelector('[role="tab"][aria-selected="true"]');
        return {
          tab: tab ? (tab.getAttribute('aria-label') ?? '') : '',
          detail: Boolean(document.querySelector('[data-thread-detail]')),
        };
      })()`,
    )
    if (!journal.tab.startsWith('Threads,') || !journal.detail) {
      throw new Error('the Journal measure did not render the populated Threads view')
    }
  }

  if (screen === 'roads') {
    // The Roads sheet is a modal. Page scroll cannot see its overflow because the page
    // is fixed and the panel itself scrolls, so measure the panel's fit: content height
    // over visible height, and content width over visible width. A value above 1 means
    // the own-pace list or the scheduled section is clipped or scrolling inside the
    // panel. The budget below is therefore 1 at both widths.
    const sheet = await cdp.evaluate<{
      scroll: number
      client: number
      scrollWidth: number
      clientWidth: number
      listFit: number
      ownModes: number
      hasCaravan: boolean
    }>(
      `(() => {
        const panel = document.querySelector('.dialog-panel');
        const sheet = document.querySelector('.route-panel');
        if (!(panel instanceof HTMLElement) || !(sheet instanceof HTMLElement)) return null;
        let listFit = 1;
        for (const list of sheet.querySelectorAll('.route-mode-list, .route-service-block, .service-card')) {
          if (!(list instanceof HTMLElement) || list.clientHeight <= 0 || list.clientWidth <= 0) continue;
          listFit = Math.max(
            listFit,
            list.scrollHeight / list.clientHeight,
            list.scrollWidth / list.clientWidth,
          );
        }
        return {
          scroll: panel.scrollHeight,
          client: panel.clientHeight,
          scrollWidth: panel.scrollWidth,
          clientWidth: panel.clientWidth,
          listFit,
          ownModes: sheet.querySelectorAll('.route-mode-list .route-mode').length,
          hasCaravan: sheet.querySelector('.service-card[data-service="service.byblos.caravan"]') !== null,
        };
      })()`,
    )
    if (!sheet || sheet.client <= 0 || sheet.clientWidth <= 0) {
      throw new Error(`screen roads at ${width} produced no measured sheet`)
    }
    if (sheet.ownModes === 0 || !sheet.hasCaravan) {
      throw new Error(
        `screen roads at ${width} did not render both the own-pace and residential caravan sections`,
      )
    }
    return (
      Math.round(
        Math.max(
          sheet.scroll / sheet.client,
          sheet.scrollWidth / sheet.clientWidth,
          sheet.listFit,
        ) * 100000,
      ) / 100000
    )
  }

  if (screen === 'scene') {
    // M9q-T21 (G34): a plate must be a picture, not a strip, and it must be fetched.
    // At HEAD `a98731d` a lazy plate had no height, so the browser never fetched it and
    // the scene showed nothing; this is the measurement that would have caught it.
    //
    // The plate is fetched from the dev server while the rest of the gate runs: `ui:a11y`
    // drives 126 surfaces in its own browser on the same machine, and on 2026-12-14 a
    // 284 KB plate was still in flight when this read ran at 360 px, so the gate failed on
    // the clock rather than on the page. Wait, bounded, for the fetch to settle. The
    // failure below is unchanged: a plate that never arrives still has naturalWidth 0.
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const settled = await cdp.evaluate<boolean>(
        `(() => {
          const images = [...document.querySelectorAll('.stage-scene img.art-plate')];
          return images.every(
            (image) => image instanceof HTMLImageElement && image.complete,
          );
        })()`,
      )
      if (settled) break
      await new Promise((resolve) => setTimeout(resolve, 250))
    }
    const plate = await cdp.evaluate<{
      count: number
      allComplete: boolean
      shortest: number
      natural: number
    }>(
      `(() => {
        const images = [...document.querySelectorAll('.stage-scene img.art-plate')];
        const heights = images.map((image) =>
          image instanceof HTMLElement ? image.getBoundingClientRect().height : 0,
        );
        return {
          count: images.length,
          allComplete: images.length > 0 && images.every(
            (image) => image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0,
          ),
          shortest: heights.length > 0 ? Math.min(...heights) : 0,
          natural: images.length > 0 && images[0] instanceof HTMLImageElement ? images[0].naturalHeight : 0,
        };
      })()`,
    )
    if (plate.count === 0) {
      throw new Error(`screen scene at ${width} drew no plate`)
    }
    if (!plate.allComplete) {
      throw new Error(`screen scene at ${width} has a plate that was never fetched`)
    }
    if (plate.natural <= 40 || plate.shortest <= 40) {
      throw new Error(
        `screen scene at ${width} laid the plate out at ${plate.shortest}px tall ` +
          `(natural ${plate.natural}px); a plate is a picture, not a strip`,
      )
    }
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
  if (
    !Number.isFinite(measured.scroll) ||
    !Number.isFinite(measured.viewport) ||
    measured.viewport <= 0
  ) {
    throw new Error(`screen ${screen} at ${width} produced no height`)
  }
  return Math.round((measured.scroll / measured.viewport) * 100000) / 100000
}

async function collectScreens(cdp: Cdp): Promise<LiveMeasurements> {
  const measurements: LiveMeasurements = {}
  for (const screen of MEASURE_SCREENS) {
    const row: ScreenMeasurement = {}
    for (const width of MEASURE_VIEWPORTS) {
      row[width] = await measureScreen(cdp, screen, Number(width))
    }
    measurements[screen] = row
  }
  return measurements
}

async function collectCards(cdp: Cdp, places: readonly string[]): Promise<Record<string, string>> {
  await setViewport(cdp, 1280)
  const cards: Record<string, string> = {}
  for (const place of places) {
    await cdp.evaluate<void>(`window.__measureScreen?.('map', ${JSON.stringify(place)})`)
    const text = await cdp.evaluate<string>(
      `(() => {
        const card = document.querySelector('.map-card');
        return card ? card.innerText.replace(/\\s+/g, ' ') : '';
      })()`,
    )
    if (!text) throw new Error(`the chart reading for ${place} never rendered`)
    cards[place] = text
  }
  return cards
}

export type AppCaptureKind = 'opening' | 'map' | 'journal' | 'world'

export interface AppCaptureRequest {
  kind: AppCaptureKind
  width: number
  /** Workspace-relative PNG path. */
  path: string
}

export interface AppConsoleEntry {
  source: 'console' | 'exception' | 'log'
  level: string
  text: string
  url?: string
  line?: number
  column?: number
}

export interface AppNetworkEntry {
  url: string
  /** Absent when the request never received a response. */
  status?: number | undefined
  error?: string
  type?: string
  canceled?: boolean
  blockedReason?: string
}

export interface AppLayoutAudit {
  viewport: { width: number; height: number }
  document: { scrollWidth: number; scrollHeight: number }
  horizontalOverflow: boolean
  verticalOverflow: boolean
  sceneExitOpen: boolean
  activeSurface: string
}

export interface AppRunResult {
  path: string
  kind: AppCaptureKind
  width: number
  console: AppConsoleEntry[]
  network: AppNetworkEntry[]
  layout: AppLayoutAudit
}

function remoteText(value: unknown): string {
  if (value === null || typeof value !== 'object') return String(value)
  const remote = value as { value?: unknown; description?: string; unserializableValue?: string }
  if ('value' in remote) {
    return typeof remote.value === 'string' ? remote.value : JSON.stringify(remote.value)
  }
  if (typeof remote.description === 'string') return remote.description
  if (typeof remote.unserializableValue === 'string') return remote.unserializableValue
  return ''
}

function callFrameAt(params: unknown): { url?: string; line?: number; column?: number } {
  const stack = (
    params as {
      stackTrace?: { callFrames?: { url?: string; lineNumber?: number; columnNumber?: number }[] }
    }
  )?.stackTrace
  const frame = stack?.callFrames?.[0]
  return frame
    ? {
        ...(frame.url ? { url: frame.url } : {}),
        ...(typeof frame.lineNumber === 'number' ? { line: frame.lineNumber + 1 } : {}),
        ...(typeof frame.columnNumber === 'number' ? { column: frame.columnNumber + 1 } : {}),
      }
    : {}
}

function consoleText(args: unknown): string {
  return Array.isArray(args) ? args.map(remoteText).filter(Boolean).join(' ') : ''
}

async function appExists(cdp: Cdp, selector: string): Promise<boolean> {
  return cdp.evaluate<boolean>(`document.querySelector(${JSON.stringify(selector)}) !== null`)
}

async function appClick(cdp: Cdp, selector: string): Promise<boolean> {
  return cdp.evaluate<boolean>(
    `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!(el instanceof HTMLElement) || el.hasAttribute('disabled')) return false; el.click(); return true })()`,
  )
}

async function appClickText(cdp: Cdp, text: string): Promise<boolean> {
  return cdp.evaluate<boolean>(
    `(() => { const wanted = ${JSON.stringify(text)}; const el = [...document.querySelectorAll('button, a')].find((node) => node instanceof HTMLElement && node.textContent?.trim() === wanted && !node.hasAttribute('disabled') && node.offsetParent !== null); if (!(el instanceof HTMLElement)) return false; el.click(); return true })()`,
  )
}

async function appWaitFor(cdp: Cdp, selector: string, timeoutMs = 12000): Promise<void> {
  const started = Date.now()
  while (Date.now() - started < timeoutMs) {
    if (await appExists(cdp, selector)) return
    await sleep(50)
  }
  throw new Error(`the real app never showed ${selector}`)
}

async function resetApp(cdp: Cdp, base: string): Promise<void> {
  await cdp.send('Page.navigate', { url: `${base}/?reset=${Date.now()}` })
  await appWaitFor(cdp, '.menu')
  await cdp.evaluate<void>('localStorage.clear(); sessionStorage.clear()')
  await cdp.send('Page.navigate', { url: `${base}/` })
  await appWaitFor(cdp, '.menu')
}

async function startJourney(cdp: Cdp): Promise<void> {
  if (!(await appClickText(cdp, 'Begin a journey')))
    throw new Error('the title offered no Begin button')
  for (let guard = 0; guard < 60; guard += 1) {
    // The prologue and its art mount together. Let a mounted image finish before
    // clicking through, or the navigation aborts an in-flight request.
    await appSettleImages(cdp)
    if (await appExists(cdp, 'form')) break
    // One beat of the prologue asks an early question and will not advance until it is
    // answered. Either answer walks the same beats, so the run takes the first and never
    // depends on the wording.
    if (await appClick(cdp, '.prologue-choice .btn')) continue
    if (await appClickText(cdp, 'Continue')) continue
    if (await appClickText(cdp, 'Step ashore')) continue
    await sleep(50)
  }
  await appWaitFor(cdp, 'form')
  if (!(await appClick(cdp, 'form button[type="submit"]')))
    throw new Error('the new-journey form did not submit')
  await appWaitFor(cdp, '.scene')
}

async function leaveOpening(cdp: Cdp): Promise<void> {
  for (let guard = 0; guard < 120; guard += 1) {
    if ((await appExists(cdp, '.map-world')) && !(await appExists(cdp, '.scene-exit'))) return
    const selectors = [
      '.story-next button',
      '.scene-choices button:not([disabled])',
      '.choices button:not([disabled])',
      '.scene-exit-next button',
      '.scene-exit button',
    ]
    let clicked = false
    for (const selector of selectors) {
      if (await appClick(cdp, selector)) {
        clicked = true
        break
      }
    }
    await sleep(clicked ? 40 : 80)
  }
  throw new Error('the opening never reached the map')
}

async function appSettleImages(cdp: Cdp): Promise<void> {
  await cdp.evaluate<void>(
    `Promise.race([
      Promise.all([...document.images].map((image) => image.complete
        ? Promise.resolve()
        : new Promise((resolve) => {
            image.addEventListener('load', resolve, { once: true });
            image.addEventListener('error', resolve, { once: true });
          }))),
      new Promise((resolve) => setTimeout(resolve, 5000)),
    ]).then(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))`,
  )
}

async function readAppLayout(cdp: Cdp): Promise<AppLayoutAudit> {
  return cdp.evaluate<AppLayoutAudit>(
    `(() => {
      const root = document.documentElement;
      const surface = document.querySelector('.ledger-screen')
        ? 'ledger'
        : document.querySelector('.map-world')
          ? 'map'
          : document.querySelector('.scene')
            ? 'scene'
            : 'unknown';
      return {
        viewport: { width: innerWidth, height: innerHeight },
        document: { scrollWidth: root.scrollWidth, scrollHeight: root.scrollHeight },
        horizontalOverflow: root.scrollWidth > innerWidth + 1,
        verticalOverflow: root.scrollHeight > innerHeight + 1,
        sceneExitOpen: document.querySelector('.scene-exit') !== null,
        activeSurface: surface,
      };
    })()`,
  )
}

async function captureAppShot(cdp: Cdp, path: string): Promise<AppLayoutAudit> {
  if (process.env.UI_DEBUG) {
    process.stderr.write(
      `${String(
        await cdp.evaluate(
          `JSON.stringify({inner: [innerWidth, innerHeight], visual: [visualViewport?.width, visualViewport?.height], atlas: (() => { const r = document.querySelector('.game')?.getBoundingClientRect(); return r && [r.x, r.y, r.width, r.height] })(), stage: (() => { const r = document.querySelector('.stage')?.getBoundingClientRect(); return r && [r.x, r.y, r.width, r.height] })(), map: (() => { const r = document.querySelector('.map-world')?.getBoundingClientRect(); return r && [r.x, r.y, r.width, r.height] })()})`,
        ),
      )}\n`,
    )
  }
  await appSettleImages(cdp)
  // Let the screen-entry fade finish before the evidence frame is taken. The backdrop
  // drift loops forever, so only finite animations are awaited.
  await cdp.evaluate<void>(
    `Promise.race([
      Promise.all(
        document.getAnimations()
          .filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
          .map((animation) => animation.finished.catch(() => undefined)),
      ),
      new Promise((resolve) => setTimeout(resolve, 1200)),
    ])`,
  )
  await sleep(80)
  const layout = await readAppLayout(cdp)
  const shot = await cdp.send<{ data: string }>('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
    captureBeyondViewport: false,
  })
  if (!shot.data) throw new Error(`${path} produced no image`)
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, Buffer.from(shot.data, 'base64'))
  return layout
}

/**
 * Drive the real app through a fresh new journey at one width and screenshot one surface.
 * The opening run captures the first scene and the map run completes the opening through
 * the same UI. The Journal run opens the deterministic populated `/measure.html` entry,
 * because a fresh journey has no live threads and would only prove the Entries fallback.
 * Console calls, page exceptions and failed/error network responses are collected for
 * every run, and the settled frame is checked for page-level overflow immediately before
 * the shot is taken.
 */
export async function captureAppSessions(
  requests: readonly AppCaptureRequest[],
): Promise<AppRunResult[]> {
  return withBrowser(async (cdp, base) => {
    await cdp.send('Log.enable')
    await cdp.send('Network.enable')

    let active: AppRunResult | null = null
    let requestsById = new Map<string, { url: string; type?: string }>()

    cdp.on<{ type?: string; args?: unknown; stackTrace?: unknown }>(
      'Runtime.consoleAPICalled',
      (params) => {
        if (!active) return
        active.console.push({
          source: 'console',
          level: params.type ?? 'log',
          text: consoleText(params.args) || '(no text)',
          ...callFrameAt(params),
        })
      },
    )
    cdp.on<{
      exceptionDetails?: {
        text?: string
        exception?: { description?: string }
        url?: string
        lineNumber?: number
        columnNumber?: number
        stackTrace?: unknown
      }
    }>('Runtime.exceptionThrown', (params) => {
      if (!active) return
      const details = params.exceptionDetails
      active.console.push({
        source: 'exception',
        level: 'error',
        text: details?.exception?.description ?? details?.text ?? 'page exception',
        ...(details?.url ? { url: details.url } : {}),
        ...(typeof details?.lineNumber === 'number' ? { line: details.lineNumber + 1 } : {}),
        ...(typeof details?.columnNumber === 'number' ? { column: details.columnNumber + 1 } : {}),
      })
    })
    cdp.on<{
      entry?: { source?: string; level?: string; text?: string; url?: string; lineNumber?: number }
    }>('Log.entryAdded', (params) => {
      if (!active || !params.entry) return
      active.console.push({
        source: 'log',
        level: params.entry.level ?? params.entry.source ?? 'log',
        text: params.entry.text ?? '(no text)',
        ...(params.entry.url ? { url: params.entry.url } : {}),
        ...(typeof params.entry.lineNumber === 'number'
          ? { line: params.entry.lineNumber + 1 }
          : {}),
      })
    })
    cdp.on<{ requestId?: string; request?: { url?: string }; type?: string }>(
      'Network.requestWillBeSent',
      (params) => {
        if (!active || !params.requestId) return
        requestsById.set(params.requestId, {
          url: params.request?.url ?? 'unknown URL',
          ...(params.type ? { type: params.type } : {}),
        })
      },
    )
    cdp.on<{ requestId?: string; response?: { url?: string; status?: number }; type?: string }>(
      'Network.responseReceived',
      (params) => {
        if (!active || !params.response || (params.response.status ?? 0) < 400) return
        active.network.push({
          url:
            params.response.url ?? requestsById.get(params.requestId ?? '')?.url ?? 'unknown URL',
          status: params.response.status,
          ...(params.type ? { type: params.type } : {}),
        })
      },
    )
    cdp.on<{
      requestId?: string
      errorText?: string
      canceled?: boolean
      blockedReason?: string
      type?: string
    }>('Network.loadingFailed', (params) => {
      if (!active) return
      const tracked = requestsById.get(params.requestId ?? '')
      active.network.push({
        url: tracked?.url ?? 'unknown URL',
        error: params.errorText ?? params.blockedReason ?? 'request failed',
        ...(params.type ? { type: params.type } : tracked?.type ? { type: tracked.type } : {}),
        ...(params.canceled !== undefined ? { canceled: params.canceled } : {}),
        ...(params.blockedReason ? { blockedReason: params.blockedReason } : {}),
      })
    })

    const results: AppRunResult[] = []
    for (const request of requests) {
      requestsById = new Map()
      const current: AppRunResult = {
        path: request.path,
        kind: request.kind,
        width: request.width,
        console: [],
        network: [],
        layout: {
          viewport: { width: 0, height: 0 },
          document: { scrollWidth: 0, scrollHeight: 0 },
          horizontalOverflow: false,
          verticalOverflow: false,
          sceneExitOpen: false,
          activeSurface: 'unknown',
        },
      }
      active = current
      await setViewport(cdp, request.width)
      if (request.kind === 'journal') {
        await cdp.send('Page.navigate', {
          url: `${base}/measure.html?screen=journal&run=${Date.now()}`,
        })
        await appWaitFor(cdp, '[data-thread-detail]')
        let ready = false
        for (let attempt = 0; attempt < 240; attempt += 1) {
          ready = await cdp.evaluate<boolean>('window.__measureReady === true')
          if (ready) break
          await sleep(25)
        }
        if (!ready) throw new Error('the populated Journal page never became ready')
      } else {
        await resetApp(cdp, base)
        await startJourney(cdp)
        if (request.kind !== 'opening') await leaveOpening(cdp)
        if (request.kind === 'world') {
          if (!(await appClickText(cdp, 'World Map'))) {
            throw new Error('the map offered no World scale')
          }
          await sleep(120)
        }
      }
      current.layout = await captureAppShot(cdp, request.path)
      await sleep(80)
      const expectedSurface =
        request.kind === 'opening'
          ? 'scene'
          : request.kind === 'map' || request.kind === 'world'
            ? 'map'
            : 'ledger'
      if (current.layout.activeSurface !== expectedSurface) {
        throw new Error(
          `${request.path} settled on ${current.layout.activeSurface}, expected ${expectedSurface}`,
        )
      }
      if (current.layout.sceneExitOpen)
        throw new Error(`${request.path} was captured with a scene-exit card open`)
      results.push(current)
      active = null
    }
    return results
  })
}

export interface ScreenshotRequest {
  screen: string
  width: number
  /** Workspace-relative PNG path. */
  path: string
  /** Optional place whose chart reading should be shown on the map. */
  place?: string
  /** Optional region token set to force before the shot, for theme evidence. */
  region?: string
  /** Optional destination to stand in before the shot, so the screen names that place. */
  destination?: string
  /**
   * Optional `__measureExtra` state instead of a layout screen, for a surface that lives
   * inside a screen (the place card over the map) rather than on its own.
   */
  extra?: string
}

export interface LocalMapCaptureRequest {
  destination: string
  width: number
  /** Workspace-relative PNG path. */
  path: string
}

/**
 * Capture the real cockpit on the existing measure page. The page fixes the state to one
 * destination; this runner only sets the viewport, waits for fonts and paints, hides the
 * first-run hint that would cover the chart, and writes the PNG. It is the same Vite +
 * headless Chrome path as the other UI evidence.
 */
export async function captureLocalMaps(
  requests: readonly LocalMapCaptureRequest[],
): Promise<string[]> {
  return withBrowser(async (cdp, base) => {
    const written: string[] = []
    for (const request of requests) {
      await setViewport(cdp, request.width)
      await cdp.send('Page.navigate', {
        url: `${base}/measure.html?screen=map&dest=${encodeURIComponent(request.destination)}&run=${Date.now()}`,
      })
      let ready = false
      for (let attempt = 0; attempt < 240; attempt += 1) {
        ready = await cdp.evaluate<boolean>(
          `window.__measureReady === true && document.querySelector('.map-frame-local')?.getAttribute('data-destination') === ${JSON.stringify(request.destination)}`,
        )
        if (ready) break
        await sleep(25)
      }
      if (!ready) {
        throw new Error(`${request.destination} at ${request.width} never settled on its quarter`)
      }
      await cdp.evaluate<void>(`(() => {
        if (document.getElementById('local-map-evidence-style')) return;
        const style = document.createElement('style');
        style.id = 'local-map-evidence-style';
        style.textContent = '.first-step-hint{display:none!important}';
        document.head.append(style);
      })()`)
      await sleep(80)
      const shot = await cdp.send<{ data: string }>('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
        captureBeyondViewport: false,
      })
      if (!shot.data) {
        throw new Error(`${request.destination} at ${request.width} produced no image`)
      }
      await mkdir(dirname(request.path), { recursive: true })
      await writeFile(request.path, Buffer.from(shot.data, 'base64'))
      written.push(request.path)
    }
    return written
  })
}

/** Capture deterministic measure-page screenshots through the same Vite + headless browser path. */
export async function captureUiScreens(requests: readonly ScreenshotRequest[]): Promise<string[]> {
  return withBrowser(async (cdp, base) => {
    await openMeasurePage(cdp, base)
    const written: string[] = []
    for (const request of requests) {
      await setViewport(cdp, request.width)
      const place = request.place === undefined ? '' : `, ${JSON.stringify(request.place)}`
      if (request.extra === undefined) {
        await cdp.evaluate<void>(
          `window.__measureScreen?.(${JSON.stringify(request.screen)}${place}).then(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))`,
        )
      } else {
        await cdp.evaluate<void>(
          `window.__measureExtra?.(${JSON.stringify(request.extra)}).then(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))`,
        )
      }
      if (request.destination) {
        await cdp.evaluate<void>(`(async () => {
          const { useGameStore } = await import('/src/store/gameStore.ts')
          const state = useGameStore.getState().state
          if (!state) throw new Error('no game state to stand in')
          useGameStore.setState({
            state: { ...state, player: { ...state.player, location: ${JSON.stringify(request.destination)} } },
          })
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        })()`)
      }
      if (request.region) {
        await cdp.evaluate<void>(
          `document.documentElement.dataset.region = ${JSON.stringify(request.region)}`,
        )
      }
      // A modal sheet fades in over ~220ms. The measurement is taken from layout, but the
      // evidence image must be the settled sheet, not a frame of its entry animation.
      await sleep(320)
      const shot = await cdp.send<{ data: string }>('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
        captureBeyondViewport: false,
      })
      if (!shot.data)
        throw new Error(`screen ${request.screen} at ${request.width} produced no image`)
      await mkdir(dirname(request.path), { recursive: true })
      await writeFile(request.path, Buffer.from(shot.data, 'base64'))
      written.push(request.path)
    }
    return written
  })
}

/** Render and measure every gameplay screen at both widths in one page load. */
export async function measureScreens(): Promise<LiveMeasurements> {
  return withBrowser(async (cdp, base) => {
    await openMeasurePage(cdp, base)
    return collectScreens(cdp)
  })
}

/**
 * The reading over the chart, read for each requested place on the same deterministic
 * page. The place is chosen through the store seam, so a reading check never depends on
 * a pointer landing on a mark.
 */
export async function mapCardTexts(places: readonly string[]): Promise<Record<string, string>> {
  return withBrowser(async (cdp, base) => {
    await openMeasurePage(cdp, base)
    return collectCards(cdp, places)
  })
}

/** One browser, one page load: the measured screens and the chart readings together. */
export async function measureUi(
  places: readonly string[],
): Promise<{ live: LiveMeasurements; cards: Record<string, string> }> {
  return withBrowser(async (cdp, base) => {
    await openMeasurePage(cdp, base)
    return { live: await collectScreens(cdp), cards: await collectCards(cdp, places) }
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
    `ui:measure - ${MEASURE_SCREENS.length} screens at ${MEASURE_VIEWPORTS.join('/')} in one page load\n`,
  )
}

if (process.argv[1]?.endsWith('ui-measure.ts')) {
  await main()
}
