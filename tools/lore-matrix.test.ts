import { describe, expect, it } from 'vitest'

import { loadContent } from './simulate'
import { contentFiles, lessonDebt, loreProblems } from './lore-matrix'

describe('lore matrix', () => {
  it('wires every language, interpreter, institution, economy and knowledge lesson', async () => {
    const index = await loadContent()
    expect(loreProblems(index, contentFiles())).toEqual([])
  })

  it('names the unreachable lesson nodes as debt instead of hiding them', async () => {
    const index = await loadContent()
    const debt = lessonDebt(index, contentFiles())
    expect(debt).toHaveLength(8)
    expect(debt).not.toContain(
      'lang.ugaritic: node again-harbour in dlg.ugarit.amnit.meeting',
    )
  })
})
