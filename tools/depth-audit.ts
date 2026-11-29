/**
 * Where the engine's depth actually reaches a decision.
 *
 * A condition or effect atom earns its place when authored content uses it to make the
 * traveller do something: turn back at a gate, pay a different price, meet a deadline.
 * The rest is still machinery. This report lists the atoms no slice content uses, so a
 * session can choose between surfacing one and marking it internal until its milestone.
 *
 * Read-only: zero use is a question, not a failure, so the command always exits 0.
 *
 * Usage: `pnpm depth:audit`
 */

import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { CONDITION_ATOMS } from '../src/engine/dsl/conditions'
import { EFFECT_ATOMS } from '../src/engine/dsl/effects'

const CONTENT_ROOT = 'src/content/packs'

async function jsonFiles(dir: string): Promise<string[]> {
  const files: string[] = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...(await jsonFiles(path)))
    else if (entry.name.endsWith('.json')) files.push(path)
  }
  return files
}

/** Leaf condition names, with `all` / `any` / `not` unwrapped. */
function conditionLeaves(value: unknown, out: string[]): void {
  if (Array.isArray(value)) {
    for (const entry of value) conditionLeaves(entry, out)
    return
  }
  if (typeof value !== 'object' || value === null) return
  for (const [key, entry] of Object.entries(value)) {
    if (key === 'all' || key === 'any' || key === 'not') conditionLeaves(entry, out)
    else out.push(key)
  }
}

interface Tally {
  uses: Map<string, number>
  files: Map<string, Set<string>>
}

function tally(): Tally {
  return { uses: new Map(), files: new Map() }
}

function record(target: Tally, atom: string, file: string): void {
  target.uses.set(atom, (target.uses.get(atom) ?? 0) + 1)
  const seen = target.files.get(atom) ?? new Set<string>()
  seen.add(file)
  target.files.set(atom, seen)
}

function walk(node: unknown, file: string, conditions: Tally, effects: Tally): void {
  if (Array.isArray(node)) {
    for (const entry of node) walk(entry, file, conditions, effects)
    return
  }
  if (typeof node !== 'object' || node === null) return

  for (const [key, value] of Object.entries(node)) {
    if (key === 'conditions' || key === 'when' || key === 'closedWhen') {
      const leaves: string[] = []
      conditionLeaves(value, leaves)
      for (const atom of leaves) record(conditions, atom, file)
    }
    if (key === 'effects' && Array.isArray(value)) {
      for (const effect of value) {
        if (typeof effect !== 'object' || effect === null) continue
        for (const atom of Object.keys(effect)) record(effects, atom, file)
      }
    }
    walk(value, file, conditions, effects)
  }
}

function summary(target: Tally): string {
  return [...target.uses.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([atom, count]) => `${atom} ${count}`)
    .join(', ')
}

function unused(atoms: string[], target: Tally): string[] {
  return atoms.filter((atom) => !target.uses.has(atom)).sort()
}

async function main(): Promise<void> {
  const files = await jsonFiles(CONTENT_ROOT)
  const conditions = tally()
  const effects = tally()

  for (const file of files) {
    const parsed: unknown = JSON.parse(await readFile(file, 'utf8'))
    walk(parsed, file, conditions, effects)
  }

  const conditionAtoms = Object.keys(CONDITION_ATOMS)
  const effectAtoms = Object.keys(EFFECT_ATOMS)
  const unusedConditions = unused(conditionAtoms, conditions)
  const unusedEffects = unused(effectAtoms, effects)
  const unknownConditions = [...conditions.uses.keys()]
    .filter((atom) => !conditionAtoms.includes(atom))
    .sort()
  const unknownEffects = [...effects.uses.keys()]
    .filter((atom) => !effectAtoms.includes(atom))
    .sort()

  const lines = [
    `depth:audit - ${files.length} content files`,
    '',
    `Conditions used: ${conditionAtoms.length - unusedConditions.length}/${conditionAtoms.length}`,
    `  ${summary(conditions)}`,
    '',
    `Effects used: ${effectAtoms.length - unusedEffects.length}/${effectAtoms.length}`,
    `  ${summary(effects)}`,
    '',
    `Condition atoms with no authored use (${unusedConditions.length}): ${
      unusedConditions.length > 0 ? unusedConditions.join(', ') : 'none'
    }`,
    `Effect atoms with no authored use (${unusedEffects.length}): ${
      unusedEffects.length > 0 ? unusedEffects.join(', ') : 'none'
    }`,
  ]

  if (unknownConditions.length > 0 || unknownEffects.length > 0) {
    lines.push('')
    lines.push(
      `Unknown atoms in content (fix these): conditions ${unknownConditions.join(', ') || 'none'}; effects ${
        unknownEffects.join(', ') || 'none'
      }`,
    )
  }

  lines.push(
    '',
    'Read-only report, not a gate. A zero means the system is waiting for its milestone',
    'or should be surfaced where the slice already pinches; see docs/CONTENT.md §4.',
  )

  process.stdout.write(`${lines.join('\n')}\n`)
}

void main()
