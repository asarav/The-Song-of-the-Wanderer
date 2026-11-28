/**
 * The rules the interface copy is held to, as pure functions so the test that applies
 * them and the test that proves they catch something use the same code.
 *
 * Two rules only:
 * - one dialect: the words on screen are American, whatever spelling an id was authored
 *   with (`CONTENT.md` §4);
 * - a note teaches a rule or a place. It never disclaims the drawing it sits beside.
 */

export const BRITISH_SPELLINGS = [
  'harbour',
  'colour',
  'favour',
  'honour',
  'armour',
  'rumour',
  'behaviour',
  'neighbour',
  'centre',
  'theatre',
  'defence',
  'offence',
  'practise',
  'travelled',
  'travelling',
  'traveller',
  'realise',
  'recognise',
  'organise',
  'apologise',
  'grey',
  'programme',
  'cheque',
  'draught',
  'plough',
  'smoulder',
  'storey',
  'licence',
  'labour',
] as const

/** Phrases that explain the picture instead of the world. */
export const META_NOTE_PATTERNS: [RegExp, string][] = [
  [/sketch of/i, '"sketch of"'],
  [/not a plan of it/i, '"not a plan of it"'],
  [/not a survey/i, '"not a survey"'],
  [/not drawn to scale/i, '"not drawn to scale"'],
  [/this screen/i, '"this screen"'],
  [/the interface/i, '"the interface"'],
  [/the drawing/i, '"the drawing"'],
  [/placeholder/i, '"placeholder"'],
]

/** British spellings present in a string, lowercased and de-duplicated. */
export function findBritishSpellings(text: string): string[] {
  const lower = text.toLowerCase()
  const found: string[] = []
  for (const word of BRITISH_SPELLINGS) {
    if (new RegExp(`\\b${word}\\b`).test(lower) && !found.includes(word)) found.push(word)
  }
  return found
}

/** Phrases in a note that describe the drawing rather than the world. */
export function findMetaNotes(text: string): string[] {
  return META_NOTE_PATTERNS.filter(([pattern]) => pattern.test(text)).map(([, label]) => label)
}
