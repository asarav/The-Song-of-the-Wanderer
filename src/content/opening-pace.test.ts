/**
 * The Ugarit opening reaches its first decision in five presses (M9q, 2026-12-14).
 *
 * The opening is one scene whose paragraphs paginate one per Continue press. It read as
 * nine presses before the first choice, which P4 and P5 both called a reading gate. The
 * beats are merged, not cut: the same story facts are all still in the text.
 */

import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'

const index = loadContentIndex()

function beatsOf(dialogueId: string): string[] {
  const dialogue = index.dialogues.get(dialogueId)
  if (!dialogue) throw new Error(`no dialogue ${dialogueId}`)
  const node = dialogue.nodes[dialogue.start]
  if (!node) throw new Error(`${dialogueId} has no start node`)
  return node.text
    .split('NEWLINE'.replace('NEWLINE', String.fromCharCode(10).repeat(2)))
    .map((beat) => beat.trim())
    .filter(Boolean)
}

describe('the Ugarit opening', () => {
  const beats = beatsOf('dlg.slice.opening')

  it('reaches the first decision in five presses or fewer', () => {
    expect(beats.length).toBeLessThanOrEqual(5)
  })

  it('keeps every fact the longer opening carried', () => {
    const text = beats.join(' ')
    for (const fact of [
      'two jars of oil',
      'Akkadian',
      'Ugaritic',
      'You are a trader',
      'Passage to Cyprus',
      'porter on the mole',
      'the tide comes in',
    ]) {
      expect(text, `the opening dropped "${fact}"`).toContain(fact)
    }
  })

  it('gives each beat its own plate', () => {
    const dialogue = index.dialogues.get('dlg.slice.opening')
    const node = dialogue?.nodes[dialogue.start]
    expect(node?.beatArt?.length ?? 0).toBe(beats.length)
  })
})
