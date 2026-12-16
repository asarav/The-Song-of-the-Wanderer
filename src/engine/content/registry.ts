/**
 * Content registry.
 *
 * Loads packs, validates every entity against its schema, checks IDs and references,
 * and exposes typed lookups plus the narrow `DslContent` view the DSL is allowed to use.
 *
 * The same function powers `pnpm content:lint`, so the CLI and the runtime can never
 * disagree about what a valid pack is.
 */

import { parseCondition } from '../dsl'
import { parseEffects } from '../dsl'
import type { Condition, DslContent } from '../dsl'
import type { CrimeEntity } from '../crime'
import { phaseAt, seasonAt } from '../time'
import {
  ENTITY_SCHEMAS,
  ManifestSchema,
  type AmbientObservationDef,
  type AnyEntity,
  type ArcDef,
  type CharacterDef,
  type ClimateDef,
  type CodexDef,
  type CultureDef,
  type CultDef,
  type CulturalWorkDef,
  type ReligionDef,
  type DestinationDef,
  type DialogueDef,
  type EntityFolder,
  type EventDef,
  type FactionDef,
  type FamilyDef,
  type GoodDef,
  type ObjectDef,
  type ObjectHolder,
  type CurrencyDef,
  type RegionalEconomyDef,
  type ContractDef,
  type ConflictEntity,
  type WildPlaceEntity,
  type HonorEntry,
  type CollapseEntity,
  type EpiloguePowerEntity,
  type AfflictionDef,
  type JournalDef,
  type LanguageDef,
  type RegionDef,
  type RouteDef,
  type EraDef,
  type CalendarDef,
  type SeasonDef,
  type RegionPhaseDef,
  type ObservanceDef,
  type AstronomicalEventDef,
  type FactDef,
  type RumorDef,
} from './schema'

export interface ContentIssue {
  level: 'error' | 'warning'
  path: string
  message: string
}

export interface RawEntityFile {
  folder: EntityFolder
  /** File name including `.json`, used in issue paths. */
  file: string
  data: unknown
}

export interface RawPack {
  /** `manifest.json`, already parsed. */
  manifest: unknown
  files: RawEntityFile[]
}

export interface ContentIndex {
  packs: string[]
  contentVersions: Record<string, number>
  byId: Map<string, { folder: EntityFolder; entity: AnyEntity; path?: string }>
  eras: Map<string, EraDef>
  calendars: Map<string, CalendarDef>
  seasons: Map<string, SeasonDef>
  phases: Map<string, RegionPhaseDef>
  observances: Map<string, ObservanceDef>
  astronomy: Map<string, AstronomicalEventDef>
  facts: Map<string, FactDef>
  rumors: Map<string, RumorDef>
  climates: Map<string, ClimateDef>
  cultures: Map<string, CultureDef>
  religions: Map<string, ReligionDef>
  cults: Map<string, CultDef>
  works: Map<string, CulturalWorkDef>
  languages: Map<string, LanguageDef>
  factions: Map<string, FactionDef>
  regions: Map<string, RegionDef>
  destinations: Map<string, DestinationDef>
  routes: Map<string, RouteDef>
  goods: Map<string, GoodDef>
  objects: Map<string, ObjectDef>
  currencies: Map<string, CurrencyDef>
  economies: Map<string, RegionalEconomyDef>
  contracts: Map<string, ContractDef>
  conflicts: Map<string, ConflictEntity>
  wilds: Map<string, WildPlaceEntity>
  honors: Map<string, HonorEntry>
  collapses: Map<string, CollapseEntity>
  epiloguePowers: Map<string, EpiloguePowerEntity>
  crimes: Map<string, CrimeEntity>
  afflictions: Map<string, AfflictionDef>
  characters: Map<string, CharacterDef>
  arcs: Map<string, ArcDef>
  families: Map<string, FamilyDef>
  events: Map<string, EventDef>
  ambient: Map<string, AmbientObservationDef>
  dialogues: Map<string, DialogueDef>
  journal: Map<string, JournalDef>
  codex: Map<string, CodexDef>
}

export interface ContentCounts {
  packs: number
  entities: number
  byFolder: Record<string, number>
}

export interface BuildResult {
  index: ContentIndex
  issues: ContentIssue[]
  counts: ContentCounts
}

const SINGULAR: Record<EntityFolder, string> = {
  eras: 'era',
  calendars: 'calendar',
  seasons: 'season',
  phases: 'region phase',
  observances: 'observance',
  astronomy: 'astronomical event',
  facts: 'fact',
  rumors: 'rumor',
  climates: 'climate',
  cultures: 'culture',
  religions: 'religion',
  cults: 'cult',
  works: 'cultural work',
  languages: 'language',
  factions: 'faction',
  regions: 'region',
  destinations: 'destination',
  routes: 'route',
  goods: 'good',
  objects: 'object',
  currencies: 'currency',
  economies: 'regional economy',
  contracts: 'contract',
  conflicts: 'conflict',
  wilds: 'wild place',
  honors: 'honor',
  collapses: 'collapse',
  epiloguePowers: 'epilogue power',
  crimes: 'crime',
  afflictions: 'affliction',
  characters: 'character',
  arcs: 'arc',
  families: 'family',
  events: 'event',
  ambient: 'ambient observation',
  dialogues: 'dialogue',
  journal: 'journal entry',
  codex: 'codex entry',
}

export function emptyContentIndex(): ContentIndex {
  return {
    packs: [],
    contentVersions: {},
    byId: new Map(),
    eras: new Map(),
    calendars: new Map(),
    seasons: new Map(),
    phases: new Map(),
    observances: new Map(),
    astronomy: new Map(),
    facts: new Map(),
    rumors: new Map(),
    climates: new Map(),
    cultures: new Map(),
    religions: new Map(),
    cults: new Map(),
    works: new Map(),
    languages: new Map(),
    factions: new Map(),
    regions: new Map(),
    destinations: new Map(),
    routes: new Map(),
    goods: new Map(),
    objects: new Map(),
    currencies: new Map(),
    economies: new Map(),
    contracts: new Map(),
    conflicts: new Map(),
    wilds: new Map(),
    honors: new Map(),
    collapses: new Map(),
    epiloguePowers: new Map(),
    crimes: new Map(),
    afflictions: new Map(),
    characters: new Map(),
    arcs: new Map(),
    families: new Map(),
    events: new Map(),
    ambient: new Map(),
    dialogues: new Map(),
    journal: new Map(),
    codex: new Map(),
  }
}

/** The map for a folder. Folder names are the index's own keys, so this stays a lookup. */
function folderMap(index: ContentIndex, folder: EntityFolder): Map<string, AnyEntity> {
  return index[folder] as unknown as Map<string, AnyEntity>
}

