/**
 * Propagation (`docs/WORLD_MODEL.md` §4, ADR-0022).
 *
 * A closed vocabulary. Each kind targets a lower tier than the event that caused it, and
 * every kind is one `{ apply }` entry in a registry, so adding a consequence is data, not a
 * branch in `reduce`. Propagation is ordered and deterministic: array order, breadth-first.
 * A consequence that cannot apply is clamped and recorded; it never throws.
 *
 * `afterDays` defers the same change into `world.pending`. It is stored because it has not
 * happened yet, and removed when it fires.
 */

import type { ContentIndex, PropagationDef } from '../content'
import type { DslContent } from '../dsl'
import type { DomainEvent } from '../kernel'
import type { RngCursor } from '../rng'
import type { CharacterRuntimeState, FactionState, GameState } from '../state'
import { assertFact } from './facts'

export interface PropagationContext {
  state: GameState
  index: ContentIndex
  content: DslContent
  rng: RngCursor
  events: DomainEvent[]
}

type Applier = (ctx: PropagationContext, payload: PropagationDef, source: string) => string | null

/** A readable label for one propagation, used by events and by the trace. */
export function propagationTarget(propagation: PropagationDef): string {
  switch (propagation.to) {
    case 'regionPhase':
      return propagation.region
    case 'destinationState':
    case 'factionControl':
    case 'market':
    case 'migration':
      return propagation.destination
    case 'routeState':
      return propagation.route
    case 'faction':
      return propagation.faction
    case 'characterStatus':
    case 'characterMove':
    case 'characterArc':
      return propagation.character
    case 'schedule':
      return propagation.event
    case 'rumor':
      return propagation.rumor
    case 'journal':
      return propagation.entry
  }
}

function deferred(
  ctx: PropagationContext,
  propagation: PropagationDef,
  source: string,
  afterDays: number,
): null {
  // The stored copy has no delay of its own: when it fires it must apply, not wait again.
  const rest = { ...(propagation as unknown as Record<string, unknown>) }
  delete rest.afterDays
  ctx.state.world.pending.push({
    dueDay: ctx.state.calendar.day + afterDays,
    source,
    propagation: rest,
  })
  return null
}

/** The dimensions a faction ledger holds. A dimension outside this is a content bug. */
const FACTION_DIMENSIONS = ['trust', 'favour', 'obligation', 'standing', 'suspicion'] as const

function factionState(ctx: PropagationContext, faction: string): FactionState {
  const existing = ctx.state.narrative.factions[faction]
  if (existing) return existing
  const created: FactionState = { trust: 0, favour: 0, obligation: 0, standing: 0, suspicion: 0 }
  ctx.state.narrative.factions[faction] = created
  return created
}

function characterState(ctx: PropagationContext, character: string): CharacterRuntimeState | null {
  const existing = ctx.state.narrative.characterStates[character]
  if (existing) return existing
  const definition = ctx.index.characters.get(character)
  if (!definition) return null
  const created: CharacterRuntimeState = {
    status: 'alive',
    location: definition.home,
    age: 'unknown',
    relationships: {},
    flags: {},
  }
  ctx.state.narrative.characterStates[character] = created
  return created
}

