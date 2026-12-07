import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * Layout promises that jsdom cannot measure: the page is a viewport, not a document.
 * Charts, ledgers and scenes each get one full-height surface and scroll internally
 * where a list or a passage is longer than the room. These read the one stylesheet for
 * the declarations a regression would quietly break.
 */
const CSS = readFileSync(join(process.cwd(), 'src', 'ui', 'theme.css'), 'utf8').replace(/\s+/g, ' ')

function block(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  // Match complete selectors, not a suffix of a descendant selector such as
  // `.stage-scene .beat-art .art-plate` for `.art-plate`.
  const matches = [
    ...CSS.matchAll(new RegExp(`(?:^|[}{]|\\*/)\\s*${escaped}\\s*\\{([^}]*)\\}`, 'g')),
  ]
  return matches.map((match) => match[1]).join(' ')
}

describe('viewport layout', () => {
  it('keeps the chart and the traveller rail as one viewport', () => {
    expect(block('.game-atlas')).toContain('height: 100dvh')
    expect(block('.game-atlas')).toContain('overflow: hidden')
    const columns = CSS.match(
      /\.game \{ display: grid;.*?grid-template-columns: clamp\(([\d.]+)rem/,
    )
    expect(columns).not.toBeNull()
    // 10rem starved the header to 122 px at 816 px; 11.5rem leaves the words room.
    expect(Number(columns?.[1])).toBeGreaterThanOrEqual(11.5)
  })

  it('gives each ledger a screen of its own without growing the document', () => {
    expect(block('.game-atlas .stage-ledger')).toContain('position: absolute')
    expect(block('.game-atlas .stage-ledger')).toContain('overflow: hidden')
    expect(CSS).toContain(
      '.ledger-screen { width: 100%; height: 100%; overflow: auto;',
    )
    expect(CSS).toContain('.ledger-screen .panel { width: min(100rem, 100%); min-height: 100%;')
    expect(CSS).not.toContain('.rail-sheet {')
  })

  it('makes the scene its own viewport instead of a page under the rail', () => {
    expect(block('.game-scene')).toContain('height: 100dvh')
    expect(block('.game-scene')).toContain('overflow: hidden')
    expect(block('.game-scene .stage-scene')).toContain('position: absolute')
    expect(CSS).toContain(
      '.stage-scene .scene { width: min(100%, 96rem); height: 100%; min-height: 0;',
    )
    expect(CSS).not.toContain('calc(100dvh - 8rem)')
    expect(block('.stage-scene .scene > .story')).toContain('overflow-y: auto')
  })

  it('lets the picture fill its column and leaves the ratio to the image', () => {
    const plate = block('.art-plate')
    expect(plate).toContain('width: 100%')
    expect(plate).toContain('height: auto')
    expect(plate).not.toContain('max-height')
    expect(CSS).toContain('grid-template-columns: minmax(0, clamp(12rem, 27vw, 27rem))')
  })

  it('lets the local sketch fill the canvas rather than letterboxing a square', () => {
    const frame = block('.map-canvas-local .map-frame')
    expect(frame).toContain('width: 100%')
    expect(frame).toContain('height: 100%')
    expect(frame).toContain('aspect-ratio: auto')
  })

  it('floats the reading over the chart without resizing it', () => {
    expect(block('.map-world .map-canvas')).toContain('right: 0')
    expect(CSS).toContain('.map-world .map-inspector.side-left')
    expect(CSS).toContain('pointer-events: none')
    expect(CSS).not.toContain('.map-world:not(.has-reading) .map-canvas')
    expect(CSS).toContain('.map-fog-ground')
  })
})