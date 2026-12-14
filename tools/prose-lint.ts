/**
 * Prose lint.
 *
 * Checks the mechanical classes of prose error that have reached the slice before:
 * first person in second-person narration, modern vocabulary, overlong beats, repeated
 * openings, a character breaking their own sentence ceiling, two consecutive
 * information-only answers with no cost or feeling in the scene, and any comparison —
 * a simile or a metaphor — in any authored string, not only dialogue (ADR-0052).
 *
 * It cannot judge whether a line is good. It can stop the mistakes we keep making.
 *
 * Usage: `pnpm prose:lint [--json] [--only <entity>]`
 */

import { readdir, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { splitBeats } from '../src/engine/text/beats'
import type { CharacterDef, ContentIndex } from '../src/engine/content'
import { loadContent } from './simulate'

export interface ProseIssue {
  level: 'error' | 'warning'
  entity: string
  node?: string | undefined
  message: string
  /** Source file from the content index, when the entity has one. */
  source?: string | undefined
}

const FIRST_PERSON = /\b(I|me|my|mine|myself|we|us|our|ours)\b/gi
const ANACHRONISMS = [
  'okay',
  'ok',
  'contact',
  'minutes',
  'seconds',
  'meters',
  'metres',
  'kilometers',
  'miles',
  'percent',
  'dozen',
  'adrenaline',
  'nicotine',
  'coffee',
  'potato',
  'tomato',
  'chocolate',
  'cigarette',
  'gun',
  'clock',
  'career',
  'stress',
  'anxiety',
  'depression',
  'trauma',
  'closure',
  'boundaries',
  'toxic',
  'gaslight',
  'narcissist',
  'self-care',
  'support system',
  'emotional labor',
  'check in',
  'hold space',
  'validate',
  'processing',
  'relationship',
  'attachment style',
  'inner child',
  'kids',
  'guy',
  'boss',
  'deadline',
  'feedback',
  'team',
  'weekend',
]

const QUOTED = /"[^"]*"|“[^”]*”|‘[^’]*’/g

/**
 * "did not ask", "does not look up": a person described only through what they are not doing.
 * The scene gains nothing the player can see. Say what the person does instead (M9o-T16).
 */
const NEGATIVE_ACTION = /\b(?:did|does|do)\s+not\s+\w+/gi

/**
 * The negations that are the event itself, kept with their reason. Each one names what happens
 * instead in the next sentence, so the not-doing is the action on the page.
 */
export const NEGATIVE_ACTION_ALLOWED: ReadonlyArray<{ line: string; why: string }> = [
  {
    line: 'She does not weep. She puts the cup down on the threshold stone and stands up',
    why: 'grief held is the event; the next sentence is the held body',
  },
  {
    line: 'The old woman does not wake for her evening water',
    why: 'a death; the water is still poured beside her',
  },
  { line: 'You do not answer', why: 'the silence is the answer the player chose' },
  {
    line: 'Abiram does not shout. He takes the temple tally, tears it once',
    why: 'the calm before the act, and the act is the next clause',
  },
]

/** Every "did/does/do not" phrase in the narration of a line, ignoring quoted speech. */
export function negativeAction(line: string): string[] {
  return narration(line).match(NEGATIVE_ACTION) ?? []
}

/** Player-facing British spellings, kept as errors so the interface stays in one dialect. */
export const BRITISH_SPELLINGS = [
  'harbour',
  'colour',
  'favour',
  'honour',
  'neighbour',
  'centre',
  'theatre',
  'defence',
  'offence',
  'practise',
  'travelled',
  'travelling',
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
]

/** The first British spelling in a player-facing line, if any. */
export function britishSpelling(line: string): string | null {
  const lower = line.toLowerCase()
  return BRITISH_SPELLINGS.find((word) => new RegExp(`\\b${word}\\b`).test(lower)) ?? null
}

/** A time word in a return node is stale unless the node checks the calendar. */
const TIME_ANCHORS = /\b(yesterday|tomorrow|tonight|this morning|last night)\b/i

/** Statements that answer the protagonist's mystery instead of leaving it open. */
const MYSTERY_ASSERTIONS = [
  /\byou are (?:a |the )?(?:god|goddess|divine|immortal|deity|ninshubur|messenger)\b/i,
  /\byou are not (?:a |the )?(?:god|goddess|divine|immortal|deity)\b/i,
  /\byou (?:were|have been) (?:a |the )?(?:god|goddess|divine|immortal|deity)\b/i,
  /\b(?:this|it) proves (?:that )?you\b/i,
  /\bthe truth is (?:that )?you\b/i,
]

