import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'

import { ART } from '../ui/art'
import { splitBeats } from '../ui/story'

/**
 * The M9-T08b playtest findings, pinned per finding.
 *
 * A finding that is fixed in content must fail this suite if the fix is undone. A
 * finding whose answer is a picture's appearance is human-only: the test only proves
 * that the plate is named in the review contract (or the bounded legacy backlog), never
 * that the picture itself reads correctly.
 */

const index = loadContentIndex()

function setsFlag(
  choice: { effects?: readonly unknown[] | undefined } | undefined,
  name: string,
): boolean {
  return (choice?.effects ?? []).some((effect) => {
    const flag = (effect as { flag?: unknown }).flag
    if (typeof flag !== 'object' || flag === null) return false
    const entry = flag as { name?: string; value?: boolean }
    return entry.name === name && entry.value === true
  })
}

describe('M9-T08b playtest content', () => {
  it('makes the Ugarit hinge name the stakes between the two powers', () => {
    const shore = index.dialogues.get('dlg.slice.opening')?.nodes['shore']?.text ?? ''

    expect(shore).toContain('Hittite')
    expect(shore).toContain('Egypt')
    expect(shore).toContain('cargo')
    expect(shore).not.toContain('joint a door turns on')
  })

  it('keeps the two kings apart in Emar’s intro and dossier', () => {
    const emar = index.destinations.get('dest.emar')
    const intro = emar?.intro ?? ''

    expect(intro).toContain('king of Carchemish')
    expect(intro).toContain('a king of its own')
    expect(intro).not.toContain('Hittite king is far away at Carchemish')

    const dossier = readFileSync('docs/design/dossiers/emar.md', 'utf8')
    expect(dossier).toContain('the king of Carchemish, the Hittite viceroy')
    expect(dossier).toContain("He is not Emar's king")
  })

  it('gives Emar its own road, gate and hero pictures, one per intro beat', () => {
    const emar = index.destinations.get('dest.emar')
    const plates = emar?.beatArt ?? []

    expect(emar?.art).toBe('art.emar.hero')
    expect(plates.length).toBe(splitBeats(emar?.intro ?? '').length)
    for (const plate of plates) {
      expect(plate.startsWith('art.emar.')).toBe(true)
    }
    expect(plates).not.toContain('art.land.levant')
    expect(plates).not.toContain('art.prologue.gate')
    expect(ART['art.emar.hero']?.alt).toContain('road')
    expect(ART['art.emar.hero']?.alt).toContain('walled')
    expect(ART['art.emar.road']?.alt).toContain('caravan road below Emar')
    expect(ART['art.emar.gate']?.alt).toContain('gate of Emar')
  })

  it('gives Emar a real cast and a generated road deck', () => {
    const emar = index.destinations.get('dest.emar')
    const road = index.routes.get('route.ugarit-emar')

    expect(emar?.cast.length).toBeGreaterThanOrEqual(2)
    expect((road?.waypoints ?? []).length).toBeGreaterThanOrEqual(1)
    // The road carries a deck of authored archetypes, not a fixed stop on every
    // waypoint: the crossing draws one or two of these per leg.
    expect(road?.encounters.length).toBeGreaterThanOrEqual(12)
    for (const waypoint of road?.waypoints ?? []) {
      expect(waypoint.event).toBeUndefined()
    }
  })

  it('never opens Kinyras on the repeat line before the first meeting', () => {
    const kinyras = index.dialogues.get('dlg.cyprus.kinyras.meeting')

    expect(kinyras?.start).toBe('greet')
    expect(kinyras?.nodes['greet']?.text).not.toContain('You again')

    const repeats = (kinyras?.entries ?? []).filter((entry) => entry.node === 'again')
    expect(repeats.length).toBeGreaterThan(0)
    for (const entry of repeats) {
      // The dialogue-memory table proves first visit still opens `greet`; this pins the
      // rule that every path to the repeat node is conditioned.
      expect(entry.when).toBeDefined()
    }
  })

  it('gates “Any word of Sibtu?” on not having met her', () => {
    const choices = [...index.dialogues.values()].flatMap((dialogue) =>
      Object.values(dialogue.nodes).flatMap((node) => node.choices),
    )
    const sibtu = choices.find((choice) => choice.text === 'Any word of Sibtu?')

    expect(sibtu).toBeDefined()
    expect(sibtu?.conditions).toBeDefined()
  })

  it('stages the name in the hymn at the temple, not where the player stands', () => {
    const mystery = index.events.get('evt.ugarit.mystery')

    expect(mystery?.place).toBe('act.ugarit.temple')
  })

  it('lets Hannu’s after-answered scene actually hand over the tablet', () => {
    const hannu = index.dialogues.get('dlg.ugarit.hannu.gate')
    const after = hannu?.nodes['after-answered']
    const tablet = after?.choices.find((choice) => choice.id === 'give-him-the-tablet')

    expect(tablet).toBeDefined()
    expect(tablet?.conditions).toBeDefined()
    expect(tablet?.next).toBe('tablet-handed')
    expect(hannu?.nodes['tablet-handed']).toBeDefined()
  })

  it('settles Ilu-habdu’s wage in his own scene, on the named Cyprus crossing', () => {
    const ilu = index.dialogues.get('dlg.ugarit.ilu-habdu')

    for (const node of ['rail-wage', 'advice-wage']) {
      expect(ilu?.nodes[node]?.text).toContain('Cyprus crossing')
    }
    const settle = ilu?.nodes['settle']
    expect(settle).toBeDefined()
    for (const choice of ['guide-wage-paid', 'guide-favor-kept'] as const) {
      const paid = settle?.choices.find((entry) => entry.id === choice)
      expect(setsFlag(paid, 'guide.wage-settled'), `settle/${choice}`).toBe(true)
    }
  })

  it('opens a return beat after the crossing and sends it back to the rail', () => {
    const ilu = index.dialogues.get('dlg.ugarit.ilu-habdu')
    const entry = (ilu?.entries ?? []).find((row) => row.node === 'after-crossing')
    const after = ilu?.nodes['after-crossing']

    expect(entry?.when).toEqual({ flag: 'guide.wage-settled' })
    expect(after?.choices.some((choice) => choice.next === 'rail')).toBe(true)
    expect(after?.choices.some((choice) => choice.next === null)).toBe(true)
    expect(after?.text).toContain('Cyprus crossing')
  })

  it('describes Dur-Kurigalzu as a ziggurat new in its own year', () => {
    const alt = ART['art.world.dur-kurigalzu']?.alt ?? ''

    expect(alt).toContain('squat')
    expect(alt).toContain('battered')
    expect(alt).toContain('fresh pale lime plaster')
    expect(alt).toContain('blue-glazed brick')
    expect(alt).toContain('gilded capstone')
    expect(alt).not.toContain('eroded')
  })

  it('describes Mohenjo-daro at city scale, not as one courtyard', () => {
    const alt = ART['art.world.mohenjo-daro']?.alt ?? ''

    expect(alt).toContain('city scale')
    expect(alt).toContain('citadel')
    expect(alt).toContain('Great Bath')
  })

  it('describes Ugarit’s palace gate with its open doorway, guard, tablet and wall', () => {
    const alt = ART['art.ugarit.palace-gate']?.alt ?? ''

    expect(alt).toContain('plain opening')
    expect(alt).toContain('guard')
    expect(alt).toContain('clay tablet')
    expect(alt).toContain('mudbrick wall')
  })

  it('records the picture findings as review work, never as code', () => {
    // The appearance of a plate is a visual judgement, by a person or an authorised
    // agent (ADR-0050). This test only proves that every plate named by the playtest
    // has an explicit contract record: a review with a verdict and its residuals, or one
    // named legacy plate with a reason.
    const catalog = JSON.parse(readFileSync('content/art-reviews.json', 'utf8')) as {
      reviews: Record<
        string,
        { verdict?: string; residuals?: unknown[]; reviewedAgainst?: unknown[] }
      >
      backlog: { plate: string; backlogReason: string }[]
    }

    for (const plate of [
      'art.world.dur-kurigalzu',
      'art.world.mohenjo-daro',
      'art.ugarit.palace-gate',
      'art.emar.road',
      'art.emar.gate',
      'art.emar.hero',
      'art.emar.day',
      'art.emar.temple',
      'art.emar.market',
      'art.emar.elders-court',
    ]) {
      const review = catalog.reviews[plate]
      const backlog = catalog.backlog.find((entry) => entry.plate === plate)
      expect(review ?? backlog, plate).toBeDefined()
      if (review) {
        expect(review.verdict, plate).toBeDefined()
        expect(review.residuals, plate).toBeDefined()
      }
      if (!review && backlog) {
        expect(backlog.backlogReason.length, plate).toBeGreaterThan(20)
      }
    }
  })
})
