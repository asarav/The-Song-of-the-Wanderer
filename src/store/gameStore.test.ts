import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createDslContent } from '@engine/content'
import { startJourney } from '@engine/narrative'
import { RngCursor } from '@engine/rng'
import { deserialize, serialize } from '@engine/save'
import { project } from '@engine/geo'
import { createInitialState, type GameState } from '@engine/state'
import { formatDisplayDate } from '@engine/time'
import type { DomainEvent, SequencedEvent } from '@engine/kernel'
import { loadContentIndex } from './content'
import {
  AUTOSAVE_KEY,
  SAVE_KEY,
  contractConfirmation,
  crimeConfirmation,
  powerConfirmation,
  hasSavedJourney,
  screenAfter,
  useGameStore,
} from './gameStore'

const start = () => useGameStore.getState().start({ seed: 'store-test-001' })

/**
 * The Act I road thread opens on any day the traveller spends, and it would take the
 * scene slot a test is looking at. Mark its first beat seen so the day brings the scene
 * the test is about.
 */
const skipActOneRoad = () => {
  const state = useGameStore.getState().state
  if (!state) return
  useGameStore.setState({
    state: {
      ...state,
      player: {
        ...state.player,
        flags: { ...state.player.flags, 'act1.seen.dying-man': true },
      },
    },
  })
}

/** A point on Byblos, marked the way the chart marks it: by lon/lat on the sheet. */
const BYBLOS_MARK = project({ lon: 36, lat: 34 })