const TIC_STOPWORDS = new Set([
  'about',
  'after',
  'again',
  'before',
  'does',
  'into',
  'never',
  'over',
  'that',
  'their',
  'them',
  'then',
  'they',
  'this',
  'what',
  'when',
  'where',
  'which',
  'while',
  'with',
])

function sourceOf(index: ContentIndex, id: string): string | undefined {
  return index.byId?.get(id)?.path
}

function contentWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z']+/)
    .filter((word) => word.length > 3 && !TIC_STOPWORDS.has(word))
}

/** Remove quoted speech so narration rules do not flag a character's own words. */
function narration(text: string): string {
  return text.replace(QUOTED, ' ').replace(/\b(says|said|reads|wrote|writes):[^\n]*/gi, ' ')
}

/** Only quoted lines are the character's own sentences; narration is the narrator's. */
function quotedSpeech(text: string): string[] {
  return [...text.matchAll(/"([^"]*)"|“([^”]*)”/g)].map((match) => match[1] ?? match[2] ?? '')
}

/**
 * Two sentences run together with no stop between them: a lowercase word, then a word
 * that only ever opens a sentence, then a lowercase word ("Water moves in the bay A
 * broom scrapes stone"). One missing full stop reached a player once; the check keeps
 * the next one out. Quoted speech is stripped first, because a character may say it.
 */
const SENTENCE_OPENER =
  '(?:A|An|The|He|She|It|They|We|You|There|This|That|His|Her|Their|Its|But|Then)'
const JOINED_SENTENCES = new RegExp(`[a-z\u2019']+\\s+${SENTENCE_OPENER}\\s+[a-z\u2019']+`)

/** The run-together sentences in a line of narration, when there are any. */
export function joinedSentences(text: string): string | null {
  const found = JOINED_SENTENCES.exec(narration(text))
  return found ? found[0] : null
}

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0)
}

function words(text: string): number {
  return text.split(/\s+/).filter(Boolean).length
}

/**
 * A comparison asks the reader to build the picture: a rope mended "as if" its owner
 * were deciding something, a man naming sums "the way" he names his children. The voice
 * rule is plain prose — Hemingway and Steinbeck — so a comparison is an error, not a taste.
 *
 * "I like a man whose face does not change" is the buyer saying he likes him, so the
 * liking verb is read first and left alone; the rule is only for a comparison.
 */
const COMPARISON = /\b(?:as if|as though|the way (?:a|an))\b/i
const LIKE_COMPARISON = /\blike (?:a|an)\b/i
const LIKING =
  /\b(?:I|you|he|she|we|they|it|would|do|does|did|not|never|still)\s+like\s+(?:a|an)\b/i

/** The comparison in a line, when there is one; null when the line says what happened. */
export function figurativePhrase(line: string): string | null {
  const comparison = COMPARISON.exec(line)
  if (comparison) return comparison[0].toLowerCase()
  const like = LIKE_COMPARISON.exec(line)
  return like && !LIKING.test(line) ? like[0].toLowerCase() : null
}

/**
 * Scan every authored string for a comparison, whatever kind of entity holds it. This
 * reads the packs rather than the index, because a destination intro or an object
 * description is prose the player reads and no view of the index reaches it.
 */
