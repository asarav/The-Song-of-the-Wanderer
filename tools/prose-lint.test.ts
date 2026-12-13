import { describe, expect, it } from 'vitest'

import type { ContentIndex } from '../src/engine/content'
import {
  britishSpelling,
  figurativeProblems,
  joinedSentences,
  lintProse,
  reportedSpeechProblems,
} from './prose-lint'

describe('quoted speech', () => {
  const pack = (text: string): Record<string, string> => ({
    'src/content/packs/slice/dialogues/byblos.json': JSON.stringify({
      nodes: { account: { text, choices: [] } },
    }),
  })

  it('fails a line that reports what a character said', () => {
    const problems = reportedSpeechProblems(
      pack('She tells you the second tally is the one the temple keeps for itself.'),
    )

    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain('slice/dialogues/byblos.json')
    expect(problems[0]).toContain('put them in quotes')
  })

  it('passes the same words once they are quoted', () => {
    expect(
      reportedSpeechProblems(
        pack('"The second tally is the one the temple keeps for itself," she says.'),
      ),
    ).toEqual([])
  })

  it('passes an act of speaking that gives no words', () => {
    for (const line of [
      'He asks for water.',
      'He says nothing, and after that he stops talking.',
      'She asks whose bag it is. The guard shrugs.',
      'He tells you, and the number is small.',
    ]) {
      expect(reportedSpeechProblems(pack(line))).toEqual([])
    }
  })

  it('passes a choice label, which is an action and not speech', () => {
    const files = {
      'src/content/packs/slice/dialogues/byblos.json': JSON.stringify({
        nodes: {
          account: {
            text: 'The broker waits.',
            choices: [{ text: 'Ask what the letter says that a reader cannot carry.' }],
          },
        },
      }),
    }
    expect(reportedSpeechProblems(files)).toEqual([])
  })
})

describe('plain prose', () => {
  it('passes a line that says what happened', () => {
    const files = {
      'src/content/packs/slice/dialogues/ugarit.json': '"text": "He counts the silver twice."',
    }
    expect(figurativeProblems(files)).toEqual([])
  })

  it('fails a comparison', () => {
    const files = {
      'src/content/packs/slice/dialogues/ugarit.json':
        '"text": "He mends a rope as if he were deciding whether to like you."',
    }
    const problems = figurativeProblems(files)

    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain('slice/dialogues/ugarit.json: a comparison (as if)')
  })

  it('fails a simile built on "the way a"', () => {
    const files = {
      'src/content/packs/slice/ambient/yard.json':
        '"text": "He names the sums the way a man names his children."',
    }
    expect(figurativeProblems(files)).toHaveLength(1)
  })

  it('passes the liking verb, which is not a comparison', () => {
    const files = {
      'src/content/packs/slice/dialogues/uba.json':
        '"text": "I like a man whose face does not change."',
    }
    expect(figurativeProblems(files)).toEqual([])
  })

  it('passes two sentences with a stop between them', () => {
    expect(
      joinedSentences('Water moves in the bay. A broom scrapes stone behind the wall.'),
    ).toBeNull()
    expect(joinedSentences('The jar has moved and the mat has not. She says nothing.')).toBeNull()
  })

  it('fails two sentences run together with no stop', () => {
    expect(joinedSentences('Water moves in the bay A broom scrapes stone behind the wall.')).toBe(
      'bay A broom',
    )
    expect(
      joinedSentences('She sets the weight down and waits He does not answer for a while.'),
    ).toBe('waits He does')
  })

  it('leaves a joined sentence alone inside quoted speech', () => {
    expect(joinedSentences('"A strange harbor A stranger still," she says.')).toBeNull()
  })

  it('fails the old British spelling of harbor', () => {
    expect(britishSpelling('The harbour is empty at this hour.')).toBe('harbour')
    expect(britishSpelling('The harbor is empty at this hour.')).toBeNull()
  })

  it('fails a destination intro, which no index view reaches', () => {
    const files = {
      'src/content/packs/slice/destinations/ugarit.json':
        '"intro": "The harbor is a smell, like a held breath."',
    }
    expect(figurativeProblems(files)[0]).toContain('slice/destinations/ugarit.json')
  })

  it('fails two passages that open with the same words', () => {
    const index = {
      dialogues: new Map([
        [
          'dlg.one',
          {
            id: 'dlg.one',
            nodes: {
              greet: {
                text: 'She sets the tally where the light falls. One.',
                choices: [],
              },
            },
          },
        ],
        [
          'dlg.two',
          {
            id: 'dlg.two',
            nodes: {
              greet: {
                text: 'She sets the tally where the wind takes it. Two.',
                choices: [],
              },
            },
          },
        ],
      ]),
      characters: new Map(),
      journal: new Map(),
      ambient: new Map(),
      phases: new Map(),
      observances: new Map(),
      astronomy: new Map(),
      seasons: new Map(),
    } as unknown as ContentIndex

    const issues = lintProse(index)
    expect(issues).toContainEqual(
      expect.objectContaining({
        level: 'error',
        message: '2 passages open with "she sets the tally where"',
      }),
    )
  })
})