function issue(issues: ContentIssue[], path: string, message: string): void {
  issues.push({ level: 'error', path, message })
}

function warn(issues: ContentIssue[], path: string, message: string): void {
  issues.push({ level: 'warning', path, message })
}

function requireRef(
  index: ContentIndex,
  issues: ContentIssue[],
  folder: EntityFolder,
  id: string,
  path: string,
  field: string,
): void {
  const found = index.byId.get(id)
  if (!found) {
    issue(issues, path, `${field} references unknown ${SINGULAR[folder]} "${id}"`)
    return
  }
  if (found.folder !== folder) {
    issue(
      issues,
      path,
      `${field} expects a ${SINGULAR[folder]} but "${id}" is a ${SINGULAR[found.folder]}`,
    )
  }
}

/** An object holder names a character, faction or destination; the player needs no id. */
function requireHolder(
  index: ContentIndex,
  issues: ContentIssue[],
  holder: ObjectHolder | undefined,
  path: string,
  field: string,
): void {
  if (!holder || holder.kind === 'player') return
  const folder =
    holder.kind === 'character'
      ? 'characters'
      : holder.kind === 'faction'
        ? 'factions'
        : 'destinations'
  requireRef(index, issues, folder, holder.id ?? '', path, field)
}

/** `documented` and `strongly-supported` claims must name a source (HISTORY.md §2). */
function checkProvenance(entity: AnyEntity, path: string, issues: ContentIssue[]): void {
  const { confidence, sources } = entity.provenance
  if (
    (confidence === 'documented' || confidence === 'strongly-supported') &&
    sources.length === 0
  ) {
    issue(issues, path, `"${confidence}" claims need at least one source`)
  }
}

function checkConditionsAndEffects(
  entity: EventDef | RouteDef | CodexDef,
  folder: EntityFolder,
  path: string,
  issues: ContentIssue[],
): void {
  if (folder === 'events') {
    const event = entity as EventDef
    const parsed = parseCondition(event.conditions)
    if (!parsed.ok) {
      issue(issues, path, `conditions: ${parsed.issues.join('; ')}`)
    }
    const effects = parseEffects(event.effects)
    if (!effects.ok) {
      issue(issues, path, `effects: ${effects.issues.join('; ')}`)
    }
  }

  if (folder === 'routes') {
    const route = entity as RouteDef
    for (const field of ['closedWhen'] as const) {
      const condition = route[field]
      if (!condition) continue
      const parsed = parseCondition(condition)
      if (!parsed.ok) issue(issues, path, `${field}: ${parsed.issues.join('; ')}`)
    }
    if (route.encountersPerJourney.max < route.encountersPerJourney.min) {
      issue(issues, path, 'encountersPerJourney.max is below min')
    }
    for (const service of route.services ?? []) {
      if (service.cancelWhen) {
        const parsed = parseCondition(service.cancelWhen)
        if (!parsed.ok)
          issue(issues, path, `services.${service.id}.cancelWhen: ${parsed.issues.join('; ')}`)
      }
      if (service.delay) {
        const parsed = parseCondition(service.delay.when)
        if (!parsed.ok)
          issue(issues, path, `services.${service.id}.delay.when: ${parsed.issues.join('; ')}`)
      }
    }
  }

  if (folder === 'codex') {
    const codex = entity as CodexDef
    if (codex.unlockedBy) {
      const parsed = parseCondition(codex.unlockedBy)
      if (!parsed.ok) issue(issues, path, `unlockedBy: ${parsed.issues.join('; ')}`)
    }
  }

  if (folder === 'epiloguePowers') {
    const power = entity as unknown as { effects?: unknown[] }
    if (power.effects) {
      const parsed = parseEffects(power.effects as never)
      if (!parsed.ok) issue(issues, path, `effects: ${parsed.issues.join('; ')}`)
    }
  }

  if (folder === 'crimes') {
    const crime = entity as unknown as CrimeEntity
    for (const field of ['when', 'witnessed'] as const) {
      const condition = crime[field]
      if (!condition) continue
      const parsed = parseCondition(condition)
      if (!parsed.ok) issue(issues, path, `${field}: ${parsed.issues.join('; ')}`)
    }
  }

  if (folder === 'contracts') {
    const contract = entity as unknown as ContractDef
    for (const term of contract.terms) {
      if (!term.when) continue
      const parsed = parseCondition(term.when)
      if (!parsed.ok) issue(issues, path, `terms: ${parsed.issues.join('; ')}`)
    }
    for (const field of ['onAccept', 'onComplete', 'onFail'] as const) {
      const effects = contract[field]
      if (!effects) continue
      const parsed = parseEffects(effects)
      if (!parsed.ok) issue(issues, path, `${field}: ${parsed.issues.join('; ')}`)
    }
  }
}

