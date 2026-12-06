/**
 * Broken fixtures for the enforcement layer.
 *
 * These objects live only in this test. Each one violates exactly one rule and asserts
 * the message that rule produces. If a gate stops checking, the matching test fails even
 * while the real content is still clean.
 */

import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import type { CharacterDef, ContentIndex, DialogueDef, EventDef } from '../src/engine/content'
import { testContent } from '../src/engine/testing'
import { checkCanonData } from './canon-check'
import { auditContent } from './factory'
import { checkDocs } from './docs-check'
import { fingerprintAll, guardProblems } from './content-guard'
import { checkInvariants } from './invariant-check'
import { checkModel } from './model-check'
import { checkPrices } from './price-check'
import { contractIssues, copyIssues, unitsFromIndex, type CopyUnit } from './copy-review'
import { lintProse } from './prose-lint'
import { checkTimeline } from './timeline-validate'
import { findEventEnvelopeIssues } from './content-lint'

function indexOf(parts: {
  characters?: CharacterDef[]
  dialogues?: DialogueDef[]
  destinations?: { id: string; cast?: string[]; places?: unknown[] }[]
  routes?: { id: string; from: string; to: string; gates?: unknown[] }[]
  events?: EventDef[]
  facts?: { id: string; value: string }[]
  objects?: { id: string; name: string }[]
}): ContentIndex {
  return {
    characters: new Map((parts.characters ?? []).map((entry) => [entry.id, entry])),
    dialogues: new Map((parts.dialogues ?? []).map((entry) => [entry.id, entry])),
    destinations: new Map((parts.destinations ?? []).map((entry) => [entry.id, entry])),
    routes: new Map((parts.routes ?? []).map((entry) => [entry.id, entry])),
    eras: new Map(),
    phases: new Map(),
    seasons: new Map(),
    observances: new Map(),
    astronomy: new Map(),
    events: new Map((parts.events ?? []).map((entry) => [entry.id, entry])),
    facts: new Map((parts.facts ?? []).map((entry) => [entry.id, entry])),
    journal: new Map(),
    objects: new Map((parts.objects ?? []).map((entry) => [entry.id, entry])),
    byId: new Map(),
  } as unknown as ContentIndex
}

function character(overrides: Partial<CharacterDef> = {}): CharacterDef {
  return {
    id: 'char.test',
    name: 'Test',
    tier: 'recurring',
    home: 'ugarit',
    dialogue: 'dlg.test',
    wants: [{ id: 'want-test', text: 'Get paid.', stake: 'Bread.', scene: 'dlg.test' }],
    voice: {
      register: 'plain',
      address: 'you',
      tics: [],
      avoid: [],
      sampleLines: ['One.', 'Two.', 'Three.'],
      maxSentenceWords: 22,
    },
    ties: [],
    appearances: ['dlg.test'],
    ...overrides,
  } as unknown as CharacterDef
}

function dialogue(overrides: Partial<DialogueDef> = {}): DialogueDef {
  return {
    id: 'dlg.test',
    speaker: 'char.test',
    start: 'open',
    entries: [],
    scene: {
      goal: 'Get the tax paid.',
      obstacle: 'The clerk does not trust a stranger.',
      turn: 'The clerk names a smaller sum.',
      stakes: 'The gate stays shut.',
      callback: 'flag:seen',
    },
    nodes: {
      open: {
        text: 'A clerk waits with a tally board.',
        choices: [
          {
            id: 'pay',
            intent: 'bargain',
            text: 'Pay the tax.',
            effects: [{ flag: 'seen' }],
          },
        ],
      },
    },
    ...overrides,
  } as unknown as DialogueDef
}

function messages(issues: { level: string; message: string }[]): string[] {
  return issues.map((issue) => issue.message)
}

