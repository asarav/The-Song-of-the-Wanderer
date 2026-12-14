/**
 * Road danger against a real crossing.
 *
 * The other road-danger test reads the deck; this one plays the road. It drives the same
 * commands a player does — `travel`, then `advanceTime` a day at a time, answering each
 * scene as it comes — and records what the crossing actually drew, so the claim "the
 * collapse is worse and the palace century is policed" is measured on the runtime path
 * rather than on the weights that feed it.
 *
 * Three checkpoints on one calendar: a palace-era day, the strained gap after the last
 * phase, and the collapse. The collapse is applied through the authored effect
 * (`{ collapse: { region } }`), the same one a story event will fire, because no shipped
 * event triggers it yet.
 *
 * The numbers this prints are recorded in `docs/design/road-danger.md` §6.
 */

import { describe, expect, it } from 'vitest'

import { createDslContent } from '@engine/content'
import { runEffects } from '@engine/dsl'
import { reduce, type Command } from '@engine/kernel'
import { RngCursor } from '@engine/rng'
import { createInitialState, type GameState } from '@engine/state'
import { roadDanger } from '@engine/world'
import { loadContentIndex } from '@store/content'

const index = loadContentIndex()
const content = createDslContent(index)

/** Kinds that can hurt a traveller, whichever name the deck gives them. */
const VIOLENCE = new Set(['violence', 'archetype.ambush'])
const AUTHORITY = new Set(['authority', 'archetype.patrol', 'archetype.enforcer', 'archetype.toll'])
const WILDLIFE = new Set(['wildlife', 'archetype.beast'])

type Kind = 'violence' | 'authority' | 'wildlife' | 'other'

interface Crossing {
  band: string
  beats: string[]
  kinds: Kind[]
}

function kindOf(routeId: string, eventId: string): Kind {
  const route = index.routes.get(routeId)
  const entry = route?.encounters.find((candidate) => candidate.event === eventId)
  const name = entry?.kind ?? index.events.get(eventId)?.archetype
  if (name && VIOLENCE.has(name)) return 'violence'
  if (name && AUTHORITY.has(name)) return 'authority'
  if (name && WILDLIFE.has(name)) return 'wildlife'
  return 'other'
}

/** The authored collapse, fired the way content fires it. */
function collided(state: GameState, region: string): GameState {
  return runEffects(state, [{ collapse: { region } }], content, new RngCursor(state.rng)).state
}

/**
 * One crossing, from the command a player gives to the arrival. A pending scene is
 * answered with its first authored choice, and a fight is fought to its end before the
 * road resumes, so the crossing is never stalled by a screen nobody closes.
 */
function crossing(routeId: string, day: number, collapse: boolean, seed: string): Crossing {
  const route = index.routes.get(routeId)
  if (!route) throw new Error(`route ${routeId} is missing`)
  const mode = route.modes.find((candidate) => candidate.id === 'mode.own-pace')
  if (!mode) throw new Error(`${routeId} has no own-pace crossing to walk`)

  let state = createInitialState({
    seed,
    location: route.from,
    money: 400,
    food: 12,
    water: 12,
    knownRoutes: [routeId],
    knownDestinations: [route.from, route.to],
  })
  state.calendar.day = day
  if (collapse) state = collided(state, index.destinations.get(route.from)?.region ?? route.from)

  const band = roadDanger(state, route, index).band
  const fired: string[] = []
  const collect = (events: ReturnType<typeof reduce>['events']): void => {
    for (const entry of events) {
      if (entry.event.type === 'EventFired') fired.push(entry.event.event)
    }
  }

  let result = reduce(state, { type: 'travel', route: routeId, mode: mode.id }, index)
  if (result.rejected) throw new Error(`travel refused: ${result.rejected.reason}`)
  state = result.state
  collect(result.events)

  for (let step = 0; step < 400; step += 1) {
    if (state.narrative.journey === null) break
    let command: Command
    const pending = state.narrative.pending
    if (pending) {
      const dialogue = index.dialogues.get(pending.dialogue)
      const node = dialogue?.nodes[pending.node]
      const choice = node?.choices[0]
      if (!dialogue || !node || !choice) throw new Error(`scene ${pending.dialogue} cannot open`)
      command =
        choice.id !== undefined
          ? { type: 'chooseChoice', choiceId: choice.id, dialogue: dialogue.id, node: pending.node }
          : { type: 'chooseDialogue', choice: 0 }
    } else if (state.narrative.conflict) {
      const conflict = state.narrative.conflict
      command = conflict.ended
        ? { type: 'leaveConflict' }
        : { type: 'conflictMove', move: conflict.phase === 'parley' ? 'fight' : 'strike' }
    } else {
      command = { type: 'advanceTime', days: 1 }
    }
    result = reduce(state, command, index)
    if (result.rejected) {
      throw new Error(`crossing stalled at day ${state.calendar.day}: ${result.rejected.reason}`)
    }
    state = result.state
    collect(result.events)
  }

  if (state.narrative.journey !== null) throw new Error(`${routeId} never arrived`)
  if (state.player.location !== route.to && state.player.location !== route.from) {
    throw new Error(`${routeId} arrived nowhere`)
  }

  const deck = new Set(route.encounters.map((entry) => entry.event))
  const beats = fired.filter((id) => deck.has(id))
  return { band, beats, kinds: beats.map((id) => kindOf(routeId, id)) }
}

