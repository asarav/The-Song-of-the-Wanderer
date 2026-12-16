import { readdirSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { reduce } from '../src/engine/kernel'
import { createInitialState } from '../src/engine/state'
import { deserialize, serialize } from '../src/engine/save'
import { loadContent, loadScenario, reportScenario } from './simulate'
import { SCENARIO_SAVED_AT, formatTrace, runScenario } from '../src/engine/testing'

const scenarios = [
  'm9l-wilusa-oath-stop',
  'm9l-wilusa-asha-market',
  'm9l-miletus-spring-stop',
  'm9l-miletus-iphianassa-shrine',
  'm9l-miletus-iasos-landing',
  'm9l-carchemish-walwa-temple',
  'm9l-carchemish-tin-broker-market',
  'm9l-aleppo-kuwalanaziti-gate',
  'm9l-aleppo-abdi-milku-market',
  'm9l-aleppo-citadel-01',
  'm9l-aleppo-citadel-02',
  'm9l-aleppo-citadel-03',
  'm9l-aleppo-citadel-04',
  'm9l-aleppo-citadel-05',
  'm9l-aleppo-citadel-06',
  'm9l-aleppo-citadel-07',
  'm9l-aleppo-citadel-08',
  'm9l-aleppo-citadel-09',
  'm9l-aleppo-citadel-10',
  'm9l-aleppo-wool-count-01',
  'm9l-aleppo-wool-count-02',
  'm9l-aleppo-wool-count-03',
  'm9l-aleppo-wool-count-04',
  'm9l-aleppo-wool-count-05',
  'm9l-aleppo-wool-count-06',
  'm9l-aleppo-wool-count-07',
  'm9l-aleppo-wool-count-08',
  'm9l-aleppo-wool-count-09',
  'm9l-miletus-spring-sealed',
  'm9l-wilusa-oath-stayed',
  'm9-abiram-road-present',
  'm9l-carchemish-ferry-spoke',
  'm9l-carchemish-ferry-paid-open',
  'm9l-carchemish-ferry-paid',
  'm9l-carchemish-ferry-sealed',
  'm9l-carchemish-ferry-sealed-count',
  'm9l-carchemish-ferry-count',
  'm9l-tarsus-market',
  'm9l-tarsus-yard',
  'm9-carchemish-crossing',
  'm9-act1-curtain',
  'm9-act1-curtain-road',
  'm9-act1-road',
  'm9-act1-road-conflict',
  'm9-act1-honor-gate',
  'm9-act1-honor-debt',
  'm9-mycena-margin',
  'm9-mycena-empty-purse',
  'm9-perilous-end',
  'm9-act1-kadesh-arrival',
  'm9j-dying-man',
  'm9j-dying-man-refused',
  'm9j-name-refused',
  'm9j-name-silent-lie',
  'm9j-name-silent-truth',
  'm9j-name-taken',
  'm9-arc-abiram-defer-refuse',
  'm9-arc-abiram-refused-room',
  'm9-arc-abiram-settled',
  'm9-arc-abiram-settled-room',
  'm9-arc-belet-defer-refuse',
  'm9-arc-belet-settled',
  'm9-arc-emar-count-refused',
  'm9-arc-carchemish-register-answered',
  'm9-arc-carchemish-register-settled',
  'm9-arc-emar-count-settled',
  'm9-emar-feast-measure',
  'm9-shipti-brother',
  'm9-arc-hannu-defer-refuse',
  'm9-arc-hannu-settled',
  'm9-arc-kinyras-defer-refuse',
  'm9-arc-kinyras-settled',
  'm9-arc-sibtu-defer-refuse',
  'm9-arc-sibtu-settled',
  'm9-arc-teshub-defer-refuse',
  'm9-arc-teshub-settled',
  'm9-unknown-cancel',
  'm9-unknown-land',
  'm9-unknown-remark',
  'm9-unknown-sea',
  'slice-act-one',
  'slice-ada-again-ask',
  'slice-ada-blade',
  'slice-ada-come-back',
  'slice-ada-counsel-leave',
  'slice-ada-tin',
  'slice-ada-tin-ask',
  'slice-ada-tin-followup',
  'slice-ada-tin-not-today',
  'slice-ada-tin-one',
  'slice-ada-tin-two',
  'slice-ada-watch',
  'slice-ada-watched',
  'slice-ada-word',
  'slice-advice-amnit-carry',
  'slice-advice-amnit-clerk',
  'slice-advice-shipti-island',
  'slice-advice-shipti-roof',
  'slice-advice-sibtu-quarter',
  'slice-advice-tiro-toll',
  'slice-advice-tiro-work',
  'slice-advice-yada-audience',
  'slice-advice-yada-begin',
  'slice-amn-easure',
  'slice-amnit-advice-carry',
  'slice-amnit-advice-clerk',
  'slice-amnit-advice-done',
  'slice-amnit-again-another',
  'slice-amnit-again-copper',
  'slice-amnit-again-harbour',
  'slice-amnit-again-measure',
  'slice-amnit-again-palace',
  'slice-amnit-again-what',
  'slice-amnit-again-winter',
  'slice-amnit-bluff-part',
  'slice-amnit-bluff-watch',
  'slice-amnit-collection',
  'slice-amnit-copper',
  'slice-amnit-defer-pay',
  'slice-amnit-defer-return',
  'slice-amnit-defer-threaten',
  'slice-amnit-defer-wait',
  'slice-amnit-harbour-copper',
  'slice-amnit-harbour-measure',
  'slice-amnit-harbour-winter',
  'slice-amnit-harbour-word',
  'slice-amnit-laughs-winter',
  'slice-amnit-palace-grain',
  'slice-amnit-refuse',
  'slice-amnit-say-nothing',
  'slice-amnit-share-defer',
  'slice-amnit-share-name',
  'slice-amnit-share-read',
  'slice-amnit-share-silver',
  'slice-amnit-silver',
  'slice-amnit-sleep',
  'slice-amnit-step-back',
  'slice-amnit-witness',
  'slice-arrival-seal',
  'slice-baskets-expects',
  'slice-baskets-lie',
  'slice-baskets-truth',
  'slice-belet-again',
  'slice-belet-again-hymn',
  'slice-belet-carry',
  'slice-belet-hymn',
  'slice-belet-leave',
  'slice-belet-no-answer',
  'slice-belet-oil',
  'slice-belet-person',
  'slice-belet-teach',
  'slice-cargo-hold',
  'slice-cold-act-one',
  'slice-crossing-amnit',
  'slice-crossing-customs',
  'slice-crossing-guide-favor',
  'slice-crossing-guide-thanked',
  'slice-crossing-guide-wage',
  'slice-contract-breach',
  'slice-contract-grain',
  'slice-copper-run',
  'slice-crossing',
  'slice-cyprus-counter',
  'slice-cyprus-days',
  'slice-cyprus-kiln-leave',
  'slice-cyprus-kiln-why',
  'slice-cyprus-locals',
  'slice-cyprus-net-cut',
  'slice-cyprus-net-whose',
  'slice-cyprus-return',
  'slice-day-save',
  'slice-hannu-again-palace',
  'slice-hannu-errand',
  'slice-hannu-grain',
  'slice-hannu-passing',
  'slice-hannu-seal',
  'slice-hannu-what-palace',
  'slice-hymn-cannot',
  'slice-hymn-keep',
  'slice-hymn-leave',
  'slice-hymn-short',
  'slice-ilu-advice',
  'slice-ilu-wage',
  'slice-kinyras-grain',
  'slice-kinyras-offer',
  'slice-kinyras-seal',
  'slice-kinyras-seal-again',
  'slice-kinyras-share',
  'slice-omen-poured',
  'slice-omen-threshold',
  'slice-opening-aim-house',
  'slice-opening-price',
  'slice-palace-errand',
  'slice-palace-seal',
  'slice-recurring',
  'slice-refugee',
  'slice-shipti-advice',
  'slice-shipti-advice-done',
  'slice-shipti-again-letters-quiet',
  'slice-shipti-again-who',
  'slice-shipti-again-who-quiet',
  'slice-shipti-carried',
  'slice-shipti-carried-quiet',
  'slice-shipti-counsel-brother',
  'slice-shipti-counsel-island',
  'slice-shipti-late-leave',
  'slice-shipti-late-read',
  'slice-shipti-left-there',
  'slice-shipti-letters',
  'slice-shipti-letters-again',
  'slice-shipti-quiet',
  'slice-shipti-roof',
  'slice-shipti-who',
  'slice-sibtu-advice-done',
  'slice-sibtu-after-cloth-ask',
  'slice-sibtu-after-cloth-kept',
  'slice-sibtu-after-cloth-nothing',
  'slice-sibtu-again-cloth',
  'slice-sibtu-again-need',
  'slice-sibtu-again-quarter',
  'slice-sibtu-again-why',
  'slice-sibtu-cloth-advice',
  'slice-sibtu-help',
  'slice-sibtu-kept',
  'slice-sibtu-leave',
  'slice-sibtu-news',
  'slice-sibtu-paid',
  'slice-sibtu-refugee-help',
  'slice-sibtu-refugee-lend',
  'slice-sibtu-refugee-refuse',
  'slice-sibtu-refusal',
  'slice-sibtu-refusal-leave',
  'slice-sibtu-roof-again',
  'slice-tiro-advice-done',
  'slice-tiro-advice-loops',
  'slice-tiro-again',
  'slice-tiro-again-change',
  'slice-tiro-again-cost',
  'slice-tiro-aim',
  'slice-tiro-aim-keep',
  'slice-tiro-aim-revise-crossing',
  'slice-tiro-aim-revise-letters',
  'slice-tiro-another',
  'slice-tiro-booked',
  'slice-tiro-booked-another',
  'slice-tiro-booked-guide',
  'slice-tiro-booked-price',
  'slice-tiro-booked-what',
  'slice-tiro-booked-work',
  'slice-tiro-guide',
  'slice-tiro-guide-silver',
  'slice-tiro-work',
  'slice-travel-alternates',
  'slice-travel-caravan-lead',
  'slice-travel-caravan-paid',
  'slice-travel-sleep-outside',
  'slice-travel-spring-hunt',
  'slice-ugarit-day',
  'slice-ugarit-gate-fee',
  'slice-ugarit-gate-hear',
  'slice-ugarit-gate-read',
  'slice-ugarit-gate-wait',
  'slice-ugarit-nights',
  'slice-yada-counsel-done',
  'slice-yada-free',
  'slice-yada-free-return',
  'slice-yada-leave',
  'slice-yada-leave-after-who',
  'slice-yada-lesson',
  'slice-yada-pay-after-who',
  'slice-yada-practice',
  'slice-yada-return-leave',
  'slice-yada-who',
  'slice-yard-girl',
  'slice-yard-watch',
]

// Every generated case replays a scenario against the whole pack. Under the coverage gate
// this file runs beside three other gates and a cold replay passed the 30 s limit now and
// then; the work is real and a slow replay is not a failing one.
describe('authored scenarios', { timeout: 90_000 }, () => {
  it('runs every checked-in scenario fixture exactly once', () => {
    const fixtures = readdirSync(new URL('../src/engine/scenarios/', import.meta.url))
      .filter((name) => name.endsWith('.json'))
      .map((name) => name.replace(/\.json$/, ''))
      .sort()

    expect(fixtures).toEqual([...scenarios].sort())
  })

  it.each(scenarios)('%s passes against the authored content', async (id) => {
    const index = await loadContent()
    const scenario = await loadScenario(id)
    const result = runScenario(scenario, index)

    expect(result.failures).toEqual([])
    expect(result.ok).toBe(true)
  })

  it('crosses to Cyprus and lands mid-slice', async () => {
    const index = await loadContent()
    const result = runScenario(await loadScenario('slice-crossing'), index)

    expect(result.finalState.player.location).toBe('dest.cyprus')
    expect(result.finalState.knowledge.knownDestinations).toContain('dest.cyprus')
  })

  it('prints a trace that names every command', async () => {
    const index = await loadContent()
    const trace = formatTrace(runScenario(await loadScenario('slice-crossing'), index))

    expect(trace).toContain('scenario scenario.slice.crossing (seed "slice-001") — ok')
    expect(trace).toContain('travel')
  })
})

describe('the whole-slice act-one scenario', () => {
  it('replays identically across three save checkpoints', async () => {
    const index = await loadContent()
    const scenario = await loadScenario('slice-act-one')
    const first = runScenario(scenario, index)
    const second = runScenario(scenario, index)

    expect(first.failures).toEqual([])
    const saves = first.steps.filter((step) => step.kind === 'save')
    expect(saves).toHaveLength(3)
    expect(saves.every((step) => step.accepted)).toBe(true)

    const text = JSON.stringify(serialize(first.finalState, { savedAt: SCENARIO_SAVED_AT }))
    const again = JSON.stringify(serialize(second.finalState, { savedAt: SCENARIO_SAVED_AT }))
    expect(again).toBe(text)

    const loaded = deserialize(JSON.parse(text) as unknown)
    expect(loaded.ok).toBe(true)
    if (!loaded.ok) return
    expect(JSON.stringify(loaded.state)).toBe(JSON.stringify(first.finalState))
  })
})

describe('the day-and-save fixture scenario', () => {
  it('covers time, a trade, a save step and a travel start in one file', async () => {
    const index = await loadContent()
    const scenario = await loadScenario('slice-day-save')
    const result = runScenario(scenario, index)

    expect(scenario.id).toBe('scenario.slice.day-and-save')
    expect(result.ok).toBe(true)
    expect(result.steps.map((step) => step.kind)).toEqual([
      'command',
      'command',
      'command',
      'command',
      'command',
      'save',
      'command',
      'command',
    ])
    const commands = result.steps.map((step) => step.command?.type ?? step.kind)
    expect(commands).toEqual([
      'chooseChoice',
      'chooseChoice',
      'chooseChoice',
      'advanceTime',
      'buy',
      'save',
      'book',
      'travel',
    ])
    expect(result.steps.every((step) => step.accepted)).toBe(true)
    expect(result.steps[7]?.eventTypes).toContain('JourneyStarted')
  })

  it('prints the whole run, one line per step', async () => {
    const index = await loadContent()
    const result = runScenario(await loadScenario('slice-day-save'), index)
    const lines = formatTrace(result).split('\n')

    expect(lines).toHaveLength(result.steps.length + 1)
    for (const step of result.steps) {
      expect(lines.some((line) => line.includes(`${step.index}. `))).toBe(true)
    }
  })

  it('moves a help answer to the acknowledgement the player reads', async () => {
    const index = await loadContent()
    const cases = [
      {
        dialogue: 'dlg.cyprus.tiro',
        choiceId: 'ask-what-he-needs',
        location: 'dest.cyprus',
        acknowledgement: 'That is the favor.',
      },
      {
        dialogue: 'dlg.ugarit.yada.archive',
        choiceId: 'take-the-other-handle',
        location: 'dest.ugarit',
        acknowledgement: 'That is the whole of the test.',
      },
    ]

    for (const entry of cases) {
      const state = createInitialState({ seed: `ack-${entry.dialogue}`, location: entry.location })
      state.narrative.pending = { kind: 'dialogue', dialogue: entry.dialogue, node: 'greet' }

      const result = reduce(
        state,
        {
          type: 'chooseChoice',
          choiceId: entry.choiceId,
          dialogue: entry.dialogue,
          node: 'greet',
        },
        index,
      )

      expect(result.rejected).toBeUndefined()
      expect(result.state.narrative.pending?.node).toBe('thanks')
      expect(
        result.events.some(
          ({ event }) =>
            event.type === 'DialoguePresented' &&
            event.dialogue === entry.dialogue &&
            event.node === 'thanks',
        ),
      ).toBe(true)
      expect(index.dialogues.get(entry.dialogue)?.nodes.thanks?.text).toContain(
        entry.acknowledgement,
      )
    }
  })

  it('prints the same record as JSON for tooling', async () => {
    const index = await loadContent()
    const result = runScenario(await loadScenario('slice-day-save'), index)
    const record = JSON.parse(reportScenario(result, true)) as {
      id: string
      ok: boolean
      steps: { kind: string }[]
      failures: unknown[]
    }

    expect(record.id).toBe('scenario.slice.day-and-save')
    expect(record.ok).toBe(true)
    expect(record.failures).toEqual([])
    expect(record.steps.map((step) => step.kind)).toContain('save')
  })
})