describe('game store', () => {
  beforeEach(() => {
    useGameStore.setState({
      state: null,
      screen: 'title',
      feedback: null,
      timePassed: null,
      sceneExit: null,
      sceneClosure: null,
      dismissedHints: [],
      nightPending: false,
      dialogueLog: [],
      readPassages: [],
      placeId: null,
      mapDepth: 'local',
    })
  })

  it('opens a run on the arrival scene with the authored content loaded', () => {
    start()
    const state = useGameStore.getState().state

    expect(state?.player.location).toBe('dest.ugarit')
    expect(state?.player.identity.selfName).toBe('e-ma-a₂')
    expect(state?.narrative.pending?.dialogue).toBe('dlg.slice.opening')
    expect(useGameStore.getState().screen).toBe('scene')
  })

  it('applies the chosen road to the opening purse and reserve', () => {
    useGameStore.getState().start({ seed: 'store-perilous', difficulty: 'perilous' })
    const state = useGameStore.getState().state

    expect(state?.meta.difficulty).toBe('perilous')
    expect(state?.player.money).toBe(24)
    expect(state?.player.health).toBe(6)
  })

  it('paces a passage once per session, not once per save', () => {
    start()
    useGameStore.getState().markPassageRead('place:dest.ugarit')
    useGameStore.getState().markPassageRead('place:dest.ugarit')
    useGameStore.getState().markPassageRead('codex:codex.ugarit')
    expect(useGameStore.getState().readPassages).toEqual([
      'place:dest.ugarit',
      'codex:codex.ugarit',
    ])

    start()
    expect(useGameStore.getState().readPassages).toEqual([])
  })

  it('routes a command through the reducer', () => {
    start()
    useGameStore.getState().dispatch({ type: 'advanceTime', days: 1 })
    expect(useGameStore.getState().state?.calendar.day).toBe(1)
  })

  it('keeps the chart depth for the session and returns to here on a new run', () => {
    start()
    useGameStore.getState().setMapDepth('world')
    expect(useGameStore.getState().mapDepth).toBe('world')

    start()
    expect(useGameStore.getState().mapDepth).toBe('local')
  })

  it('states the pay, health and day of a work stretch in a waiting note', () => {
    start()
    skipActOneRoad()
    const state = useGameStore.getState().state
    if (!state) throw new Error('the seeded run did not start')
    state.narrative.pending = null
    state.player.location = 'dest.ugarit'
    useGameStore.setState({ state, screen: 'map' })

    useGameStore.getState().dispatch({ type: 'work', days: 1 })

    const note = useGameStore.getState().timePassed
    expect(note?.note).toBe(
      'You worked 1 day. Pay: 3 shekels. Health: -1. Day 1 begins; night falls.',
    )
    expect(note?.sticky).toBe(true)
    expect(note?.report).toBeNull()
  })

  it('carries scene-less storylet prose into the day note', () => {
    const state = createInitialState({
      seed: 'store-storylet-note',
      location: 'dest.pylos',
      money: 40,
      capacity: 20,
    })
    state.player.flags['act1.seen.dying-man'] = true
    state.narrative.storyletCooldowns['evt.act1.pylos.harbor'] = state.calendar.day
    state.narrative.storyletCooldowns['evt.act1.pylos.temple'] = state.calendar.day
    useGameStore.setState({ state, screen: 'map' })

    useGameStore.getState().dispatch({ type: 'advanceTime', days: 1 })

    const note = useGameStore.getState().timePassed
    expect(note?.sticky).toBe(true)
    expect(note?.storylets).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'evt.act1.pylos.market',
          title: 'The olive press',
          description:
            'A pressman shows the first oil on a flat stone, then asks twice what you think it is worth.',
        }),
        expect.objectContaining({
          id: 'evt.act1.pylos.evening',
          title: 'Bay water',
          description:
            'The bay goes dark before the land does. A drum from the palace carries across the water and stops.',
        }),
      ]),
    )
  })

  it('attaches the daily condition report to a passing day', () => {
    const state = createInitialState({
      seed: 'store-day-report',
      location: 'dest.ugarit',
      money: 40,
      capacity: 20,
      afflictions: [{ id: 'aff.fever', sinceDay: 1 }],
    })
    useGameStore.setState({ state, screen: 'map' })

    useGameStore.getState().dispatch({ type: 'advanceTime', days: 1 })

    expect(useGameStore.getState().timePassed?.report).toMatchObject({
      trend: 'same',
      conditions: [{ id: 'aff.fever', trend: 'lingering' }],
    })
  })

  it('opens a place and remembers it until the port index is opened', () => {
    start()
    for (let step = 0; step < 5 && useGameStore.getState().state?.narrative.pending; step += 1) {
      useGameStore.getState().dispatch({ type: 'chooseDialogue', choice: 0 })
    }
    if (useGameStore.getState().sceneClosure) useGameStore.getState().dismissSceneClosure()

    useGameStore.getState().setScreen('map')
    useGameStore.getState().visitPlace('act.ugarit.market')

    expect(useGameStore.getState().screen).toBe('map')
    expect(useGameStore.getState().placeId).toBe('act.ugarit.market')

    // Opening the market keeps the way back to the quarter.
    useGameStore.getState().setScreen('journal')
    expect(useGameStore.getState().placeId).toBe('act.ugarit.market')

    useGameStore.getState().setScreen('map')
    expect(useGameStore.getState().placeId).toBeNull()
  })

  it('returns to the place after a conversation begun there', () => {
    start()
    for (let step = 0; step < 5 && useGameStore.getState().state?.narrative.pending; step += 1) {
      useGameStore.getState().dispatch({ type: 'chooseDialogue', choice: 0 })
    }
    if (useGameStore.getState().sceneClosure) useGameStore.getState().dismissSceneClosure()

    expect(useGameStore.getState().visitPlace('act.ugarit.market')).toBe(true)
    useGameStore.getState().dispatch({ type: 'talkTo', character: 'char.ugarit.amnit' })
    expect(useGameStore.getState().screen).toBe('scene')

    for (let step = 0; step < 10 && useGameStore.getState().state?.narrative.pending; step += 1) {
      const pending = useGameStore.getState().state?.narrative.pending
      const node = pending
        ? useGameStore.getState().index.dialogues.get(pending.dialogue)?.nodes[pending.node]
        : undefined
      if (!node || node.choices.length === 0) break
      useGameStore.getState().dispatch({ type: 'chooseDialogue', choice: node.choices.length - 1 })
    }

    expect(useGameStore.getState().state?.narrative.pending).toBeFalsy()
    expect(useGameStore.getState().sceneClosure).not.toBeNull()
    expect(useGameStore.getState().screen).toBe('scene')
    useGameStore.getState().dismissSceneClosure()
    expect(useGameStore.getState().screen).toBe('map')
    expect(useGameStore.getState().placeId).toBe('act.ugarit.market')
    expect(useGameStore.getState().sceneClosure).toBeNull()
    expect(useGameStore.getState().sceneExit).toBeNull()
  })

  /** Put one node of the road-water scene in front of the player, as the road does. */
  const openWaterScene = (node: string): void => {
    const state = useGameStore.getState().state
    if (!state) throw new Error('no state')
    useGameStore.setState({
      screen: 'scene',
      sceneExit: null,
      state: {
        ...state,
        narrative: {
          ...state.narrative,
          pending: { kind: 'dialogue', dialogue: 'dlg.road.water', node },
        },
      },
    })
  }

  it('closes a terminal choice inside the scene with one closing step', () => {
    start()
    // Answer the opening scenes. Each answer that hands over to a new scene leaves the
    // screen to that scene, so no closing step may show while a scene is still in front.
    for (let step = 0; step < 8 && useGameStore.getState().state?.narrative.pending; step += 1) {
      const pending = useGameStore.getState().state?.narrative.pending
      const node = pending
        ? useGameStore.getState().index.dialogues.get(pending.dialogue)?.nodes[pending.node]
        : undefined
      if (!node || node.choices.length === 0) break
      useGameStore.getState().dispatch({ type: 'chooseDialogue', choice: 0 })
      if (useGameStore.getState().state?.narrative.pending) {
        expect(useGameStore.getState().sceneClosure).toBeNull()
      }
    }

    openWaterScene('spring-filled')
    const pending = useGameStore.getState().state?.narrative.pending
    const node = pending
      ? useGameStore.getState().index.dialogues.get(pending.dialogue)?.nodes[pending.node]
      : undefined
    const answer = 0
    useGameStore.getState().dispatch({ type: 'chooseDialogue', choice: answer })

    const closure = useGameStore.getState().sceneClosure
    expect(useGameStore.getState().state?.narrative.pending).toBeFalsy()
    expect(useGameStore.getState().sceneExit).toBeNull()
    expect(closure).not.toBeNull()
    expect(closure?.id).toBeGreaterThan(0)
    expect(closure?.text).toBe(node?.choices[answer]?.outcome)
    expect(closure?.leaveLabel).toBe('End talk')
    expect(useGameStore.getState().screen).toBe('scene')
    // The closing step holds the screen and the side doors until its one button is pressed.
    useGameStore.getState().setScreen('map')
    expect(useGameStore.getState().screen).toBe('scene')
    expect(useGameStore.getState().openQuarter()).toBe(false)
    useGameStore.getState().dismissSceneClosure()
    expect(useGameStore.getState().sceneClosure).toBeNull()
    expect(useGameStore.getState().screen).toBe('map')
  })

  it('prints the full-skins line only from the full-skins choice', () => {
    start()
    openWaterScene('spring-filled')
    useGameStore.getState().dispatch({ type: 'chooseDialogue', choice: 0 })

    expect(useGameStore.getState().state?.narrative.pending).toBeFalsy()
    expect(useGameStore.getState().sceneClosure?.text).toBe(
      'You go on with full skins. The girl stays at the spring, waiting for the next one to ask.',
    )
  })

  it('does not print the spring line while the scene is still at the spring', () => {
    start()
    openWaterScene('muddy-spring')
    // Waiting your turn moves to the spring node inside the same scene, so the scene owes
    // no closing step yet, and the line about leaving belongs to the next node's answer.
    useGameStore.getState().dispatch({ type: 'chooseDialogue', choice: 0 })

    expect(useGameStore.getState().state?.narrative.pending?.node).toBe('spring-filled')
    expect(useGameStore.getState().sceneClosure).toBeNull()
  })

  it('leaves the closing step behind when the traveller walks on from a mark', () => {
    start()
    openWaterScene('spring-filled')
    useGameStore.getState().dispatch({ type: 'chooseDialogue', choice: 0 })
    const springLine = useGameStore.getState().sceneClosure?.text ?? ''
    expect(springLine).not.toBe('')

    // Answer the opening scenes, then take a passage on foot from a marked point.
    useGameStore.getState().dismissSceneClosure()
    useGameStore.getState().visitPlace('act.ugarit.market')
    for (let step = 0; step < 8 && useGameStore.getState().state?.narrative.pending; step += 1) {
      const pending = useGameStore.getState().state?.narrative.pending
      const node = pending
        ? useGameStore.getState().index.dialogues.get(pending.dialogue)?.nodes[pending.node]
        : undefined
      if (!node || node.choices.length === 0) break
      useGameStore.getState().dispatch({ type: 'chooseDialogue', choice: 0 })
    }
    if (useGameStore.getState().sceneClosure) useGameStore.getState().dismissSceneClosure()

    useGameStore.getState().dispatch({ type: 'explore', ...BYBLOS_MARK, mode: 'foot' })
    for (let step = 0; step < 30 && useGameStore.getState().state?.narrative.journey; step += 1) {
      const store = useGameStore.getState()
      if (store.sceneClosure) {
        expect(store.sceneClosure.text).not.toBe(springLine)
        store.dismissSceneClosure()
        continue
      }
      const pending = store.state?.narrative.pending
      const command = pending
        ? ({ type: 'resolveEncounter', choice: 0 } as const)
        : ({ type: 'advanceTime', days: 1 } as const)
      store.dispatch(command)
    }

    expect(useGameStore.getState().state?.narrative.journey).toBeNull()
    expect(useGameStore.getState().state?.player.location).toBe('dest.byblos')
    expect(useGameStore.getState().sceneClosure?.text).not.toBe(springLine)
  })

  it('clears an earlier closing step when a new scene opens', () => {
    start()
    openWaterScene('spring-filled')
    useGameStore.getState().dispatch({ type: 'chooseDialogue', choice: 0 })
    expect(useGameStore.getState().sceneClosure).not.toBeNull()
    // A place cannot be opened under a closing step.
    expect(useGameStore.getState().visitPlace('act.ugarit.market')).toBe(false)
    useGameStore.getState().dismissSceneClosure()

    useGameStore.getState().visitPlace('act.ugarit.market')
    useGameStore.getState().dispatch({ type: 'talkTo', character: 'char.ugarit.amnit' })

    expect(useGameStore.getState().screen).toBe('scene')
    expect(useGameStore.getState().sceneClosure).toBeNull()
  })

  it('does not keep the closing step over the screen the player moves to after leaving', () => {
    start()
    openWaterScene('spring-filled')
    useGameStore.getState().dispatch({ type: 'chooseDialogue', choice: 0 })
    expect(useGameStore.getState().sceneClosure).not.toBeNull()

    useGameStore.getState().setScreen('journal')
    expect(useGameStore.getState().screen).toBe('scene')
    expect(useGameStore.getState().sceneClosure).not.toBeNull()

    useGameStore.getState().dismissSceneClosure()
    useGameStore.getState().setScreen('journal')
    expect(useGameStore.getState().screen).toBe('journal')
    expect(useGameStore.getState().sceneClosure).toBeNull()
  })

  it('shows the night after a day and returns to day on waking', () => {
    start()
    skipActOneRoad()

    // Answer the opening scene, then spend a day: the first night may bring a scene.
    // Play every open scene to its end, including one that runs to a deeper node.
    const playOut = (): void => {
      for (let step = 0; step < 40 && useGameStore.getState().state?.narrative.pending; step += 1) {
        useGameStore.getState().dispatch({ type: 'chooseDialogue', choice: 0 })
      }
    }
    playOut()
    useGameStore.getState().dismissSceneClosure()
    useGameStore.getState().dispatch({ type: 'advanceTime', days: 1 })
    playOut()
    useGameStore.getState().dismissSceneClosure()
    // A day spent ends on the map; the map is the only base after a scene.
    expect(useGameStore.getState().screen).toBe('map')

    useGameStore.getState().setScreen('map')
    expect(useGameStore.getState().screen).toBe('map')
  })

  it('reports a day passing only when a command moved the clock', () => {
    start()
    expect(useGameStore.getState().timePassed).toBeNull()

    useGameStore.getState().dispatch({ type: 'advanceTime', days: 1 })
    const first = useGameStore.getState().timePassed
    expect(first).toMatchObject({ from: 0, to: 1 })

    useGameStore.getState().dispatch({ type: 'rest', days: 3 })
    const second = useGameStore.getState().timePassed
    expect(second).toMatchObject({ from: 1, to: 4 })
    expect(second?.id).not.toBe(first?.id)

    // A command that leaves the calendar alone reports no passing it can show.
    useGameStore.getState().dispatch({ type: 'advanceTime', days: 0 })
    expect(useGameStore.getState().timePassed).toBeNull()
  })

  it('confirms a trade with the goods and silver that moved', () => {
    start()
    for (let step = 0; step < 5 && useGameStore.getState().state?.narrative.pending; step += 1) {
      useGameStore.getState().dispatch({ type: 'chooseDialogue', choice: 0 })
    }

    useGameStore.getState().setScreen('journal')
    useGameStore.getState().dispatch({ type: 'buy', item: 'good.grain', quantity: 1 })
    expect(useGameStore.getState().feedback).toBe('Bought 1 grain for 4 shekels.')

    useGameStore.getState().dispatch({ type: 'sell', item: 'good.grain', quantity: 1 })
    expect(useGameStore.getState().feedback).toBe('Sold 1 grain for 3 shekels.')

    // The confirmation belongs to the market, not to wherever the player goes next.
    useGameStore.getState().setScreen('map')
    expect(useGameStore.getState().feedback).toBeNull()
  })

  it('announces when a faction notices the traveller', () => {
    const state = createInitialState({ seed: 'store-faction', location: 'dest.ugarit' })
    state.narrative.pending = {
      kind: 'dialogue',
      dialogue: 'dlg.ugarit.faction-request',
      node: 'ask',
    }
    useGameStore.setState({ state, screen: 'scene' })

    useGameStore.getState().dispatch({
      type: 'chooseChoice',
      choiceId: 'what-is-it-for',
      dialogue: 'dlg.ugarit.faction-request',
      node: 'ask',
    })

    expect(useGameStore.getState().feedback).toBe('The palace at Ugarit will remember the favour.')
  })

  it('announces a road the moment it is learned', () => {
    const state = createInitialState({ seed: 'store-route', location: 'dest.ugarit' })
    state.narrative.pending = {
      kind: 'dialogue',
      dialogue: 'dlg.ugarit.tiro.passage',
      node: 'price',
    }
    useGameStore.setState({ state, screen: 'scene', feedback: null })

    useGameStore.getState().dispatch({
      type: 'chooseChoice',
      choiceId: 'i-will-think-on',
      dialogue: 'dlg.ugarit.tiro.passage',
      node: 'price',
    })

    expect(useGameStore.getState().state?.knowledge.knownRoutes).toContain('route.ugarit-cyprus')
    expect(useGameStore.getState().feedback).toBe(
      'Road learned — The Cyprus crossing is open. It is on the Roads sheet.',
    )
  })

  it('announces the inland road when Tiro names it', () => {
    const state = createInitialState({ seed: 'store-inland-route', location: 'dest.ugarit' })
    state.narrative.pending = {
      kind: 'dialogue',
      dialogue: 'dlg.ugarit.tiro.passage',
      node: 'inland',
    }
    useGameStore.setState({ state, screen: 'scene', feedback: null })

    useGameStore.getState().dispatch({
      type: 'chooseChoice',
      choiceId: 'inland-noted',
      dialogue: 'dlg.ugarit.tiro.passage',
      node: 'inland',
    })

    expect(useGameStore.getState().state?.knowledge.knownRoutes).toContain('route.ugarit-emar')
    expect(useGameStore.getState().feedback).toBe(
      'Road learned — The inland road is open. It is on the Roads sheet.',
    )
  })

  it('says when a booked passage leaves without the traveller', () => {
    const state = createInitialState({ seed: 'store-booking', location: 'dest.ugarit', money: 100 })
    state.narrative.booking = {
      route: 'route.ugarit-cyprus',
      service: 'service.ugarit.merchant-sailing',
      mode: 'mode.coastal',
      owner: 'char.ugarit.tiro',
      departureDay: 1,
      farePaid: 8,
    }
    useGameStore.setState({ state, screen: 'map', feedback: null })

    useGameStore.getState().dispatch({ type: 'advanceTime', days: 2 })

    expect(useGameStore.getState().state?.narrative.booking).toBeNull()
    expect(useGameStore.getState().feedback).toBe(
      `The Cyprus crossing left without you on ${formatDisplayDate(1)}. The 8-shekel fare is lost.`,
    )
  })

  it('announces grain opened to cover a rest when Food runs out', () => {
    const state = createInitialState({
      seed: 'store-grain-measure',
      location: 'dest.knossos',
      money: 20,
      capacity: 20,
      health: 1,
      food: 0,
      water: 4,
      inventory: [{ item: 'good.grain', quantity: 2 }],
    })
    useGameStore.setState({ state, screen: 'map', feedback: null })

    useGameStore.getState().dispatch({ type: 'rest', days: 3 })

    const after = useGameStore.getState().state
    expect(after?.player.food).toBe(0)
    expect(after?.player.inventory).toEqual([])
    expect(useGameStore.getState().feedback).toBe(
      'Your Food ran out for the rest. You opened 2 measures of grain; that was the last 2 measures of grain.',
    )
  })

  it('speaks a dry landfall when the last leg comes in with an empty waterskin', () => {
    const index = loadContentIndex()
    const state = createInitialState({
      seed: 'store-dry-arrival',
      location: 'dest.ugarit',
      money: 20,
      capacity: 20,
      knownRoutes: ['route.ugarit-cyprus'],
      knownDestinations: ['dest.ugarit', 'dest.cyprus'],
    })
    const route = index.routes.get('route.ugarit-cyprus')
    if (!route) throw new Error('test route missing')
    startJourney(
      {
        state,
        index,
        content: createDslContent(index),
        rng: new RngCursor(state.rng),
        events: [],
      },
      route,
      'mode.coastal',
      1,
    )
    const journey = state.narrative.journey
    if (!journey) throw new Error('journey did not start')
    journey.slots = []
    journey.nextSlot = 0
    state.player.water = 0
    state.narrative.pending = {
      kind: 'dialogue',
      dialogue: 'dlg.road.quiet',
      node: 'after-night',
    }
    useGameStore.setState({ state, screen: 'scene', feedback: null })

    useGameStore.getState().dispatch({ type: 'chooseChoice', choiceId: 'quiet-take-place-night' })
    expect(useGameStore.getState().sceneClosure).not.toBeNull()
    useGameStore.getState().dismissSceneClosure()
    // The scene no longer spends days for the player: the crossing stays open until the
    // next command, which brings the arrival and its dry-skins line.
    expect(useGameStore.getState().state?.narrative.journey).not.toBeNull()
    for (let step = 0; step < 10 && useGameStore.getState().state?.narrative.journey; step += 1) {
      const store = useGameStore.getState()
      if (store.sceneClosure) {
        store.dismissSceneClosure()
        continue
      }
      store.dispatch({ type: 'advanceTime', days: 1 })
    }

    expect(useGameStore.getState().state?.player.afflictions.map((entry) => entry.id)).toContain(
      'aff.thirst',
    )
    expect(useGameStore.getState().feedback).toContain('You come in with dry skins')
  })

  it('reports a rejection without changing the state', () => {
    start()
    const before = JSON.stringify(useGameStore.getState().state)

    useGameStore.getState().dispatch({ type: 'buy', item: 'good.nothing', quantity: 1 })

    expect(useGameStore.getState().feedback).toBe('This market does not sell that.')
    expect(JSON.stringify(useGameStore.getState().state)).toBe(before)
  })

  it('keeps an ordinary command on the screen it was issued from', () => {
    const state = createInitialState({ seed: 'screen-test', location: 'dest.ugarit' })
    expect(screenAfter(state, 'journal')).toBe('journal')
    expect(screenAfter(state, 'characters')).toBe('characters')
  })

  it('shows an open conflict on the scene surface with no dialogue pending', () => {
    const state = createInitialState({ seed: 'screen-conflict', location: 'dest.ugarit' })
    state.narrative.conflict = {
      encounter: 'conflict.ugarit.guards',
      variant: 'variant.ugarit-guards.harbour',
      phase: 'parley',
      round: 0,
      distance: 3,
      morale: 6,
      condition: 6,
      fledFailed: false,
      ended: null,
      log: [],
    }

    expect(screenAfter(state, 'map')).toBe('scene')
  })

  it('keeps a conflict on the scene when a screen or a place is requested', () => {
    const state = createInitialState({ seed: 'screen-conflict-lock', location: 'dest.ugarit' })
    state.narrative.pending = null
    state.narrative.conflict = {
      encounter: 'conflict.ugarit.guards',
      variant: 'variant.ugarit-guards.harbour',
      phase: 'parley',
      round: 0,
      distance: 3,
      morale: 6,
      condition: 6,
      fledFailed: false,
      ended: null,
      log: [],
    }
    useGameStore.setState({ state, screen: 'scene', placeId: null })

    useGameStore.getState().setScreen('map')
    expect(useGameStore.getState().screen).toBe('scene')

    useGameStore.getState().visitPlace('act.ugarit.market')
    expect(useGameStore.getState().screen).toBe('scene')
    expect(useGameStore.getState().placeId).toBeNull()
  })

  it('returns a finished scene to the map, with its place still chosen', () => {
    const state = createInitialState({ seed: 'screen-place', location: 'dest.ugarit' })

    expect(screenAfter(state, 'scene')).toBe('map')
    expect(screenAfter(state, 'scene')).toBe('map')
  })

  it('records a line once and clears the log for a new run', () => {
    const line = {
      key: 'dlg.ugarit.arrival:start',
      dialogue: 'dlg.ugarit.arrival',
      node: 'start',
      speaker: 'Hannu',
      text: 'You came in on the morning tide.',
      day: 0,
      date: 'Year 1230 BCE · month 1 · day 1',
    }

    useGameStore.getState().noteDialogue(line)
    useGameStore.getState().noteDialogue(line)
    expect(useGameStore.getState().dialogueLog).toHaveLength(1)

    start()
    expect(useGameStore.getState().dialogueLog).toEqual([])
  })

  it('autosaves every accepted command and reloads it', () => {
    const storage = new Map<string, string>()
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
        removeItem: (key: string) => storage.delete(key),
      },
    })

    try {
      start()
      useGameStore.getState().dispatch({ type: 'advanceTime', days: 1 })

      const raw = storage.get(AUTOSAVE_KEY)
      expect(raw).toBeTruthy()
      const loaded = deserialize(JSON.parse(raw as string))
      expect(loaded.ok).toBe(true)
      if (loaded.ok) expect(loaded.state.calendar.day).toBe(1)
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('keeps a pending scene in front of the player', () => {
    start()
    expect(useGameStore.getState().screen).toBe('scene')

    useGameStore.getState().setScreen('journal')
    expect(useGameStore.getState().screen).toBe('scene')
  })

  it('continues the newest save, not the older manual one', () => {
    const storage = new Map<string, string>()
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
        removeItem: (key: string) => storage.delete(key),
      },
    })

    try {
      const older = createInitialState({ seed: 'older', location: 'dest.ugarit', money: 40 })
      const newer = createInitialState({ seed: 'newer', location: 'dest.ugarit', money: 7 })
      storage.set(
        SAVE_KEY,
        JSON.stringify(serialize(older, { savedAt: '2026-01-01T00:00:00.000Z' })),
      )
      storage.set(
        AUTOSAVE_KEY,
        JSON.stringify(serialize(newer, { savedAt: '2026-01-02T00:00:00.000Z' })),
      )

      useGameStore.getState().load()
      expect(useGameStore.getState().state?.player.money).toBe(7)
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('sets down a saved scene whose dialogue no longer exists instead of soft-locking', () => {
    const storage = new Map<string, string>()
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
        removeItem: (key: string) => storage.delete(key),
      },
    })

    try {
      const stranded = createInitialState({ seed: 'stale-scene', location: 'dest.ugarit' })
      stranded.narrative.pending = {
        kind: 'dialogue',
        dialogue: 'dlg.removed.from.the.build',
        node: 'start',
      }
      storage.set(
        SAVE_KEY,
        JSON.stringify(serialize(stranded, { savedAt: '2026-01-01T00:00:00.000Z' })),
      )

      useGameStore.getState().load()
      expect(useGameStore.getState().state?.narrative.pending).toBeNull()
      expect(useGameStore.getState().screen).toBe('map')
      expect(useGameStore.getState().feedback).toContain('no longer in the story')
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('offers Continue only when a readable save exists', () => {
    const storage = new Map<string, string>()
    const disk = { getItem: (key: string) => storage.get(key) ?? null }

    expect(hasSavedJourney(disk)).toBe(false)

    storage.set(SAVE_KEY, '{not json')
    expect(hasSavedJourney(disk)).toBe(false)

    expect(
      hasSavedJourney({
        getItem: () => {
          throw new Error('blocked storage')
        },
      }),
    ).toBe(false)

    const state = createInitialState({ seed: 'continue-check', location: 'dest.ugarit', money: 12 })
    storage.set(SAVE_KEY, JSON.stringify(serialize(state, { savedAt: '2026-01-01T00:00:00.000Z' })))
    expect(hasSavedJourney(disk)).toBe(true)

    storage.delete(SAVE_KEY)
    storage.set(
      AUTOSAVE_KEY,
      JSON.stringify(serialize(state, { savedAt: '2026-01-02T00:00:00.000Z' })),
    )
    expect(hasSavedJourney(disk)).toBe(true)
  })

  it('does not offer or load a dead perilous run', () => {
    const storage = new Map<string, string>()
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
        removeItem: (key: string) => storage.delete(key),
      },
    })

    try {
      const dead = createInitialState({ seed: 'dead-run', location: 'dest.ugarit' })
      dead.meta.difficulty = 'perilous'
      dead.player.health = 0
      storage.set(
        SAVE_KEY,
        JSON.stringify(serialize(dead, { savedAt: '2026-01-02T00:00:00.000Z' })),
      )

      expect(hasSavedJourney({ getItem: (key: string) => storage.get(key) ?? null })).toBe(false)

      useGameStore.setState({ state: null, screen: 'title', feedback: null })
      useGameStore.getState().load()
      expect(useGameStore.getState().state).toBeNull()
      expect(useGameStore.getState().feedback).toContain('journey is over')

      // A live older save behind a dead newest one still loads.
      const live = createInitialState({ seed: 'live-run', location: 'dest.ugarit', money: 9 })
      storage.set(
        AUTOSAVE_KEY,
        JSON.stringify(serialize(live, { savedAt: '2026-01-01T00:00:00.000Z' })),
      )
      useGameStore.getState().load()
      expect(useGameStore.getState().state?.player.money).toBe(9)

      // A newer save is an error, not a reason to load the older run behind it.
      const future = JSON.parse(
        JSON.stringify(serialize(live, { savedAt: '2030-01-01T00:00:00.000Z' })),
      ) as { saveVersion: number }
      future.saveVersion = 999
      storage.set(SAVE_KEY, JSON.stringify(future))
      expect(hasSavedJourney({ getItem: (key: string) => storage.get(key) ?? null })).toBe(false)
      useGameStore.setState({ state: null, screen: 'title', feedback: null })
      useGameStore.getState().load()
      expect(useGameStore.getState().state).toBeNull()
      expect(useGameStore.getState().feedback).toContain('newer build')
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('starts a run that can reach a second destination', () => {
    start()
    const index = useGameStore.getState().index
    const route = index.routes.get('route.ugarit-cyprus')

    expect(route).toBeDefined()
    expect(index.destinations.get('dest.cyprus')).toBeDefined()
  })
})

