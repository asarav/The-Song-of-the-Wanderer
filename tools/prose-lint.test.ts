import { describe, expect, it } from 'vitest'

import type { ContentIndex } from '../src/engine/content'
import { britishSpelling, figurativeProblems, lintProse } from './prose-lint'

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
