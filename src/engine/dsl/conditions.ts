/**
 * Condition atoms.
 *
 * The registry maps a name to `{ schema, evaluate }`. `evaluateCondition` looks the name
 * up in the registry; there is no `switch` over atom types anywhere in the engine.
 */

import { z } from 'zod'

import { comprehensionFor } from '../culture'
import { RNG_STREAMS } from '../rng'
import {
  BELIEFS,
  DEED_KINDS,
  FACTION_DIMENSIONS,
  KNACKS,
  LANGUAGE_TIERS,
  REGARD_BANDS,
  RELATIONSHIP_DIMENSIONS,
  REPUTATION_BANDS,
  regardBand,
  type DeedKind,
  type FactionDimension,
  type RegardBand,
  type LanguageTier,
  type RelationshipDimension,
  type ReputationBand,
} from '../state'
import { CONFLICT_STATS, statOf } from '../state'
import { tryParseDate } from '../time'
import { COMBINATORS, MAX_CONDITION_DEPTH, conditionLimitIssue } from './limits'
import type { Condition, ConditionAtom, ConditionContext } from './types'

const relationshipDimensionSchema = z.enum(RELATIONSHIP_DIMENSIONS)
const factionDimensionSchema = z.enum(FACTION_DIMENSIONS)

const dateStringSchema = z
  .string()
  .refine((value) => tryParseDate(value) !== null, 'expected a game date like 1230-04-01')