function checkDialogue(
  dialogue: DialogueDef,
  index: ContentIndex,
  path: string,
  issues: ContentIssue[],
): void {
  const nodeIds = Object.keys(dialogue.nodes)
  if (!dialogue.nodes[dialogue.start]) {
    issue(issues, path, `start node "${dialogue.start}" does not exist`)
  }
  if (dialogue.speaker) {
    requireRef(index, issues, 'characters', dialogue.speaker, path, 'speaker')
  }

  const openings = [dialogue.start]
  for (const entry of dialogue.entries ?? []) {
    const parsed = parseCondition(entry.when)
    if (!parsed.ok) issue(issues, path, `entry conditions: ${parsed.issues.join('; ')}`)
    if (!dialogue.nodes[entry.node]) {
      issue(issues, path, `entry node "${entry.node}" does not exist`)
    } else {
      openings.push(entry.node)
    }
  }

  if (dialogue.situation) {
    const anchor = dialogue.situation.anchor
    if ('arc' in anchor) {
      const arc = index.arcs.get(anchor.arc)
      if (!arc) {
        issue(issues, path, `situation anchor names missing arc "${anchor.arc}"`)
      } else if (!arc.beats.some((beat) => beat.id === anchor.beat)) {
        issue(issues, path, `situation anchor names missing beat "${anchor.arc}/${anchor.beat}"`)
      }
    } else {
      requireRef(index, issues, 'contracts', anchor.contract, path, 'situation anchor')
    }
  }

  // The counsel node is opened by an option the engine adds to the top of the
  // conversation, so it is an opening for reachability even though no choice points at it.
  if (dialogue.counsel) {
    if (!dialogue.nodes[dialogue.counsel.node]) {
      issue(issues, path, `counsel node "${dialogue.counsel.node}" does not exist`)
    } else {
      openings.push(dialogue.counsel.node)
    }
  }

  // A generated road variant opens this scene at its own authored node, so every
  // event that names it is an opening too.
  for (const event of index.events.values()) {
    if (event.scene === dialogue.id && event.sceneNode && dialogue.nodes[event.sceneNode]) {
      openings.push(event.sceneNode)
    }
  }

  const reached = new Set<string>()
  const queue = [...openings]
  while (queue.length > 0) {
    const nodeId = queue.shift()
    if (nodeId === undefined) break
    if (reached.has(nodeId)) continue
    reached.add(nodeId)
    const node = dialogue.nodes[nodeId]
    if (!node) continue
    for (const choice of node.choices) {
      if (choice.conditions) {
        const parsed = parseCondition(choice.conditions)
        if (!parsed.ok)
          issue(issues, path, `${nodeId} choice conditions: ${parsed.issues.join('; ')}`)
      }
      if (choice.effects) {
        const parsed = parseEffects(choice.effects)
        if (!parsed.ok) issue(issues, path, `${nodeId} choice effects: ${parsed.issues.join('; ')}`)
        else {
          const stances = (parsed.effects ?? []).filter((effect) => 'takeStance' in effect).length
          if (stances > 1) {
            issue(issues, path, `${nodeId} choice takes more than one stance in a conversation`)
          }
        }
      }
      if (choice.journal) {
        requireRef(index, issues, 'journal', choice.journal, path, `${nodeId} choice journal`)
      }
      if (choice.next) {
        if (!dialogue.nodes[choice.next]) {
          issue(issues, path, `${nodeId} choice "next" points to missing node "${choice.next}"`)
        } else {
          queue.push(choice.next)
        }
      }
      if (choice.nextDialogue) {
        requireRef(
          index,
          issues,
          'dialogues',
          choice.nextDialogue,
          path,
          `${nodeId} choice nextDialogue`,
        )
      }
    }
    if (node.nextDialogue) {
      requireRef(index, issues, 'dialogues', node.nextDialogue, path, `${nodeId} nextDialogue`)
    }
  }

  for (const nodeId of nodeIds) {
    if (!reached.has(nodeId)) {
      const from = dialogue.entries?.length ? 'any opening' : `"${dialogue.start}"`
      warn(issues, path, `node "${nodeId}" is unreachable from ${from}`)
    }
  }
}

function checkPackGraph(packs: { id: string; requires: string[] }[], issues: ContentIssue[]): void {
  const ids = new Set(packs.map((pack) => pack.id))
  for (const pack of packs) {
    for (const requirement of pack.requires) {
      if (!ids.has(requirement)) {
        issue(issues, `${pack.id}/manifest.json`, `requires unknown pack "${requirement}"`)
      }
    }
  }

  const state = new Map<string, 'visiting' | 'done'>()
  const walk = (id: string, trail: string[]): void => {
    const status = state.get(id)
    if (status === 'done') return
    if (status === 'visiting') {
      issue(issues, `${id}/manifest.json`, `pack requirement cycle: ${[...trail, id].join(' -> ')}`)
      return
    }
    state.set(id, 'visiting')
    const pack = packs.find((candidate) => candidate.id === id)
    for (const requirement of pack?.requires ?? []) walk(requirement, [...trail, id])
    state.set(id, 'done')
  }
  for (const pack of packs) walk(pack.id, [])
}

