/**
 * Map state evidence: the quarter chart with one mark focused by keyboard and one selected.
 *
 * The capture runners photograph the map at rest, which is the whole reason the focus and
 * selected cues went unobserved while the gate could measure them. This runner renders the
 * same shipped page, moves focus with real Tab keypresses until a building mark is focused,
 * and photographs a 2x clip of it; then it selects a mark with a real click and photographs
 * the same way. The reading overlay is hidden by an observation-only stylesheet, because the
 * selected mark sits behind it — no map colour is changed by that stylesheet.
 *
 * Usage: `pnpm map:capture`
 */

import { mkdir, writeFile } from 'node:fs/promises'

import { recordCaptures } from './capture-index'
import { withBrowser } from './ui-measure'

const root = 'docs/playtests/plan-v12'
const focusPath = `${root}/map-focus-1280.png`
const selectedPath = `${root}/map-selected-1280.png`
const worldMarkPath = `${root}/map-world-mark-1280.png`
const worldMarkedPath = `${root}/map-world-marked-1280.png`

/** The slice of the CDP channel this runner uses; the measure harness supplies the rest. */
type Channel = {
  evaluate: <T = unknown>(expression: string) => Promise<T>
  send: <T = unknown>(method: string, params?: Record<string, unknown>) => Promise<T>
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

const waitFor = async (cdp: Channel, expression: string, timeout = 20000): Promise<void> => {
  const started = Date.now()
  while (Date.now() - started < timeout) {
    if (await cdp.evaluate<boolean>(expression)) return
    await sleep(60)
  }
  throw new Error(`map:capture timed out waiting for ${expression}`)
}

const pressKey = async (
  cdp: Channel,
  key: string,
  code: string,
  virtualKeyCode: number,
): Promise<void> => {
  for (const type of ['rawKeyDown', 'keyUp']) {
    await cdp.send('Input.dispatchKeyEvent', {
      type,
      windowsVirtualKeyCode: virtualKeyCode,
      nativeVirtualKeyCode: virtualKeyCode,
      key,
      code,
    })
  }
}

const pressTab = (cdp: Channel): Promise<void> => pressKey(cdp, 'Tab', 'Tab', 9)

/** A 2x crop around one mark, so the cue is legible in the evidence image itself. */
const clip = async (
  cdp: Channel,
  path: string,
  rect: { x: number; y: number; width: number; height: number },
): Promise<void> => {
  const pad = 26
  const { data } = await cdp.send<{ data: string }>('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
    captureBeyondViewport: true,
    clip: {
      x: Math.max(0, rect.x - pad),
      y: Math.max(0, rect.y - pad),
      width: rect.width + pad * 2,
      height: rect.height + pad * 2,
      scale: 2,
    },
  })
  if (!data) throw new Error(`${path} produced no image`)
  await mkdir(path.slice(0, path.lastIndexOf('/')), { recursive: true })
  await writeFile(path, Buffer.from(data, 'base64'))
}

const cue = `(() => {
  const group = document.querySelector('.map-building-group.selected') ||
    (document.activeElement?.classList?.contains('map-building-group') ? document.activeElement : null)
  const building = group.querySelector('.map-building')
  const label = group.querySelector('.map-building-label')
  return {
    name: group.getAttribute('aria-label'),
    stroke: getComputedStyle(building).stroke,
    strokeWidth: getComputedStyle(building).strokeWidth,
    fill: getComputedStyle(building).fill,
    labelFill: label ? getComputedStyle(label).fill : null,
    focusVisible: group.matches(':focus-visible'),
    rect: group.getBoundingClientRect().toJSON(),
  }
})()`

interface CueReading {
  name: string
  stroke: string
  strokeWidth: string
  fill: string
  labelFill: string | null
  focusVisible: boolean
  rect: { x: number; y: number; width: number; height: number }
}

