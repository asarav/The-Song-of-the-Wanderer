/**
 * Character art consistency guard for Act I recurring speakers.
 *
 * Sibtu is a mid-thirties woman weaver. The replacement `sibtu-need-loom` plate shows her
 * but carries named residuals (modern button placket, jointed frame loom) and stays
 * unrouted on her beats while it stands.
 */

import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { loadContentIndex } from '@store/content'

const index = loadContentIndex()
const reviews = JSON.parse(
  readFileSync(new URL('../../content/art-reviews.json', import.meta.url), 'utf8'),
) as { reviews: Record<string, { verdict: string; residuals?: string[] }> }

describe('Act I character art consistency', () => {
  it('keeps Sibtu a mid-thirties woman in her canonical character record', () => {
    const sibtu = JSON.parse(
      readFileSync(
        new URL('../content/packs/slice/characters/sibtu.json', import.meta.url),
        'utf8',
      ),
    ) as { appearance?: string }
    expect(sibtu.appearance?.toLowerCase()).toContain('mid-thirties')
  })

  it('marks the replacement loom plate residual and does not route it on Sibtu beats', () => {
    const plate = reviews.reviews['art.ugarit.sibtu-need-loom']
    expect(plate?.verdict).toBe('residual')
    expect((plate?.residuals ?? []).join(' ').toLowerCase()).toContain('button placket')

    const dialogue = index.dialogues.get('dlg.ugarit.sibtu.ask')
    expect(dialogue).toBeDefined()
    for (const [nodeId, node] of Object.entries(dialogue?.nodes ?? {})) {
      const art = node.beatArt ?? []
      expect(art, `${nodeId} still routes the rejected plate`).not.toContain(
        'art.ugarit.sibtu-need-loom',
      )
    }
    expect(dialogue?.nodes.need?.beatArt).toEqual(
      expect.arrayContaining(['art.ugarit.cloth-table', 'art.ugarit.sibtu-need-warp']),
    )
    expect(dialogue?.nodes['need-now']?.beatArt).toEqual(
      expect.arrayContaining(['art.ugarit.cloth-table', 'art.ugarit.cloth-tied']),
    )
  })

  it('marks the older portrait residual rather than passing it silently', () => {
    expect(reviews.reviews['art.ugarit.sibtu']?.verdict).toBe('residual')
  })
})
