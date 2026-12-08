import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'

const index = loadContentIndex()

describe('Act I round-2 content fixes', () => {
  it('offers the inland road at Tiro’s second booked scene', () => {
    const node = index.dialogues.get('dlg.ugarit.tiro.passage')?.nodes['again-booked']
    expect(node?.choices.some((choice) => choice.next === 'inland')).toBe(true)
  })

  it('offers the temple errand again from Šaggar-abu’s credit scene', () => {
    const node = index.dialogues.get('dlg.emar.shaggar-abu.market')?.nodes['again-credit']
    expect(node?.choices.some((choice) => choice.next === 'errand')).toBe(true)
  })

  it('lets an inland destination open its roads from the place card', () => {
    for (const destinationId of ['dest.hattusa', 'dest.kadesh', 'dest.knossos', 'dest.mycena']) {
      const place = index.destinations
        .get(destinationId)
        ?.places.find((candidate) => (candidate.actions ?? []).includes('passage'))
      expect(place, destinationId).toBeDefined()
    }
  })

  it('gives the Argolid and Hittite roads local carriers', () => {
    expect(index.routes.get('route.pylos-mycenae')?.services?.[0]?.owner.id).toBe(
      'faction.aegean.palaces',
    )
    expect(index.routes.get('route.kadesh-hattusa')?.services?.[0]?.owner.id).toBe(
      'faction.hattusa.court',
    )
    expect(index.routes.get('route.hattusa-rhodes')?.services?.[0]?.owner.id).toBe(
      'faction.hattusa.court',
    )
  })

  it('does not assert unearned names or debts in the act curtain', () => {
    const dialogue = index.dialogues.get('dlg.act1.curtain')
    const gate = dialogue?.nodes['gate']?.text ?? ''
    const kept = dialogue?.nodes['kept']?.text ?? ''

    expect(gate).not.toContain("Ugarit's harbor")
    expect(gate).not.toContain('river court at Emar')
    expect(kept).not.toContain('harbor clerk')
    expect(kept).not.toContain('woman in Emar')
    expect(kept).not.toContain('copper share')
  })

  it('gives every remaining Act I landfall a journal entry and an authored arrival scene', () => {
    const arrivals = [
      {
        event: 'evt.byblos.arrival',
        journal: 'journal.slice.byblos-arrival',
      },
      {
        event: 'evt.rhodes.arrival',
        journal: 'journal.slice.rhodes-arrival',
        scene: 'dlg.rhodes.arrival',
      },
      {
        event: 'evt.knossos.arrival',
        journal: 'journal.slice.knossos-arrival',
        scene: 'dlg.knossos.arrival',
      },
      {
        event: 'evt.pylos.arrival',
        journal: 'journal.slice.pylos-arrival',
        scene: 'dlg.pylos.arrival',
      },
    ]

    for (const arrival of arrivals) {
      const event = index.events.get(arrival.event)
      expect(event, arrival.event).toBeDefined()
      expect(event?.effects).toContainEqual({ journal: { entry: arrival.journal } })
      expect(index.journal.has(arrival.journal), arrival.journal).toBe(true)
      if (arrival.scene) {
        expect(event?.scene, arrival.event).toBe(arrival.scene)
        expect(index.dialogues.has(arrival.scene), arrival.scene).toBe(true)
      }
    }
  })

  it('gives every cargo-road branch its own outcome and closes the rain question', () => {
    const cargo = index.dialogues.get('dlg.road.cargo')
    expect(cargo).toBeDefined()
    expect(Object.keys(cargo?.nodes ?? {})).toContain('shifted-load')
    expect(cargo?.nodes['after']).toBeUndefined()
    for (const nodeId of ['shifted-load', 'broken-axle', 'spilled-grain']) {
      expect(
        cargo?.nodes[nodeId]?.choices.every((choice) => choice.next !== 'after'),
        nodeId,
      ).toBe(true)
    }

    const water = index.dialogues.get('dlg.road.water')
    expect(water?.nodes['after']).toBeUndefined()
    const askRain = water?.nodes['dry-well']?.choices.find(
      (choice) => choice.id === 'water-well-ask-rain',
    )
    expect(askRain?.next).toBe('rain-answer')
    expect(water?.nodes['rain-answer']?.text).toContain('birds')
  })
})
