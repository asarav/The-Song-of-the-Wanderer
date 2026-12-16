/**
 * Render the real screens for the layout preflight.
 *
 * This page is not part of the game. The fixture module builds one deterministic state,
 * this file sets the store to the requested screen and renders the ordinary `<App>` so a
 * browser can measure what a player actually sees. The measurement runner only trusts the
 * page after `__measureReady` is set, which waits for fonts and one paint.
 */

import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'

import { useGameStore } from '@store/gameStore'
import '@ui/theme.css'
import { App } from '@ui/App'
import { ErrorBoundary } from '@ui/ErrorBoundary'
import { MEASURE_SCREENS } from '@ui/measureScreens'
import { createMeasureFixture, type MeasureScreen } from './measureFixture'

declare global {
  interface Window {
    __measureReady?: boolean
    __measureScreen?: (screen: string, place?: string, depth?: 'local' | 'world') => Promise<void>
    __measureExtra?: (extra: string) => Promise<void>
    __measureDialogueNode?: (dialogue: string, node: string, place?: string) => Promise<void>
    __measureSceneAudit?: () => string[]
  }
}

const index = useGameStore.getState().index
const fixture = createMeasureFixture(index)

function isMeasureScreen(value: string): value is MeasureScreen {
  return (MEASURE_SCREENS as readonly string[]).includes(value)
}

function applyMeasurement(
  screen: MeasureScreen,
  place: string | null,
  destination: string | null,
  depth: 'local' | 'world' = 'local',
): void {
  useGameStore.setState({
    state: fixture.stateFor(screen, Boolean(place), destination),
    screen: screen === 'crossing' || screen === 'roads' || screen === 'run-over' ? 'map' : screen,
    placeId: null,
    feedback: null,
    timePassed: null,
    sfx: null,
    sceneExit: null,
    nightPending: false,
    dialogueLog: [],
    readPassages: [],
    travelRoute: screen === 'roads' ? 'route.byblos-kadesh' : null,
    mapPlace: screen === 'map' ? place : null,
    // The map has two charts, drawn from different data: the quarter and the known world.
    // The gate and the state captures both ask for the depth they mean instead of assuming.
    mapDepth: depth,
  })
}

function afterPaint(): Promise<void> {
  return new Promise((resolve) => {
    void document.fonts.ready.then(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo(0, 0)
          window.__measureReady = true
          resolve()
        })
      })
    })
  })
}

/** A surface that throws, so the measured crash surface is the boundary's real output. */
function BrokenSurface(): never {
  throw new Error('measure: the surface failed to draw')
}

const query = new URLSearchParams(window.location.search)
const root = createRoot(document.getElementById('root')!)
const failureMode = query.get('failure')

