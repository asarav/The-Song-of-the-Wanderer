import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * Two layout promises the browser preflight found broken. jsdom computes no layout, so this
 * reads the one stylesheet for the declarations that keep them true: the reading rail never
 * narrows until its header clips, and the recap after a scene is a panel in the reading
 * column rather than a full-screen lid that eats the next click.
 */
const CSS = readFileSync(join(process.cwd(), 'src', 'ui', 'theme.css'), 'utf8')

function block(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`, 'm').exec(CSS)
  return match?.[1] ?? ''
}

describe('narrow-window layout', () => {
  it('keeps the rail wide enough for the date and place to wrap inside it', () => {
    const columns = block('.game').match(/grid-template-columns:\s*clamp\(([\d.]+)rem/)
    expect(columns).not.toBeNull()
    // 10rem starved the header to 122 px at 816 px; 11.5rem leaves the words room.
    expect(Number(columns?.[1])).toBeGreaterThanOrEqual(11.5)
  })

  it('lets the header words wrap rather than cut at the rail edge', () => {
    expect(block('.sidebar .where p')).toContain('overflow-wrap')
    expect(block('.sidebar .where .place')).toContain('overflow-wrap')
  })

  it('draws the recap card in the reading column, not over the whole interface', () => {
    expect(CSS).not.toContain('.scene-exit-backdrop')
    const card = block('.scene-exit')
    expect(card).not.toContain('position: fixed')
    expect(card).toContain('max-width')
  })

  it('pins the port heading while the arrival and places scroll under it', () => {
    expect(block('.destination-head')).toContain('position: sticky')
    expect(block('.destination-head')).toContain('top: 0')
  })

  it('puts two places to a row on a wide page and one on a narrow one', () => {
    const list = block('.destination-place-list')
    expect(list).toContain('display: grid')
    expect(list).toContain('repeat(auto-fit, minmax(17rem, 1fr))')
  })
})
