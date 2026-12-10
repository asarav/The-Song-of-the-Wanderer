/**
 * Real-pointer proof for the interaction layer.
 *
 * For each named control the browser points at the element, reads the computed style of the
 * element and its descendants, presses the primary button, and reads again. No synthetic
 * events are dispatched: the pointer goes through CDP, so `:hover` and `:active` are the
 * states the browser really applies.
 *
 * Usage: `pnpm tsx tools/ui-pointer.ts`
 */

import { withBrowser, type Cdp } from './ui-measure'

interface Target {
  label: string
  screen: string
  place?: string
  depth?: 'local' | 'world'
  selector: string
  /** Page setup that puts the control in the DOM, when no measured screen has it. */
  setup?: string
  /** The button's visible text, when several controls share a selector. */
  text?: string
}

const targets: Target[] = [
  { label: 'nav item', screen: 'map', selector: '.nav button', text: 'Journal' },
  { label: 'journal tab', screen: 'journal', selector: '.journal-tabs button', text: 'Entries' },
  { label: 'place tab', screen: 'characters', selector: '.tabs button', text: 'Factions' },
  { label: 'journal thread', screen: 'journal', selector: '.thread-index button' },
  { label: 'map tab', screen: 'map', selector: '.map-tabs button', text: 'World Map' },
  { label: 'map tool', screen: 'map', depth: 'world', selector: '.map-mark-tools .map-tool' },
  { label: 'day button', screen: 'map', selector: '.map-day-action' },
  { label: 'map mark', screen: 'map', depth: 'world', selector: '.map-place-mark.is-choice' },
  {
    label: 'close button',
    screen: 'map',
    place: 'dest.ugarit',
    selector: '.dialog-close',
  },
  {
    label: 'stone-panel button',
    screen: 'map',
    place: 'dest.ugarit',
    selector: '.dialog-panel .btn',
  },
  {
    label: 'closing-card door',
    screen: 'scene',
    selector: '.scene-exit-jump',
    setup: `(async () => {
      const { useGameStore } = await import('/src/store/gameStore.ts')
      const state = useGameStore.getState().state
      if (!state) throw new Error('no scene state to close')
      useGameStore.setState({
        state: {
          ...state,
          player: { ...state.player, location: 'dest.ugarit' },
          narrative: { ...state.narrative, pending: null, conflict: null },
        },
        sceneExit: {
          id: 90,
          speaker: 'Tiro',
          destination: 'Ugarit',
          destinationId: 'dest.ugarit',
          night: false,
        },
      })
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    })()`,
  },
]

const style = (element: Element): string =>
  [...[element, ...element.querySelectorAll('*')].slice(0, 40)]
    .map((node) => {
      const computed = getComputedStyle(node)
      return [
        computed.backgroundColor,
        computed.color,
        computed.borderColor,
        computed.boxShadow,
        computed.transform,
        computed.filter,
        computed.opacity,
        computed.outlineColor,
        computed.textDecorationColor,
      ].join(',')
    })
    .join(';')

async function prepare(cdp: Cdp, screen: string, place?: string, depth?: string): Promise<void> {
  await cdp.evaluate<void>(
    `window.__measureScreen?.(${JSON.stringify(screen)}, ${JSON.stringify(place ?? '')}, ${JSON.stringify(depth ?? 'local')}).then(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))`,
  )
  await new Promise((resolve) => setTimeout(resolve, 260))
}

async function find(cdp: Cdp, target: Target): Promise<string | null> {
  return cdp.evaluate<string | null>(`(() => {
    const all = [...document.querySelectorAll(${JSON.stringify(target.selector)})]
    const wanted = ${JSON.stringify(target.text ?? null)}
    const element = wanted
      ? all.find((node) => (node.textContent ?? '').trim().toLowerCase().includes(wanted.toLowerCase()))
      : all[0]
    if (!element) return null
    element.scrollIntoView({ block: 'center' })
    const rect = element.getBoundingClientRect()
    element.setAttribute('data-pointer-target', '1')
    return JSON.stringify({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
  })()`)
}

