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
  it('hands the first arrival at Mycenae to the house, or to the road-end curtain', () => {
    const arrival = index.events.get('evt.mycena.arrival')
    const curtain = index.dialogues.get('dlg.act1.curtain')
    const house = index.events.get('evt.act1.door')
    const roadEnd = index.events.get('evt.mycena.road-end')

    // The arrival stages no scene of its own: it chooses between the household's door for
    // a traveller carrying the bag and the curtain for one who is not, so both paths end
    // the act and neither is orphaned (M9j-T03).
    expect(arrival?.scene).toBeUndefined()
    expect(arrival?.once).toBe(true)
    expect(arrival?.followUps?.map((followUp) => followUp.event).sort()).toEqual([
      'evt.act1.door',
      'evt.mycena.road-end',
    ])
    expect(house?.scene).toBe('dlg.act1.door')
    expect(roadEnd?.scene).toBe('dlg.act1.curtain')
    expect(curtain).toBeDefined()
    expect(curtain?.nodes['gate']).toBeDefined()
    expect(curtain?.nodes['kept']?.ending).toBe(true)
    expect(curtain?.nodes['going']?.ending).toBe(true)
  })

  it('reads the son\u2019s name at the gate and offers three answers', () => {
    const naming = index.dialogues.get('dlg.act1.naming')
    const event = index.events.get('evt.mycena.naming')
    const read = naming?.nodes['read']
    const answers = [
      ['i-am-he', 'main.act1.name-taken'],
      ['he-is-dead', 'main.act1.name-refused'],
      ['say-nothing', 'main.act1.name-silent'],
    ] as const

    expect(event?.scene).toBe('dlg.act1.naming')
    expect(event?.place).toBe('act.mycena.gate')
    expect(naming).toBeDefined()
    for (const [choiceId, flag] of answers) {
      const answer = read?.choices.find((choice) => choice.id === choiceId)
      expect(answer, choiceId).toBeDefined()
      expect(setsFlag(answer, flag), flag).toBe(true)
    }
  })

  it('keeps the shipped posture choices as two of the three answers', () => {
    const naming = index.dialogues.get('dlg.act1.naming')
    const after = naming?.nodes['after']
    const people = after?.choices.find((choice) => choice.id === 'name-what-you-carry')
    const road = after?.choices.find((choice) => choice.id === 'leave-the-names')

    expect(setsFlag(people, 'act1.curtain')).toBe(true)
    expect(setsFlag(people, 'act1.ending.people')).toBe(true)
    expect(setsFlag(road, 'act1.curtain')).toBe(true)
    expect(setsFlag(road, 'act1.ending.road')).toBe(true)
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

  it('gives every terminal curtain answer an outcome line, so the close is not generic', () => {
    const curtain = index.dialogues.get('dlg.act1.curtain')
    for (const nodeId of ['kept', 'going']) {
      const node = curtain?.nodes[nodeId]
      expect(node?.ending).toBe(true)
      for (const choice of node?.choices ?? []) {
        expect(choice.next, `${nodeId}/${choice.id} is terminal`).toBeNull()
        expect(choice.outcome?.trim(), `${nodeId}/${choice.id} has an outcome`).toBeTruthy()
      }
    }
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
  it('is not offered until the epilogue; the curtain only closes the act', () => {
    const gate = index.dialogues.get('dlg.act1.curtain')?.nodes['gate']
    const people = gate?.choices.find((choice) => choice.id === 'name-what-you-carry')
    const road = gate?.choices.find((choice) => choice.id === 'leave-the-names')
    const powerOf = (choice: { effects?: readonly unknown[] | undefined } | undefined) =>
      (choice?.effects ?? []).flatMap((effect) => {
        const value = (effect as { power?: { id?: string } }).power?.id
        return value ? [value] : []
      })
    // A power is offered by the epilogue, after Act V (ADR-0059). An effect here would
    // always be skipped, so the curtain must not carry one.
    expect(powerOf(people)).toEqual([])
    expect(powerOf(road)).toEqual([])
    expect(index.epiloguePowers.has('power.epilogue.remember-language')).toBe(true)
    expect(index.epiloguePowers.has('power.epilogue.hold-road')).toBe(true)
  })
})