export function buildContentIndex(packs: RawPack[]): BuildResult {
  const issues: ContentIssue[] = []
  const index = emptyContentIndex()
  const byFolder: Record<string, number> = {}

  const manifests: { id: string; requires: string[]; path: string }[] = []
  const declared = new Map<string, Set<string>>()

  for (const pack of packs) {
    const manifestPath = 'manifest'
    const parsedManifest = ManifestSchema.safeParse(pack.manifest)
    if (!parsedManifest.success) {
      for (const detail of parsedManifest.error.issues) {
        issue(
          issues,
          `${manifestPath}/${detail.path.join('.') || '(root)'}`,
          `manifest: ${detail.message}`,
        )
      }
      continue
    }

    const manifest = parsedManifest.data
    manifests.push({ id: manifest.id, requires: manifest.requires, path: manifestPath })
    index.packs.push(manifest.id)
    index.contentVersions[manifest.id] = manifest.contentVersion

    const declaredIds = new Set<string>()
    for (const ids of Object.values(manifest.entities)) {
      for (const id of ids) declaredIds.add(id)
    }
    declared.set(manifest.id, declaredIds)

    for (const file of pack.files) {
      const path = `${manifest.id}/${file.folder}/${file.file}`
      const schema = ENTITY_SCHEMAS[file.folder]
      if (!schema) {
        issue(issues, path, `unknown content folder "${file.folder}"`)
        continue
      }

      const parsed = schema.safeParse(file.data)
      if (!parsed.success) {
        for (const detail of parsed.error.issues) {
          issue(issues, `${path}:${detail.path.join('.') || '(root)'}`, detail.message)
        }
        continue
      }

      const entity = parsed.data as AnyEntity
      const existing = index.byId.get(entity.id)
      if (existing) {
        issue(
          issues,
          path,
          `duplicate id "${entity.id}" (already defined as a ${SINGULAR[existing.folder]})`,
        )
        continue
      }

      folderMap(index, file.folder).set(entity.id, entity)
      index.byId.set(entity.id, { folder: file.folder, entity, path })
      byFolder[file.folder] = (byFolder[file.folder] ?? 0) + 1

      if (!declaredIds.has(entity.id)) {
        warn(issues, path, `"${entity.id}" is not declared in the pack manifest`)
      }
    }

    for (const id of declaredIds) {
      if (!index.byId.has(id)) {
        issue(issues, `${manifest.id}/manifest.json`, `declares "${id}" but no entity defines it`)
      }
    }
  }

  checkPackGraph(manifests, issues)

  for (const [id, entry] of index.byId) {
    const path = `${entry.folder}/${id}`
    checkProvenance(entry.entity, path, issues)
    checkConditionsAndEffects(entry.entity as EventDef, entry.folder, path, issues)
  }

  for (const [id, region] of index.regions) {
    const path = `regions/${id}`
    if (region.climate) requireRef(index, issues, 'climates', region.climate, path, 'climate')
    for (const culture of region.cultures)
      requireRef(index, issues, 'cultures', culture, path, 'cultures')
    for (const language of region.languages)
      requireRef(index, issues, 'languages', language, path, 'languages')
    if (region.tradeLanguage) {
      requireRef(index, issues, 'languages', region.tradeLanguage, path, 'tradeLanguage')
      if (!region.languages.includes(region.tradeLanguage)) {
        issue(
          issues,
          path,
          `trade language "${region.tradeLanguage}" must also be one of the region's languages`,
        )
      }
      const trade = index.languages.get(region.tradeLanguage)
      if (trade && !trade.trade) {
        issue(
          issues,
          path,
          `trade language "${region.tradeLanguage}" is not marked as a trade language`,
        )
      }
    }
  }

  for (const [id, region] of index.regions) {
    if (region.economy) {
      requireRef(index, issues, 'economies', region.economy, `regions/${id}`, 'economy')
    }
  }

  for (const [id, destination] of index.destinations) {
    const path = `destinations/${id}`
    requireRef(index, issues, 'regions', destination.region, path, 'region')
    if (destination.currency) {
      requireRef(index, issues, 'currencies', destination.currency, path, 'currency')
    }
    for (const culture of destination.cultures ?? [])
      requireRef(index, issues, 'cultures', culture, path, 'cultures')
    for (const language of destination.languages ?? [])
      requireRef(index, issues, 'languages', language, path, 'languages')
    for (const faction of destination.institutions ?? [])
      requireRef(index, issues, 'factions', faction, path, 'institutions')
    for (const character of destination.cast)
      requireRef(index, issues, 'characters', character, path, 'cast')
    const destinationCast = new Set(destination.cast)
    const assigned = new Map<string, string>()
    for (const place of destination.places) {
      const placePath = `${path}.places.${place.id}`
      for (const character of place.cast ?? []) {
        requireRef(index, issues, 'characters', character, placePath, 'cast')
        if (!destinationCast.has(character)) {
          issue(issues, placePath, `cast "${character}" is not in the destination's cast`)
        }
        const previous = assigned.get(character)
        if (previous === place.id) {
          issue(issues, placePath, `cast lists "${character}" twice`)
        } else if (previous) {
          issue(issues, placePath, `cast "${character}" is already assigned to place "${previous}"`)
        } else {
          assigned.set(character, place.id)
        }
      }
      const gateIds = new Set<string>()
      for (const gate of place.gates ?? []) {
        if (gateIds.has(gate.id)) issue(issues, placePath, `duplicate gate "${gate.id}"`)
        gateIds.add(gate.id)
        if (gate.action && !(place.actions ?? []).includes(gate.action))
          issue(issues, placePath, `gate "${gate.id}" closes an action this place does not offer`)
        if (gate.fee !== undefined && gate.kind !== 'toll')
          issue(issues, placePath, `gate "${gate.id}" charges a fee but is not a toll`)
      }
    }
    for (const route of destination.routes)
      requireRef(index, issues, 'routes', route, path, 'routes')
    const seen = new Set<string>()
    for (const entry of destination.market.goods) {
      requireRef(index, issues, 'goods', entry.item, path, 'market goods')
      if (seen.has(entry.item)) issue(issues, path, `market lists "${entry.item}" twice`)
      seen.add(entry.item)
      if (entry.when) {
        const parsed = parseCondition(entry.when)
        if (!parsed.ok) {
          issue(issues, path, `market ${entry.item} when: ${parsed.issues.join('; ')}`)
        }
      }
    }
  }

  for (const [id, crime] of index.crimes) {
    const path = `crimes/${id}`
    if (!index.factions.has(crime.faction)) {
      issue(issues, path, `faction references unknown faction "${crime.faction}"`)
    }
    for (const destination of crime.destinations ?? []) {
      requireRef(index, issues, 'destinations', destination, path, 'destinations')
    }
    for (const place of crime.places ?? []) {
      if (
        ![...index.destinations.values()].some((destination) =>
          destination.places.some((entry) => entry.id === place),
        )
      ) {
        issue(issues, path, `places references unknown place "${place}"`)
      }
    }
    for (const kind of crime.wilds ?? []) {
      if (![...index.wilds.values()].some((wild) => wild.kind === kind)) {
        issue(issues, path, `wilds names no ${kind} place`)
      }
    }
    if (!index.conflicts.has(crime.response.encounter)) {
      issue(issues, path, `response references unknown conflict "${crime.response.encounter}"`)
    }
    const rival = crime.response.rival
    if (rival) {
      if (!index.factions.has(rival)) {
        issue(issues, path, `rival references unknown faction "${rival}"`)
      } else if (rival === crime.faction) {
        issue(issues, path, 'a crime cannot be its own rival')
      }
    }
    for (const good of crime.payoff?.goods ?? []) {
      requireRef(index, issues, 'goods', good.item, path, 'payoff goods')
    }
  }

  for (const [id, object] of index.objects) {
    const path = `objects/${id}`
    requireHolder(index, issues, object.holder, path, 'holder')
    if (object.location)
      requireRef(index, issues, 'destinations', object.location, path, 'location')
  }

  for (const [id, good] of index.goods) {
    const path = `goods/${id}`
    if (good.perishable && good.keepsDays === undefined) {
      issue(issues, path, 'a perishable good must declare keepsDays')
    }
    if (good.keepsDays !== undefined && !good.perishable) {
      issue(issues, path, 'keepsDays is only meaningful on a perishable good')
    }
    const substitutes = new Set<string>()
    for (const substitute of good.substitutes ?? []) {
      requireRef(index, issues, 'goods', substitute.good, path, 'substitutes')
      if (substitute.good === id) issue(issues, path, 'a good cannot substitute for itself')
      if (substitutes.has(substitute.good)) {
        issue(issues, path, `substitutes lists "${substitute.good}" twice`)
      }
      substitutes.add(substitute.good)
    }
  }

  for (const [id, currency] of index.currencies) {
    if (currency.coinage) {
      issue(issues, `currencies/${id}`, 'this period has no coinage (ADR-0035)')
    }
  }

  for (const [id, economy] of index.economies) {
    const path = `economies/${id}`
    requireRef(index, issues, 'regions', economy.region, path, 'region')
    requireRef(index, issues, 'currencies', economy.currency, path, 'currency')
    const markets = [...index.destinations.values()].filter(
      (destination) => destination.region === economy.region,
    )
    if (markets.length === 0) {
      issue(issues, path, `region "${economy.region}" has no destination market`)
    }
    for (const destination of markets) {
      if (destination.currency && destination.currency !== economy.currency) {
        issue(
          issues,
          path,
          `destination "${destination.id}" uses "${destination.currency}" but the economy names "${economy.currency}"`,
        )
      }
    }
    for (const good of economy.produces ?? []) {
      requireRef(index, issues, 'goods', good, path, 'produces')
      if (!markets.some((market) => market.market.goods.some((entry) => entry.item === good))) {
        issue(issues, path, `produced good "${good}" is stocked by no market in the region`)
      }
    }
    for (const good of economy.consumes ?? []) {
      requireRef(index, issues, 'goods', good, path, 'consumes')
      if (!markets.some((market) => market.market.goods.some((entry) => entry.item === good))) {
        issue(issues, path, `consumed good "${good}" is bought by no market in the region`)
      }
    }
    const seenBands = new Set<string>()
    for (const band of economy.bands) {
      const key = band.good ? `good:${band.good}` : `category:${band.category}`
      if (seenBands.has(key)) issue(issues, path, `band "${key}" appears twice`)
      seenBands.add(key)
      if (band.good) requireRef(index, issues, 'goods', band.good, path, 'bands')
    }
    for (const destination of markets) {
      for (const entry of destination.market.goods) {
        if (entry.fixedPrice) continue
        const good = index.goods.get(entry.item)
        const bands = economy.bands.filter((band) =>
          band.good ? band.good === entry.item : good?.category === band.category,
        )
        if (bands.length === 0) {
          issue(issues, path, `no band covers "${entry.item}" at ${destination.id}`)
          continue
        }
        const raw = Math.max(1, Math.round(entry.basePrice * destination.market.priceModifier))
        if (!bands.some((band) => raw >= band.min && raw <= band.max)) {
          issue(
            issues,
            path,
            `"${entry.item}" at ${destination.id} is ${raw}, outside its band (${bands
              .map((band) => `${band.min}-${band.max}`)
              .join(', ')})`,
          )
        }
      }
    }
  }

  for (const [id, contract] of index.contracts) {
    const path = `contracts/${id}`
    requireRef(
      index,
      issues,
      contract.issuer.kind === 'faction' ? 'factions' : 'characters',
      contract.issuer.id,
      path,
      'issuer',
    )
    requireRef(index, issues, 'destinations', contract.goal.destination, path, 'goal.destination')
    if ('goods' in contract.goal) {
      for (const good of contract.goal.goods) {
        requireRef(index, issues, 'goods', good.item, path, 'goal.goods')
      }
    }
    if (contract.kind === 'delivery' || contract.kind === 'procurement') {
      requireRef(index, issues, 'characters', contract.goal.recipient, path, 'goal.recipient')
    }
    if (contract.kind === 'escort') {
      requireRef(index, issues, 'characters', contract.goal.character, path, 'goal.character')
    }
    if (contract.kind === 'letter') {
      requireRef(index, issues, 'characters', contract.goal.recipient, path, 'goal.recipient')
    }
    if (contract.kind === 'find-buyer') {
      requireRef(index, issues, 'characters', contract.goal.buyer, path, 'goal.buyer')
    }
    if (contract.terms.at(-1)?.when) {
      issue(issues, path, 'the last contract term must be unconditional')
    }
  }

  const obligationIds = new Set<string>()
  for (const [id, faction] of index.factions) {
    const path = `factions/${id}`
    for (const member of faction.members ?? [])
      requireRef(index, issues, 'characters', member, path, 'members')
    for (const territory of faction.territory ?? [])
      requireRef(index, issues, 'destinations', territory, path, 'territory')
    for (const phase of faction.phaseStates ?? [])
      requireRef(index, issues, 'phases', phase.phase, path, 'phaseStates')
    for (const relationship of faction.relationships ?? [])
      requireRef(index, issues, 'factions', relationship.faction, path, 'relationships')

    for (const [field, entries] of [
      ['goals', faction.goals ?? []],
      ['hierarchy', faction.hierarchy ?? []],
      ['symbols', faction.symbols ?? []],
      ['rituals', faction.rituals ?? []],
    ] as const) {
      const local = new Set<string>()
      for (const entry of entries) {
        if (local.has(entry.id)) issue(issues, path, `duplicate ${field} "${entry.id}"`)
        local.add(entry.id)
      }
    }

    // A parent and its currents must agree both ways, and no parent chain may cycle.
    for (const current of faction.currents ?? []) {
      requireRef(index, issues, 'factions', current, path, 'currents')
      const child = index.factions.get(current)
      if (child && child.parent !== id)
        issue(issues, path, `current "${current}" must name "${id}" as parent`)
    }
    if (faction.parent) {
      requireRef(index, issues, 'factions', faction.parent, path, 'parent')
      if (faction.parent === id) issue(issues, path, 'a faction cannot be its own parent')
      const parent = index.factions.get(faction.parent)
      if (parent && !(parent.currents ?? []).includes(id))
        issue(issues, path, `parent "${faction.parent}" must list "${id}" as a current`)

      const lineage = new Set<string>()
      let cursor: string | undefined = id
      while (cursor) {
        if (lineage.has(cursor)) {
          issue(issues, path, `parent cycle includes "${cursor}"`)
          break
        }
        lineage.add(cursor)
        cursor = index.factions.get(cursor)?.parent
      }
    }

    for (const conflict of faction.conflicts ?? []) {
      requireRef(index, issues, 'factions', conflict.faction, path, 'conflicts')
      const target = index.factions.get(conflict.faction)
      if (!target?.goals?.some((goal) => goal.id === conflict.goal)) {
        issue(
          issues,
          path,
          `conflict goal "${conflict.goal}" is not a goal of "${conflict.faction}"`,
        )
      }
    }

    for (const obligation of faction.obligations ?? []) {
      if (obligationIds.has(obligation.id)) {
        issue(issues, path, `duplicate institutional obligation "${obligation.id}"`)
      }
      obligationIds.add(obligation.id)
      requireRef(
        index,
        issues,
        obligation.counterpart.kind === 'faction' ? 'factions' : 'characters',
        obligation.counterpart.id,
        path,
        `obligations.${obligation.id}.counterpart`,
      )
    }
  }

  for (const [id, route] of index.routes) {
    const path = `routes/${id}`
    requireRef(index, issues, 'destinations', route.from, path, 'from')
    requireRef(index, issues, 'destinations', route.to, path, 'to')
    const gateIds = new Set<string>()
    for (const gate of route.gates ?? []) {
      if (gateIds.has(gate.id)) issue(issues, path, `duplicate gate "${gate.id}"`)
      gateIds.add(gate.id)
      if (gate.action) issue(issues, path, `gate "${gate.id}" closes a place action on a route`)
      if (gate.fee !== undefined && gate.kind !== 'toll')
        issue(issues, path, `gate "${gate.id}" charges a fee but is not a toll`)
    }
    if (route.from === route.to)
      issue(issues, path, 'a route cannot start and end at the same place')
    const modes = new Set<string>()
    const modeById = new Map(route.modes.map((mode) => [mode.id, mode]))
    for (const mode of route.modes) {
      if (modes.has(mode.id)) issue(issues, path, `travel mode "${mode.id}" is listed twice`)
      modes.add(mode.id)
    }
    const serviceIds = new Set<string>()
    for (const service of route.services ?? []) {
      if (serviceIds.has(service.id)) issue(issues, path, `service "${service.id}" is listed twice`)
      serviceIds.add(service.id)
      const mode = modeById.get(service.mode)
      if (!mode) {
        issue(issues, path, `service "${service.id}" uses unknown mode "${service.mode}"`)
      } else if (service.capacity > mode.capacity) {
        issue(
          issues,
          path,
          `service "${service.id}" takes ${service.capacity} minas but its mode holds ${mode.capacity}`,
        )
      }
      if (service.offset >= service.every)
        issue(issues, path, `service "${service.id}" has an offset outside its cadence`)
      requireRef(
        index,
        issues,
        service.owner.kind === 'faction' ? 'factions' : 'characters',
        service.owner.id,
        path,
        `services.${service.id}.owner`,
      )
    }
    for (const encounter of route.encounters) {
      requireRef(index, issues, 'events', encounter.event, path, 'encounters')
    }
    for (const outcome of route.hazard?.outcomes ?? []) {
      requireRef(index, issues, 'events', outcome.event, path, 'hazard outcomes')
    }
    const waypointIds = new Set<string>()
    for (const waypoint of route.waypoints ?? []) {
      if (waypointIds.has(waypoint.id))
        issue(issues, path, `waypoint "${waypoint.id}" is listed twice`)
      waypointIds.add(waypoint.id)
      if (waypoint.event) {
        requireRef(index, issues, 'events', waypoint.event, path, `waypoints.${waypoint.id}.event`)
      }
      const longest = Math.max(...route.modes.map((mode) => mode.days))
      if (waypoint.afterDays > longest) {
        issue(
          issues,
          path,
          `waypoint "${waypoint.id}" falls after the longest crossing (${longest} days)`,
        )
      }
    }
  }

  for (const [id, character] of index.characters) {
    const path = `characters/${id}`
    requireRef(index, issues, 'destinations', character.home, path, 'home')
    if (character.culture) requireRef(index, issues, 'cultures', character.culture, path, 'culture')
    for (const language of character.languages)
      requireRef(index, issues, 'languages', language, path, 'languages')
    if (character.dialogue)
      requireRef(index, issues, 'dialogues', character.dialogue, path, 'dialogue')
    for (const [destination, dialogueId] of Object.entries(character.dialogueByDestination ?? {})) {
      requireRef(index, issues, 'destinations', destination, path, 'dialogueByDestination')
      requireRef(
        index,
        issues,
        'dialogues',
        dialogueId,
        path,
        `dialogueByDestination.${destination}`,
      )
    }
    for (const place of character.presence ?? [])
      requireRef(index, issues, 'destinations', place, path, 'presence')
  }

  for (const [id, destination] of index.destinations) {
    const path = `destinations/${id}`
    for (const entry of destination.day?.events ?? []) {
      requireRef(index, issues, 'events', entry.event, path, 'day events')
    }
    for (const entry of destination.night?.events ?? []) {
      requireRef(index, issues, 'events', entry.event, path, 'night events')
    }
  }

  for (const [id, family] of index.families) {
    const path = `families/${id}`
    requireRef(index, issues, 'destinations', family.home, path, 'home')
    for (const generation of family.generations) {
      for (const member of generation.members) {
        requireRef(index, issues, 'characters', member, path, `generations.${generation.index}`)
      }
    }
    for (const rule of family.inheritance ?? []) {
      requireRef(index, issues, 'characters', rule.from, path, `inheritance.${rule.id}.from`)
      requireRef(index, issues, 'characters', rule.to, path, `inheritance.${rule.id}.to`)
      if (rule.value && rule.kind === 'object') {
        requireRef(index, issues, 'goods', rule.value, path, `inheritance.${rule.id}.value`)
      }
    }
  }

  for (const [id, event] of index.events) {
    const path = `events/${id}`
    for (const destination of event.scope?.destinations ?? [])
      requireRef(index, issues, 'destinations', destination, path, 'scope.destinations')
    for (const route of event.scope?.routes ?? [])
      requireRef(index, issues, 'routes', route, path, 'scope.routes')
    for (const region of event.scope?.regions ?? [])
      requireRef(index, issues, 'regions', region, path, 'scope.regions')
    if (event.scene) requireRef(index, issues, 'dialogues', event.scene, path, 'scene')
    for (const character of event.cast ?? [])
      requireRef(index, issues, 'characters', character, path, 'cast')
    if (typeof event.journal === 'string') {
      requireRef(index, issues, 'journal', event.journal, path, 'journal')
    }
    for (const followUp of event.followUps ?? []) {
      requireRef(index, issues, 'events', followUp.event, path, 'followUps')
    }
  }

  for (const [id, entry] of index.ambient) {
    const path = `ambient/${id}`
    for (const culture of entry.cultures) {
      requireRef(index, issues, 'cultures', culture, path, 'cultures')
    }
    for (const destination of entry.scope?.destinations ?? [])
      requireRef(index, issues, 'destinations', destination, path, 'scope.destinations')
    for (const route of entry.scope?.routes ?? [])
      requireRef(index, issues, 'routes', route, path, 'scope.routes')
    for (const region of entry.scope?.regions ?? [])
      requireRef(index, issues, 'regions', region, path, 'scope.regions')
    if (entry.conditions) {
      const parsed = parseCondition(entry.conditions)
      if (!parsed.ok) issue(issues, path, `conditions: ${parsed.issues.join('; ')}`)
    }
  }

  for (const [id, dialogue] of index.dialogues) {
    checkDialogue(dialogue, index, `dialogues/${id}`, issues)
  }

  checkCultureGraph(index, issues)
  checkTimelineReferences(index, issues)
  checkFactCitations(index, issues)
  checkLearningCitations(index, issues)
  checkLanguageGraph(index, issues)

  return {
    index,
    issues,
    counts: {
      packs: index.packs.length,
      entities: index.byId.size,
      byFolder,
    },
  }
}