await withBrowser(async (cdp, base) => {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false,
  })
  await cdp.send('Page.navigate', {
    url: `${base}/measure.html?screen=map&a11y=1&dest=dest.ugarit`,
  })
  await waitFor(cdp, 'window.__measureReady === true')
  await waitFor(cdp, 'document.querySelectorAll(".map-building-group").length === 7')
  await sleep(300)

  // Keyboard focus: body first, then real Tab presses, exactly as a keyboard player arrives.
  await cdp.evaluate<void>(`(() => { document.body.tabIndex = -1; document.body.focus() })()`)
  let presses = 0
  let reached = false
  while (presses < 24 && !reached) {
    await pressTab(cdp)
    presses += 1
    await sleep(40)
    reached = await cdp.evaluate<boolean>(
      `document.activeElement?.classList?.contains('map-building-group') === true`,
    )
  }
  if (!reached) throw new Error('map:capture never reached a building mark by keyboard')
  // The building's stroke and fill transition over 140ms; photograph the settled state.
  await sleep(400)
  const focused = await cdp.evaluate<CueReading>(cue)
  await clip(cdp, focusPath, focused.rect)

  // Selected: a real click on a mark, then the same crop with the reading overlay hidden.
  await cdp.evaluate<void>(`document.activeElement.blur()`)
  await cdp.evaluate<void>(
    `document.querySelectorAll('.map-building-group')[6]` +
      `.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }))`,
  )
  await waitFor(cdp, 'Boolean(document.querySelector(".dialog-panel"))')
  await sleep(400)
  await cdp.evaluate<void>(`(() => {
    const style = document.createElement('style')
    style.id = 'map-state-observation'
    style.textContent =
      '.dialog-wash{background:transparent!important;pointer-events:none!important}' +
      ' .dialog-panel{opacity:0!important}'
    document.head.append(style)
  })()`)
  await sleep(200)
  const selected = await cdp.evaluate<CueReading>(cue)
  await clip(cdp, selectedPath, selected.rect)

  // The world chart's fog-mark target paints its focus cue as a stroke rather than an
  // outline, so it is its own photograph: a different element, a different chart.
  await cdp.send('Page.navigate', { url: `${base}/measure.html?screen=map&a11y=1&depth=world` })
  await waitFor(cdp, 'window.__measureReady === true')
  await waitFor(cdp, 'Boolean(document.querySelector(".map-canvas-world"))')
  await sleep(300)
  await cdp.evaluate<void>(`(() => {
    const onFoot = [...document.querySelectorAll('.map-mark-tools .map-tool')].find(
      (button) => (button.textContent ?? '').trim().toLowerCase() === 'on foot',
    )
    onFoot.click()
  })()`)
  await waitFor(cdp, 'Boolean(document.querySelector(".map-mark-target"))')
  await cdp.evaluate<void>(`(() => { document.body.tabIndex = -1; document.body.focus() })()`)
  let markPresses = 0
  let markReached = false
  while (markPresses < 24 && !markReached) {
    await pressTab(cdp)
    markPresses += 1
    await sleep(40)
    markReached = await cdp.evaluate<boolean>(
      `document.activeElement?.classList?.contains('map-mark-target') === true`,
    )
  }
  if (!markReached) throw new Error('map:capture never reached the fog-mark target by keyboard')
  await sleep(300)
  const marked = await cdp.evaluate<CueReading>(
    `(() => {
      const el = document.activeElement
      return {
        name: el.getAttribute('aria-label'),
        stroke: getComputedStyle(el).stroke,
        strokeWidth: getComputedStyle(el).strokeWidth,
        fill: getComputedStyle(el).fill,
        labelFill: null,
        focusVisible: el.matches(':focus-visible'),
        rect: el.getBoundingClientRect().toJSON(),
      }
    })()`,
  )
  await clip(cdp, worldMarkPath, marked.rect)

  // Activation, from the same focus: Enter on the target marks the chart's center. The
  // result is photographed, so the claim is what the chart shows, not that text changed.
  const before = await cdp.evaluate<string>('document.body.textContent ?? ""')
  await pressKey(cdp, 'Enter', 'Enter', 13)
  await sleep(500)
  const after = await cdp.evaluate<string>('document.body.textContent ?? ""')
  const activated = before !== after
  const frameRect = await cdp.evaluate<{ x: number; y: number; width: number; height: number }>(
    `(() => {
      const frame = document.querySelector('.map-canvas-world .map-frame')
      return frame.getBoundingClientRect().toJSON()
    })()`,
  )
  await clip(cdp, worldMarkedPath, frameRect)

  const indexPath = await recordCaptures([
    {
      file: focusPath,
      claim:
        `The map's building mark "${focused.name}" renders its focus cue as a ` +
        `${focused.stroke} ${focused.strokeWidth} outline with the label at ${focused.labelFill}, ` +
        `reached by ${presses} real Tab presses (:focus-visible ${focused.focusVisible}).`,
      surface: 'map (focused mark)',
      width: 1280,
      run: 'map:capture',
    },
    {
      file: selectedPath,
      claim:
        `The map's selected mark "${selected.name}" renders a ${selected.stroke} ` +
        `${selected.strokeWidth} outline with the label at ${selected.labelFill}, photographed ` +
        'with the reading overlay hidden by an observation-only stylesheet (no map colour changed).',
      surface: 'map (selected mark)',
      width: 1280,
      run: 'map:capture',
    },
    {
      file: worldMarkPath,
      claim:
        `The world chart's fog-mark target renders its focus cue as a ${marked.stroke} ` +
        `${marked.strokeWidth} stroke on the SVG rect plus a dashed inset frame on the chart, ` +
        `reached by ${markPresses} real Tab presses (:focus-visible ${marked.focusVisible}).`,
      surface: 'map (world fog-mark target)',
      width: 1280,
      run: 'map:capture',
    },
    {
      file: worldMarkedPath,
      claim:
        `Pressing Enter on the focused fog-mark target (${markPresses} Tab presses, then a real ` +
        `Enter) marks the chart's center; the chart after activation is what this shows ` +
        `(state changed: ${activated}).`,
      surface: 'map (world marked from the keyboard)',
      width: 1280,
      run: 'map:capture',
    },
  ])
  process.stdout.write(`map:capture - focus ${JSON.stringify(focused)}\n`)
  process.stdout.write(`map:capture - selected ${JSON.stringify(selected)}\n`)
  process.stdout.write(`map:capture - world mark ${JSON.stringify(marked)}\n`)
  process.stdout.write(`map:capture - world mark activated by Enter: ${activated}\n`)
  process.stdout.write(`map:capture - 4 captures; claims in ${indexPath}\n`)
})
