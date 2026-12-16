import { describe, expect, it } from 'vitest'

import { audit, auditDialogue, type ClarityBeat, type ClarityChoice } from './clarity-audit'

function choice(id: string, text: string, overrides: Partial<ClarityChoice> = {}): ClarityChoice {
  return { id, text, next: null, exitDeclared: true, ...overrides }
}

function nodes(entries: [string, ClarityBeat][]): Map<string, ClarityBeat> {
  return new Map(entries)
}

describe('clarity:audit content guards', () => {
  it('rejects known vague and retired labels', () => {
    const findings = auditDialogue(
      'dlg.test',
      nodes([
        [
          'beat',
          {
            text: 'Amnit waits.',
            choices: [
              choice('close', 'The moment closes'),
              choice('choose', 'Choose what you came for.'),
              choice('remember', 'Remember the road.'),
              choice('lot', 'Ask about the winter lot.'),
            ],
          },
        ],
      ]),
    )
    const vague = findings.filter((finding) => finding.rule === 'vague-label')
    expect(vague).toHaveLength(4)
    expect(vague.every((finding) => finding.severity === 'error')).toBe(true)
  })

  it('rejects retired phrases in beats, choices and outcomes', () => {
    const findings = auditDialogue(
      'dlg.test',
      nodes([
        [
          'beat',
          {
            text: 'The moment closes over the harbor.',
            choices: [
              choice('one', 'Go home.', { outcome: 'The winter lot is done.' }),
              choice('two', 'Ask about the winter lot.'),
            ],
          },
        ],
      ]),
    )
    expect(findings.filter((finding) => finding.rule === 'retired-copy')).toHaveLength(3)
  })

  it('rejects a choice with no declared exit, a dangling node exit and a dangling dialogue exit', () => {
    const missing = auditDialogue(
      'dlg.test',
      nodes([
        [
          'beat',
          {
            text: 'Amnit waits.',
            choices: [
              { id: 'missing', text: 'Thank her and go.', exitDeclared: false },
              choice('dangling', 'Ask about the tally.', { next: 'elsewhere' }),
            ],
          },
        ],
      ]),
    )
    expect(missing.some((finding) => finding.rule === 'missing-exit')).toBe(true)
    expect(missing.some((finding) => finding.rule === 'dangling-exit')).toBe(true)

    const graph = audit({
      dialogues: new Map([
        [
          'dlg.test',
          nodes([
            [
              'beat',
              {
                text: 'Amnit waits.',
                choices: [
                  {
                    id: 'next',
                    text: 'Find Amnit at the market scale.',
                    nextDialogue: 'dlg.missing',
                    exitDeclared: true,
                  },
                ],
              },
            ],
          ]),
        ],
      ]),
      names: [],
      allowlist: [],
    })
    expect(graph.findings.some((finding) => finding.rule === 'dangling-dialogue')).toBe(true)
  })

  it('requires a choice term to be introduced in the beat or an earlier beat', () => {
    const before = auditDialogue(
      'dlg.test',
      nodes([
        [
          'beat',
          {
            text: 'She waits at the scale.',
            choices: [choice('ask', 'Ask about the winter grain share.')],
          },
        ],
      ]),
    )
    expect(before.some((finding) => finding.rule === 'introduced-term')).toBe(true)

    const sameBeat = auditDialogue(
      'dlg.test',
      nodes([
        [
          'beat',
          {
            text: 'A board beside the scale lists the winter grain share.',
            choices: [choice('ask', 'Ask about the winter grain share.')],
          },
        ],
      ]),
    )
    expect(sameBeat.some((finding) => finding.rule === 'introduced-term')).toBe(false)

    const earlierBeat = auditDialogue(
      'dlg.test',
      nodes([
        [
          'intro',
          {
            text: 'A board beside the scale lists the winter grain share.',
            choices: [choice('go', 'Step closer to the scale.', { next: 'beat' })],
          },
        ],
        [
          'beat',
          {
            text: 'Amnit waits for your answer.',
            choices: [choice('ask', 'Ask about the winter grain share.')],
          },
        ],
      ]),
    )
    expect(earlierBeat.some((finding) => finding.rule === 'introduced-term')).toBe(false)
  })
})