export function figurativeProblems(files: Record<string, string>): string[] {
  const problems: string[] = []
  for (const [path, source] of Object.entries(files)) {
    for (const line of source.split('\n')) {
      const found = figurativePhrase(line)
      if (!found) continue
      const place = path.replace(/^src\/content\/packs\//, '')
      problems.push(
        `${place}: a comparison (${found}) asks the reader to build the picture; say what happened`,
      )
    }
  }
  return problems
}

/**
 * Reported speech. A character's words belong inside quote marks: a line that reports them
 * ("She tells you the second tally is the one the temple keeps") leaves the reader guessing
 * whether the words were said, and the guess is the bug the player reported (ADR-0101).
 *
 * Only content is flagged. A line that says a person asked, refused, or said nothing gives no
 * words to quote, so it stays narration, and a reported question ("asks which gate takes them")
 * names no words either. A complement after "to", "for" or "about" is the object of the verb
 * and not a clause, so it is left alone; the rule reads the obvious cases and the sweep beside it
 * is editorial, not mechanical.
 */
/** A speech verb, a subject, and one finite verb: the shape of a reported clause. */
const REPORTED_SPEECH =
  /\b(?:says|said|tells|told|asks|asked|answers|replies|whispers|shouts)\s+(?:that\s+)?(?:(?:he|she|they|it|we|you|I)\s+(?:(?:the|a|an|his|her|their|your|my|our)\s+(?:[a-z'\u2019]+\s+){0,2})?|(?:the|a|an|his|her|their|your|my|our)\s+(?:[a-z'\u2019]+\s+){1,2})(?:is|are|was|were|has|have|had|will|would|can|could|must|shall|does|do|did|never|always|not|cannot)\b/i

/** The reported speech in a line, when the line gives words without quoting them. */
export function reportedSpeech(line: string): string | null {
  const found = REPORTED_SPEECH.exec(narration(line))
  return found ? found[0] : null
}

export function reportedSpeechProblems(files: Record<string, string>): string[] {
  const problems: string[] = []
  for (const [path, source] of Object.entries(files)) {
    const place = (path.split('src/content/packs/')[1] ?? path)
      .split(String.fromCharCode(92))
      .join('/')
    let document: unknown
    try {
      document = JSON.parse(source)
    } catch {
      problems.push(`${place}: does not parse as JSON, so its prose cannot be read`)
      continue
    }
    const walk = (value: unknown, path: string): void => {
      if (typeof value === 'string') {
        // A choice label is an action the traveller takes, not words a character says.
        if (path.endsWith('.label') || /(?:choices|options)\[\]\.text$/.test(path)) return
        const found = reportedSpeech(value)
        if (found) {
          problems.push(`${place}: "${found}" reports words a character said; put them in quotes`)
        }
        return
      }
      if (Array.isArray(value)) {
        value.forEach((entry) => walk(entry, `${path}[]`))
        return
      }
      if (value && typeof value === 'object') {
        for (const [key, entry] of Object.entries(value)) walk(entry, path ? `${path}.${key}` : key)
      }
    }
    walk(document, '')
  }
  return problems
}

async function packFiles(root: string): Promise<Record<string, string>> {
  const files: Record<string, string> = {}
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const path = join(root, entry.name)
    if (entry.isDirectory()) Object.assign(files, await packFiles(path))
    else if (entry.name.endsWith('.json')) {
      files[path.replace(/\\/g, '/')] = await readFile(path, 'utf8')
    }
  }
  return files
}

export function lintProse(index: ContentIndex): ProseIssue[] {
  const issues: ProseIssue[] = []
  const add = (
    level: ProseIssue['level'],
    entity: string,
    message: string,
    node?: string,
    source?: string,
  ): void => {
    issues.push({ level, entity, node, message, source })
  }

  const openings = new Map<string, string[]>()

  const checkText = (
    entity: string,
    text: string,
    node: string | undefined,
    voice: CharacterDef | undefined,
    allowFirstPerson = false,
    source?: string,
  ): void => {
    if (!allowFirstPerson && narration(text).match(FIRST_PERSON)) {
      const found = narration(text).match(FIRST_PERSON)?.[0]
      add('error', entity, `first person "${found}" in second-person narration`, node, source)
    }
    const lower = narration(text).toLowerCase()
    for (const word of ANACHRONISMS) {
      if (new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(lower)) {
        add('error', entity, `modern word "${word}" in period prose`, node, source)
      }
    }
    const british = britishSpelling(narration(text))
    if (british) {
      add('error', entity, `British spelling "${british}" in player-facing copy`, node, source)
    }
    if (!NEGATIVE_ACTION_ALLOWED.some((allowed) => text.includes(allowed.line))) {
      const negative = negativeAction(text)[0]
      if (negative) {
        add(
          'error',
          entity,
          `"${negative}" describes a person by what they do not do; say what they do`,
          node,
          source,
        )
      }
    }
    if (node?.startsWith('again') && TIME_ANCHORS.test(text)) {
      add(
        'error',
        entity,
        'return node anchors the scene to a day it does not check (yesterday/tomorrow/tonight)',
        node,
        source,
      )
    }
    const joined = joinedSentences(text)
    if (joined) {
      add(
        'error',
        entity,
        `two sentences run together with no stop between them (${joined.trim()})`,
        node,
        source,
      )
    }

    for (const beat of splitBeats(text)) {
      const count = words(beat)
      if (count > 140) add('error', entity, `beat of ${count} words is too long`, node, source)
      else if (count > 90) add('warning', entity, `beat of ${count} words reads long`, node, source)
    }

    for (const assertion of MYSTERY_ASSERTIONS) {
      if (assertion.test(text)) {
        add(
          'error',
          entity,
          `mystery is stated outright (${assertion.source}); keep it a question`,
          node,
          source,
        )
      }
    }

    const opening = splitBeats(text)[0]?.split(/\s+/).slice(0, 5).join(' ').toLowerCase()
    if (opening) {
      const list = openings.get(opening) ?? []
      list.push(`${entity}${node ? `:${node}` : ''}`)
      openings.set(opening, list)
    }

    if (voice?.voice?.maxSentenceWords) {
      const ceiling = voice.voice.maxSentenceWords
      for (const speech of quotedSpeech(text)) {
        for (const sentence of sentences(speech)) {
          const count = words(sentence)
          if (count > ceiling) {
            add(
              'error',
              entity,
              `sentence of ${count} words exceeds ${voice.name}'s ceiling of ${ceiling}`,
              node,
              source,
            )
          }
        }
      }
    }
  }

  for (const dialogue of index.dialogues.values()) {
    const speaker = dialogue.speaker ? index.characters.get(dialogue.speaker) : undefined
    const source = sourceOf(index, dialogue.id)
    for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
      checkText(dialogue.id, node.text, nodeId, speaker, false, source)
      for (const [language, variants] of Object.entries(node.textByLanguage ?? {})) {
        for (const [tier, text] of Object.entries(variants)) {
          // A translated variant is one continuous utterance, often without quote marks.
          checkText(dialogue.id, text, `${nodeId}/${language}/${tier}`, speaker, true, source)
        }
      }

      // A choice's outcome is read after the click, so it is prose the player sees too.
      for (const choice of node.choices) {
        if (!choice.outcome) continue
        const negative = negativeAction(choice.outcome)[0]
        if (
          negative &&
          !NEGATIVE_ACTION_ALLOWED.some((allowed) => choice.outcome?.includes(allowed.line))
        ) {
          add(
            'error',
            dialogue.id,
            `"${negative}" in the outcome describes a person by what they do not do; say what they do`,
            `${nodeId}/${choice.id}`,
            source,
          )
        }
      }

      const probes = node.choices.filter((choice) => choice.intent === 'probe')
      if (probes.length >= 2 && probes.length === node.choices.length) {
        add('warning', dialogue.id, `node "${nodeId}" offers only questions`, nodeId, source)
      }
    }
  }

  for (const character of index.characters.values()) {
    if (character.tier !== 'major' && character.tier !== 'recurring') continue
    const voice = character.voice
    if (!voice) continue
    const source = sourceOf(index, character.id)
    const scenes = [...index.dialogues.values()].filter(
      (dialogue) => dialogue.speaker === character.id,
    )
    const prose = scenes.flatMap((dialogue) =>
      Object.values(dialogue.nodes).map((node) => node.text),
    )
    const speech = prose.flatMap(quotedSpeech).join(' ')
    const staged = prose.join('\n').toLowerCase()

    if (!voice.tics || voice.tics.length === 0) {
      add('error', character.id, 'voice has no tics to stage', undefined, source)
    } else {
      for (const tic of voice.tics) {
        const wordsInTic = contentWords(tic)
        if (wordsInTic.length > 0 && !wordsInTic.some((word) => staged.includes(word))) {
          add(
            'error',
            character.id,
            `tic "${tic}" never appears in ${character.name}'s scenes`,
            undefined,
            source,
          )
        }
      }
    }

    if (!voice.address || voice.address.length === 0) {
      add('error', character.id, 'voice has no address form', undefined, source)
    } else {
      for (const form of voice.address) {
        if (!speech.toLowerCase().includes(form.toLowerCase())) {
          add(
            'error',
            character.id,
            `address form "${form}" never appears in ${character.name}'s speech`,
            undefined,
            source,
          )
        }
      }
    }
  }

  for (const journal of index.journal.values()) {
    // A journal is the traveller's own note, so first person is correct here.
    checkText(journal.id, journal.text, undefined, undefined, true)
  }

  for (const entry of index.ambient?.values() ?? []) {
    checkText(entry.id, entry.text, entry.context, undefined, false, sourceOf(index, entry.id))
  }

  // The timeline's copy is read on screen like any other scene, so it is linted like one.
  for (const phase of index.phases?.values() ?? []) {
    checkText(phase.id, phase.description, undefined, undefined, false, sourceOf(index, phase.id))
  }
  for (const observance of index.observances?.values() ?? []) {
    checkText(
      observance.id,
      observance.text,
      undefined,
      undefined,
      false,
      sourceOf(index, observance.id),
    )
  }
  for (const event of index.astronomy?.values() ?? []) {
    checkText(event.id, event.text, undefined, undefined, false, sourceOf(index, event.id))
  }
  for (const season of index.seasons?.values() ?? []) {
    for (const weather of season.weather ?? []) {
      checkText(season.id, weather.text, weather.id, undefined, false, sourceOf(index, season.id))
    }
  }

  // Reference prose reads on the codex, faction and destination pages, so the negative-action rule
  // covers it too (M9o-T17). Only the prose fields are read; provenance and notes are not copy.
  const reference: Array<[string, unknown]> = [
    ...(index.codex ?? new Map()),
    ...(index.cultures ?? new Map()),
    ...(index.religions ?? new Map()),
    ...(index.works ?? new Map()),
    ...(index.conflicts ?? new Map()),
    ...(index.destinations ?? new Map()),
    ...(index.factions ?? new Map()),
    ...(index.families ?? new Map()),
    ...(index.routes ?? new Map()),
    ...(index.arcs ?? new Map()),
    ...(index.characters ?? new Map()),
    ...(index.events ?? new Map()),
  ] as Array<[string, unknown]>
  const PROSE_FIELDS = new Set(['text', 'description', 'tagline', 'summary', 'premise', 'stakes'])

  for (const [id, entity] of reference) {
    const source = sourceOf(index, id)
    const scan = (value: unknown, path: string): void => {
      if (typeof value === 'string') {
        if (path && !PROSE_FIELDS.has(path.split('.').pop() ?? '')) return
        if (NEGATIVE_ACTION_ALLOWED.some((allowed) => value.includes(allowed.line))) return
        const negative = negativeAction(value)[0]
        if (negative) {
          add(
            'error',
            id,
            `"${negative}" describes a person by what they do not do; say what they do`,
            path || undefined,
            source,
          )
        }
        return
      }
      if (Array.isArray(value)) {
        value.forEach((entry, index) => scan(entry, `${path}[${index}]`))
        return
      }
      if (value && typeof value === 'object') {
        for (const [key, entry] of Object.entries(value)) scan(entry, path ? `${path}.${key}` : key)
      }
    }
    scan(entity, '')
  }

  for (const [opening, places] of openings) {
    if (places.length >= 2) {
      add(
        'error',
        (places[0] ?? 'prose').split(':')[0] ?? 'prose',
        `${places.length} passages open with "${opening}"`,
      )
    }
  }

  return issues
}