/** The read-only content view the DSL uses. Built from the index, never from files. */
export function createDslContent(index: ContentIndex): DslContent {
  return {
    hasCharacter: (id) => index.characters.has(id),
    characterHome: (id) => index.characters.get(id)?.home,
    characterAllegiance: (id, kind) => {
      const allegiance = index.characters.get(id)?.allegiances?.find((entry) => entry.kind === kind)
      return allegiance?.faction ?? allegiance?.household ?? allegiance?.character
    },
    routeExists: (id) => index.routes.has(id),
    routeEnds: (id) => {
      const route = index.routes.get(id)
      return route ? { from: route.from, to: route.to } : undefined
    },
    routeClosedWhen: (id) => index.routes.get(id)?.closedWhen as Condition | undefined,
    itemWeight: (id) => index.goods.get(id)?.weight ?? 1,
    goodFragile: (id) => index.goods.get(id)?.fragile === true,
    afflictionTreatments: (id) => index.afflictions.get(id)?.treatments ?? [],
    seasonAt: (day) => seasonAt(index, day)?.id,
    phaseOf: (region, day) => phaseAt(index, region, day)?.id,
    languageRelated: (id) => index.languages.get(id)?.related ?? [],
    languageThresholds: (id) => index.languages.get(id)?.thresholds,
    languageExposure: (id) => index.languages.get(id)?.learning?.exposure ?? null,
    destinationLanguages: (id) => index.destinations.get(id)?.languages ?? [],
    contract: (id) => index.contracts.get(id),
    conflict: (id) => index.conflicts.get(id),
    wild: (id) => index.wilds.get(id),
    honor: (id) => index.honors.get(id),
    collapse: (region) => [...index.collapses.values()].find((entry) => entry.region === region),
    power: (id) => index.epiloguePowers.get(id),
    crime: (id) => index.crimes.get(id),
    hasObject: (id) => index.objects.has(id),
    objectInitial: (id) => {
      const object = index.objects.get(id)
      return object ? { holder: object.holder, location: object.location } : undefined
    },
  }
}

