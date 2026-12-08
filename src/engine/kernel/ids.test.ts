/**
 * The identifier helpers the content linter and the loader share.
 *
 * They are pure string work, so the tests read the contract directly: a namespaced id needs
 * its own prefix and a body after it, the file name is the last segment, and the branded
 * casts are identity at runtime — the brand lives only in the type.
 */

import { describe, expect, it } from 'vitest'

import {
  asCharacterId,
  asDay,
  asDestinationId,
  asEventId,
  asGoodId,
  asRouteId,
  expectedFileName,
  idSegment,
  isNamespacedId,
} from './ids'

describe('namespaced ids', () => {
  it('accepts an id that carries its own prefix and a body', () => {
    expect(isNamespacedId('dest.ugarit', 'destination')).toBe(true)
    expect(isNamespacedId('char.ugarit.amnit', 'character')).toBe(true)
  })

  it('rejects the wrong prefix or a prefix with nothing after it', () => {
    expect(isNamespacedId('route.ugarit-cyprus', 'destination')).toBe(false)
    expect(isNamespacedId('dest.', 'destination')).toBe(false)
    expect(isNamespacedId('', 'destination')).toBe(false)
  })
})

describe('id segments and file names', () => {
  it('reads the last dot segment of a dotted id', () => {
    expect(idSegment('char.ugarit.amnit')).toBe('amnit')
    expect(idSegment('dest.')).toBe('')
  })

  it('returns a bare id whole, because it has no namespace to strip', () => {
    expect(idSegment('grain')).toBe('grain')
  })

  it('names the file an authored entity lives in', () => {
    expect(expectedFileName('char.ugarit.amnit')).toBe('amnit.json')
  })
})

describe('branded casts', () => {
  it('are identity at runtime, because the brand is a type-level mark', () => {
    expect(asDestinationId('dest.ugarit')).toBe('dest.ugarit')
    expect(asRouteId('route.ugarit-cyprus')).toBe('route.ugarit-cyprus')
    expect(asCharacterId('char.ugarit.amnit')).toBe('char.ugarit.amnit')
    expect(asGoodId('good.grain')).toBe('good.grain')
    expect(asEventId('evt.test.day')).toBe('evt.test.day')
    expect(asDay(12)).toBe(12)
  })
})