function main(): void {
  const json = process.argv.includes('--json')
  const onlyIndex = process.argv.indexOf('--only')
  const only = onlyIndex >= 0 ? process.argv[onlyIndex + 1] : undefined

  void (async () => {
    const index = await loadContent()
    const packs = await packFiles('src/content/packs')
    const comparisons = figurativeProblems(packs)
    const reported = reportedSpeechProblems(packs)
    const issues = lintProse(index).filter(
      (issue) => !only || issue.entity === only || issue.entity.startsWith(`${only}:`),
    )
    const errors = issues.filter((issue) => issue.level === 'error')

    if (json) {
      process.stdout.write(
        `${JSON.stringify({ ok: errors.length === 0 && comparisons.length === 0, issues, comparisons }, null, 2)}\n`,
      )
    } else {
      for (const issue of issues) {
        process.stdout.write(
          `prose:lint ${issue.level} ${issue.source ? `${issue.source}: ` : ''}${issue.entity}${issue.node ? `:${issue.node}` : ''}: ${issue.message}\n`,
        )
      }
      for (const comparison of comparisons) {
        process.stdout.write(`prose:lint error ${comparison}\n`)
      }
      for (const speech of reported) {
        process.stdout.write(`prose:lint error ${speech}\n`)
      }
      process.stdout.write(
        `prose:lint - ${issues.length} findings, ${errors.length + comparisons.length + reported.length} errors, ${issues.length - errors.length} warnings\n`,
      )
    }
    if (errors.length > 0 || comparisons.length > 0 || reported.length > 0) process.exitCode = 1
  })()
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  main()
}
