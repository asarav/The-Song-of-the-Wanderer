/**
 * Culture validation (M7-T03).
 *
 * A character's name either fits the stock its culture declares, or the culture lists it
 * as an exception with a reason. The reason is required by the schema, so an exception is
 * a written decision rather than a silent bypass; an anachronistic name still fails.
 */

import type { ContentIndex } from '../content'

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
