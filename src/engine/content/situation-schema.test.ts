import { describe, expect, it } from 'vitest'

import { DialogueSchema, SituationSchema } from './schema'

const route = {
  node: 'yard',
  choice: 'pay',
  family: 'silver' as const,
  reads: 'two shekels',
  cost: 'the fare',
}

function situation(overrides: Record<string, unknown> = {}): unknown {
  return {
    anchor: { arc: 'arc.test', beat: 'collect' },
    kind: 'deferrable',
    exit: { node: 'yard', choice: 'leave', returnTo: 'the yard' },
    routes: [route, { ...route, choice: 'speak', family: 'speech' }],
    preparation: [{ family: 'silver', path: 'sell cargo first' }],
    ...overrides,
  }
}

function dialogue(overrides: Record<string, unknown> = {}): unknown {
  return {
    id: 'dlg.test',
    pack: 'pack.test',
    contentVersion: 1,
    start: 'yard',
    nodes: {
      yard: {
        text: 'The yard waits.',
        choices: [
          { id: 'pay', text: 'Pay.' },
          { id: 'speak', text: 'Speak.' },
          { id: 'leave', text: 'Leave.' },
        ],
      },
    },
    situation: situation(),
    provenance: { confidence: 'fictional', sources: [], notes: 'Schema fixture.' },
    ...overrides,
  }
}

describe('situation schema', () => {
  it('accepts a valid block', () => {
    expect(SituationSchema.safeParse(situation()).success).toBe(true)
    expect(DialogueSchema.safeParse(dialogue()).success).toBe(true)
  })

  it('rejects a time-critical situation with no deadline', () => {
    const parsed = SituationSchema.safeParse(situation({ kind: 'time-critical' }))
    expect(parsed.success).toBe(false)
  })

  it('rejects a deadline with no consequence', () => {
    const parsed = SituationSchema.safeParse(
      situation({ kind: 'time-critical', deadline: { when: 'before the tide' } }),
    )
    expect(parsed.success).toBe(false)
  })

  it('rejects duplicate routes and an exit that is also a route', () => {
    expect(SituationSchema.safeParse(situation({ routes: [route, route] })).success).toBe(false)
    expect(
      SituationSchema.safeParse(situation({ exit: { node: 'yard', choice: 'pay' } })).success,
    ).toBe(false)
  })

  it('rejects a route or exit that names a missing choice', () => {
    expect(
      DialogueSchema.safeParse(
        dialogue({ situation: situation({ routes: [{ ...route, choice: 'missing' }] }) }),
      ).success,
    ).toBe(false)
    expect(
      DialogueSchema.safeParse(
        dialogue({ situation: situation({ exit: { node: 'missing', choice: 'leave' } }) }),
      ).success,
    ).toBe(false)
  })

  it('accepts all six families as data; coverage is what flags the smell', () => {
    const families = ['silver', 'speech', 'knowledge', 'craft', 'force', 'providence'] as const
    const routes = families.map((family, index) => ({
      ...route,
      choice: `route-${index}`,
      family,
    }))
    const choices = routes.map((entry) => ({ id: entry.choice, text: entry.choice }))
    const entry = dialogue({
      nodes: {
        yard: {
          text: 'The yard waits.',
          choices: [...choices, { id: 'leave', text: 'Leave.' }],
        },
      },
      situation: situation({ routes, exit: { node: 'yard', choice: 'leave' } }),
    })
    expect(DialogueSchema.safeParse(entry).success).toBe(true)
  })
})
