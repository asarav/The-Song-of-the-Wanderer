/**
 * Live Journal pointer check.
 *
 * Opens the deterministic populated `/measure.html?screen=journal` entry in a real
 * headless browser at 1280 and 390, then drives the surface with CDP mouse and keyboard
 * events. Unlike a DOM `click()`, this goes through the same input path as a player's
 * pointer: a tab must change, a filter must narrow the list, the search must filter, a
 * thread row must select its detail, and Show on map must replace the Journal with the
 * world chart at the Cypriot harbor.
 *
 * Usage: `pnpm journal:live`
 */

import { withBrowser } from './ui-measure'

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

async function waitFor(
  cdp: Parameters<Parameters<typeof withBrowser>[0]>[0],
  expression: string,
): Promise<void> {
  for (let attempt = 0; attempt < 240; attempt += 1) {
    if (await cdp.evaluate<boolean>(expression)) return
    await sleep(25)
  }
  throw new Error(`the live Journal never satisfied: ${expression}`)
}

async function point(
  cdp: Parameters<Parameters<typeof withBrowser>[0]>[0],
  selector: string,
): Promise<{ x: number; y: number }> {
  const found = await cdp.evaluate<{ x: number; y: number } | null>(
    `(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!(element instanceof HTMLElement)) return null;
      element.scrollIntoView({ block: 'center', inline: 'center' });
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    })()`,
  )
  if (!found) throw new Error(`the live Journal has no visible ${selector}`)
  return found
}

async function click(
  cdp: Parameters<Parameters<typeof withBrowser>[0]>[0],
  selector: string,
): Promise<void> {
  const target = await point(cdp, selector)
  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mouseMoved',
    x: target.x,
    y: target.y,
  })
  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mousePressed',
    x: target.x,
    y: target.y,
    button: 'left',
    clickCount: 1,
  })
  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mouseReleased',
    x: target.x,
    y: target.y,
    button: 'left',
    clickCount: 1,
  })
  await sleep(80)
}

async function key(
  cdp: Parameters<Parameters<typeof withBrowser>[0]>[0],
  value: string,
  code: string,
  virtualKeyCode: number,
  modifiers = 0,
): Promise<void> {
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: value,
    code,
    windowsVirtualKeyCode: virtualKeyCode,
    modifiers,
  })
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: value,
    code,
    windowsVirtualKeyCode: virtualKeyCode,
    modifiers,
  })
}

async function assert(
  cdp: Parameters<Parameters<typeof withBrowser>[0]>[0],
  width: number,
  label: string,
  expression: string,
): Promise<void> {
  const value = await cdp.evaluate<unknown>(expression)
  if (!value) throw new Error(`${width}: ${label}`)
}

for (const width of [1280, 390] as const) {
  await withBrowser(async (cdp, base) => {
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    })
    await cdp.send('Page.bringToFront')
    await cdp.send('Page.navigate', {
      url: `${base}/measure.html?screen=journal&run=${Date.now()}`,
    })
    await waitFor(
      cdp,
      'window.__measureReady === true && !!document.querySelector("[data-thread-detail]")',
    )

    await assert(
      cdp,
      width,
      'the Journal did not open on the populated Threads view',
      'document.querySelector(\'[role="tab"][aria-selected="true"]\')?.getAttribute("aria-label")?.startsWith("Threads,") && !!document.querySelector("[data-thread-detail]")',
    )

    await click(cdp, '#journal-tab-entries')
    await assert(
      cdp,
      width,
      'a real pointer click did not switch to Entries',
      'document.querySelector(\'[role="tab"][aria-selected="true"]\')?.id === "journal-tab-entries"',
    )
    await click(cdp, '#journal-tab-threads')
    await assert(
      cdp,
      width,
      'a real pointer click did not switch back to Threads',
      'document.querySelector(\'[role="tab"][aria-selected="true"]\')?.id === "journal-tab-threads"',
    )

    await click(cdp, 'button[aria-label="Here: 3"]')
    await assert(
      cdp,
      width,
      'the Here filter did not narrow the ledger to its three local threads',
      'document.querySelectorAll(".thread-index [data-thread]").length === 3',
    )
    await click(cdp, 'button[aria-label="Done: 1"]')
    await assert(
      cdp,
      width,
      'the Done filter did not select the completed thread',
      'document.querySelectorAll(".thread-index [data-thread]").length === 1 && document.querySelector("[data-thread-detail]")?.getAttribute("data-thread-detail") === "contract.ugarit.escort-sibtu"',
    )
    await click(cdp, 'button[aria-label="All: 5"]')
    await assert(
      cdp,
      width,
      'the All filter did not restore all five threads',
      'document.querySelectorAll(".thread-index [data-thread]").length === 5',
    )
    await click(cdp, 'button[aria-label="Active: 4"]')
    await assert(
      cdp,
      width,
      'the Active filter did not restore the four live threads',
      'document.querySelectorAll(".thread-index [data-thread]").length === 4',
    )

    await click(cdp, 'input[aria-label="Filter threads"]')
    await cdp.send('Input.insertText', { text: 'ingots' })
    await sleep(80)
    await assert(
      cdp,
      width,
      'typing in the search did not leave only the tin contract',
      'document.querySelectorAll(".thread-index [data-thread]").length === 1 && document.querySelector("[data-thread-detail]")?.getAttribute("data-thread-detail") === "contract.cyprus.tin-ada"',
    )
    await key(cdp, 'a', 'KeyA', 65, 2)
    await key(cdp, 'Backspace', 'Backspace', 8)
    await assert(
      cdp,
      width,
      'clearing the search did not restore the active ledger',
      'document.querySelectorAll(".thread-index [data-thread]").length === 4',
    )

    await click(cdp, '[data-thread="contract.cyprus.tin-ada"]')
    await assert(
      cdp,
      width,
      'a real pointer click did not select the away thread',
      'document.querySelector("[data-thread-detail]")?.getAttribute("data-thread-detail") === "contract.cyprus.tin-ada"',
    )
    await click(cdp, '[data-thread-detail="contract.cyprus.tin-ada"] .thread-map-link')
    await assert(
      cdp,
      width,
      'Show on map did not replace the Journal with the world chart',
      '!!document.querySelector(".map-world") && !document.querySelector("#journal-panel")',
    )

    process.stdout.write(
      `journal:live ${width} - pointer tabs, filters, search, selection, Show on map\n`,
    )
  })
}