/**
 * Related languages must exist, must not name themselves, and must agree both ways.
 * Interpreters must translate between two real, distinct languages.
 */
function checkLanguageGraph(index: ContentIndex, issues: ContentIssue[]): void {
  for (const [id, language] of index.languages) {
    const path = `languages/${id}`
    for (const edge of language.related ?? []) {
      if (edge.language === id) {
        issue(issues, path, 'related must not name the language itself')
        continue
      }
      requireRef(index, issues, 'languages', edge.language, path, 'related')
      const back = index.languages
        .get(edge.language)
        ?.related?.find((candidate) => candidate.language === id)
      if (back && Math.abs(back.intelligibility - edge.intelligibility) > 0.01) {
        issue(
          issues,
          path,
          `related ${edge.language} must state the same intelligibility both ways`,
        )
      }
    }
  }

  for (const [id, character] of index.characters) {
    for (const pair of character.interpreter?.pairs ?? []) {
      const path = `characters/${id}`
      if (pair.from === pair.to) {
        issue(issues, path, 'an interpreter pair needs two different languages')
        continue
      }
      requireRef(index, issues, 'languages', pair.from, path, 'interpreter.pairs.from')
      requireRef(index, issues, 'languages', pair.to, path, 'interpreter.pairs.to')
    }
  }
}