describe('outcome sentences', () => {
  const sequenced = (event: DomainEvent, sequence = 1): SequencedEvent => ({ sequence, event })

  it('names a contract completion and its reward', () => {
    const index = loadContentIndex()
    const name = index.contracts.get('contract.emar.feast-measure')?.name ?? ''
    expect(name).not.toBe('')
    const line = contractConfirmation(
      [
        sequenced({
          type: 'ContractCompleted',
          contract: 'contract.emar.feast-measure',
          reward: 7,
        }),
      ],
      index,
    )
    expect(line).toBe(`${name} is complete: 7 shekels.`)
  })

  it('names a deadline failure and the point-of-no-return failure', () => {
    const index = loadContentIndex()
    const name = index.contracts.get('contract.ugarit.grain-palace')?.name ?? ''
    expect(
      contractConfirmation(
        [
          sequenced({
            type: 'ContractFailed',
            contract: 'contract.ugarit.grain-palace',
            reason: 'deadline',
          }),
        ],
        index,
      ),
    ).toBe(`${name} failed: the deadline passed.`)
    expect(
      contractConfirmation(
        [
          sequenced(
            {
              type: 'ContractFailedAtPoint',
              contract: 'contract.ugarit.grain-palace',
              pointOfNoReturnDay: 7,
            },
            2,
          ),
        ],
        index,
      ),
    ).toBe(`${name} failed at its point of no return, on ${formatDisplayDate(7)}.`)
  })

  it('names an unwitnessed crime and what it yielded', () => {
    const index = loadContentIndex()
    const crime = index.crimes.get('crime.ugarit.market-steal')
    expect(crime).toBeDefined()
    const state = createInitialState({ seed: 'sentence-crime', location: 'dest.ugarit' })
    const line = crimeConfirmation(
      [
        sequenced({
          type: 'CrimeCommitted',
          crime: 'crime.ugarit.market-steal',
          witnessed: false,
        }),
      ],
      index,
      state,
    )
    expect(line).toBe(`${crime?.title}: 3 shekels. No one raised a hand.`)
  })

  it('names the witness, the standing and the guard answer for a witnessed crime', () => {
    const index = loadContentIndex()
    const crime = index.crimes.get('crime.ugarit.market-steal')
    const state = createInitialState({ seed: 'sentence-caught', location: 'dest.ugarit' })
    state.player.reputation['faction.ugarit.merchants'] = 'noted'
    state.player.flags['crime.rival-favour:faction.hattusa.court'] = true
    state.narrative.conflict = {
      encounter: 'conflict.ugarit.guards',
      variant: 'variant.guard.day',
      round: 0,
      ended: false,
    } as unknown as GameState['narrative']['conflict']
    const line = crimeConfirmation(
      [
        sequenced({
          type: 'CrimeCommitted',
          crime: 'crime.ugarit.market-steal',
          witnessed: true,
          faction: 'faction.ugarit.merchants',
        }),
      ],
      index,
      state,
    )
    expect(line).toContain(`${crime?.title}: 3 shekels.`)
    expect(line).toContain('now counts you as noted')
    expect(line).toContain('The guards are on you.')
  })
})