if (failureMode === 'render' || failureMode === 'content') {
  /*
   * The two failure panels are shipped UI, not test doubles. The accessibility gate opens
   * them here: a render fault through the real boundary, and a content-load fault through
   * the real App reading an injected message.
   */
  root.render(
    failureMode === 'render' ? (
      <ErrorBoundary>
        <BrokenSurface />
      </ErrorBoundary>
    ) : (
      <App failure="The content index could not be loaded (404)." />
    ),
  )
  window.__measureScreen = async (): Promise<void> => {
    await afterPaint()
  }
  void afterPaint()
} else {
  const requested = query.get('screen') ?? 'map'
  const screen: MeasureScreen = isMeasureScreen(requested) ? requested : 'map'

  applyMeasurement(
    screen,
    query.get('place'),
    query.get('dest'),
    query.get('depth') === 'world' ? 'world' : 'local',
  )
  root.render(<App />)

  window.__measureScreen = async (next, place = '', depth = 'local'): Promise<void> => {
    if (!isMeasureScreen(next)) throw new Error(`unknown measure screen ${next}`)
    window.__measureReady = false
    applyMeasurement(next, place || null, null, depth === 'world' ? 'world' : 'local')
    await afterPaint()
  }

  /**
   * The two surfaces the accessibility gate opens beyond the layout list: the People
   * Record tab with a contract to set down, and the Roads booking panel with a place held
   * today, so the boarding control is measured rather than inferred. Neither state is used
   * by a layout screen, so the height budgets keep measuring what they measured.
   */
  window.__measureDialogueNode = async (
    dialogue: string,
    node: string,
    place = '',
  ): Promise<void> => {
    window.__measureReady = false
    const state = fixture.dialogueScene(dialogue, node, place || undefined)
    flushSync(() => {
      useGameStore.setState({
        state,
        screen: 'scene',
        placeId: place || null,
        feedback: null,
        timePassed: null,
        sfx: null,
        sceneExit: null,
        nightPending: false,
        dialogueLog: [],
        readPassages: [],
        travelRoute: null,
        mapPlace: null,
        mapDepth: 'local',
      })
    })
    const images = [...document.querySelectorAll('.stage-scene img.art-plate')]
    await Promise.race([
      Promise.all(
        images.map((image) =>
          image instanceof HTMLImageElement && image.complete
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                image.addEventListener('load', () => resolve(), { once: true })
                image.addEventListener('error', () => resolve(), { once: true })
              }),
        ),
      ),
      new Promise<void>((resolve) => setTimeout(resolve, 2500)),
    ])
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    window.__measureReady = true
  }

  /**
   * Read the rendered scene: no overlap, no horizontal overflow, every paragraph and
   * choice reachable in its scroll surface, bounded pictures, and readable contrast.
   * Returns an empty list only when the beat is clean.
   */
  window.__measureSceneAudit = (): string[] => {
    const errors: string[] = []
    const scene = document.querySelector<HTMLElement>('.stage-scene .scene')
    if (!scene) return ['no .stage-scene .scene rendered']
    const vw = window.innerWidth
    const vh = window.innerHeight
    const rect = (el: Element): DOMRect => el.getBoundingClientRect()
    const visible = (el: Element): boolean => {
      const r = rect(el)
      const style = getComputedStyle(el)
      return (
        r.width > 0 && r.height > 0 && style.visibility !== 'hidden' && style.display !== 'none'
      )
    }
    const describe = (el: Element): string => {
      const tag = el.tagName.toLowerCase()
      const cls =
        typeof el.className === 'string' && el.className
          ? `.${el.className.trim().split(/\s+/).join('.')}`
          : ''
      const text = (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 42)
      return `${tag}${cls} "${text}"`
    }
    const intersect = (a: DOMRect, b: DOMRect): DOMRect => {
      const left = Math.max(a.left, b.left)
      const top = Math.max(a.top, b.top)
      const right = Math.min(a.right, b.right)
      const bottom = Math.min(a.bottom, b.bottom)
      return new DOMRect(left, top, Math.max(0, right - left), Math.max(0, bottom - top))
    }
    const visibleRect = (el: Element): DOMRect => {
      let clipped = rect(el)
      let parent: Element | null = el.parentElement
      while (parent && parent !== document.documentElement) {
        const style = getComputedStyle(parent)
        if (
          /(hidden|auto|scroll|clip)/.test(style.overflowX) ||
          /(hidden|auto|scroll|clip)/.test(style.overflowY)
        ) {
          clipped = intersect(clipped, rect(parent))
        }
        parent = parent.parentElement
      }
      return clipped
    }
    if (document.documentElement.scrollWidth > vw + 1) {
      errors.push(`page overflows horizontally (${document.documentElement.scrollWidth} > ${vw})`)
    }
    // Horizontal overflow inside any reading surface, at rest.
    for (const el of [
      scene,
      ...scene.querySelectorAll<HTMLElement>('.story, .choices, .story-beat, .choice, .story-next'),
    ]) {
      if (!visible(el)) continue
      if (el.scrollWidth > el.clientWidth + 1) {
        errors.push(
          `${describe(el)} overflows horizontally (${el.scrollWidth} > ${el.clientWidth})`,
        )
      }
      const r = rect(el)
      if (r.left < -1 || r.right > vw + 1) {
        errors.push(`${describe(el)} leaves the viewport horizontally`)
      }
    }
    // Pictures are real, fetched, bounded, and never cover prose or controls.
    const pictures = [...scene.querySelectorAll<HTMLImageElement>('img.art-plate')]
    const textBlocks = [
      ...scene.querySelectorAll<HTMLElement>('p, .choice, .story-next button'),
    ].filter(visible)
    for (const image of pictures) {
      const r = rect(image)
      if (!image.complete || image.naturalWidth <= 0) {
        errors.push(`picture ${image.getAttribute('src') ?? image.alt} was not fetched`)
      }
      if (r.height > Math.min(vh * 0.45, 28 * 16 + 2) + 1) {
        errors.push(
          `picture ${image.getAttribute('src') ?? image.alt} is ${Math.round(r.height)}px tall`,
        )
      }
      if (r.height < 20) {
        errors.push(
          `picture ${image.getAttribute('src') ?? image.alt} collapsed to ${Math.round(r.height)}px`,
        )
      }
      const shown = visibleRect(image)
      if (shown.width <= 1 || shown.height <= 1) {
        errors.push(`picture ${image.getAttribute('src') ?? image.alt} is fully clipped`)
      }
      for (const block of textBlocks) {
        const b = visibleRect(block)
        if (b.width <= 1 || b.height <= 1) continue
        const overlapX = Math.min(shown.right, b.right) - Math.max(shown.left, b.left)
        const overlapY = Math.min(shown.bottom, b.bottom) - Math.max(shown.top, b.top)
        if (overlapX > 2 && overlapY > 2) {
          errors.push(`picture overlaps ${describe(block)}`)
        }
      }
    }
    // Every paragraph and button can be scrolled into view inside the nearest scroll surface.
    const reachable = (el: HTMLElement): boolean => {
      let parent: HTMLElement | null = el.parentElement
      while (parent && parent !== scene) {
        const style = getComputedStyle(parent)
        if (
          /(auto|scroll)/.test(style.overflowY) &&
          parent.scrollHeight > parent.clientHeight + 1
        ) {
          const before = parent.scrollTop
          const pr = rect(parent)
          const er = rect(el)
          const max = parent.scrollHeight - parent.clientHeight
          parent.scrollTop = Math.max(0, Math.min(max, parent.scrollTop + er.top - pr.top - 4))
          const at = rect(el)
          let ok = at.bottom > pr.top + 2 && at.top < pr.bottom - 2
          // A paragraph taller than its pane can still be read to its last line.
          if (!ok && at.height > pr.height) {
            parent.scrollTop = max
            const end = rect(el)
            ok = end.bottom <= pr.bottom + 2 && end.bottom > pr.top + 2
          }
          parent.scrollTop = before
          if (!ok) return false
        }
        parent = parent.parentElement
      }
      return true
    }
    const controls = [
      ...scene.querySelectorAll<HTMLElement>('p, .choice, .story-next button'),
    ].filter(visible)
    for (const el of controls) {
      if (!reachable(el)) errors.push(`${describe(el)} is clipped in its scroll surface`)
      const r = rect(el)
      if (r.width < 1 || r.height < 1) errors.push(`${describe(el)} has no visible box`)
    }
    // Focus must not create horizontal overflow or push a choice out of its column.
    for (const choice of [...scene.querySelectorAll<HTMLElement>('.choice')]
      .filter(visible)
      .slice(0, 6)) {
      choice.focus({ preventScroll: true })
      if (choice.scrollWidth > choice.clientWidth + 1) {
        errors.push(`focused ${describe(choice)} overflows horizontally`)
      }
      choice.blur()
    }
    // Readable contrast for prose, enabled choices, and the Continue button.
    const parse = (value: string): [number, number, number, number] => {
      const match = /rgba?\(([^)]+)\)/.exec(value)
      if (!match) return [0, 0, 0, 1]
      const parts = (match[1] ?? '')
        .split(/[,\s/]+/)
        .filter(Boolean)
        .map(Number)
      return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1]
    }
    const over = (top: number[], bottom: number[]): number[] => {
      const alpha = top[3] ?? 1
      return [
        top[0]! * alpha + bottom[0]! * (1 - alpha),
        top[1]! * alpha + bottom[1]! * (1 - alpha),
        top[2]! * alpha + bottom[2]! * (1 - alpha),
        1,
      ]
    }
    const parseImageColors = (value: string): number[][] => {
      const found: number[][] = []
      for (const match of value.matchAll(/#([0-9a-f]{6})\b/gi)) {
        const hex = match[1] ?? ''
        found.push([
          parseInt(hex.slice(0, 2), 16),
          parseInt(hex.slice(2, 4), 16),
          parseInt(hex.slice(4, 6), 16),
          1,
        ])
      }
      for (const match of value.matchAll(/rgba?\(([^)]+)\)/g)) {
        const parts = (match[1] ?? '')
          .split(/[,\s/]+/)
          .filter(Boolean)
          .map(Number)
        if ((parts[3] ?? 1) > 0)
          found.push([parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1])
      }
      return found
    }
    const backgroundCandidates = (el: Element): number[][] => {
      const layers: number[][] = []
      const gradient: number[][] = []
      let node: Element | null = el
      let first = true
      while (node) {
        const style = getComputedStyle(node)
        const bg = parse(style.backgroundColor)
        if (bg[3]! > 0) layers.push(bg)
        if (first && style.backgroundImage !== 'none' && gradient.length === 0) {
          gradient.push(...parseImageColors(style.backgroundImage))
        }
        first = false
        if (bg[3]! >= 0.999) break
        node = node.parentElement
      }
      let base = [255, 255, 255, 1]
      for (let index = layers.length - 1; index >= 0; index -= 1) {
        base = over(layers[index]!, base)
      }
      return gradient.length > 0 ? gradient.map((color) => over(color, base)) : [base]
    }
    const luminance = (rgb: number[]): number => {
      const channel = (value: number): number => {
        const v = value / 255
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
      }
      return 0.2126 * channel(rgb[0]!) + 0.7152 * channel(rgb[1]!) + 0.0722 * channel(rgb[2]!)
    }
    const contrastTargets = [
      ...scene.querySelectorAll<HTMLElement>(
        '.story p, .choice:not(:disabled), .story-next button',
      ),
    ].filter(visible)
    for (const el of contrastTargets) {
      if (
        el.closest('.story-next') &&
        getComputedStyle(el.parentElement ?? el).backgroundImage !== 'none' &&
        el.tagName !== 'BUTTON'
      )
        continue
      const style = getComputedStyle(el)
      const fg = parse(style.color)
      const size = parseFloat(style.fontSize || '16')
      const large = size >= 24 || (size >= 18.66 && parseInt(style.fontWeight || '400', 10) >= 700)
      const floor = large ? 3 : 4.5
      const candidates = backgroundCandidates(el)
      const ratios = candidates.map((bg) => {
        const a = luminance(over(fg, bg))
        const b = luminance(bg)
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
      })
      const ratio = Math.min(...ratios)
      if (ratio + 0.05 < floor) {
        errors.push(`${describe(el)} contrast ${ratio.toFixed(2)} < ${floor}`)
      }
    }
    return errors.slice(0, 12)
  }

  window.__measureExtra = async (extra: string): Promise<void> => {
    window.__measureReady = false
    if (extra === 'people-record') {
      useGameStore.setState({
        state: fixture.peopleRecord(),
        screen: 'characters',
        placeId: null,
        feedback: null,
        timePassed: null,
        sfx: null,
        sceneExit: null,
        nightPending: false,
        dialogueLog: [],
        readPassages: [],
        travelRoute: null,
        mapPlace: null,
      })
    } else if (extra === 'place-card') {
      // The place reading surface, open on a quarter the opening can walk to. The extra
      // exists so the drop cap is looked at in a capture rather than inferred from CSS.
      useGameStore.setState({
        state: fixture.stateFor('map', false, null),
        screen: 'map',
        placeId: 'act.ugarit.market',
        feedback: null,
        timePassed: null,
        sfx: null,
        sceneExit: null,
        nightPending: false,
        dialogueLog: [],
        readPassages: [],
        travelRoute: null,
        mapPlace: null,
      })
    } else if (extra === 'roads-booked') {
      const booked = fixture.roadsBooked()
      useGameStore.setState({
        state: booked.state,
        screen: 'map',
        placeId: null,
        feedback: null,
        timePassed: null,
        sfx: null,
        sceneExit: null,
        nightPending: false,
        dialogueLog: [],
        readPassages: [],
        travelRoute: booked.travelRoute,
        mapPlace: null,
      })
    } else {
      throw new Error(`unknown measure extra ${extra}`)
    }
    await afterPaint()
  }

  void afterPaint()
}
