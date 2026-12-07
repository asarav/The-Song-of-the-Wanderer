import { describe, expect, it } from 'vitest'

import { DEED_HONOR, clampHonor, honorAfterDeed, honorBand } from './honor'
import { DEED_KINDS, HONOR_MAX, HONOR_START } from './schema'

describe('honor bands', () => {
  it('names the band at each inclusive edge, lowest first', () => {
    expect(honorBand(0)).toBe('kept')
    expect(honorBand(24)).toBe('kept')
    expect(honorBand(25)).toBe('watched')
    expect(honorBand(44)).toBe('watched')
    expect(honorBand(45)).toBe('ordinary')
    expect(honorBand(69)).toBe('ordinary')
    expect(honorBand(70)).toBe('trusted')
    expect(honorBand(89)).toBe('trusted')
    expect(honorBand(90)).toBe('remembered')
    expect(honorBand(HONOR_MAX)).toBe('remembered')
  })

  it('clamps outside its range instead of spoiling the band', () => {
    expect(clampHonor(-1)).toBe(0)
    expect(clampHonor(HONOR_MAX + 1)).toBe(HONOR_MAX)
    expect(honorBand(-20)).toBe('kept')
    expect(honorBand(HONOR_MAX + 20)).toBe('remembered')
  })

  it('starts the traveller in the ordinary band', () => {
    expect(HONOR_START).toBeGreaterThanOrEqual(45)
    expect(HONOR_START).toBeLessThan(70)
    expect(honorBand(HONOR_START)).toBe('ordinary')
  })
})

describe('deeds and honor', () => {
  it('names a movement for every deed kind', () => {
    expect(Object.keys(DEED_HONOR).sort()).toEqual([...DEED_KINDS].sort())
    for (const kind of DEED_KINDS) expect(typeof DEED_HONOR[kind]).toBe('number')
  })

  it('moves honor by the table, clamped to its range', () => {
    expect(honorAfterDeed(50, 'helped')).toBe(54)
    expect(honorAfterDeed(50, 'betrayed')).toBe(42)
    expect(honorAfterDeed(50, 'traded')).toBe(50)
    expect(honorAfterDeed(97, 'helped')).toBe(HONOR_MAX)
    expect(honorAfterDeed(2, 'betrayed')).toBe(0)
  })
})