/** Timeline entities are references like any other; this keeps them honest. */
function checkTimelineReferences(index: ContentIndex, issues: ContentIssue[]): void {
  for (const [id, phase] of index.phases) {
    const path = `phases/${id}`
    requireRef(index, issues, 'regions', phase.region, path, 'region')
    if (phase.climate) requireRef(index, issues, 'climates', phase.climate, path, 'climate')
    for (const destination of phase.destinations ?? [])
      requireRef(index, issues, 'destinations', destination, path, 'destinations')
    for (const transition of phase.transitions ?? []) {
      requireRef(index, issues, 'phases', transition.to, path, 'transitions')
      if (transition.when) {
        const parsed = parseCondition(transition.when)
        if (!parsed.ok) issue(issues, path, `transitions: ${parsed.issues.join('; ')}`)
      }
    }
  }

  for (const [id, season] of index.seasons) {
    const path = `seasons/${id}`
    requireRef(index, issues, 'calendars', season.calendar, path, 'calendar')
    const weatherIds = new Set<string>()
    for (const weather of season.weather ?? []) {
      if (weatherIds.has(weather.id)) {
        issue(issues, path, `weather id "${weather.id}" is used twice in this season`)
      }
      weatherIds.add(weather.id)
      for (const region of weather.regions ?? []) {
        requireRef(index, issues, 'regions', region, path, 'weather.regions')
      }
    }
  }

  for (const [id, observance] of index.observances) {
    const path = `observances/${id}`
    requireRef(index, issues, 'calendars', observance.calendar, path, 'calendar')
    for (const region of observance.regions ?? [])
      requireRef(index, issues, 'regions', region, path, 'regions')
    for (const destination of observance.destinations ?? [])
      requireRef(index, issues, 'destinations', destination, path, 'destinations')
  }

  for (const [id, entry] of index.astronomy) {
    for (const region of entry.visibleRegions)
      requireRef(index, issues, 'regions', region, `astronomy/${id}`, 'visibleRegions')
  }

  for (const [id, fact] of index.facts) {
    const path = `facts/${id}`
    if (fact.subject.includes('.')) {
      requireRef(index, issues, folderOf(fact.subject), fact.subject, path, 'subject')
    }
  }

  for (const [id, rumor] of index.rumors) {
    const path = `rumors/${id}`
    requireRef(
      index,
      issues,
      rumor.aboutKind === 'event' ? 'events' : 'facts',
      rumor.about,
      path,
      'about',
    )
    for (const hop of rumor.hops)
      requireRef(index, issues, 'destinations', hop.destination, path, 'hops')
    if (rumor.sourceDestination)
      requireRef(index, issues, 'destinations', rumor.sourceDestination, path, 'sourceDestination')
    for (const variant of rumor.variants) {
      if (!variant.requires) continue
      const parsed = parseCondition(variant.requires)
      if (!parsed.ok) issue(issues, path, `variants: ${parsed.issues.join('; ')}`)
    }
  }
}

/** A place id is nested in a destination, so a cult's sacred place is checked that way. */
function placeExists(index: ContentIndex, id: string): boolean {
  for (const destination of index.destinations.values()) {
    if (destination.places.some((place) => place.id === id)) return true
  }
  return false
}

/**
 * Culture, religion, cult and work references (M7-T03).
 *
 * Powers are local: the same power id in two religions is an error, because that is how a
 * game quietly invents one universal pantheon (spec §13.1, §21).
 */