await withBrowser(async (cdp, base) => {
  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')
  await cdp.send('Page.navigate', { url: `${base}/measure.html?screen=map` })
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (await cdp.evaluate<boolean>('window.__measureReady === true')) break
    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  const problems: string[] = []
  for (const target of targets) {
    await prepare(cdp, target.screen, target.place, target.depth)
    if (target.setup) {
      await cdp.evaluate<void>(target.setup)
      await new Promise((resolve) => setTimeout(resolve, 280))
    }
    const found = await find(cdp, target)
    if (!found) {
      problems.push(`${target.label}: ${target.selector} is not in the DOM`)
      continue
    }
    const { x, y } = JSON.parse(found) as { x: number; y: number }
    const read = () =>
      cdp.evaluate<string>(`(() => {
      const element = document.querySelector('[data-pointer-target="1"]')
      if (!element) return 'missing'
      return (${style.toString()})(element)
    })()`)

    const rest = await read()
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
    await new Promise((resolve) => setTimeout(resolve, 220))
    const hover = await read()
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x,
      y,
      button: 'left',
      buttons: 1,
      clickCount: 1,
    })
    await new Promise((resolve) => setTimeout(resolve, 140))
    const active = await read()
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 })
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: 2,
      y: 2,
      button: 'left',
      buttons: 0,
      clickCount: 1,
    })
    await cdp.evaluate<void>(
      `document.querySelector('[data-pointer-target="1"]')?.removeAttribute('data-pointer-target')`,
    )

    if (rest === hover) problems.push(`${target.label}: hover does not change any computed style`)
    if (hover === active) problems.push(`${target.label}: press does not change any computed style`)
    process.stdout.write(
      `${target.label.padEnd(20)} ${rest === hover ? 'no hover' : 'hover'} / ${hover === active ? 'no press' : 'press'}\n`,
    )
  }

  // The market row on a phone layout: a real press on the quantity cell selects the row and
  // focuses its field, and the purse does not move. Only the Buy control spends.
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  })
  await prepare(cdp, 'map')
  await cdp.evaluate<void>(`(async () => {
    const { useGameStore } = await import('/src/store/gameStore.ts')
    useGameStore.setState({ placeId: 'act.ugarit.market', screen: 'map', mapDepth: 'local' })
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })()`)
  await new Promise((resolve) => setTimeout(resolve, 300))
  const opened = await cdp.evaluate<boolean>(`(() => {
    const trade = [...document.querySelectorAll('.dialog-panel button')].find(
      (node) => (node.textContent ?? '').trim() === 'Trade at the market',
    )
    if (!trade) return false
    trade.click()
    return true
  })()`)
  if (!opened) {
    problems.push('market row at 390: the market sheet did not open')
  } else {
    await new Promise((resolve) => setTimeout(resolve, 350))
    const spot = await cdp.evaluate<string | null>(`(async () => {
      const { useGameStore } = await import('/src/store/gameStore.ts')
      const row = document.querySelector('.market-table tbody tr')
      const cell = row?.querySelector('td[data-label="Quantity"]')
      if (!row || !cell) return null
      row.setAttribute('data-market-row', '1')
      cell.scrollIntoView({ block: 'center' })
      const rect = cell.getBoundingClientRect()
      return JSON.stringify({
        x: rect.left + 3,
        y: rect.top + rect.height / 2,
        money: useGameStore.getState().state?.player.money,
      })
    })()`)
    if (!spot) {
      problems.push('market row at 390: no row with a quantity cell')
    } else {
      const { x, y, money } = JSON.parse(spot) as { x: number; y: number; money: number }
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
      await cdp.send('Input.dispatchMouseEvent', {
        type: 'mousePressed',
        x,
        y,
        button: 'left',
        buttons: 1,
        clickCount: 1,
      })
      await cdp.send('Input.dispatchMouseEvent', {
        type: 'mouseReleased',
        x,
        y,
        button: 'left',
        buttons: 0,
        clickCount: 1,
      })
      await new Promise((resolve) => setTimeout(resolve, 220))
      const after = await cdp.evaluate<{
        focused: string
        selected: boolean
        money: number
      }>(`(async () => {
        const { useGameStore } = await import('/src/store/gameStore.ts')
        const row = document.querySelector('[data-market-row="1"]')
        return {
          focused: document.activeElement?.className ?? '',
          selected: Boolean(row?.className.includes('selected')),
          money: useGameStore.getState().state?.player.money ?? -1,
        }
      })()`)
      if (!after.focused.includes('trade-qty'))
        problems.push(`market row at 390: the press did not focus the quantity (${after.focused})`)
      if (!after.selected) problems.push('market row at 390: the press did not select the row')
      if (after.money !== money)
        problems.push(`market row at 390: the press spent silver (${money} -> ${after.money})`)
      process.stdout.write(
        `market row 390       ${after.selected ? 'selected' : 'not selected'} / ` +
          `${after.focused.includes('trade-qty') ? 'focused' : 'not focused'} / ` +
          `${after.money === money ? 'no spend' : 'spent'}\n`,
      )
    }
  }
  await cdp.send('Emulation.clearDeviceMetricsOverride')

  process.stdout.write(`ui:pointer - ${targets.length} controls, ${problems.length} problems\n`)
  for (const problem of problems) process.stdout.write(`ui:pointer ${problem}\n`)
  if (problems.length > 0) process.exitCode = 1
})