const APPLIERS: Record<PropagationDef['to'], Applier> = {
  regionPhase: (ctx, payload, source) => {
    if (payload.to !== 'regionPhase') return 'wrong payload'
    const phase = ctx.index.phases.get(payload.phase)
    if (!phase) return `unknown phase "${payload.phase}"`
    if (phase.region !== payload.region) return `phase "${phase.id}" belongs to ${phase.region}`
    ctx.state.world.phaseOverrides[payload.region] = phase.id
    ctx.events.push({ type: 'PhaseChanged', region: payload.region, phase: phase.id, source })
    return null
  },

  destinationState: (ctx, payload) => {
    if (payload.to !== 'destinationState') return 'wrong payload'
    const destination = ctx.index.destinations.get(payload.destination)
    if (!destination) return `unknown destination "${payload.destination}"`
    const active = payload.active ?? true
    const current = ctx.state.world.destinationStates[payload.destination] ?? []
    const next = active
      ? current.includes(payload.state)
        ? current
        : [...current, payload.state]
      : current.filter((entry) => entry !== payload.state)
    ctx.state.world.destinationStates[payload.destination] = next
    ctx.events.push({
      type: 'DestinationStateChanged',
      destination: payload.destination,
      state: payload.state,
      active,
    })
    return null
  },

  routeState: (ctx, payload) => {
    if (payload.to !== 'routeState') return 'wrong payload'
    if (!ctx.index.routes.has(payload.route)) return `unknown route "${payload.route}"`
    ctx.state.world.routeStates[payload.route] = payload.state
    ctx.events.push({ type: 'RouteStateChanged', route: payload.route, state: payload.state })
    return null
  },

  faction: (ctx, payload) => {
    if (payload.to !== 'faction') return 'wrong payload'
    // The dimension is checked before the ledger row is created: a refused propagation
    // must leave no trace, and an empty row for a typo would be exactly such a trace.
    if (!(FACTION_DIMENSIONS as readonly string[]).includes(payload.dimension))
      return `unknown faction dimension "${payload.dimension}"`
    const state = factionState(ctx, payload.faction)
    const dimensions = state as unknown as Record<string, number>
    const before = dimensions[payload.dimension] ?? 0
    const next = Math.max(-5, Math.min(5, before + payload.delta))
    dimensions[payload.dimension] = next
    ctx.events.push({
      type: 'FactionChanged',
      faction: payload.faction,
      dimension: payload.dimension,
      delta: next - before,
      value: next,
    })
    return null
  },

  factionControl: (ctx, payload) => {
    if (payload.to !== 'factionControl') return 'wrong payload'
    if (!ctx.index.destinations.has(payload.destination))
      return `unknown destination "${payload.destination}"`
    // Declared in content as `<destination>.control`; an undeclared one clamps below.
    const factId = `${payload.destination}.control`
    const reason = assertFact(ctx.state, ctx.index, factId, 'propagation', ctx.state.calendar.day)
    if (reason) return reason
    return null
  },

  characterStatus: (ctx, payload) => {
    if (payload.to !== 'characterStatus') return 'wrong payload'
    const state = characterState(ctx, payload.character)
    if (!state) return `unknown character "${payload.character}"`
    state.status = payload.status
    ctx.events.push({
      type: 'CharacterStatusChanged',
      character: payload.character,
      status: payload.status,
    })
    return null
  },

  characterMove: (ctx, payload, source) => {
    if (payload.to !== 'characterMove') return 'wrong payload'
    if (!ctx.index.characters.has(payload.character))
      return `unknown character "${payload.character}"`
    if (!ctx.index.destinations.has(payload.destination))
      return `unknown destination "${payload.destination}"`
    if (payload.afterDays) return deferred(ctx, payload, source, payload.afterDays)
    const state = characterState(ctx, payload.character)
    if (!state) return `unknown character "${payload.character}"`
    const from = state.location
    state.location = payload.destination
    ctx.events.push({
      type: 'CharacterMoved',
      character: payload.character,
      from,
      to: payload.destination,
    })
    return null
  },

  characterArc: (ctx, payload) => {
    if (payload.to !== 'characterArc') return 'wrong payload'
    let arc = ctx.state.narrative.arcStates[payload.arc]
    if (!arc) {
      // The director can author an arc now. A propagation that names a declared arc and a
      // declared beat opens it at that beat; anything else is a content error, not a
      // silent clamp. The clamp stays reachable only for unknown arcs and unknown beats.
      const definition = ctx.index.arcs.get(payload.arc)
      const target = definition?.beats.find((beat) => beat.id === payload.beat)
      if (!definition || !target) return `arc "${payload.arc}" has no beat "${payload.beat}"`
      arc = {
        arc: definition.id,
        owner: definition.owner,
        current: target.id,
        flags: {},
        lastAdvanced: ctx.state.calendar.day,
        visibility: 'offscreen',
        stranded: false,
      }
      ctx.state.narrative.arcStates[payload.arc] = arc
    }
    arc.current = payload.beat
    arc.lastAdvanced = ctx.state.calendar.day
    arc.stranded = false
    ctx.events.push({ type: 'ArcAdvanced', arc: payload.arc, beat: payload.beat })
    return null
  },

  market: (ctx, payload) => {
    if (payload.to !== 'market') return 'wrong payload'
    if (!ctx.index.destinations.has(payload.destination))
      return `unknown destination "${payload.destination}"`
    if (!ctx.index.goods.has(payload.good)) return `unknown good "${payload.good}"`
    ctx.state.world.marketModifiers.push({
      destination: payload.destination,
      good: payload.good,
      priceMultiplier: payload.priceMultiplier,
      availabilityDelta: payload.availabilityDelta,
      source: 'propagation',
    })
    ctx.events.push({
      type: 'MarketChanged',
      destination: payload.destination,
      good: payload.good,
      multiplier: payload.priceMultiplier,
    })
    return null
  },

  migration: (ctx, payload, source) => {
    if (payload.to !== 'migration') return 'wrong payload'
    if (!ctx.index.destinations.has(payload.from)) return `unknown origin "${payload.from}"`
    if (!ctx.index.destinations.has(payload.destination))
      return `unknown destination "${payload.destination}"`
    if (payload.afterDays) return deferred(ctx, payload, source, payload.afterDays)
    ctx.state.world.migrations.push({
      group: payload.group,
      from: payload.from,
      to: payload.destination,
      day: ctx.state.calendar.day,
    })
    ctx.events.push({
      type: 'MigrationRecorded',
      group: payload.group,
      from: payload.from,
      to: payload.destination,
    })
    return null
  },

  schedule: (ctx, payload) => {
    if (payload.to !== 'schedule') return 'wrong payload'
    if (!ctx.index.events.has(payload.event)) return `unknown event "${payload.event}"`
    ctx.state.world.scheduled.push({
      event: payload.event,
      dueDay: ctx.state.calendar.day + payload.inDays,
      source: 'propagation',
    })
    ctx.events.push({
      type: 'EventScheduled',
      event: payload.event,
      dueDay: ctx.state.calendar.day + payload.inDays,
    })
    return null
  },

  rumor: (ctx, payload, source) => {
    if (payload.to !== 'rumor') return 'wrong payload'
    const rumor = ctx.index.rumors.get(payload.rumor)
    if (!rumor) return `unknown rumor "${payload.rumor}"`
    const hop = rumor.hops.find((entry) => entry.destination === payload.destination)
    if (!hop) return `rumor "${rumor.id}" has no hop to "${payload.destination}"`
    const distortion = Math.min(...rumor.variants.map((variant) => variant.distortion))
    const reliability = Math.max(0, Math.min(1, 1 - distortion))
    const dueDay =
      ctx.state.calendar.day + (payload.afterDays ?? 0) + rumor.baseDelayDays + hop.delayDays
    ctx.state.world.rumorDeliveries.push({
      rumor: rumor.id,
      destination: payload.destination,
      dueDay,
      reliability,
      source,
    })
    ctx.events.push({
      type: 'RumorScheduled',
      rumor: rumor.id,
      destination: payload.destination,
      dueDay,
    })
    return null
  },

  journal: (ctx, payload) => {
    if (payload.to !== 'journal') return 'wrong payload'
    if (payload.audience === 'character') {
      return 'a character journal entry has no reader yet'
    }
    if (!ctx.index.journal.has(payload.entry)) return `unknown journal entry "${payload.entry}"`
    if (!ctx.state.knowledge.journalEntries.includes(payload.entry)) {
      ctx.state.knowledge.journalEntries.push(payload.entry)
      ctx.events.push({ type: 'JournalEntryAdded', entry: payload.entry })
    }
    return null
  },
}

