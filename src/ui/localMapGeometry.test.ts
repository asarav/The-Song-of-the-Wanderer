import { describe, expect, it } from 'vitest'

import { localGround } from './localMapGeometry'

describe('a town’s own ground', () => {
  it('draws the same town the same way every time', () => {
    const first = localGround('dest.ugarit', 5, 'port')
    const again = localGround('dest.ugarit', 5, 'port')
    expect(again).toEqual(first)
  })

  it('gives two towns different ground', () => {
    const ugarit = localGround('dest.ugarit', 5, 'port')
    const knossos = localGround('dest.knossos', 4, 'city')
    expect(ugarit.towers).not.toEqual(knossos.towers)
    const shared = ugarit.blocks.filter((block) => knossos.blocks.includes(block))
    expect(shared.length).toBeLessThan(ugarit.blocks.length)
  })

  it('writes a city’s wall with its citadel inside it', () => {
    const port = localGround('dest.cyprus', 4, 'port')
    const city = localGround('dest.mycena', 4, 'city')
    expect(city.towers.length).toBeGreaterThan(port.towers.length)
    expect(city.towers.length).toBeLessThanOrEqual(21)
  })

  it('keeps every tower on the sheet', () => {
    for (const id of ['dest.ugarit', 'dest.knossos', 'dest.emar', 'dest.pylos']) {
      for (const [x, y] of localGround(id, 4, 'city').towers) {
        expect(x).toBeGreaterThan(20)
        expect(x).toBeLessThan(130)
        expect(y).toBeGreaterThan(10)
        expect(y).toBeLessThan(90)
      }
    }
  })
})
