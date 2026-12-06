/**
 * Culture validation (M7-T03).
 *
 * A character's name either fits the stock its culture declares, or the culture lists it
 * as an exception with a reason. The reason is required by the schema, so an exception is
 * a written decision rather than a silent bypass; an anachronistic name still fails.
 */

import type { ContentIndex } from '../content'
import { tryParseDate } from '../time'

function normalized(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '')
}

/**
 * Whether a name is built from the culture's stock. A name matches when it contains one
 * of the authored elements; the convention's pattern explains the rule to a reader.
 */
export function nameFitsCulture(name: string, elements: readonly string[]): boolean {
  const candidate = normalized(name)
  if (candidate.length === 0) return false
  return elements.some((element) => {
    const part = normalized(element)
    return part.length > 0 && candidate.includes(part)
  })
}

/** Every character whose name neither fits its culture nor carries a reasoned exception. */
export function validateNaming(index: ContentIndex): string[] {
  const problems: string[] = []
  for (const character of index.characters.values()) {
    if (!character.culture) continue
    const culture = index.cultures.get(character.culture)
    if (!culture) continue
    const convention = culture.names
    if (!convention) continue

    const excused = convention.exceptions.some(
      (exception) => exception.character === character.id,
    )
    if (excused) continue

    const stock = [...convention.elements, ...convention.theophoric]
    if (!nameFitsCulture(character.name, stock)) {
      problems.push(
        character.id +
          ' ("' +
          character.name +
          '") does not fit the naming convention of ' +
          character.culture,
      )
    }
  }
  return problems
}

/** Roman numerals allowed after a name, in order, for a documented line of descent. */
const NUMERALS = ['II', 'III', 'IV', 'V', 'VI'] as const
const NUMBERED = /\s+(II|III|IV|V|VI)$/

interface NameEntry {
  id: string
  name: string
  base: string
  numeral?: string
  born?: string
  family?: string
}

function splitName(name: string): { base: string; numeral?: string } {
  const trimmed = name.trim()
  const match = trimmed.match(NUMBERED)
  if (!match) return { base: normalized(trimmed) }
  return { base: normalized(trimmed.slice(0, match.index)), numeral: match[1] }
}

/**
 * Two people may not answer to the same name unless they are a documented line of
 * descent: one unnumbered ancestor, then II, III, IV in birth order, each in the same
 * family and born after the one before. A numeral with no ancestor behind it is an
 * accident, not a dynasty.
 */
export function validateUniqueNames(index: ContentIndex): string[] {
  const problems: string[] = []
  const byBase = new Map<string, NameEntry[]>()
  for (const character of index.characters.values()) {
    const { base, numeral } = splitName(character.name)
    const entry: NameEntry = {
      id: character.id,
      name: character.name,
      base,
      ...(numeral ? { numeral } : {}),
      ...(character.born ? { born: character.born } : {}),
      ...(character.family ? { family: character.family } : {}),
    }
    const group = byBase.get(base) ?? []
    group.push(entry)
    byBase.set(base, group)
  }

  for (const group of byBase.values()) {
    if (group.length === 1) {
      const only = group[0]!
      if (only.numeral) {
        problems.push(
          `${only.id} ("${only.name}") carries a numeral but no ancestor of the same name exists`,
        )
      }
      continue
    }
    const plain = group.filter((entry) => !entry.numeral)
    if (plain.length !== 1) {
      problems.push(
        plain.length === 0
          ? `${group.map((entry) => entry.id).join(', ')} share a name but none of them is the ancestor`
          : `${plain.map((entry) => entry.id).join(', ')} share the name "${plain[0]!.name}" without a numeral`,
      )
      continue
    }
    const ancestor = plain[0]!
    const ancestorDay = ancestor.born ? tryParseDate(ancestor.born) : null
    const dayOf = (born?: string): number =>
      born ? (tryParseDate(born) ?? Number.POSITIVE_INFINITY) : Number.POSITIVE_INFINITY
    const numbered = group
      .filter((entry) => entry.numeral)
      .sort((a, b) => dayOf(a.born) - dayOf(b.born) || a.id.localeCompare(b.id))
    numbered.forEach((entry, position) => {
      const expected = NUMERALS[position]
      if (entry.numeral !== expected) {
        problems.push(
          `${entry.id} ("${entry.name}") should be numbered ${expected} to follow ${ancestor.name}`,
        )
      }
      const bornDay = entry.born ? tryParseDate(entry.born) : null
      if (!entry.family || entry.family !== ancestor.family) {
        problems.push(
          `${entry.id} ("${entry.name}") carries a numeral but shares no family with ${ancestor.id}`,
        )
      } else if (ancestorDay === null || bornDay === null || bornDay <= ancestorDay) {
        problems.push(
          `${entry.id} ("${entry.name}") carries a numeral but is not born after ${ancestor.id}`,
        )
      }
    })
  }
  return problems
}

/**
 * A town's own culture holds most of its people. A harbor or a garrison may keep a
 * minority from elsewhere — that is the melting pot — but the town's first culture must
 * still be the majority, and every resident must belong to a culture the place lists.
 */
export function validateCastCultures(index: ContentIndex): string[] {
  const problems: string[] = []
  const residents = new Map<string, { id: string; culture: string }[]>()
  for (const character of index.characters.values()) {
    if (!character.culture) {
      problems.push(`${character.id} ("${character.name}") declares no culture`)
      continue
    }
    if (!index.cultures.has(character.culture)) {
      problems.push(`${character.id} names an unknown culture ${character.culture}`)
      continue
    }
    const home = index.destinations.get(character.home)
    if (home?.cultures?.length && !home.cultures.includes(character.culture)) {
      problems.push(
        `${character.id} is ${character.culture}, which ${character.home} does not list among its cultures`,
      )
    }
    const group = residents.get(character.home) ?? []
    group.push({ id: character.id, culture: character.culture })
    residents.set(character.home, group)
  }

  for (const [destinationId, cast] of residents) {
    if (cast.length < 4) continue
    const local = index.destinations.get(destinationId)?.cultures?.[0]
    if (!local) continue
    const share = cast.filter((person) => person.culture === local).length / cast.length
    if (share < 0.75) {
      problems.push(
        `${destinationId} keeps only ${Math.round(share * 100)}% of its residents in ${local}; a town's own culture should hold three in four`,
      )
    }
  }
  return problems
}
