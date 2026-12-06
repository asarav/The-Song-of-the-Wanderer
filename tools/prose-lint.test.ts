import { describe, expect, it } from 'vitest'

import { figurativeProblems } from './prose-lint'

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

  it('fails a destination intro, which no index view reaches', () => {
    const files = {
      'src/content/packs/slice/destinations/ugarit.json': '"intro": "The harbor is a smell, like a held breath."',
    }
    expect(figurativeProblems(files)[0]).toContain('slice/destinations/ugarit.json')
  })
})
