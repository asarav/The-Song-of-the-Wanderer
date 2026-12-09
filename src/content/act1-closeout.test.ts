import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'

const index = loadContentIndex()

function setsFlag(
  choice: { effects?: readonly unknown[] | undefined } | undefined,
  name: string,
): boolean {
  return (choice?.effects ?? []).some((effect) => {
    if (!effect || typeof effect !== 'object') return false
    return (effect as { flag?: unknown }).flag === name
  })
}

describe('Act I closeout content', () => {
  it('presents the Act I curtain on the first arrival at Mycenae', () => {
    const arrival = index.events.get('evt.mycena.arrival')
    const curtain = index.dialogues.get('dlg.act1.curtain')

    expect(arrival?.scene).toBe('dlg.act1.curtain')
    expect(arrival?.once).toBe(true)
    expect(curtain).toBeDefined()
    expect(curtain?.nodes['gate']).toBeDefined()
    expect(curtain?.nodes['kept']?.ending).toBe(true)
    expect(curtain?.nodes['going']?.ending).toBe(true)
  })

  it('records an authored act ending rather than a silent close', () => {
    const gate = index.dialogues.get('dlg.act1.curtain')?.nodes['gate']
    const people = gate?.choices.find((choice) => choice.id === 'name-what-you-carry')
    const road = gate?.choices.find((choice) => choice.id === 'leave-the-names')

    expect(people).toBeDefined()
    expect(road).toBeDefined()
    expect(setsFlag(people, 'act1.curtain')).toBe(true)
    expect(setsFlag(people, 'act1.ending.people')).toBe(true)
    expect(setsFlag(road, 'act1.curtain')).toBe(true)
    expect(setsFlag(road, 'act1.ending.road')).toBe(true)
    expect(people?.journal).toBe('journal.act1.curtain-people')
    expect(road?.journal).toBe('journal.act1.curtain-road')
    expect(index.journal.has('journal.act1.curtain-people')).toBe(true)
    expect(index.journal.has('journal.act1.curtain-road')).toBe(true)
  })

  it('makes the Emar refusal reachable from the opening choice', () => {
    const dialogue = index.dialogues.get('dlg.emar.temple-count')
    const open = dialogue?.nodes['open']
    const refusal = open?.choices.find((choice) => choice.id === 'stay-silent')

    expect(refusal).toBeDefined()
    expect(refusal?.text).toContain('palace copy')
    expect(setsFlag(refusal, 'emar.count-silent')).toBe(true)
    expect(refusal?.next).toBeNull()
    expect(dialogue?.situation?.exit).toMatchObject({ node: 'open', choice: 'stay-silent' })
  })

  it('removes the no-op step-back branch from the Emar court', () => {
    const dialogue = index.dialogues.get('dlg.emar.temple-count')

    expect(dialogue?.nodes['close']).toBeUndefined()
    const texts = Object.values(dialogue?.nodes ?? {}).flatMap((node) =>
      node.choices.map((choice) => choice.text),
    )
    expect(texts.some((text) => /step back/i.test(text))).toBe(false)
  })
})

describe('epilogue powers at the curtain', () => {
  it('grants exactly one authored power per ending', () => {
    const gate = index.dialogues.get('dlg.act1.curtain')?.nodes['gate']
    const people = gate?.choices.find((choice) => choice.id === 'name-what-you-carry')
    const road = gate?.choices.find((choice) => choice.id === 'leave-the-names')
    const powerOf = (choice: { effects?: readonly unknown[] | undefined } | undefined) =>
      (choice?.effects ?? []).flatMap((effect) => {
        const value = (effect as { power?: { id?: string } }).power?.id
        return value ? [value] : []
      })
    expect(powerOf(people)).toEqual(['power.epilogue.remember-language'])
    expect(powerOf(road)).toEqual(['power.epilogue.hold-road'])
    expect(index.epiloguePowers.has('power.epilogue.remember-language')).toBe(true)
    expect(index.epiloguePowers.has('power.epilogue.hold-road')).toBe(true)
  })
})
