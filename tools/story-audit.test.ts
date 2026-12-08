import { describe, expect, it } from 'vitest'

import {
  artOwnershipProblems,
  auditStory,
  budgetProblems,
  codexProblems,
  contractProblems,
  coverageProblems,
  dialogueProblems,
  duplicateProblems,
  fillerProblems,
  journalProblems,
  promiseProblems,
  type StoryDoc,
} from './story-audit'

const doc = (path: string, body: Record<string, unknown>): StoryDoc => ({
  path: `src/content/packs/slice/${path}`,
  doc: { pack: 'pack.slice', contentVersion: 1, ...body },
})

describe('story audit', () => {
  it('fails template markers and stock outcome tails', () => {
    const docs = [
      doc('dialogues/harbor.json', {
        id: 'dlg.test',
        nodes: { start: { text: 'Welcome, {{name}}.', choices: [{ text: 'Go.', next: null }] } },
      }),
      doc('dialogues/gate.json', {
        id: 'dlg.gate',
        nodes: {
          start: {
            text: 'The gate opens.',
            choices: [
              { text: 'Enter.', next: null, outcome: 'It goes into the journal.' },
              { text: 'Pay.', next: null, outcome: 'It costs you 3 shekels.' },
            ],
          },
        },
      }),
    ]
    const problems = fillerProblems(docs)
    expect(problems.some((problem) => problem.includes('template marker'))).toBe(true)
    expect(problems.some((problem) => problem.includes('stock outcome tail'))).toBe(true)
    expect(problems.some((problem) => problem.includes('stock cost line'))).toBe(true)
  })

  it('fails the old spelling of harbor but not the new one', () => {
    const bad = doc('ambient/harbor.json', { id: 'ambient.bad', text: 'The harbour is empty.' })
    const good = doc('ambient/harbor.json', { id: 'ambient.good', text: 'The harbor is empty.' })
    expect(fillerProblems([bad])[0]).toContain('British spelling')
    expect(fillerProblems([good])).toEqual([])
  })

  it('fails the same long beat in two entities', () => {
    const line =
      'The woman at the scale does not look up, and the weight in her hand does not move while she waits for you to say why you have come.'
    const docs = [
      doc('dialogues/a.json', { id: 'dlg.a', text: line }),
      doc('dialogues/b.json', { id: 'dlg.b', text: line }),
    ]
    expect(duplicateProblems(docs)[0]).toContain('dlg.a and dlg.b')
  })

  it('fails a node no start, entry or choice reaches, and an arrow to nowhere', () => {
    const docs = [
      doc('dialogues/test.json', {
        id: 'dlg.test',
        start: 'start',
        nodes: {
          start: { text: 'A.', choices: [{ id: 'go', text: 'Go.', next: 'missing' }] },
          orphan: { text: 'B.', choices: [] },
        },
      }),
    ]
    const problems = dialogueProblems(docs)
    expect(problems.some((problem) => problem.includes('missing node "missing"'))).toBe(true)
    expect(problems.some((problem) => problem.includes('orphan'))).toBe(true)
    expect(problems.some((problem) => problem.includes('dead end'))).toBe(true)
  })

  it('treats an event sceneNode and a counsel node as ways in', () => {
    const docs = [
      doc('dialogues/test.json', {
        id: 'dlg.test',
        start: 'start',
        counsel: { node: 'advice', ask: 'What do you need?' },
        nodes: {
          start: { text: 'A.', choices: [{ id: 'go', text: 'Go.', next: null }] },
          advice: { text: 'B.', choices: [{ id: 'out', text: 'Out.', next: null }] },
          anchorage: { text: 'C.', choices: [{ id: 'stay', text: 'Stay.', next: null }] },
        },
      }),
      doc('events/anchorage.json', {
        id: 'evt.test',
        scene: 'dlg.test',
        sceneNode: 'anchorage',
      }),
    ]
    expect(dialogueProblems(docs)).toEqual([])
  })

  it('fails a journal entry nothing writes and passes one a scene writes', () => {
    const journal = doc('journal/quiet.json', { id: 'journal.test.quiet', text: 'A quiet night.' })
    expect(journalProblems([journal])[0]).toContain('can never show it')
    const written = doc('dialogues/test.json', {
      id: 'dlg.test',
      nodes: {
        start: {
          text: 'A.',
          choices: [
            { text: 'Rest.', next: null, effects: [{ journal: { entry: 'journal.test.quiet' } }] },
          ],
        },
      },
    })
    expect(journalProblems([journal, written])).toEqual([])
  })

  it('fails a codex shown before it is learned, and one whose fact is never taught', () => {
    const place = doc('codex/place.json', { id: 'codex.place', category: 'place', text: 'A city.' })
    expect(codexProblems([place])[0]).toContain('shown before the player learns it')

    const fact = doc('facts/control.json', { id: 'fact.place.control', subject: 'dest.place' })
    const gated = doc('codex/place.json', {
      id: 'codex.place',
      category: 'place',
      text: 'A city.',
      unlockedBy: { knowsFact: 'fact.place.control' },
    })
    expect(codexProblems([gated, fact])[0]).toContain('no scene teaches')

    const taught = doc('dialogues/gate.json', {
      id: 'dlg.gate',
      nodes: {
        start: {
          text: 'A.',
          choices: [
            {
              text: 'Look.',
              next: null,
              effects: [
                { knowledge: { fact: 'fact.place.control', source: 'told', reliability: 0.8 } },
              ],
            },
          ],
        },
      },
    })
    expect(codexProblems([gated, fact, taught])).toEqual([])
  })

  it('fails an Act I contract no scene offers', () => {
    const issuer = doc('characters/amnit.json', {
      id: 'char.ugarit.amnit',
      name: 'Amnit',
      dialogue: 'dlg.amnit',
    })
    const faction = doc('factions/merchants.json', {
      id: 'faction.ugarit.merchants',
      name: 'The house',
    })
    const contract = doc('contracts/escort.json', {
      id: 'contract.ugarit.escort',
      issuer: { kind: 'character', id: 'char.ugarit.amnit' },
      kind: 'escort',
      summary: 'See a woman safely to the island and bring back her mark.',
      goal: { character: 'char.ugarit.amnit', destination: 'dest.cyprus' },
      terms: [{ reward: 10, deadlineDays: 8 }],
    })
    const problems = contractProblems([issuer, faction, contract])
    expect(problems).toContain('contract.ugarit.escort: no scene offers this Act I errand')
    expect(problems).toContain(
      'contract.ugarit.escort: no scene lets the player complete this Act I errand',
    )
  })

  it('fails a promise with no authored settlement or break', () => {
    const promise = doc('dialogues/gate.json', {
      id: 'dlg.gate',
      nodes: {
        start: {
          text: 'A.',
          choices: [
            {
              text: 'Promise.',
              next: null,
              effects: [{ promise: { id: 'promise.test', character: 'char.test' } }],
            },
          ],
        },
      },
    })
    const settled = doc('dialogues/return.json', {
      id: 'dlg.return',
      nodes: {
        start: {
          text: 'B.',
          choices: [
            {
              text: 'Settle.',
              next: null,
              effects: [{ settlePromise: { id: 'promise.test' } }],
            },
          ],
        },
      },
    })
    expect(promiseProblems([promise])[0]).toContain('no authored settlement or break')
    expect(promiseProblems([promise, settled])).toEqual([])
  })

  it('fails arc art owned by another destination', () => {
    const speaker = doc('characters/hannu.json', {
      id: 'char.ugarit.hannu',
      home: 'dest.ugarit',
    })
    const arc = doc('dialogues/ugarit-hannu-arc.json', {
      id: 'dlg.ugarit.hannu.arc',
      speaker: 'char.ugarit.hannu',
      beatArt: ['art.cyprus.inn'],
      nodes: { start: { text: 'A.', choices: [] } },
    })
    expect(artOwnershipProblems([speaker, arc])[0]).toContain('is not owned by dest.ugarit')
  })

  it('fails a scene over the word budget and a choice label over its budget', () => {
    const destination = doc('destinations/place.json', {
      id: 'dest.place',
      intro: Array.from({ length: 1201 }, () => 'word').join(' '),
      cast: [],
    })
    const dialogue = doc('dialogues/long.json', {
      id: 'dlg.long',
      nodes: {
        start: {
          text: 'A.',
          choices: [{ text: 'x'.repeat(81), next: null }],
        },
      },
    })
    const problems = budgetProblems([destination, dialogue])
    expect(problems.some((problem) => problem.includes('scene words'))).toBe(true)
    expect(problems.some((problem) => problem.includes('choice label'))).toBe(true)
  })

  it('fails an Act I place with no person, arc, errand, journal, codex, rumor, ambient or event', () => {
    const docs = [
      doc('destinations/ugarit.json', { id: 'dest.ugarit', cast: [] }),
      doc('destinations/cyprus.json', { id: 'dest.cyprus', cast: [] }),
      doc('destinations/emar.json', { id: 'dest.emar', cast: [] }),
    ]
    const problems = coverageProblems(docs)
    expect(problems).toContain('dest.ugarit: fewer than three people to carry a place')
    expect(problems).toContain('dest.ugarit: no arc is carried by anyone here')
    expect(problems).toContain('dest.ugarit: has no place codex entry')
    expect(problems).toContain('the opening dialogue does not exist')
  })

  it('summarises the authored counts', () => {
    const report = auditStory([
      doc('destinations/ugarit.json', { id: 'dest.ugarit', cast: [] }),
      doc('destinations/cyprus.json', { id: 'dest.cyprus', cast: [] }),
      doc('destinations/emar.json', { id: 'dest.emar', cast: [] }),
    ])
    expect(report.counts.places).toBe(3)
    expect(report.problems.length).toBeGreaterThan(0)
  })
})
