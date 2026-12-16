/**
 * Copy and state checks for Act I scenes that automated prose gates did not catch.
 *
 * Ada's advice hub must ask what the bench needs, not about a morning she has not named.
 * Sibtu's standing counsel must disappear once her cloth promise is settled.
 */

import { describe, expect, it } from 'vitest'

import { createDslContent } from '@engine/content'
import { deriveScene } from '@engine/narrative'
import { createInitialState } from '@engine/state'
import { loadContentIndex } from '@store/content'

const index = loadContentIndex()
const content = createDslContent(index)

function sceneAt(dialogueId: string, node: string, flags: Record<string, boolean> = {}) {
  const state = createInitialState({
    seed: 'act-one-copy',
    location: 'dest.ugarit',
    money: 40,
    capacity: 20,
  })
  state.player.flags = { ...flags }
  state.narrative.pending = { kind: 'dialogue', dialogue: dialogueId, node }
  return deriveScene(state, index, content)
}

describe('Ada smithy counsel', () => {
  it('asks about the bench in both the counsel line and the hub question', () => {
    const dialogue = index.dialogues.get('dlg.cyprus.ada.smithy')
    expect(dialogue?.counsel?.ask).toContain('bench')
    const hub = dialogue?.nodes.advice?.choices.find((choice) => choice.id === 'counsel-bench')
    expect(hub?.text).toContain('bench')
    expect(hub?.text).toContain('morning')
    expect(hub?.text).not.toMatch(/morning you named/i)
    expect(dialogue?.counsel?.ask).not.toMatch(/morning you named/i)
  })
})

describe('Sibtu counsel after settlement', () => {
  it('hides the stale counsel line on both settled entry nodes', () => {
    for (const node of ['after-cloth', 'after-cloth-kept']) {
      const scene = sceneAt('dlg.ugarit.sibtu.ask', node, { 'sibtu.cloth-settled': true })
      expect(
        scene?.choices.map((choice) => choice.id),
        node,
      ).not.toContain('counsel')
      expect(
        scene?.choices.map((choice) => choice.text),
        node,
      ).not.toContain('Ask what she needs done, without making her say it twice.')
    }
  })

  it('still offers counsel before the cloth is settled', () => {
    const scene = sceneAt('dlg.ugarit.sibtu.ask', 'greet')
    expect(scene?.choices.map((choice) => choice.id)).toContain('counsel')
  })
})

describe('Act I copy and choice grounding', () => {
  it('keeps retired unclear phrases out of slice dialogue text', () => {
    const retired = [
      'the thing itself',
      'hill press',
      'morning you named',
      'one breath to decide',
      'way of carrying them',
      'way of keeping them',
      'hands are not',
      'in a different cloth',
      'bring the year back',
      'rope comes loose on its own',
      'none of it will help at the door',
      'the ingots have not learned',
      'the arithmetic is the whole',
      'not a compliment. It is a price',
      'the name will hold until the market closes',
      'like two fat beehives',
      'horses by the gate',
      'road through the gates',
      'count and the stroke are the same thing',
      'shared something',
      'longer than the wood would',
      'not the same quiet as before',
      'where the hinges are',
      'which is how you will know she needs it',
      'or the long one; the closing door',
      'He is early, and that is the difficulty',
      'the name is also the word for a lamp',
      'thing your body would do',
      'always going to be',
      'the stillness in it is not',
      'way of remembering what I did',
      'talking to himself',
      'the last line of the hymn is the old one',
      'the hymn is sung as it was written',
      'He takes the silver, and the patrol lets the boat go',
      'the man from the hill press',
      'the partner at the hill press',
      'Nobody in the room has been given a name to answer for',
      'He will not have a scene at the evening offering',
      'the tide comes in and the harbor master charges for the rescue',
      'the road is passable again, by coin or by work',
    ]
    const texts: string[] = []
    for (const dialogue of index.dialogues.values()) {
      for (const node of Object.values(dialogue.nodes)) {
        texts.push(node.text)
        for (const choice of node.choices) {
          texts.push(choice.text)
          if (choice.outcome) texts.push(choice.outcome)
        }
      }
    }
    for (const event of index.events.values()) {
      if (event.title) texts.push(event.title)
      if (event.description) texts.push(event.description)
    }
    const joined = texts.join('\n')
    for (const phrase of retired) {
      expect(joined.toLowerCase(), phrase).not.toContain(phrase.toLowerCase())
    }
  })

  it('grounds choices that depend on a seal or a prior patrol contact', () => {
    const toll = index.dialogues.get('dlg.road.toll')
    const sealChoice = toll?.nodes['harbor-seal']?.choices.find(
      (choice) => choice.id === 'show-the-harbor-seal',
    )
    expect(sealChoice?.conditions).toEqual({
      itemAtLeast: { item: 'good.palace-seal', quantity: 1 },
    })

    const warden = index.dialogues.get('dlg.road.patrol.river-warden')
    const nameChoice = warden?.nodes['river-warden']?.choices.find(
      (choice) => choice.id === 'name-the-wardens-man',
    )
    expect(nameChoice?.conditions).toBeTruthy()
    expect(JSON.stringify(nameChoice?.conditions)).toContain('patrol.answered')
    expect(JSON.stringify(nameChoice?.conditions)).toContain('patrol.bribed')
  })

  it('gives the sea-help refusal its own outcome instead of the rescue text', () => {
    const dialogue = index.dialogues.get('dlg.road.sea-help.boat-in-distress')
    const toss = dialogue?.nodes['boat-in-distress']?.choices.find(
      (choice) => choice.id === 'toss-them-a-rope-and-hold-your-course',
    )
    expect(toss?.next).toBe('after-passed')
    expect(dialogue?.nodes['after-passed']?.text).not.toMatch(/rescued/i)
    expect(dialogue?.nodes['after-passed']?.text).toMatch(/falls behind/i)
  })

  it('introduces named people and objects before a choice mentions them', () => {
    const abiram = index.dialogues.get('dlg.byblos.abiram.meet')
    expect(abiram?.nodes['yard']?.text).toMatch(/officer/i)
    expect(abiram?.nodes['offer']?.text).toMatch(/officer/i)

    const kadesh = index.dialogues.get('dlg.kadesh.ahat-milku')
    expect(kadesh?.nodes['greet']?.text).toMatch(/raft pilot/i)
    expect(kadesh?.nodes['close']?.text).toMatch(/porter/i)
    expect(kadesh?.nodes['close']?.text).toMatch(/postern/i)
    expect(kadesh?.nodes['close']?.text).toMatch(/Tiwata/i)

    const ferry = index.dialogues.get('dlg.carchemish.ferry-count.stop')
    expect(ferry?.nodes['stop']?.text).toMatch(/Kunda/)

    const tuwatta = index.dialogues.get('dlg.tarsus.tuwatta.yard')
    expect(tuwatta?.nodes['yard']?.text).toMatch(/seal sacks/i)
  })

  it('gives the three formerly title-only storylets a description', () => {
    for (const id of [
      'evt.cyprus.arrival-news',
      'evt.ugarit.contract-merchant-word',
      'evt.ugarit.market-rumour',
    ]) {
      const event = index.events.get(id)
      expect(event?.description?.trim(), id).toBeTruthy()
    }
  })
})
