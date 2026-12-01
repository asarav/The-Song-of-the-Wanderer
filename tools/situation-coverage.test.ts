import { describe, expect, it } from 'vitest'

import type { ArcDef, ContentIndex, DialogueDef } from '../src/engine/content'
import { testContent } from '../src/engine/testing'
import { coverage } from './coverage'

const arc: ArcDef = {
  id: 'arc.test.situation',
  pack: 'pack.test',
  contentVersion: 1,
  owner: 'char.ugarit.amnit',
  title: 'A debt in the yard',
  premise: 'Someone owes a name they cannot spend here.',
  stakes: 'Whether the household keeps its credit.',
  beats: [{ id: 'collect', scene: 'dlg.test.situation' }],
  resolutionStates: [{ id: 'paid', beat: 'collect', text: 'The debt is settled.' }],
  failureStates: [{ id: 'lost', beat: 'collect', text: 'The debt is lost.' }],
  provenance: { confidence: 'fictional', sources: [], notes: 'Coverage fixture.' },
}

interface Route {
  node: string
  choice: string
  family: 'silver' | 'speech' | 'knowledge' | 'craft' | 'force' | 'providence'
  reads: string
  cost: string
  consequence?: string
}

function dialogue(
  routes: Route[],
  situation: Partial<NonNullable<DialogueDef['situation']>> = {},
): DialogueDef {
  const choices = [
    ...routes.map((route) => ({ id: route.choice, text: route.choice, next: null })),
    { id: 'leave', text: 'Leave it for now.', next: null, unavailableNote: undefined },
  ]
  return {
    id: 'dlg.test.situation',
    pack: 'pack.test',
    contentVersion: 1,
    speaker: 'char.ugarit.amnit',
    start: 'yard',
    nodes: { yard: { text: 'The debtor will not look up.', choices } },
    situation: {
      anchor: { arc: 'arc.test.situation', beat: 'collect' },
      kind: 'deferrable',
      exit: { node: 'yard', choice: 'leave', returnTo: 'the yard before the ship sails' },
      routes,
      preparation: [{ family: 'silver', path: 'Sell the copper first.' }],
      ...situation,
    },
    provenance: { confidence: 'fictional', sources: [], notes: 'Coverage fixture.' },
  }
}

function indexWith(entry: DialogueDef, withArc = true): ContentIndex {
  const base = testContent()
  return {
    ...base,
    dialogues: new Map([...base.dialogues, [entry.id, entry]]),
    arcs: new Map(withArc ? [...base.arcs, [arc.id, arc]] : base.arcs),
  }
}

function situationMessages(index: ContentIndex): string[] {
  return coverage(index)
    .filter((finding) => finding.area === 'situation')
    .map((finding) => finding.message)
}

const good: Route[] = [
  { node: 'yard', choice: 'pay', family: 'silver', reads: 'two shekels', cost: 'the fare' },
  { node: 'yard', choice: 'speak', family: 'speech', reads: 'her promise', cost: 'a favour' },
]

describe('situation coverage', () => {
  it('accepts a two-route situation with an exit, trace and preparation', () => {
    const messages = situationMessages(indexWith(dialogue(good)))
    expect(messages).toEqual([])
  })

  it('flags a single route', () => {
    expect(situationMessages(indexWith(dialogue([good[0]!]))).join('\n')).toContain(
      'has a single route',
    )
  })

  it('flags more than three routes and all six families', () => {
    const routes: Route[] = (
      ['silver', 'speech', 'knowledge', 'craft', 'force', 'providence'] as const
    ).map((family, index) => ({
      node: 'yard',
      choice: `route-${index}`,
      family,
      reads: 'something',
      cost: 'something',
      ...(family === 'force' ? { consequence: 'a feud' } : {}),
    }))
    const messages = situationMessages(indexWith(dialogue(routes)))
    expect(messages.join('\n')).toContain('three is the ceiling')
    expect(messages.join('\n')).toContain('uses all six families')
  })

  it('flags a force route with no consequence and Providence as a standard route', () => {
    const messages = situationMessages(
      indexWith(
        dialogue([
          { node: 'yard', choice: 'threat', family: 'force', reads: 'reserve', cost: 'a wound' },
          { node: 'yard', choice: 'omen', family: 'providence', reads: 'luck', cost: 'none' },
        ]),
      ),
    )
    expect(messages.join('\n')).toContain('names no consequence')
    expect(messages.join('\n')).toContain('providence is offered as the standard route')
  })

  it('flags an exit with no return address or trace', () => {
    const entry = dialogue(good, { exit: { node: 'yard', choice: 'leave' } })
    expect(situationMessages(indexWith(entry)).join('\n')).toContain(
      'exit has no return address or trace',
    )
  })

  it('flags a hidden requirement and a blocked route with no preparation', () => {
    const entry = dialogue(good, { preparation: [] })
    const node = entry.nodes['yard']!
    node.choices = node.choices.map((choice) =>
      choice.id === 'pay' ? { ...choice, conditions: { moneyAtLeast: 2 } } : choice,
    )
    const messages = situationMessages(indexWith(entry)).join('\n')
    expect(messages).toContain('has a hidden requirement')
    expect(messages).toContain('has a blocked route and no preparation path')
  })

  it('flags a time-critical situation with no deadline', () => {
    const entry = dialogue(good, { kind: 'time-critical' })
    expect(situationMessages(indexWith(entry)).join('\n')).toContain('states no deadline')
  })

  it('flags an arc with no authored situation', () => {
    const entry = dialogue(good, { anchor: { arc: 'arc.other', beat: 'collect' } })
    expect(situationMessages(indexWith(entry)).join('\n')).toContain(
      'has no authored situation',
    )
  })
})