interface Tally {
  crossings: number
  bands: Set<string>
  beats: number
  violence: number
  authority: number
  wildlife: number
  hostile: number
}

function run(routeId: string, day: number, collapse: boolean, seeds: number): Tally {
  const tally: Tally = {
    crossings: 0,
    bands: new Set(),
    beats: 0,
    violence: 0,
    authority: 0,
    wildlife: 0,
    hostile: 0,
  }
  for (let seed = 0; seed < seeds; seed += 1) {
    const out = crossing(routeId, day, collapse, `road-${routeId}-${day}-${seed}`)
    tally.crossings += 1
    tally.bands.add(out.band)
    if (new Set(out.beats).size !== out.beats.length) {
      throw new Error(`${routeId} repeated a scene inside one crossing`)
    }
    expect(out.beats.length, `${routeId} drew no road scene`).toBeGreaterThan(0)
    tally.beats += out.beats.length
    for (const kind of out.kinds) {
      if (kind === 'violence') tally.violence += 1
      if (kind === 'authority') tally.authority += 1
      if (kind === 'wildlife') tally.wildlife += 1
      if (kind !== 'other') tally.hostile += 1
    }
  }
  return tally
}

const PALACE_DAY = 300
const STRAINED_DAY = 16_500
const COLLAPSE_DAY = 17_000

const share = (part: number, whole: number): number => (whole === 0 ? 0 : part / whole)
const pct = (value: number): string => `${(value * 100).toFixed(0)}%`

const INLAND = 'route.ugarit-emar'
const AEGEAN = 'route.pylos-mycenae'
const POLICED = 'route.ugarit-byblos'

const palace = run(INLAND, PALACE_DAY, false, 24)
const strained = run(INLAND, STRAINED_DAY, false, 24)
const collapse = run(INLAND, COLLAPSE_DAY, true, 24)
const aegean = run(AEGEAN, PALACE_DAY, false, 16)
const aegeanCollapse = run(AEGEAN, COLLAPSE_DAY, true, 16)
const policed = [
  run(POLICED, PALACE_DAY, false, 12),
  run(POLICED, STRAINED_DAY, false, 12),
  run(POLICED, COLLAPSE_DAY, true, 12),
]

const per = (tally: Tally, part: number): string =>
  `${(part / tally.crossings).toFixed(2)}/crossing, ${pct(share(part, tally.hostile))} of hostile`

const row = (label: string, routeId: string, tally: Tally): string =>
  `${label.padEnd(9)} ${routeId.padEnd(20)} ${[...tally.bands].join('/').padEnd(8)} ${(
    tally.beats / tally.crossings
  ).toFixed(
    2,
  )} beats · hostile ${(tally.hostile / tally.crossings).toFixed(2)} · violence ${per(tally, tally.violence)} · authority ${per(tally, tally.authority)} · wildlife ${per(tally, tally.wildlife)}`