export const CONDITION_ATOMS: Record<string, ConditionAtom> = {
  flag: {
    schema: z.string().min(1),
    evaluate: (payload, ctx) => Boolean(ctx.state.player.flags[payload as string]),
  },

  selfUnderstanding: {
    schema: z.enum(['embraced', 'rejected', 'investigating', 'undecided']),
    evaluate: (payload, ctx) => ctx.state.player.identity.selfUnderstanding.stance === payload,
  },

  holdsObject: {
    schema: z.string().min(1),
    evaluate: (payload, ctx) => {
      const id = payload as string
      if (!ctx.content.hasObject(id)) return false
      const record = ctx.state.world.objects.find((entry) => entry.id === id)
      const holder = record?.holder ?? ctx.content.objectInitial(id)?.holder
      return holder?.kind === 'player'
    },
  },

  languageAtLeast: {
    schema: z.object({ language: z.string().min(1), tier: z.enum(LANGUAGE_TIERS) }).strict(),
    evaluate: (payload, ctx) => {
      const { language, tier } = payload as { language: string; tier: LanguageTier }
      // Comprehension includes related languages at their reduced tier; a scene that asks
      // for conversational Ugaritic is satisfied by fluent Akkadian where content says the
      // two are close enough to follow.
      const understood = comprehensionFor(
        ctx.state,
        language,
        ctx.content.languageRelated(language),
      )
      const required = LANGUAGE_TIERS.indexOf(tier)
      return LANGUAGE_TIERS.indexOf(understood.tier) >= required && required >= 0
    },
  },

  relationship: {
    schema: z
      .object({
        character: z.string().min(1),
        dimension: relationshipDimensionSchema.optional(),
        atLeast: z.int(),
      })
      .strict(),
    evaluate: (payload, ctx) => {
      const { character, dimension, atLeast } = payload as {
        character: string
        dimension?: RelationshipDimension
        atLeast: number
      }
      const relationship = ctx.state.narrative.relationships[character]
      if (!relationship) return false
      return relationship[dimension ?? 'trust'] >= atLeast
    },
  },

  factionStanding: {
    schema: z
      .object({
        faction: z.string().min(1),
        dimension: factionDimensionSchema.optional(),
        atLeast: z.int(),
      })
      .strict(),
    evaluate: (payload, ctx) => {
      const { faction, dimension, atLeast } = payload as {
        faction: string
        dimension?: FactionDimension
        atLeast: number
      }
      const state = ctx.state.narrative.factions[faction]
      if (!state) return false
      return state[dimension ?? 'standing'] >= atLeast
    },
  },

  dateAfter: {
    schema: dateStringSchema,
    evaluate: (payload, ctx) => {
      const day = tryParseDate(payload as string)
      return day !== null && ctx.state.calendar.day > day
    },
  },

  dateBefore: {
    schema: dateStringSchema,
    evaluate: (payload, ctx) => {
      const day = tryParseDate(payload as string)
      return day !== null && ctx.state.calendar.day < day
    },
  },

  routeOpen: {
    schema: z.string().min(1),
    evaluate: (payload, ctx) => {
      const routeId = payload as string
      if (!ctx.content.routeExists(routeId)) return false
      const state = ctx.state.world.routeStates[routeId]
      if (state === 'closed') return false
      const closedWhen = ctx.content.routeClosedWhen(routeId)
      if (closedWhen && evaluateCondition(closedWhen, ctx)) return false
      return true
    },
  },

  itemAtLeast: {
    schema: z.object({ item: z.string().min(1), quantity: z.int().min(1) }).strict(),
    evaluate: (payload, ctx) => {
      const { item, quantity } = payload as { item: string; quantity: number }
      const entry = ctx.state.player.inventory.find((cargo) => cargo.item === item)
      return (entry?.quantity ?? 0) >= quantity
    },
  },

  moneyAtLeast: {
    schema: z.int().min(0),
    evaluate: (payload, ctx) => ctx.state.player.money >= (payload as number),
  },

  /** The one honor axis at least this value (ADR-0055). */
  honorAtLeast: {
    schema: z.int().min(0),
    evaluate: (payload, ctx) => ctx.state.player.honor >= (payload as number),
  },

  /** A value of the open scene at least this number: distance or morale (ADR-0057). */
  var: {
    schema: z.object({ name: z.string().min(1), atLeast: z.int() }).strict(),
    evaluate: (payload, ctx) => {
      const { name, atLeast } = payload as { name: string; atLeast: number }
      return (ctx.state.narrative.pending?.vars?.[name] ?? 0) >= atLeast
    },
  },

  /** Whether the collapse has come (ADR-0056). */
  collapsed: {
    schema: z.boolean(),
    evaluate: (payload, ctx) => (payload as boolean) === (ctx.state.narrative.collapse !== null),
  },

  /** A derived conflict stat at least this number: body, wits or presence (ADR-0057). */
  statAtLeast: {
    schema: z.object({ stat: z.enum(CONFLICT_STATS), atLeast: z.int() }).strict(),
    evaluate: (payload, ctx) => {
      const { stat, atLeast } = payload as {
        stat: (typeof CONFLICT_STATS)[number]
        atLeast: number
      }
      return statOf(ctx.state, stat) >= atLeast
    },
  },

  characterAlive: {
    schema: z.string().min(1),
    evaluate: (payload, ctx) => {
      const characterId = payload as string
      const runtime = ctx.state.narrative.characterStates[characterId]
      if (runtime) return runtime.status === 'alive'
      return ctx.content.hasCharacter(characterId)
    },
  },

  characterAt: {
    schema: z.object({ character: z.string().min(1), destination: z.string().min(1) }).strict(),
    evaluate: (payload, ctx) => {
      const { character, destination } = payload as { character: string; destination: string }
      const runtime = ctx.state.narrative.characterStates[character]
      if (runtime) return runtime.location === destination
      return ctx.content.characterHome(character) === destination
    },
  },

  hasJournalEntry: {
    schema: z.string().min(1),
    evaluate: (payload, ctx) => ctx.state.knowledge.journalEntries.includes(payload as string),
  },

  hasAffliction: {
    schema: z.string().min(1),
    evaluate: (payload, ctx) =>
      ctx.state.player.afflictions.some((affliction) => affliction.id === payload),
  },

  deed: {
    schema: z
      .object({
        id: z.string().min(1).optional(),
        kind: z.enum(DEED_KINDS).optional(),
        subject: z.string().min(1).optional(),
      })
      .strict(),
    evaluate: (payload, ctx) => {
      const { id, kind, subject } = payload as {
        id?: string
        kind?: DeedKind
        subject?: string
      }
      return ctx.state.player.deeds.some(
        (deed) =>
          (id === undefined || deed.id === id) &&
          (kind === undefined || deed.kind === kind) &&
          (subject === undefined || deed.subject === subject),
      )
    },
  },

  topicAsked: {
    schema: z.object({ character: z.string().min(1), topic: z.string().min(1) }).strict(),
    evaluate: (payload, ctx) => {
      const { character, topic } = payload as { character: string; topic: string }
      return Boolean(ctx.state.narrative.characterStates[character]?.topics?.includes(topic))
    },
  },

  knowsFact: {
    schema: z.string().min(1),
    evaluate: (payload, ctx) => ctx.state.knowledge.entries.some((entry) => entry.fact === payload),
  },

  regardBand: {
    schema: z.object({ character: z.string().min(1), band: z.enum(REGARD_BANDS) }).strict(),
    evaluate: (payload, ctx) => {
      const { character, band } = payload as { character: string; band: RegardBand }
      const relationship = ctx.state.narrative.relationships[character]
      return relationship ? regardBand(relationship) === band : band === 'neutral'
    },
  },

  promiseOpen: {
    schema: z.string().min(1),
    evaluate: (payload, ctx) =>
      ctx.state.narrative.promises.some(
        (promise) => promise.id === payload && promise.status === 'open',
      ),
  },

  /**
   * The authored season in force today. Travel, markets and scenes can be gated on the
   * calendar instead of on a flag a scene had to remember to set.
   */
  season: {
    schema: z.string().min(1),
    evaluate: (payload, ctx) => ctx.content.seasonAt(ctx.state.calendar.day) === payload,
  },

  regionPhase: {
    schema: z.object({ region: z.string().min(1), phase: z.string().min(1) }).strict(),
    evaluate: (payload, ctx) => {
      const { region, phase } = payload as { region: string; phase: string }
      const override = ctx.state.world.phaseOverrides[region]
      if (override) return override === phase
      return ctx.content.phaseOf(region, ctx.state.calendar.day) === phase
    },
  },

  factionPhase: {
    schema: z.object({ faction: z.string().min(1), phase: z.string().min(1) }).strict(),
    evaluate: (payload, ctx) => {
      const { faction, phase } = payload as { faction: string; phase: string }
      return ctx.state.narrative.factions[faction]?.phase === phase
    },
  },

  chance: {
    schema: z
      .object({ p: z.number().min(0).max(1), stream: z.enum(RNG_STREAMS).optional() })
      .strict(),
    evaluate: (payload, ctx) => {
      const { p, stream } = payload as { p: number; stream?: (typeof RNG_STREAMS)[number] }
      return ctx.rng.chance(stream ?? 'narrative', p)
    },
  },

  /** What a named character has heard of. Their memory, never the world's ledger. */
  characterKnows: {
    schema: z.object({ character: z.string().min(1), fact: z.string().min(1) }).strict(),
    evaluate: (payload, ctx) => {
      const { character, fact } = payload as { character: string; fact: string }
      return ctx.state.narrative.characterStates[character]?.memory?.knows.includes(fact) ?? false
    },
  },

  /** How a named character holds a fact: believed, doubted or disbelieved. */
  characterBelieves: {
    schema: z
      .object({
        character: z.string().min(1),
        fact: z.string().min(1),
        belief: z.enum(BELIEFS),
      })
      .strict(),
    evaluate: (payload, ctx) => {
      const { character, fact, belief } = payload as {
        character: string
        fact: string
        belief: (typeof BELIEFS)[number]
      }
      return ctx.state.narrative.characterStates[character]?.memory?.believes[fact] === belief
    },
  },

  /** The readable fame a character has in one key, read from the stored delta. */
  fameAtLeast: {
    schema: z
      .object({ character: z.string().min(1), key: z.string().min(1), atLeast: z.int() })
      .strict(),
    evaluate: (payload, ctx) => {
      const { character, key, atLeast } = payload as {
        character: string
        key: string
        atLeast: number
      }
      return (ctx.state.narrative.characterStates[character]?.fame?.[key] ?? 0) >= atLeast
    },
  },

  /** An authored tie a character carries: a loyalty, a debt, a fear or an affection. */
  allegiance: {
    schema: z
      .object({
        character: z.string().min(1),
        kind: z.enum(['loyalty', 'debt', 'fear', 'affection']),
      })
      .strict(),
    evaluate: (payload, ctx) => {
      const { character, kind } = payload as {
        character: string
        kind: 'loyalty' | 'debt' | 'fear' | 'affection'
      }
      return ctx.content.characterAllegiance(character, kind) !== undefined
    },
  },

  /** A name the regions know the traveller by. Using it never gates the main path. */
  knownAs: {
    schema: z.object({ region: z.string().min(1), name: z.string().min(1) }).strict(),
    evaluate: (payload, ctx) => {
      const { region, name } = payload as { region: string; name: string }
      return ctx.state.player.identity.localNames[region]?.includes(name) ?? false
    },
  },

  /** A right the traveller carries: a letter, a seal, a token or a permit. */
  hasPass: {
    schema: z.string().min(1),
    evaluate: (payload, ctx) =>
      ctx.state.narrative.passes.some(
        (pass) => pass.id === payload && pass.revokedDay === undefined,
      ),
  },

  /** An institutional obligation still open, narrowed by either party, an id or a kind. */
  obligationOpen: {
    schema: z
      .object({
        id: z.string().min(1).optional(),
        debtor: z.string().min(1).optional(),
        creditor: z.string().min(1).optional(),
        kind: z.enum(['duty', 'debt', 'favour']).optional(),
      })
      .strict(),
    evaluate: (payload, ctx) => {
      const { id, debtor, creditor, kind } = payload as {
        id?: string
        debtor?: string
        creditor?: string
        kind?: 'duty' | 'debt' | 'favour'
      }
      return ctx.state.narrative.obligations.some(
        (entry) =>
          entry.status === 'open' &&
          (id === undefined || entry.id === id) &&
          (debtor === undefined || entry.debtor.id === debtor) &&
          (creditor === undefined || entry.creditor.id === creditor) &&
          (kind === undefined || entry.kind === kind),
      )
    },
  },

  /** A contract the traveller has taken on; omitted status means any record. */
  contractStatus: {
    schema: z
      .object({
        contract: z.string().min(1),
        status: z.enum(['open', 'completed', 'failed', 'abandoned']).optional(),
      })
      .strict(),
    evaluate: (payload, ctx) => {
      const { contract, status } = payload as {
        contract: string
        status?: 'open' | 'completed' | 'failed' | 'abandoned'
      }
      return ctx.state.narrative.contracts.some(
        (entry) => entry.contract === contract && (status === undefined || entry.status === status),
      )
    },
  },

  /** How one place's people read the traveller's name. Never faction standing. */
  reputationBand: {
    schema: z.object({ key: z.string().min(1), band: z.enum(REPUTATION_BANDS) }).strict(),
    evaluate: (payload, ctx) => {
      const { key, band } = payload as { key: string; band: ReputationBand }
      return (ctx.state.player.reputation[key] ?? 'unknown') === band
    },
  },

  /** Customs the traveller has been taught, never a culture's whole truth. */
  cultureKnown: {
    schema: z.string().min(1),
    evaluate: (payload, ctx) => ctx.state.knowledge.cultures.includes(payload as string),
  },

  /** A local power the traveller has been told about. Lore only: no favour, no numbers. */
  powerKnown: {
    schema: z.string().min(1),
    evaluate: (payload, ctx) => ctx.state.knowledge.powers.includes(payload as string),
  },

  /** A work the traveller has heard, in one variant or another. */
  workKnown: {
    schema: z.string().min(1),
    evaluate: (payload, ctx) => (payload as string) in ctx.state.knowledge.works,
  },

  /** An authored edge the road has taught (spec §16.3). Closed set, no levels. */
  hasKnack: {
    schema: z.enum(KNACKS),
    evaluate: (payload, ctx) => ctx.state.player.knacks.some((knack) => knack.id === payload),
  },
}

