/**
 * Cold Act I flow: a new game with the default purse, two jars of oil and no known route
 * must get out of Ugarit and reach the Act I curtain at Mycenae. The scenario is the same
 * command list the browser flow gate drives through the real store.
 */

import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { runScenario, type Scenario } from '@engine/testing'
import { loadContentIndex } from '@store/content'

const scenario = JSON.parse(
  readFileSync(new URL('../engine/scenarios/slice-cold-act-one.json', import.meta.url), 'utf8'),
) as Scenario
const index = loadContentIndex()

describe('cold Act I flow', () => {
  const result = runScenario(scenario, index)

  it('starts cold: default purse, two jars of oil and no known route', () => {
    expect(scenario.newGame).toBe(true)
    expect(scenario.start?.money).toBe(40)
    expect(scenario.start?.knownRoutes).toEqual([])
    expect(scenario.start?.inventory).toEqual([{ item: 'good.olive-oil', quantity: 2 }])
  })

  it('leaves Ugarit and reaches the Act I curtain with every command accepted', () => {
    expect(result.failures).toEqual([])
    expect(result.ok).toBe(true)
    expect(result.steps.filter((step) => !step.accepted)).toEqual([])
    expect(result.finalState.player.location).toBe('dest.mycena')
    expect(result.finalState.player.flags['act1.curtain']).toBe(true)
    expect(result.finalState.knowledge.knownRoutes).toEqual(
      expect.arrayContaining([
        'route.ugarit-cyprus',
        'route.cyprus-byblos',
        'route.byblos-kadesh',
        'route.kadesh-hattusa',
        'route.hattusa-rhodes',
        'route.rhodes-knossos',
        'route.knossos-pylos',
        'route.pylos-mycenae',
      ]),
    )
    const arrived = result.steps
      .flatMap((step) => step.events)
      .filter((event) => event.type === 'JourneyArrived')
    expect(arrived.length).toBeGreaterThanOrEqual(8)
  })

  it('uses the post-gate first-step choices as promised, before the cold exit', () => {
    expect(scenario.commands.slice(0, 3)).toEqual([
      {
        type: 'chooseChoice',
        dialogue: 'dlg.slice.opening',
        node: 'shore',
        choiceId: 'go-up-the-hill',
      },
      {
        type: 'chooseChoice',
        dialogue: 'dlg.ugarit.arrival',
        node: 'gate',
        choiceId: 'give-your-name-and',
      },
      {
        type: 'chooseChoice',
        dialogue: 'dlg.ugarit.arrival',
        node: 'ledger',
        choiceId: 'go-up-the-hill',
      },
    ])
    const arrival = index.dialogues.get('dlg.ugarit.arrival')
    expect(
      arrival?.nodes.ledger?.choices.find((choice) => choice.id === 'first-market')?.nextDialogue,
    ).toBe('dlg.ugarit.amnit.meeting')
    expect(
      arrival?.nodes.ledger?.choices.find((choice) => choice.id === 'ask-where-a-person')?.next,
    ).toBe('work')
    expect(
      arrival?.nodes.work?.choices.find((choice) => choice.id === 'first-archive')?.nextDialogue,
    ).toBe('dlg.ugarit.yada.lesson')
    expect(
      arrival?.nodes.work?.choices.find((choice) => choice.id === 'first-workshop')?.nextDialogue,
    ).toBe('dlg.ugarit.sibtu.ask')
  })
})