it('records the crossing each era produces', () => {
  const rows = [
    row('palaces', INLAND, palace),
    row('strained', INLAND, strained),
    row('collapse', INLAND, collapse),
    row('palaces', AEGEAN, aegean),
    row('collapse', AEGEAN, aegeanCollapse),
    ...policed.map((tally) => row('policed', POLICED, tally)),
  ]
  process.stdout.write(`\n  road danger, real crossings\n  ${rows.join('\n  ')}\n\n`)
  expect(rows.length).toBe(8)
})

describe('the inland road across the three eras', () => {
  it('reads watched in the palace century, watched when strained, and lawless after the collapse', () => {
    expect([...palace.bands]).toEqual(['watched'])
    expect([...strained.bands]).toEqual(['watched'])
    expect([...collapse.bands]).toEqual(['lawless'])
  })

  it('carries more hostile beats after the collapse', () => {
    expect(collapse.hostile / collapse.crossings).toBeGreaterThan(palace.hostile / palace.crossings)
    // The lawless road also stops the traveller more often in total.
    expect(collapse.beats / collapse.crossings).toBeGreaterThan(palace.beats / palace.crossings)
  })

  it('already leans harder on violence, and softer on authority, while strained', () => {
    expect(share(strained.violence, strained.hostile)).toBeGreaterThan(
      share(palace.violence, palace.hostile),
    )
    expect(share(strained.authority, strained.hostile)).toBeLessThan(
      share(palace.authority, palace.hostile),
    )
  })

  it('gives violence a larger share and authority a smaller one', () => {
    expect(share(collapse.violence, collapse.hostile)).toBeGreaterThan(
      share(palace.violence, palace.hostile),
    )
    expect(share(collapse.authority, collapse.hostile)).toBeLessThan(
      share(palace.authority, palace.hostile),
    )
    expect(collapse.violence / collapse.crossings).toBeGreaterThan(
      palace.violence / palace.crossings,
    )
  })
})

describe('a different region on different ground', () => {
  it('reads its own profile: animals and no authority, not the inland mix', () => {
    expect([...aegean.bands]).toEqual(['watched'])
    expect([...aegeanCollapse.bands]).toEqual(['lawless'])
    // The pass and the lower law of the Aegean show up as animals and no gate at all.
    expect(share(aegean.wildlife, aegean.hostile)).toBeGreaterThan(
      share(palace.wildlife, palace.hostile),
    )
    expect(aegean.authority).toBe(0)
    expect(share(aegeanCollapse.wildlife, aegeanCollapse.hostile)).toBeGreaterThan(
      share(collapse.wildlife, collapse.hostile),
    )
  })

  it('gets worse on its own road after the collapse, in its own way', () => {
    expect(aegeanCollapse.hostile / aegeanCollapse.crossings).toBeGreaterThan(
      aegean.hostile / aegean.crossings,
    )
    expect(aegeanCollapse.violence / aegeanCollapse.crossings).toBeGreaterThan(
      aegean.violence / aegean.crossings,
    )
    // A pass is where the country itself gets worse: the extra beat goes to animals as
    // often as to men, so wildlife climbs where the inland road's gate once stood.
    expect(share(aegeanCollapse.wildlife, aegeanCollapse.hostile)).toBeGreaterThan(
      share(aegean.wildlife, aegean.hostile),
    )
  })
})

describe('a well-policed road', () => {
  it('stays out of the lawless band in every era', () => {
    for (const tally of policed) {
      expect([...tally.bands]).not.toContain('lawless')
    }
    expect([...policed[0]!.bands]).toEqual(['quiet'])
    expect([...policed[2]!.bands]).toEqual(['watched'])
  })

  it('meets the gate and never the ambush', () => {
    for (const tally of policed) {
      expect(tally.violence).toBe(0)
      expect(tally.authority).toBeGreaterThan(0)
    }
  })
})