const combinatorSchemas: z.ZodType[] = [
  z.object({ all: z.array(z.lazy(() => conditionSchema)) }).strict(),
  z.object({ any: z.array(z.lazy(() => conditionSchema)) }).strict(),
  z.object({ not: z.lazy(() => conditionSchema) }).strict(),
]

const atomSchemas: z.ZodType[] = Object.entries(CONDITION_ATOMS).map(([name, atom]) =>
  z.object({ [name]: atom.schema }).strict(),
)

/** Any syntactically valid condition. Size limits are checked by `parseCondition`. */
export const conditionSchema: z.ZodType<Condition> = z.lazy(
  () =>
    z.union([...combinatorSchemas, ...atomSchemas] as unknown as [
      z.ZodType,
      z.ZodType,
      ...z.ZodType[],
    ]) as unknown as z.ZodType<Condition>,
)

export interface ConditionParseResult {
  ok: boolean
  condition?: Condition
  issues: string[]
}

/** Parse and check structural limits. Used by the registry and the content linter. */
export function parseCondition(input: unknown): ConditionParseResult {
  const parsed = conditionSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      issues: parsed.error.issues.map(
        (issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`,
      ),
    }
  }

  const limitIssue = conditionLimitIssue(parsed.data)
  if (limitIssue) return { ok: false, issues: [limitIssue] }

  return { ok: true, condition: parsed.data, issues: [] }
}

/**
 * Evaluate a condition. Deterministic given a state and an RNG cursor.
 *
 * Depth is guarded so malformed content can never overflow the stack: an over-deep tree
 * evaluates to `false` rather than throwing during play.
 */
export function evaluateCondition(condition: Condition, ctx: ConditionContext, depth = 0): boolean {
  if (depth > MAX_CONDITION_DEPTH) return false

  const record = condition as unknown as Record<string, unknown>

  if ('all' in record) {
    const list = record['all']
    return Array.isArray(list)
      ? list.every((child) => evaluateCondition(child as Condition, ctx, depth + 1))
      : false
  }
  if ('any' in record) {
    const list = record['any']
    return Array.isArray(list)
      ? list.some((child) => evaluateCondition(child as Condition, ctx, depth + 1))
      : false
  }
  if ('not' in record) {
    return !evaluateCondition(record['not'] as Condition, ctx, depth + 1)
  }

  const atomName = Object.keys(record).find((key) => !COMBINATORS.has(key))
  if (!atomName) return false
  const atom = CONDITION_ATOMS[atomName]
  if (!atom) return false

  const payload = record[atomName]
  const validated = atom.schema.safeParse(payload)
  if (!validated.success) return false
  return atom.evaluate(validated.data, ctx)
}

/** Every atom name known to the engine. Used by coverage and documentation checks. */
export function conditionAtomNames(): string[] {
  return Object.keys(CONDITION_ATOMS).sort()
}

/** One node of a condition explanation: the combinator or atom, its result and a label. */
export interface ConditionExplanation {
  ok: boolean
  atom: string
  label: string
  children?: ConditionExplanation[]
}

function payloadLabel(payload: unknown): string {
  if (typeof payload === 'string') return payload
  if (typeof payload === 'number' || typeof payload === 'boolean') return String(payload)
  if (payload && typeof payload === 'object') {
    return Object.entries(payload as Record<string, unknown>)
      .map(([key, value]) => `${key}=${String(value)}`)
      .join(' ')
  }
  return ''
}

const ATOM_LABELS: Record<string, string> = {
  flag: 'flag is set:',
  selfUnderstanding: 'self-understanding is',
  holdsObject: 'carries object',
  languageAtLeast: 'language at least',
  relationship: 'relationship at least',
  factionStanding: 'faction standing at least',
  dateAfter: 'after date',
  dateBefore: 'before date',
  routeOpen: 'route is open:',
  itemAtLeast: 'cargo at least',
  moneyAtLeast: 'silver at least',
  honorAtLeast: 'honor at least',
  var: 'scene value at least',
  statAtLeast: 'stat at least',
  collapsed: 'collapse has come:',
  characterAlive: 'character is alive:',
  characterAt: 'character is at',
  hasJournalEntry: 'journal has',
  hasAffliction: 'afflicted by',
  deed: 'deed',
  topicAsked: 'topic was asked',
  knowsFact: 'knows fact',
  regardBand: 'regard band is',
  promiseOpen: 'promise is open:',
  season: 'season is',
  regionPhase: 'region phase is',
  factionPhase: 'faction phase is',
  chance: 'chance',
  characterKnows: 'character knows',
  characterBelieves: 'character believes',
  fameAtLeast: 'fame at least',
  allegiance: 'has allegiance',
  knownAs: 'is known as',
  hasPass: 'carries pass',
  obligationOpen: 'obligation is open',
  contractStatus: 'contract status is',
  reputationBand: 'reputation band is',
  cultureKnown: 'customs known:',
  powerKnown: 'power known:',
  workKnown: 'work known:',
  hasKnack: 'has knack',
}

/**
 * Evaluate a condition and keep the atom-level reasons.
 *
 * Same registry and schemas as `evaluateCondition`, so the answer always matches play. A
 * `chance` atom still draws from the cursor; an explainer must be given a cursor it is
 * allowed to advance (the CLI builds a fresh one per run).
 */
export function explainCondition(
  condition: Condition,
  ctx: ConditionContext,
  depth = 0,
): ConditionExplanation {
  if (depth > MAX_CONDITION_DEPTH) {
    return { ok: false, atom: 'depth', label: 'condition is nested too deeply' }
  }

  const record = condition as unknown as Record<string, unknown>
  if ('all' in record) {
    const list = Array.isArray(record['all']) ? (record['all'] as Condition[]) : []
    const children = list.map((child) => explainCondition(child, ctx, depth + 1))
    return {
      ok: children.length > 0 && children.every((child) => child.ok),
      atom: 'all',
      label: `all ${children.length} conditions`,
      children,
    }
  }
  if ('any' in record) {
    const list = Array.isArray(record['any']) ? (record['any'] as Condition[]) : []
    const children = list.map((child) => explainCondition(child, ctx, depth + 1))
    return {
      ok: children.some((child) => child.ok),
      atom: 'any',
      label: `any of ${children.length} conditions`,
      children,
    }
  }
  if ('not' in record) {
    const child = explainCondition(record['not'] as Condition, ctx, depth + 1)
    return { ok: !child.ok, atom: 'not', label: 'not', children: [child] }
  }

  const atomName = Object.keys(record).find((key) => !COMBINATORS.has(key))
  const atom = atomName ? CONDITION_ATOMS[atomName] : undefined
  if (!atomName || !atom) {
    return { ok: false, atom: atomName ?? 'unknown', label: 'unknown condition atom' }
  }
  const payload = record[atomName]
  const validated = atom.schema.safeParse(payload)
  if (!validated.success) {
    return {
      ok: false,
      atom: atomName,
      label: `${ATOM_LABELS[atomName] ?? atomName}: invalid payload`,
    }
  }
  return {
    ok: atom.evaluate(validated.data, ctx),
    atom: atomName,
    label: `${ATOM_LABELS[atomName] ?? atomName} ${payloadLabel(validated.data)}`.trim(),
  }
}

/** The shortest readable reason an explanation failed, for coverage and the CLI. */
export function firstFailure(explanation: ConditionExplanation): string | undefined {
  if (explanation.ok) return undefined
  if (!explanation.children?.length) return explanation.label
  if (explanation.atom === 'not') {
    const child = explanation.children[0]
    return child ? `not (${firstFailure(child) ?? child.label})` : 'not'
  }
  for (const child of explanation.children) {
    if (!child.ok) return firstFailure(child) ?? child.label
  }
  return explanation.label
}