/** Apply one propagation. Returns a clamp reason, or null when it applied. */
export function applyPropagation(
  ctx: PropagationContext,
  propagation: PropagationDef,
  source: string,
): string | null {
  const applier = APPLIERS[propagation.to]
  if (!applier) return `unknown propagation "${String((propagation as { to: string }).to)}"`
  return applier(ctx, propagation, source)
}

/** Apply a list in authored order. A refusal is recorded, never thrown. */
export function applyPropagations(
  ctx: PropagationContext,
  list: readonly PropagationDef[] | undefined,
  source: string,
): void {
  for (const propagation of list ?? []) {
    const reason = applyPropagation(ctx, propagation, source)
    const target = propagationTarget(propagation)
    if (reason) {
      ctx.events.push({
        type: 'PropagationClamped',
        propagation: propagation.to,
        target,
        reason,
        source,
      })
    } else {
      ctx.events.push({ type: 'PropagationApplied', propagation: propagation.to, target, source })
    }
  }
}

/**
 * Fire deferred propagation that has come due, oldest due day first and then in authored
 * order. A deferred change is applied exactly as the original would have been.
 */
export function runPendingPropagations(ctx: PropagationContext): void {
  const due = ctx.state.world.pending
    .filter((entry) => entry.dueDay <= ctx.state.calendar.day)
    .sort((a, b) =>
      a.dueDay === b.dueDay ? a.source.localeCompare(b.source) : a.dueDay - b.dueDay,
    )
  for (const entry of due) {
    const at = ctx.state.world.pending.indexOf(entry)
    if (at >= 0) ctx.state.world.pending.splice(at, 1)
    const propagation = entry.propagation as unknown as PropagationDef
    const reason = applyPropagation(ctx, propagation, entry.source)
    if (reason) {
      ctx.events.push({
        type: 'PropagationClamped',
        propagation: propagation.to,
        target: propagationTarget(propagation),
        reason,
        source: entry.source,
      })
    }
  }
}