function checkCultureGraph(index: ContentIndex, issues: ContentIssue[]): void {
  const powerOwners = new Map<string, string>()

  for (const [id, culture] of index.cultures) {
    const path = `cultures/${id}`
    for (const observance of culture.festivals ?? []) {
      requireRef(index, issues, 'observances', observance, path, 'festivals')
    }
    for (const work of [
      ...(culture.art ?? []),
      ...(culture.music ?? []),
      ...(culture.literature ?? []),
    ]) {
      requireRef(index, issues, 'works', work, path, 'works')
    }
    for (const religion of culture.religions ?? []) {
      requireRef(index, issues, 'religions', religion, path, 'religions')
    }
    for (const exception of culture.names?.exceptions ?? []) {
      if (!index.characters.has(exception.character)) {
        issue(issues, path, `names.exceptions cites unknown character "${exception.character}"`)
        continue
      }
      const character = index.characters.get(exception.character)
      if (character?.culture !== id) {
        issue(
          issues,
          path,
          `names.exceptions excuses "${exception.character}", who belongs to "${character?.culture ?? 'no culture'}"`,
        )
      }
    }
  }

  for (const [id, religion] of index.religions) {
    const path = `religions/${id}`
    requireRef(index, issues, 'cultures', religion.culture, path, 'culture')
    for (const observance of religion.festivals ?? []) {
      requireRef(index, issues, 'observances', observance, path, 'festivals')
    }
    for (const place of religion.sacredPlaces ?? []) {
      if (!placeExists(index, place))
        issue(issues, path, `sacredPlaces cites unknown place "${place}"`)
    }
    for (const work of religion.texts ?? []) {
      requireRef(index, issues, 'works', work, path, 'texts')
    }
    for (const role of religion.clergy ?? []) {
      if (role.who) requireRef(index, issues, 'characters', role.who, path, 'clergy.who')
    }
    for (const power of religion.powers) {
      const owner = powerOwners.get(power.id)
      if (owner) {
        issue(
          issues,
          path,
          `power "${power.id}" is already declared by "${owner}"; powers are local, never shared`,
        )
      } else {
        powerOwners.set(power.id, id)
      }
    }
  }

  for (const [id, cult] of index.cults) {
    const path = `cults/${id}`
    requireRef(index, issues, 'religions', cult.religion, path, 'religion')
    if (!placeExists(index, cult.place)) {
      issue(issues, path, `place "${cult.place}" is not a place in any destination`)
    }
    const religion = index.religions.get(cult.religion)
    for (const power of cult.powers) {
      if (religion && !religion.powers.some((entry) => entry.id === power)) {
        issue(issues, path, `power "${power}" does not belong to religion "${cult.religion}"`)
      }
    }
  }

  for (const [id, work] of index.works) {
    const path = `works/${id}`
    requireRef(index, issues, 'cultures', work.culture, path, 'culture')
    requireRef(index, issues, 'languages', work.language, path, 'language')
    for (const fact of work.knowledge ?? []) {
      requireRef(index, issues, 'facts', fact, path, 'knowledge')
    }
  }
}

/**
 * A learning effect must cite what it teaches: a culture, a power, a work and one of its
 * variants. Without this, a typo records knowledge of nothing.
 */
function checkLearningCitations(index: ContentIndex, issues: ContentIssue[]): void {
  // Powers are nested inside a religion, not top-level entities.
  const powerIds = new Set<string>()
  for (const religion of index.religions.values()) {
    for (const power of religion.powers) powerIds.add(power.id)
  }

  const inspect = (path: string, effects: unknown): void => {
    if (!Array.isArray(effects)) return
    for (const effect of effects) {
      if (typeof effect !== 'object' || effect === null) continue
      const record = effect as Record<string, unknown>
      if (typeof record.learnCulture === 'string' && !index.cultures.has(record.learnCulture)) {
        issue(issues, path, `learnCulture cites unknown culture "${record.learnCulture}"`)
      }
      if (typeof record.learnPower === 'string' && !powerIds.has(record.learnPower)) {
        issue(issues, path, `learnPower cites unknown power "${record.learnPower}"`)
      }
      const work = record.learnWork as { work?: unknown; variant?: unknown } | undefined
      if (work && typeof work === 'object') {
        const definition = typeof work.work === 'string' ? index.works.get(work.work) : undefined
        if (!definition) {
          issue(issues, path, `learnWork cites unknown work "${String(work.work)}"`)
        } else if (!definition.variants.some((variant) => variant.id === work.variant)) {
          issue(
            issues,
            path,
            `learnWork cites variant "${String(work.variant)}", which "${definition.id}" does not have`,
          )
        }
      }
    }
  }

  for (const [id, event] of index.events) inspect(`events/${id}`, event.effects)
  for (const [id, dialogue] of index.dialogues) {
    for (const node of Object.values(dialogue.nodes)) {
      for (const choice of node.choices) inspect(`dialogues/${id}`, choice.effects)
    }
  }
}

/** The folder an entity id belongs to, by its stable prefix. Falls back to `events`. */
function folderOf(id: string): EntityFolder {
  const prefix = id.split('.')[0]
  const table: Record<string, EntityFolder> = {
    dest: 'destinations',
    region: 'regions',
    route: 'routes',
    char: 'characters',
    arc: 'arcs',
    family: 'families',
    good: 'goods',
    faction: 'factions',
    lang: 'languages',
    culture: 'cultures',
    religion: 'religions',
    cult: 'cults',
    work: 'works',
    climate: 'climates',
    phase: 'phases',
    evt: 'events',
    dlg: 'dialogues',
    journal: 'journal',
    codex: 'codex',
    aff: 'afflictions',
    rumor: 'rumors',
    era: 'eras',
    cal: 'calendars',
    season: 'seasons',
    obs: 'observances',
    astro: 'astronomy',
  }
  return table[prefix ?? ''] ?? 'events'
}

/**
 * Every fact a `knowledge` effect cites must be declared in `facts/` (ADR-0023). A
 * citation of an undeclared fact is how a false belief gets invented by accident.
 */
function checkFactCitations(index: ContentIndex, issues: ContentIssue[]): void {
  const cites = (path: string, effects: unknown): void => {
    if (!Array.isArray(effects)) return
    for (const effect of effects) {
      if (typeof effect !== 'object' || effect === null) continue
      const record = effect as Record<string, unknown>
      const knowledge = record.knowledge
      if (typeof knowledge !== 'object' || knowledge === null) continue
      const fact = (knowledge as Record<string, unknown>).fact
      if (typeof fact !== 'string') continue
      if (!index.facts.has(fact)) {
        issue(issues, path, `knowledge cites undeclared fact "${fact}"; add it to facts/`)
      }
    }
  }

  for (const [id, event] of index.events) cites(`events/${id}`, event.effects)
  for (const [id, dialogue] of index.dialogues) {
    for (const node of Object.values(dialogue.nodes)) {
      for (const choice of node.choices) {
        cites(`dialogues/${id}`, choice.effects)
      }
    }
  }
}

export function contentErrorCount(issues: readonly ContentIssue[]): number {
  return issues.filter((entry) => entry.level === 'error').length
}
