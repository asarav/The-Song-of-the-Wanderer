import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { findBritishSpellings, findMetaNotes } from './copyRules'
import { deedKindLabel, exploreQuoteLine, placeKindLabel } from './labels'
import { readUiCss, readUiSource } from './sourceText'

/**
 * The interface is read by a trader, not by whoever builds it. Comments may say what they
 * like; the strings and JSX that reach the screen may not mention the build, and no screen
 * may print a raw content id (a `dest.…` or `route.…` in a cell is a working note left on
 * screen).
 */
const source = readUiSource()
/** Alt text is read aloud by a screen reader, so it is player-facing copy too. */
const artSource = readFileSync(new URL('./art.ts', import.meta.url), 'utf8')
const themeSource = readUiCss()

const shipped = source
  .replace(/\/\*[\s\S]*?\*\//g, '') // block comments, including JSX comments
  .replace(/(^|[^:])\/\/.*$/gm, '$1') // line comments, leaving `https://` alone

/**
 * The copy a player can actually read: prose lines in JSX and quoting strings, without
 * any line that is code (a brace, a quote, a call or a comparison). Content ids carry
 * their authored spelling and have no spaces, so they drop out of the literal scan.
 */
const visible = [
  ...shipped
    .split('\n')
    .map((line) => line.trim())
    .filter(
      (line) =>
        line.length > 3 &&
        /\s/.test(line) &&
        !/[;{}()=<>[\]"'`]/.test(line) &&
        !/^(import|export|const|return|if|else|for|while)\b/.test(line),
    ),
  ...[...`${shipped}\n${artSource}`.matchAll(/(['"])([^'"\\\n]{8,})\1/g)]
    .map((match) => match[2] ?? '')
    .filter((text) => /\s/.test(text) && !/^[a-z0-9]+(\.[a-z0-9-]+)+$/i.test(text)),
].join('\n')

/** The text inside every `<p className="note …">`. */
const notes = [...shipped.matchAll(/<p[^>]*className="note[^"]*"[^>]*>([\s\S]*?)<\/p>/g)]
  .map((match) => match[1] ?? '')
  .join('\n')

const DEVELOPER_WORDS: [RegExp, string][] = [
  [/the slice/i, 'the slice'],
  [/this game/i, 'this game'],
  [/the game/i, 'the game'],
  [/the player/i, 'the player'],
  [/graybox/i, 'graybox'],
  [/prototype/i, 'prototype'],
  [/placeholder/i, 'placeholder'],
  [/dossier/i, 'dossier'],
  [/developer/i, 'developer'],
  [/simulation/i, 'simulation'],
  [/save format/i, 'save format'],
]

describe('interface copy', () => {
  it('never addresses the build', () => {
    const found = DEVELOPER_WORDS.filter(([pattern]) => pattern.test(shipped)).map(
      ([, word]) => word,
    )
    expect(found).toEqual([])
  })

  it("keeps every price and the purse in the traveler's own silver", () => {
    // A destination's `currency` is a description of the place, never a second purse.
    expect(shipped).not.toMatch(/\.currency\b/)
    expect(shipped).toContain('Prices are in shekels of silver')
    expect(shipped).toContain('Your purse is silver by weight')
  })

  it("states how a sale compares with the cargo's cost", () => {
    expect(shipped).toContain('Gain / loss')
    expect(shipped).toContain(
      'Gain compares the sale price for one unit with the average price you paid',
    )
    expect(shipped).toContain('says “unknown”')
  })

  it('defines the one health track and the two supply day-counts', () => {
    expect(shipped).toContain('Health</strong> is your one bar')
    expect(shipped).toMatch(/Food and Water are\s+day-counts/)
    expect(shipped).toContain('Pass a day (errands, no recovery)')
    expect(shipped).toContain('Rest three days (heals 6, uses 2 Food and Water)')
    expect(
      source.match(/Act I is complete; the roads stay open\. The Nile is next\./g),
    ).toHaveLength(1)
    expect(shipped).toContain('Act I is complete')
    expect(shipped).toContain('Keep walking')
    expect(shipped).toContain('Grain stays cargo')
    expect(shipped).toContain('until your Food runs out')
  })

  it('keeps the drop-cap gap and drops the retired scene-exit rules', () => {
    expect(shipped).toContain('<span className="drop-cap-rest">{rest}</span>')
    expect(themeSource).toMatch(/\.drop-cap-rest\s*\{[^}]*white-space: pre-wrap/)
    expect(themeSource).not.toContain('.scene-exit-line')
  })

  it('labels the passage terms instead of hiding them in a sentence', () => {
    for (const term of ['Departs', 'Days', 'Fare', 'Hold', 'Condition']) {
      expect(shipped).toContain(`<dt>${term}</dt>`)
    }
    expect(shipped).toContain('Fare short ${shekels(shortFare)}')
    expect(shipped).toContain('Hold over ${overWeight}')
    expect(shipped).toContain('Health ${exertion}')
    expect(shipped).toContain('Food / Water each leg: {row.supplies}')
  })

  it('draws fog as a dotted surface and names the local shapes', () => {
    expect(shipped).toContain('map-fog-ground')
    expect(shipped).toContain('map-fog-speck')
    expect(shipped).toContain('map-fog-cell')
    expect(shipped).not.toContain('map-fog-hatch')
    expect(shipped).not.toContain('map-fog-line')
    expect(shipped).not.toContain('map-land-hatch')
    expect(shipped).not.toContain('map-region-hatch')
    expect(shipped).not.toContain('region-tone-')
    expect(themeSource).not.toContain('map-land-hatch')
    expect(themeSource).not.toContain('map-region-hatch')
    expect(themeSource).not.toContain('region-tone-')
    expect(shipped).not.toContain('no account')
    // The key names the kind of place, so an Emar landing is not called a Ugarit harbor mole.
    expect(shipped).toContain("harbour: 'landing'")
    expect(shipped).toContain("palace: 'seat of power'")
    expect(shipped).not.toContain('harbor mole')
    expect(shipped).not.toContain('palace tower')
  })

  it('keeps fog off known labels and sizes known region labels to fit', () => {
    const unknownBranch = shipped.slice(
      shipped.indexOf('if (!region.known)'),
      shipped.indexOf('const name ='),
    )
    expect(unknownBranch).toContain('map-region fog')
    expect(unknownBranch).not.toContain('map-fog-hatch')
    expect(shipped).toMatch(/if \(region\.id === currentPlace\?\.regionId\) return null/)
    expect(shipped).toContain('const size = regionLabelSize(name, region.radius)')
    expect(shipped).toContain('fontSize={size}')
  })

  it('never prints a raw content id', () => {
    expect(shipped).not.toMatch(
      /['"`](dest|route|good|char|faction|lang|dlg|evt|journal|name|transport)\.[a-z0-9]/,
    )
  })

  it('keeps the visible copy in one dialect', () => {
    expect(findBritishSpellings(visible)).toEqual([])
  })

  it('labels the kinds the engine stores in British spelling', () => {
    expect(placeKindLabel('harbour')).toBe('harbor')
    expect(deedKindLabel('travelled')).toBe('traveled')
    for (const label of [placeKindLabel('harbour'), deedKindLabel('travelled')]) {
      expect(findBritishSpellings(label)).toEqual([])
    }
  })

  it('never explains the drawing instead of the world', () => {
    expect(findMetaNotes(notes)).toEqual([])
  })

  // The broken fixtures prove the two rules above can fail; a rule that never fires is
  // indistinguishable from a rule that is not wired up.
  it('catches a British spelling when one is present', () => {
    expect(findBritishSpellings('The harbour is quiet this morning.')).toEqual(['harbour'])
  })

  it('catches a note about the drawing when one is present', () => {
    expect(findMetaNotes('Footprints are a sketch of a quarter.')).toEqual(['"sketch of"'])
  })
})

describe('the plan a mark shows', () => {
  const plan = {
    days: 5,
    landfall: 'Byblos',
    food: 2,
    water: 4,
    grain: 0,
    shortFood: 0,
    shortWater: 0,
    fare: 0,
  }

  it('names the days, the food and the water of a passage', () => {
    expect(exploreQuoteLine(plan)).toBe('5 days to Byblos · 2 food, 4 water')
  })

  it('names the fare the crossing takes at the rail', () => {
    expect(exploreQuoteLine({ ...plan, fare: 8 })).toBe(
      '5 days to Byblos · 2 food, 4 water, 8 shekels',
    )
  })

  it('names what is short before the traveller leaves', () => {
    expect(exploreQuoteLine({ ...plan, shortFood: 1, shortWater: 2 })).toBe(
      '5 days to Byblos · 2 food, 4 water · short 1 food and 2 water',
    )
  })

  it('says where the food comes from when grain is opened', () => {
    expect(exploreQuoteLine({ ...plan, grain: 1 })).toBe(
      '5 days to Byblos · 2 food (1 from grain), 4 water',
    )
  })

  it('says plainly when a way is closed', () => {
    expect(exploreQuoteLine({ ...plan, days: null, landfall: null })).toBe('no way')
  })
})
