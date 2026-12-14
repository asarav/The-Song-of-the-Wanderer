/**
 * Families and generations (M6-T06).
 *
 * A family is authored, never generated: named members, ordered generations, and a list of
 * things a later generation inherits. On a long time jump the engine activates an authored
 * generation, applies each inheritance rule exactly once, and records that it did — a
 * family story survives the jump, but it is never applied twice.
 */

import { applyEffects, parseEffects } from '../dsl'
import type { CharacterDef, ContentIndex, FamilyDef, Generation } from '../content'
import type { KernelContext } from '../kernel'
import { tryParseDate } from '../time'
import type { CharacterRuntimeState, GameState } from '../state'
import { remember } from './reactions'

/** Whether a person has been born yet. A person before their birth is nowhere. */
export function isBorn(character: Pick<CharacterDef, 'born'>, day: number): boolean {
  if (!character.born) return true
  const born = tryParseDate(character.born)
  return born !== null && day >= born
}

/** The first day a generation can take over, or null when the date is unreadable. */
export function generationStart(generation: Generation): number | null {
  return generation.from === undefined ? null : tryParseDate(generation.from)
}

export function generationOf(family: FamilyDef, characterId: string): Generation | undefined {
  return family.generations.find((generation) => generation.members.includes(characterId))
}

function ensureRuntime(
  state: GameState,
  index: ContentIndex,
  characterId: string,
): CharacterRuntimeState | null {
  const existing = state.narrative.characterStates[characterId]
  if (existing) return existing
  const definition = index.characters.get(characterId)
  if (!definition) return null
  const born = definition.born ? tryParseDate(definition.born) : null
  const age =
    born === null || born === undefined
      ? ('unknown' as const)
      : Math.max(0, Math.floor((state.calendar.day - born) / 360))
  const created: CharacterRuntimeState = {
    status: 'alive',
    location: definition.home,
    age,
    relationships: {},
    flags: {},
  }
  state.narrative.characterStates[characterId] = created
  return created
}

/**
 * Activate every authored generation whose day has come and apply its inheritance once.
 * Returns how many people were activated. Safe to call every day: a generation already
 * marked on its members does nothing.
 */
export function advanceGenerations(ctx: KernelContext): number {
  const day = ctx.state.calendar.day
  let activated = 0

  for (const family of [...ctx.index.families.values()].sort((a, b) => a.id.localeCompare(b.id))) {
    const generations = [...family.generations].sort((a, b) => a.index - b.index)
    for (const generation of generations) {
      const start = generationStart(generation)
      // The opening generation may have no date; every later one must have arrived.
      if (generation.from !== undefined && (start === null || day < start)) continue
      if (generation.from === undefined && generation.index > 1) continue

      for (const member of generation.members) {
        const runtime = ensureRuntime(ctx.state, ctx.index, member)
        if (!runtime) continue
        if (runtime.flags['family.generation'] !== generation.index) {
          runtime.flags['family.generation'] = generation.index
          ctx.events.push({
            type: 'GenerationActivated',
            family: family.id,
            generation: generation.index,
            character: member,
          })
          activated += 1
        }

        for (const rule of family.inheritance ?? []) {
          if (rule.to !== member) continue
          const marker = `inherited.${rule.id}`
          if (runtime.flags[marker]) continue
          runtime.flags[marker] = true
          if (rule.kind === 'name' && rule.value) runtime.flags['inherited.name'] = rule.value
          if (rule.kind === 'trade' && rule.value) runtime.flags['inherited.trade'] = rule.value
          if (rule.kind === 'object' && rule.value) runtime.flags['inherited.object'] = rule.value
          if (rule.effects) applyEffects(rule.effects, ctx)
          if (rule.memory) {
            remember(ctx.state, ctx.index, member, rule.memory.fact, rule.memory.belief)
          }
          ctx.events.push({
            type: 'InheritanceApplied',
            family: family.id,
            rule: rule.id,
            character: member,
          })
        }
      }
    }
  }

  return activated
}

/**
 * Authored members only, generations numbered from one and moving forward, inheritance
 * only from an earlier generation to a later one, and every effect legible to the engine.
 */
export function validateFamilies(index: ContentIndex): string[] {
  const problems: string[] = []

  for (const family of index.families.values()) {
    if (!index.destinations.has(family.home)) {
      problems.push(`family "${family.id}" lives at unknown destination "${family.home}"`)
    }

    const generations = [...family.generations].sort((a, b) => a.index - b.index)
    const seenMembers = new Set<string>()
    let previousStart = -1

    for (let offset = 0; offset < generations.length; offset += 1) {
      const generation = generations[offset]
      if (!generation) continue
      if (generation.index !== offset + 1) {
        problems.push(
          `family "${family.id}" numbers its generations 1..${generations.length}; found ${generation.index}`,
        )
      }
      if (generation.index > 1 && generation.from === undefined) {
        problems.push(`family "${family.id}" generation ${generation.index} has no start date`)
      }
      const start = generationStart(generation)
      if (start !== null) {
        if (start < previousStart) {
          problems.push(
            `family "${family.id}" generation ${generation.index} starts before the one before it`,
          )
        }
        previousStart = start
      }

      for (const member of generation.members) {
        if (!index.characters.has(member)) {
          problems.push(
            `family "${family.id}" generation ${generation.index} names unknown character "${member}"`,
          )
          continue
        }
        if (seenMembers.has(member)) {
          problems.push(`family "${family.id}" lists "${member}" in more than one generation`)
        }
        seenMembers.add(member)
        const character = index.characters.get(member)
        if (character?.family && character.family !== family.id) {
          problems.push(
            `character "${member}" belongs to family "${character.family}", not "${family.id}"`,
          )
        }
      }
    }

    const ruleIds = new Set<string>()
    for (const rule of family.inheritance ?? []) {
      if (ruleIds.has(rule.id)) {
        problems.push(`family "${family.id}" has two inheritance rules named "${rule.id}"`)
      }
      ruleIds.add(rule.id)
      const from = generationOf(family, rule.from)
      const to = generationOf(family, rule.to)
      if (!from) {
        problems.push(
          `family "${family.id}" inheritance "${rule.id}" comes from someone outside the family`,
        )
      }
      if (!to) {
        problems.push(
          `family "${family.id}" inheritance "${rule.id}" goes to someone outside the family`,
        )
      }
      if (from && to && from.index >= to.index) {
        problems.push(
          `family "${family.id}" inheritance "${rule.id}" does not move to a later generation`,
        )
      }
      if (rule.effects) {
        const parsed = parseEffects(rule.effects)
        if (!parsed.ok) {
          problems.push(
            `family "${family.id}" inheritance "${rule.id}" effects: ${parsed.issues.join('; ')}`,
          )
        }
      }
      if (rule.memory && !index.facts.has(rule.memory.fact)) {
        problems.push(
          `family "${family.id}" inheritance "${rule.id}" remembers undeclared fact "${rule.memory.fact}"`,
        )
      }
    }
  }

  return problems
}
