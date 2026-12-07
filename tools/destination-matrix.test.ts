import { describe, expect, it } from 'vitest'

import type { ContentIndex } from '../src/engine/content'
import { destinationMatrix, matrixProblems, textureProblems } from './destination-matrix'
import { loadContent } from './simulate'

describe('destination × phase activity matrix', () => {
  it('gives every destination-phase pair its own four activities and an arrival', async () => {
    const index = await loadContent()
    expect(matrixProblems(index)).toEqual([])
  })

  it('writes the texture behind every market and passage node', async () => {
    const index = await loadContent()
    expect(textureProblems(index)).toEqual([])
  })

  it('refuses a destination missing its definition-of-done pieces', async () => {
    const index = await loadContent()
    const ugarit = index.destinations.get('dest.ugarit')
    if (!ugarit) throw new Error('Ugarit missing')
    const broken = {
      ...ugarit,
      art: undefined,
      night: undefined,
      beatArt: [],
      cast: [],
      mapPosition: undefined,
      provenance: { confidence: 'documented', sources: [] },
    }
    const destinations = new Map(index.destinations)
    destinations.set('dest.ugarit', broken as typeof ugarit)
    const virtual = { ...index, destinations } as ContentIndex
    const errors = textureProblems(virtual).join('\n')
    expect(errors).toContain('dest.ugarit: no night text')
    expect(errors).toContain('dest.ugarit: no night art')
    expect(errors).toContain('dest.ugarit: no hero art')
    expect(errors).toContain('dest.ugarit: no provenance source')
    expect(errors).toContain('dest.ugarit: no schematic mapPosition')
    expect(errors).toContain('dest.ugarit: 0 intro plates for 5 beats')
    expect(errors).toContain('dest.ugarit: 0 named cast; the destination needs at least 2')
  })

  it('refuses a road with no encounter deck', async () => {
    const index = await loadContent()
    const route = [...index.routes.values()].find(
      (entry) => entry.from === 'dest.ugarit' || entry.to === 'dest.ugarit',
    )
    if (!route) throw new Error('Ugarit road missing')
    const routes = new Map(index.routes)
    routes.set(route.id, { ...route, encounters: [] })
    const virtual = { ...index, routes } as ContentIndex
    expect(textureProblems(virtual).join('\n')).toContain(
      `dest.ugarit/${route.id}: no encounter deck on this road`,
    )
  })

  it('refuses a recurring character with no portrait, scene or place', async () => {
    const index = await loadContent()
    const character = [...index.characters.values()].find(
      (entry) => entry.tier === 'recurring' || entry.tier === 'major',
    )
    if (!character) throw new Error('recurring character missing')
    const broken = {
      ...character,
      art: undefined,
      dialogue: undefined,
      dialogueByDestination: {},
      presence: [],
    }
    const characters = new Map(index.characters)
    characters.set(character.id, broken as typeof character)
    const virtual = { ...index, characters } as ContentIndex
    const errors = textureProblems(virtual).join('\n')
    expect(errors).toContain(`${character.id}: no portrait`)
    expect(errors).toContain(`${character.id}: no scene`)
    expect(errors).toContain(`${character.id}: no place; the character cannot be met`)
  })

  it('pairs every destination with exactly one phase', async () => {
    const index = await loadContent()
    const rows = destinationMatrix(index)
    expect(rows.length).toBeGreaterThanOrEqual(10)
    for (const row of rows) {
      expect(row.phase, row.destination).toBeTruthy()
      expect(row.activities, row.destination).toBeGreaterThanOrEqual(4)
      expect(row.arrivals, row.destination).toBeGreaterThanOrEqual(1)
    }
  })
})