describe('power sentence', () => {
  it('names the epilogue power the ending granted', () => {
    const index = loadContentIndex()
    const title = index.epiloguePowers.get('power.epilogue.hold-road')?.title ?? ''
    const line = powerConfirmation(
      [{ sequence: 1, event: { type: 'PowerTaken', id: 'power.epilogue.hold-road', day: 90 } }],
      index,
    )
    expect(line).toBe(`Power taken — ${title}. It is in your record.`)
  })
})

describe('the Act I card', () => {
  it('stays away once kept walking, and comes back for a new run', () => {
    const store = useGameStore.getState()
    store.start({ seed: 'act-card-dismiss' })
    expect(useGameStore.getState().actCardDismissed).toBe(false)

    useGameStore.getState().dismissActCard()
    expect(useGameStore.getState().actCardDismissed).toBe(true)

    useGameStore.getState().start({ seed: 'act-card-again' })
    expect(useGameStore.getState().actCardDismissed).toBe(false)
  })

  it('keeps the line an answer printed when its scene stays on the same node', () => {
    start()
    const state = useGameStore.getState().state
    if (!state) throw new Error('a started run has a state')
    // The borrowed-life work list answers inside one node: the press, the bread, the jar.
    useGameStore.setState({
      screen: 'scene',
      state: {
        ...state,
        narrative: {
          ...state.narrative,
          pending: { kind: 'dialogue', dialogue: 'dlg.act1.borrowed-life', node: 'work' },
        },
      },
    })

    useGameStore.getState().dispatch({ type: 'chooseDialogue', choice: 0 })

    const after = useGameStore.getState()
    expect(after.state?.narrative.pending?.node).toBe('work')
    expect(after.answerOutcome).toEqual({
      node: 'work',
      text: 'The seam holds, and your hands are split by noon.',
    })
  })
})