describe('model:check rejects broken character and scene models', () => {
  it('rejects a recurring character without a voice or a want', () => {
    const characterDef = character({ wants: [], voice: undefined })
    const issues = checkModel(indexOf({ characters: [characterDef], dialogues: [dialogue()] }))
    expect(messages(issues)).toContain('recurring character has no want')
    expect(messages(issues)).toContain('recurring character has no voice profile')
  })

  it('rejects a recurring graph with no scene contract', () => {
    const issues = checkModel(
      indexOf({ characters: [character()], dialogues: [dialogue({ scene: undefined })] }),
    )
    expect(messages(issues)).toContain('recurring scene has no scene contract')
  })

  it('names every missing contract field and the file', () => {
    const issues = checkModel(
      indexOf({
        characters: [character()],
        dialogues: [
          dialogue({
            scene: {
              goal: 'Get the tax paid.',
              obstacle: '',
              turn: '',
              stakes: '',
            } as DialogueDef['scene'],
          }),
        ],
      }),
    )
    expect(issues.some((issue) => issue.entity === 'dlg.test')).toBe(true)
    expect(messages(issues)).toContain('scene contract is missing obstacle')
    expect(messages(issues)).toContain('scene contract is missing turn')
    expect(messages(issues)).toContain('scene contract is missing stakes')
  })

  it('rejects a callback that nothing writes', () => {
    const issues = checkModel(
      indexOf({
        characters: [character()],
        dialogues: [
          dialogue({
            scene: {
              goal: 'Get the tax paid.',
              obstacle: 'The clerk does not trust a stranger.',
              turn: 'The clerk names a smaller sum.',
              stakes: 'The gate stays shut.',
              callback: 'flag:never-written',
            },
          }),
        ],
      }),
    )
    expect(messages(issues)).toContain('callback "flag:never-written" is never written')
  })

  it('rejects an asymmetric kin tie', () => {
    const one = character({
      id: 'char.one',
      ties: [{ character: 'char.two', kind: 'kin' }],
    })
    const two = character({ id: 'char.two', dialogue: undefined, wants: [], voice: undefined })
    const issues = checkModel(
      indexOf({ characters: [one, two], dialogues: [dialogue({ speaker: 'char.one' })] }),
    )
    expect(messages(issues)).toContain('kin tie to char.two is not mirrored')
  })

  it('rejects a repeat node reachable without a condition', () => {
    const repeat = dialogue({
      nodes: {
        open: {
          text: 'A clerk waits with a tally board.',
          choices: [{ id: 'go', intent: 'reveal', text: 'Go on.', next: 'again' }],
        },
        again: {
          text: '"You again," the clerk says, and does not look up.',
          choices: [{ id: 'leave', intent: 'reveal', text: 'Leave.', next: null }],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [repeat] }))
    expect(messages(issues)).toContain(
      'node "again" is a repeat ("again") reachable without a condition; gate it or give the first meeting its own answer',
    )
  })

  it('accepts a repeat node that is reachable only through a condition', () => {
    const repeat = dialogue({
      nodes: {
        open: {
          text: 'A clerk waits with a tally board.',
          choices: [
            {
              id: 'go',
              intent: 'reveal',
              text: 'Go on.',
              conditions: { flag: 'clerk.met' },
              next: 'again',
            },
          ],
        },
        again: {
          text: '"You again," the clerk says, and does not look up.',
          choices: [{ id: 'leave', intent: 'reveal', text: 'Leave.', next: null }],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [repeat] }))
    expect(messages(issues).some((message) => message.includes('is a repeat'))).toBe(false)
  })

  it('rejects a question naming someone the traveller has not met', () => {
    const named = dialogue({
      nodes: {
        open: {
          text: 'The clerk waits with a tally board.',
          choices: [
            {
              id: 'ask',
              intent: 'probe',
              text: 'Any word of Sibtu?',
              effects: [{ flag: 'seen' }],
              outcome: 'The clerk says nothing.',
              next: null,
            },
          ],
        },
      },
    })
    const other = character({
      id: 'char.sibtu',
      name: 'Sibtu',
      tier: 'local',
      dialogue: undefined,
      wants: [],
      voice: undefined,
      appearances: [],
    })
    const issues = checkModel(
      indexOf({ characters: [character(), other], dialogues: [named] }),
    )
    expect(messages(issues)).toContain(
      'node "open" choice "ask" names char.sibtu with no meeting or knowledge condition',
    )
  })

  it('rejects a named person gated on money rather than a meeting', () => {
    const named = dialogue({
      nodes: {
        open: {
          text: 'The clerk waits with a tally board.',
          choices: [
            {
              id: 'ask',
              intent: 'probe',
              text: 'Any word of Sibtu?',
              conditions: { moneyAtLeast: 3 },
              next: null,
            },
          ],
        },
      },
    })
    const other = character({
      id: 'char.sibtu',
      name: 'Sibtu',
      tier: 'local',
      dialogue: undefined,
      wants: [],
      voice: undefined,
      appearances: [],
    })
    const issues = checkModel(indexOf({ characters: [character(), other], dialogues: [named] }))
    expect(messages(issues)).toContain(
      'node "open" choice "ask" names char.sibtu with no meeting or knowledge condition',
    )
  })

  it('rejects a named fact gated on something unrelated', () => {
    const fact = {
      id: 'fact.test.road',
      claim: 'A test claim about the road.',
      value: 'The road is closed at the ford.',
      provenance: { confidence: 'fictional', sources: [] },
    } as unknown as { id: string; value: string }
    const named = dialogue({
      nodes: {
        open: {
          text: 'The clerk waits with a tally board.',
          choices: [
            {
              id: 'say',
              intent: 'reveal',
              text: 'The road is closed at the ford.',
              conditions: { moneyAtLeast: 3 },
              next: null,
            },
          ],
        },
      },
    })
    const issues = checkModel(
      indexOf({ characters: [character()], dialogues: [named], facts: [fact] }),
    )
    expect(messages(issues)).toContain(
      'node "open" choice "say" states fact.test.road with no knowledge condition',
    )
  })

  it('rejects a scene event whose scope is not a place', () => {
    const event = {
      id: 'evt.test.scene',
      kind: 'local',
      title: 'A test scene',
      scene: 'dlg.test',
      scope: { destinations: ['dest.ugarit'] },
      conditions: { all: [] },
      effects: [],
    } as unknown as EventDef
    const issues = checkModel(
      indexOf({ characters: [character()], dialogues: [dialogue()], events: [event] }),
    )
    expect(messages(issues)).toContain(
      'scene "evt.test.scene" must say where it happens: a place, or "anywhere" with a reason',
    )
  })

  it('accepts a scene event that names its place', () => {
    const event = {
      id: 'evt.test.scene',
      kind: 'local',
      title: 'A test scene',
      scene: 'dlg.test',
      place: 'act.ugarit.temple',
      conditions: { all: [] },
      effects: [],
    } as unknown as EventDef
    const issues = checkModel(
      indexOf({ characters: [character()], dialogues: [dialogue()], events: [event] }),
    )
    expect(messages(issues).some((message) => message.includes('must say where'))).toBe(false)
  })

  it('rejects a probe node that neither returns nor declares ending', () => {
    const probe = dialogue({
      nodes: {
        open: {
          text: 'The clerk waits with a tally board.',
          choices: [
            {
              id: 'ask',
              intent: 'probe',
              text: 'What is the tax?',
              effects: [{ flag: 'seen' }],
              outcome: 'The clerk names a sum.',
              next: null,
            },
          ],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [probe] }))
    expect(messages(issues)).toContain(
      'probe node "open" neither returns to its hub nor declares ending',
    )
  })

  it('accepts a probe node that returns to its hub', () => {
    const probe = dialogue({
      nodes: {
        open: {
          text: 'The clerk waits with a tally board.',
          choices: [
            {
              id: 'ask',
              intent: 'probe',
              text: 'What is the tax?',
              next: 'open',
            },
          ],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [probe] }))
    expect(messages(issues).some((message) => message.includes('probe node'))).toBe(false)
  })

  it('accepts a probe node that declares ending', () => {
    const probe = dialogue({
      nodes: {
        open: {
          text: 'The clerk waits with a tally board.',
          ending: true,
          choices: [
            {
              id: 'ask',
              intent: 'probe',
              text: 'What is the tax?',
              next: null,
            },
          ],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [probe] }))
    expect(messages(issues).some((message) => message.includes('probe node'))).toBe(false)
  })

  it('rejects a probe that only closes through an answer', () => {
    const probe = dialogue({
      nodes: {
        open: {
          text: 'The clerk waits with a tally board.',
          choices: [
            { id: 'ask', intent: 'probe', text: 'What is the tax?', next: 'answer' },
          ],
        },
        answer: {
          text: 'He names the sum and turns back to his board.',
          choices: [{ id: 'leave', intent: 'reveal', text: 'Leave him.', next: null }],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [probe] }))
    expect(messages(issues)).toContain(
      'probe node "open" neither returns to its hub nor declares ending',
    )
  })

  it('rejects a probe whose answer tree ends without the probe declaring ending', () => {
    const probe = dialogue({
      nodes: {
        open: {
          text: 'The clerk waits with a tally board.',
          choices: [
            { id: 'ask', intent: 'probe', text: 'What is the tax?', next: 'answer' },
          ],
        },
        answer: {
          text: 'He names the sum and turns back to his board.',
          ending: true,
          choices: [{ id: 'leave', intent: 'reveal', text: 'Leave him.', next: null }],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [probe] }))
    expect(messages(issues)).toContain(
      'probe node "open" neither returns to its hub nor declares ending',
    )
  })

  it('accepts a probe that reaches its hub through an answer', () => {
    const probe = dialogue({
      nodes: {
        open: {
          text: 'The clerk waits with a tally board.',
          choices: [
            { id: 'ask', intent: 'probe', text: 'What is the tax?', next: 'answer' },
          ],
        },
        answer: {
          text: 'He names the sum and turns back to his board.',
          choices: [{ id: 'again', intent: 'probe', text: 'Ask another.', next: 'open' }],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [probe] }))
    expect(messages(issues).some((message) => message.includes('probe node'))).toBe(false)
  })

  it('rejects a probe that leaves into another dialogue without its hub or ending', () => {
    const probe = dialogue({
      nodes: {
        open: {
          text: 'The clerk waits with a tally board.',
          nextDialogue: 'dlg.test',
          choices: [{ id: 'ask', intent: 'probe', text: 'What is the tax?', next: null }],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [probe] }))
    expect(messages(issues)).toContain(
      'probe node "open" neither returns to its hub nor declares ending',
    )
  })

  it('rejects an effect-bearing choice with no authored outcome', () => {
    const noOutcome = dialogue({
      nodes: {
        open: {
          text: 'A clerk waits with a tally board.',
          choices: [
            { id: 'pay', intent: 'bargain', text: 'Pay the tax.', effects: [{ flag: 'seen' }] },
          ],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [noOutcome] }))
    expect(messages(issues)).toContain('node "open" choice "pay" has effects but no outcome line')
  })

  it('rejects an object no scene references', () => {
    const issues = checkModel(
      indexOf({
        characters: [character()],
        dialogues: [dialogue()],
        objects: [{ id: 'object.test', name: 'A test seal' }],
      }),
    )
    expect(messages(issues)).toContain(
      'object "object.test" is never referenced by a scene, condition or effect',
    )
  })

  it('rejects a recurring scene where every answer is a probe', () => {
    const probe = dialogue({
      nodes: {
        open: {
          text: 'A clerk waits with a tally board.',
          choices: [
            { id: 'what', intent: 'probe', text: 'What is the tax?', effects: [{ flag: 'seen' }] },
            { id: 'why', intent: 'probe', text: 'Why three?', effects: [{ flag: 'seen' }] },
          ],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [probe] }))
    expect(messages(issues)).toContain(
      'every answer is a probe; the scene does nothing but ask',
    )
  })

  it('rejects a gate that nobody can be asked about', () => {
    const issues = checkModel(
      indexOf({
        characters: [character()],
        dialogues: [dialogue()],
        destinations: [
          {
            id: 'dest.test',
            cast: ['char.test'],
            places: [
              {
                id: 'act.test',
                cast: ['char.test'],
                gates: [{ id: 'gate.test', kind: 'audience', when: { all: [] }, note: 'Shut.' }],
              },
            ],
          },
        ],
      }),
    )
    expect(messages(issues)).toContain('no one can be asked about gate.test')
  })

  it('rejects a promise that nobody can be asked about', () => {
    const promising = dialogue({
      nodes: {
        open: {
          text: 'A clerk waits with a tally board.',
          choices: [
            {
              id: 'pay',
              intent: 'bargain',
              text: 'Pay the tax.',
              effects: [
                { flag: 'seen' },
                {
                  promise: {
                    id: 'promise.test',
                    character: 'char.test',
                    kind: 'promise',
                    owedBy: 'player',
                    text: 'Pay it.',
                  },
                },
              ],
            },
          ],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [promising] }))
    expect(messages(issues)).toContain('no one can be asked about promise.test')
  })

  it('rejects counsel that pays', () => {
    const paid = dialogue({
      counsel: { ask: 'Ask what to do.', node: 'advice' },
      nodes: {
        open: {
          text: 'A clerk waits with a tally board.',
          choices: [{ id: 'pay', intent: 'bargain', text: 'Pay the tax.', effects: [{ flag: 'seen' }] }],
        },
        advice: {
          text: 'He tells you where the hinge is.',
          choices: [{ id: 'tip', intent: 'probe', text: 'And?', effects: [{ money: 5 }] }],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [paid] }))
    expect(messages(issues)).toContain(
      'counsel answer "tip" carries money; advice may not move money, goods, flags, promises, passes or time',
    )
  })

  it('counts a thread only where the answer node declares it', () => {
    // The hub reaches the node, but the node says nothing about the gate: the gate is
    // still unanswered.
    const silent = dialogue({
      counsel: { ask: 'Ask what to do.', node: 'advice' },
      nodes: {
        open: {
          text: 'A clerk waits with a tally board.',
          choices: [{ id: 'pay', intent: 'bargain', text: 'Pay the tax.' }],
        },
        advice: {
          text: 'He tells you where the hinge is.',
          choices: [{ id: 'ask', intent: 'probe', text: 'And the clerk?', next: 'hint' }],
        },
        hint: {
          text: 'He talks about the weather instead.',
          choices: [{ id: 'out', intent: 'deflect', text: 'Leave.' }],
        },
      },
    })
    const issues = checkModel(
      indexOf({
        characters: [character()],
        dialogues: [silent],
        destinations: [
          {
            id: 'dest.test',
            cast: ['char.test'],
            places: [{ id: 'act.test', gates: [{ id: 'gate.test' }] }],
          },
        ],
      }),
    )
    const text = messages(issues).join('\n')
    expect(text).toContain('no one can be asked about gate.test')
  })

  it('refuses a declaration on a node of the conversation itself', () => {
    const cited = dialogue({
      counsel: { ask: 'Ask what to do.', node: 'advice' },
      nodes: {
        open: {
          text: 'A clerk waits with a tally board.',
          choices: [{ id: 'pay', intent: 'bargain', text: 'Pay the tax.' }],
          resolves: 'gate.test',
        },
        advice: {
          text: 'He tells you where the hinge is.',
          choices: [{ id: 'ask', intent: 'probe', text: 'Tell me more.', next: 'open' }],
        },
      },
    })
    const issues = checkModel(
      indexOf({
        characters: [character()],
        dialogues: [cited],
        destinations: [
          {
            id: 'dest.test',
            cast: ['char.test'],
            places: [{ id: 'act.test', gates: [{ id: 'gate.test' }] }],
          },
        ],
      }),
    )
    const text = messages(issues).join('\n')
    expect(text).toContain(
      'node "open" declares gate.test but is part of the conversation, not an answer to it',
    )
    expect(text).toContain('no one can be asked about gate.test')
  })

  it('refuses an answer node declaring a thread no gate or promise names', () => {
    const stray = dialogue({
      counsel: { ask: 'Ask what to do.', node: 'advice' },
      nodes: {
        open: {
          text: 'A clerk waits with a tally board.',
          choices: [{ id: 'pay', intent: 'bargain', text: 'Pay the tax.' }],
        },
        advice: {
          text: 'He tells you where the hinge is.',
          choices: [{ id: 'ask', intent: 'probe', text: 'And?', next: 'hint' }],
        },
        hint: {
          text: 'He names a gate that does not exist.',
          choices: [{ id: 'out', intent: 'deflect', text: 'Leave.' }],
          resolves: 'gate.nowhere',
        },
      },
    })
    const issues = checkModel(
      indexOf({
        characters: [character()],
        dialogues: [stray],
        destinations: [
          {
            id: 'dest.test',
            cast: ['char.test'],
            places: [{ id: 'act.test', gates: [{ id: 'gate.test' }] }],
          },
        ],
      }),
    )
    const text = messages(issues).join('\n')
    expect(text).toContain(
      'answer node "hint" declares "gate.nowhere", which is neither a gate nor a promise in this pack',
    )
    expect(text).toContain('no one can be asked about gate.test')
  })

  it('refuses two nodes declaring the same thread', () => {
    const twice = dialogue({
      counsel: { ask: 'Ask what to do.', node: 'advice' },
      nodes: {
        open: {
          text: 'A clerk waits with a tally board.',
          choices: [{ id: 'pay', intent: 'bargain', text: 'Pay the tax.' }],
        },
        advice: {
          text: 'He tells you where the hinge is.',
          choices: [
            { id: 'one', intent: 'probe', text: 'And the clerk?', next: 'hint-one' },
            { id: 'two', intent: 'probe', text: 'And the gate?', next: 'hint-two' },
          ],
        },
        'hint-one': {
          text: 'He names the man to see.',
          choices: [{ id: 'out', intent: 'deflect', text: 'Leave.' }],
          resolves: 'gate.test',
        },
        'hint-two': {
          text: 'He names the same man again.',
          choices: [{ id: 'out', intent: 'deflect', text: 'Leave.' }],
          resolves: 'gate.test',
        },
      },
    })
    const issues = checkModel(
      indexOf({
        characters: [character()],
        dialogues: [twice],
        destinations: [
          {
            id: 'dest.test',
            cast: ['char.test'],
            places: [{ id: 'act.test', gates: [{ id: 'gate.test' }] }],
          },
        ],
      }),
    )
    const text = messages(issues).join('\n')
    expect(text).toContain(
      'gate.test is declared by two nodes (hint-one, hint-two); one thread, one answer',
    )
    expect(text).toContain('no one can be asked about gate.test')
  })

  it('counts a thread an answer node declares', () => {
    const answered = dialogue({
      counsel: { ask: 'Ask what to do.', node: 'advice' },
      nodes: {
        open: {
          text: 'A clerk waits with a tally board.',
          choices: [{ id: 'pay', intent: 'bargain', text: 'Pay the tax.' }],
        },
        advice: {
          text: 'He tells you where the hinge is.',
          choices: [{ id: 'ask', intent: 'probe', text: 'And the clerk?', next: 'hint' }],
        },
        hint: {
          text: 'He names the man to see.',
          choices: [{ id: 'out', intent: 'deflect', text: 'Leave.' }],
          resolves: 'gate.test',
        },
      },
    })
    const issues = checkModel(
      indexOf({
        characters: [character()],
        dialogues: [answered],
        destinations: [
          {
            id: 'dest.test',
            cast: ['char.test'],
            places: [{ id: 'act.test', gates: [{ id: 'gate.test' }] }],
          },
        ],
      }),
    )
    const counselIssues = messages(issues).filter((message) => message.includes('counsel'))
    expect(counselIssues).toEqual([])
    expect(messages(issues)).not.toContain('no one can be asked about gate.test')
  })

  it('rejects a duplicate choice id', () => {
    const duplicate = dialogue({
      nodes: {
        open: {
          text: 'A clerk waits with a tally board.',
          choices: [
            { id: 'same', intent: 'bargain', text: 'Pay.', effects: [{ flag: 'seen' }] },
            { id: 'same', intent: 'refuse', text: 'Refuse.', effects: [{ flag: 'seen' }] },
          ],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [duplicate] }))
    expect(messages(issues)).toContain('choice ids must be unique within node "open"')
  })

  it('rejects a one-shot flag read only by a choice condition', () => {
    const oneShot = dialogue({
      nodes: {
        open: {
          text: 'A clerk waits with a tally board.',
          choices: [
            {
              id: 'ask',
              intent: 'help',
              text: 'Ask.',
              conditions: { flag: 'once-only' },
            },
            {
              id: 'pay',
              intent: 'bargain',
              text: 'Pay.',
              effects: [{ flag: 'once-only' }, { flag: 'seen' }],
            },
          ],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [oneShot] }))
    expect(messages(issues).some((message) => message.includes('one-shot flag'))).toBe(true)
  })

  it('rejects a recurring character with only one dialogue graph', () => {
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [dialogue()] }))
    expect(messages(issues)).toContain(
      'recurring character has only 1 dialogue graph; add a second or correct the tier',
    )
  })

  it('rejects a choice whose condition can never be satisfied', () => {
    const dead = dialogue({
      nodes: {
        open: {
          text: 'A clerk waits with a tally board.',
          choices: [
            {
              id: 'impossible',
              intent: 'help',
              text: 'Ask about the missing flag.',
              conditions: { flag: 'nothing-writes-this' },
            },
            {
              id: 'pay',
              intent: 'bargain',
              text: 'Pay.',
              effects: [{ flag: 'seen' }],
            },
          ],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [dead] }))
    expect(messages(issues)).toContain(
      'node "open" choice "impossible" can never be satisfied: flag "nothing-writes-this" is never written',
    )
  })

  it('rejects a flag that is written but never read', () => {
    const unread = dialogue({
      nodes: {
        open: {
          text: 'A clerk waits with a tally board.',
          choices: [
            { id: 'pay', intent: 'bargain', text: 'Pay.', effects: [{ flag: 'ghost' }] },
          ],
        },
      },
    })
    const issues = checkModel(indexOf({ characters: [character()], dialogues: [unread] }))
    expect(messages(issues)).toContain(
      'flag is written but never read, and not declared terminal',
    )
  })
})

describe('copy:check rejects editorial slop', () => {
  it('reviews route, destination and event copy, not only dialogue', () => {
    const units = unitsFromIndex(testContent())
    expect(units.some((entry) => entry.kind === 'route')).toBe(true)
    expect(units.some((entry) => entry.kind === 'destination')).toBe(true)
    expect(units.some((entry) => entry.kind === 'event')).toBe(true)
  })

  const unit = (text: string): CopyUnit => ({
    entity: 'dlg.test',
    node: 'open',
    kind: 'dialogue',
    text,
  })

  it('rejects a modern summary voice', () => {
    const findings = copyIssues(unit('It was a testament to the harbor\'s patience.'))
    expect(findings).toContainEqual(
      expect.objectContaining({ level: 'error', rule: 'slop-testament' }),
    )
  })

  it('reports generic filler without failing a literal use', () => {
    const findings = copyIssues(unit('The weight of the grain bent the carrying pole.'))
    expect(findings).toContainEqual(
      expect.objectContaining({ level: 'warning', rule: 'soft-weight-of' }),
    )
    expect(findings.some((finding) => finding.level === 'error')).toBe(false)
  })

  it('leaves concrete prose alone', () => {
    expect(copyIssues(unit('The clerk sets the copper on the scale. "Four minas," he says.'))).toEqual([])
  })

  it('flags a scene contract that only restates itself', () => {
    const findings = contractIssues('dlg.test', {
      goal: 'Get through the gate without an incident',
      obstacle: 'The guard wants a name',
      turn: 'Get through the gate without an incident',
      stakes: 'The road east',
    })
    expect(findings).toContainEqual(
      expect.objectContaining({ level: 'warning', rule: 'contract-repeat' }),
    )
  })

  it('flags a contract field too thin to direct a scene', () => {
    const findings = contractIssues('dlg.test', {
      goal: 'Something',
      obstacle: 'The guard wants a name',
      turn: 'The guard names a price',
      stakes: 'The road east',
    })
    expect(findings).toContainEqual(
      expect.objectContaining({ level: 'warning', rule: 'thin-contract' }),
    )
  })
})

describe('prose:lint rejects broken prose', () => {
  it('rejects first person outside quotes', () => {
    const issues = lintProse(
      indexOf({ dialogues: [dialogue({ nodes: { open: { text: 'My hands are cold.', choices: [] } } })] }),
    )
    expect(messages(issues)).toContain('first person "My" in second-person narration')
  })

  it('rejects a modern word', () => {
    const issues = lintProse(
      indexOf({
        dialogues: [
          dialogue({ nodes: { open: { text: 'The harbor clock strikes nine.', choices: [] } } }),
        ],
      }),
    )
    expect(messages(issues)).toContain('modern word "clock" in period prose')
  })

  it('rejects an overlong beat', () => {
    const issues = lintProse(
      indexOf({
        dialogues: [
          dialogue({
            nodes: { open: { text: Array.from({ length: 141 }, () => 'word').join(' '), choices: [] } },
          }),
        ],
      }),
    )
    expect(messages(issues)).toContain('beat of 141 words is too long')
  })

  it('rejects a node that offers only questions', () => {
    const issues = lintProse(
      indexOf({
        dialogues: [
          dialogue({
            nodes: {
              open: {
                text: 'A clerk waits.',
                choices: [
                  { id: 'what', intent: 'probe', text: 'What is this?' },
                  { id: 'who', intent: 'probe', text: 'Who are you?' },
                ],
              },
            },
          }),
        ],
      }),
    )
    expect(messages(issues)).toContain('node "open" offers only questions')
  })

  it('rejects a sentence over the speaker ceiling', () => {
    const speaker = character({
      voice: {
        register: 'plain',
        address: 'you',
        tics: [],
        avoid: [],
        sampleLines: ['One.', 'Two.', 'Three.'],
        maxSentenceWords: 5,
      },
    } as unknown as Partial<CharacterDef>)
    const issues = lintProse(
      indexOf({
        characters: [speaker],
        dialogues: [
          dialogue({
            nodes: {
              open: {
                text: '"This sentence is much too long for the speaker."',
                choices: [],
              },
            },
          }),
        ],
      }),
    )
    expect(messages(issues)).toContain("sentence of 9 words exceeds Test's ceiling of 5")
    expect(issues.find((issue) => issue.message.includes('ceiling'))?.level).toBe('error')
  })

  it('rejects a voice tic that is never staged', () => {
    const speaker = character({
      voice: {
        register: 'plain',
        address: ['you'],
        tics: ['polishing a bicycle'],
        avoid: [],
        sampleLines: ['One.', 'Two.', 'Three.'],
        maxSentenceWords: 22,
      },
    } as unknown as Partial<CharacterDef>)
    const issues = lintProse(
      indexOf({
        characters: [speaker],
        dialogues: [
          dialogue({
            nodes: { open: { text: '"You are late."', choices: [] } },
          }),
        ],
      }),
    )
    expect(messages(issues)).toContain('tic "polishing a bicycle" never appears in Test\'s scenes')
  })

  it('rejects an address form that is never used', () => {
    const speaker = character({
      voice: {
        register: 'plain',
        address: ['thou'],
        tics: ['turning a reed'],
        avoid: [],
        sampleLines: ['One.', 'Two.', 'Three.'],
        maxSentenceWords: 22,
      },
    } as unknown as Partial<CharacterDef>)
    const issues = lintProse(
      indexOf({
        characters: [speaker],
        dialogues: [
          dialogue({
            nodes: { open: { text: 'He turns a reed. "You are late."', choices: [] } },
          }),
        ],
      }),
    )
    expect(messages(issues)).toContain('address form "thou" never appears in Test\'s speech')
  })

  it('rejects prose that states the mystery outright', () => {
    const issues = lintProse(
      indexOf({
        dialogues: [
          dialogue({ nodes: { open: { text: 'You are a god.', choices: [] } } }),
        ],
      }),
    )
    expect(messages(issues).some((message) => message.includes('mystery is stated outright'))).toBe(
      true,
    )
  })
})

describe('price:check rejects uncosted named prices', () => {
  it('rejects five shekels with no money movement', () => {
    const findings = checkPrices(
      indexOf({
        dialogues: [
          dialogue({
            nodes: {
              open: {
                text: 'The fee is five shekels.',
                choices: [{ id: 'pay', intent: 'bargain', text: 'Pay.' }],
              },
            },
          }),
        ],
      }),
      [],
    )
    expect(findings).toHaveLength(1)
    expect(findings[0]?.message).toBe('names five shekels but the node moves no money')
  })
})

describe('content:guard rejects a mechanics edit without an update', () => {
  it('reports a changed graph against its locked hash and reason', () => {
    const problems = guardProblems(
      { 'dlg.test': 'new-hash' },
      {
        version: 1,
        dialogues: {
          'dlg.test': { hash: 'old-hash', reason: 'original scene', updatedAt: '2026-01-01' },
        },
      },
    )
    expect(problems).toEqual(['dlg.test: mechanics changed since "original scene"'])
  })

  it('accepts the fingerprint of an unchanged graph', () => {
    const index = indexOf({ dialogues: [dialogue()] })
    const current = fingerprintAll(index)
    const problems = guardProblems(current, {
      version: 1,
      dialogues: {
        'dlg.test': { hash: current['dlg.test'] ?? '', reason: 'fixture', updatedAt: '2026-01-01' },
      },
    })
    expect(problems).toEqual([])
  })
})

describe('invariant:check rejects a broken authored invariant', () => {
  it('rejects the expected price when the choice moves nothing', () => {
    const failures = checkInvariants(
      indexOf({
        dialogues: [
          dialogue({
            nodes: {
              open: {
                text: 'The fee is five shekels.',
                choices: [{ id: 'pay', intent: 'bargain', text: 'Pay.' }],
              },
            },
          }),
        ],
      }),
      [
        {
          id: 'gate-tax',
          description: 'The gate tax is five.',
          dialogue: 'dlg.test',
          node: 'open',
          choice: 'pay',
          money: -5,
        },
      ],
    )
    expect(failures).toEqual([
      { id: 'gate-tax', message: 'expected money -5 at open:pay' },
    ])
  })
})

describe('factory audit rejects a missing ambient family', () => {
  it('names the missing day, night, travel and event families', () => {
    const index = {
      destinations: new Map([
        ['dest.test', { id: 'dest.test', cultures: ['culture.test'], encounters: [] }],
      ]),
      routes: new Map([['route.test', { id: 'route.test', encounters: [] }]]),
      ambient: new Map(),
    } as unknown as ContentIndex

    const audit = auditContent(index)
    const problems = audit.problems.join('\n')
    expect(problems).toContain('dest.test (culture.test) has 0 day observations; 4 required')
    expect(problems).toContain('dest.test (culture.test) has 0 night observations; 4 required')
    expect(problems).toContain('dest.test has 0 daytime events; 2 required')
    expect(problems).toContain('route.test has 0 travel observations; 6 required')
  })
})

describe('docs:check rejects missing and stale docs', () => {
  it('reports a missing required file, a missing generated table and a stale table', () => {
    const files = new Map<string, string>([
      ['docs/STATUS.md', 'M8b\n'],
      ['docs/TOOLING.md', ''],
      ['docs/design/cast-threads.md', 'old table'],
    ])
    const problems = checkDocs({
      required: ['docs/STATUS.md', 'docs/WORKLOG.md'],
      files,
      generated: new Map([
        ['docs/design/cast-threads.md', 'new table'],
        ['docs/design/facts.md', 'facts'],
      ]),
    })
    expect(problems).toContain('missing required file docs/WORKLOG.md')
    expect(problems).toContain('missing generated file docs/design/facts.md')
    expect(problems).toContain('docs/design/cast-threads.md is stale; run pnpm docs:sync')
    expect(problems).toContain('STATUS.md has no **Active task:** line')
    expect(problems).toContain('docs/TOOLING.md does not document model:check')
  })
})

describe('timeline:validate', () => {
  it('passes a region whose single phase opens the calendar', () => {
    const report = checkTimeline({
      phases: new Map([['phase.test', { id: 'phase.test', region: 'region.test', from: '1230-01-01' }]]),
    })

    expect(report.ok).toBe(true)
    expect(report.problems).toEqual([])
  })

  it('reports a gap between two phases of one region', () => {
    const report = checkTimeline({
      phases: new Map([
        ['phase.one', { id: 'phase.one', region: 'region.test', from: '1230-01-01', to: '1220-01-01' }],
        ['phase.two', { id: 'phase.two', region: 'region.test', from: '1200-01-01' }],
      ]),
    })

    expect(report.ok).toBe(false)
    expect(report.problems.join('\n')).toMatch(/phase gap/)
  })

  it('reports a season table that does not cover the year', () => {
    const report = checkTimeline({
      seasons: new Map([
        ['season.one', { id: 'season.one', calendar: 'cal.test', fromDay: 0, toDay: 99 }],
      ]),
    })

    expect(report.ok).toBe(false)
    expect(report.problems.join('\n')).toMatch(/last 265 days/)
  })
})

describe('event envelope lint', () => {
  function eventsIndex(events: Record<string, unknown>[]): ContentIndex {
    return {
      events: new Map(events.map((event) => [String(event.id), event])),
      destinations: new Map(),
      routes: new Map(),
      dialogues: new Map(),
    } as unknown as ContentIndex
  }

  const base = {
    id: 'evt.test.one',
    kind: 'local',
    scope: { destinations: ['dest.test'] },
    effects: { flag: 'seen' },
  }

  it('flags a follow-up that names no event', () => {
    const issues = findEventEnvelopeIssues(
      eventsIndex([{ ...base, followUps: [{ event: 'evt.ghost' }] }]),
    )
    expect(issues.map((issue) => issue.message).join('\n')).toMatch(/unknown event "evt.ghost"/)
  })

  it('flags an event that can do nothing', () => {
    const issues = findEventEnvelopeIssues(eventsIndex([{ ...base, effects: {} }]))
    expect(issues.map((issue) => issue.message).join('\n')).toMatch(/can do nothing/)
  })

  it('flags a world event carrying a destination scope', () => {
    const issues = findEventEnvelopeIssues(eventsIndex([{ ...base, kind: 'world' }]))
    expect(issues.map((issue) => issue.message).join('\n')).toMatch(/world event/)
  })

  it('warns about an event nothing references', () => {
    const issues = findEventEnvelopeIssues(eventsIndex([base]))
    expect(issues.some((issue) => issue.level === 'warning' && /no pool/.test(issue.message))).toBe(true)
  })
})

describe('canon data validation', () => {
  it('rejects a canon fact list that is not JSON', () => {
    const problems = checkCanonData(new Map([['canon/facts.json', '{ not json']]))
    expect(problems.join('\n')).toMatch(/not valid JSON/)
  })

  it('rejects a fact row without an id or a taughtBy list', () => {
    const problems = checkCanonData(
      new Map([['canon/facts.json', JSON.stringify({ facts: [{ id: '', taughtBy: [] }, { id: 'a.b' }] })]]),
    )
    expect(problems.join('\n')).toMatch(/fact 0 has no id/)
    expect(problems.join('\n')).toMatch(/fact "a\.b" has no taughtBy list/)
  })

  it('accepts the shipped canon fact list', () => {
    const text = readFileSync('docs/design/canon/facts.json', 'utf8')
    expect(checkCanonData(new Map([['canon/facts.json', text]]))).toEqual([])
  })
})
