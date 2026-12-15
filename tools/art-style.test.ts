import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { ART_SCENE_TYPES, REGION_PROFILES } from './art-regions'
import {
  COMPACT_STYLE_BLOCK,
  NEGATIVES,
  SCENE_PRESETS,
  STYLE_BLOCK,
  STYLE_VERSION,
  buildArtPrompt,
} from './art-style'

const assets = readFileSync('docs/ASSETS.md', 'utf8')

describe('the one art style', () => {
  it('keeps the §2.2 anchors in the locked block', () => {
    for (const anchor of [
      'Late Bronze Age historical illustration',
      'c. 1230 BCE',
      'textured brushwork',
      'warm local light',
      'deep mineral',
      'restrained saturation',
      'no sepia wash',
      'period materials',
      'painted plaster',
      'grounded human proportions',
      'Staging is historical epic',
      'painted staging, not a film still',
    ]) {
      expect(STYLE_BLOCK).toContain(anchor)
    }
  })

  it('keeps the document and the tool from drifting apart', () => {
    for (const anchor of [
      'textured brushwork',
      'deep mineral colour',
      'restrained saturation',
      'grounded human proportions',
      'no modern elements',
    ]) {
      expect(assets).toContain(anchor)
    }
    expect(assets).toContain('pnpm art:prompt')
  })

  it('records the style version', () => {
    expect(STYLE_VERSION).toBeGreaterThanOrEqual(2)
    expect(assets).toContain(`style v${STYLE_VERSION}`)
  })

  it('puts the style first and the exclusions last in every prompt', () => {
    const prompt = buildArtPrompt({
      subject: 'A temple doorkeeper',
      region: 'Byblos, Levantine coast, c. 1230 BCE',
      people: 'bald, long white beard, undyed knee-length tunic tied with a cord',
      extraNegatives: ['no belt ring'],
    })
    expect(prompt.startsWith(STYLE_BLOCK)).toBe(true)
    expect(prompt).toContain('Subject: A temple doorkeeper')
    expect(prompt).toContain('Place: Byblos, Levantine coast, c. 1230 BCE.')
    expect(prompt.trimEnd().endsWith('no belt ring.')).toBe(true)
  })

  it('directs every scene preset: framing, light, depth, life, palette, purpose', () => {
    for (const [name, preset] of Object.entries(SCENE_PRESETS)) {
      for (const field of ['conveys', 'framing', 'light', 'depth', 'life', 'palette'] as const) {
        expect(preset[field].length, `${name}.${field}`).toBeGreaterThan(20)
      }
      expect(preset.framing, `${name} framing`).toContain('camera')
      expect(preset.depth, `${name} depth`).toContain('foreground')
      expect(preset.depth, `${name} middle`).toContain('middle')
      expect(preset.palette, `${name} palette`).toMatch(
        /ochre|copper|madder|blue|green|white|warm|cold/i,
      )
      expect(preset.light, `${name} light`).toMatch(/light|sun|fire|lamp|sky/i)
    }
  })

  it('prints the direction in every scene prompt before the exclusions', () => {
    for (const name of Object.keys(SCENE_PRESETS) as (keyof typeof SCENE_PRESETS)[]) {
      const prompt = buildArtPrompt({ subject: 'a place', scene: name })
      for (const field of [
        'Composition:',
        'Light:',
        'Depth:',
        'Life:',
        'Palette:',
        'The picture is for',
      ]) {
        expect(prompt, `${name} ${field}`).toContain(field)
      }
      expect(prompt.indexOf('Composition:')).toBeLessThan(prompt.indexOf('Avoid:'))
    }
  })

  it('fits the generator limit in compact mode, direction intact', () => {
    for (const name of Object.keys(SCENE_PRESETS) as (keyof typeof SCENE_PRESETS)[]) {
      const prompt = buildArtPrompt({
        subject: 'The palace of Pylos above its bay in late afternoon',
        region: 'Pylos, Aegean, c. 1230 BCE',
        people:
          'Workers carrying sheaves up the road, a dog asleep in the shade, two round-hulled boats on the water',
        scene: name,
        compact: true,
      })
      expect(prompt.length, `${name} is ${prompt.length} chars`).toBeLessThanOrEqual(2000)
      for (const field of ['Composition:', 'Light:', 'Depth:', 'Life:', 'Palette:']) {
        expect(prompt, `${name} ${field}`).toContain(field)
      }
      expect(prompt).toContain('no classical columns')
    }
  })

  it('keeps the presets in the asset document', () => {
    for (const name of Object.keys(SCENE_PRESETS)) {
      expect(assets).toContain(name)
    }
    expect(assets).toContain('--preset')
  })

  it('keeps women opaque and never paints anatomy through cloth', () => {
    for (const rule of [
      'opaque and not sheer',
      'covers the breasts',
      'men may be bare-chested',
      'no visible nipples',
    ]) {
      expect(STYLE_BLOCK).toContain(rule)
    }
    for (const defect of [
      'sheer fabric',
      'visible nipples',
      'see-through clothing',
      'exposed female breasts',
    ]) {
      expect(NEGATIVES).toContain(defect)
      expect(buildArtPrompt({ subject: 'a wool factor' })).toContain(defect)
      expect(buildArtPrompt({ subject: 'a wool factor', compact: true })).toContain(defect)
    }
    for (const allowed of ['cleavage', 'low necklines', 'bare midriff']) {
      expect(NEGATIVES).not.toContain(allowed)
    }
    expect(STYLE_BLOCK).toContain('Moderate necklines')
  })

  it('gives every figure two arms, two legs and five fingers, and bans extra limbs', () => {
    for (const rule of [
      'exactly two arms and two legs',
      'five fingers',
      'no extra, missing or detached limbs',
    ]) {
      expect(STYLE_BLOCK).toContain(rule)
    }
    expect(COMPACT_STYLE_BLOCK).toContain('no extra limbs')
    for (const defect of ['extra limbs', 'extra arms', 'extra legs', 'extra fingers']) {
      expect(NEGATIVES).toContain(defect)
      expect(buildArtPrompt({ subject: 'a wool factor' })).toContain(defect)
      expect(buildArtPrompt({ subject: 'a wool factor', compact: true })).toContain(defect)
    }
  })

  it('names every real town with its city and date in the place contract', () => {
    for (const [city, region] of [
      ['Miletus', 'Miletus, Aegean coast, c. 1230 BCE'],
      ['Wilusa', 'Wilusa (Troy), the Troad, c. 1230 BCE'],
      ['Tarsus', 'Tarsus, the Cilician plain, c. 1230 BCE'],
      ['Aleppo', 'Aleppo (Halab), inland Syria, c. 1230 BCE'],
    ] as const) {
      const prompt = buildArtPrompt({ subject: 'The gate', region, compact: true })
      expect(prompt, city).toContain(`Place: ${region}.`)
      expect(prompt, city).toContain(city)
      expect(prompt, city).toContain('c. 1230 BCE')
    }
  })

  it('names every recurring defect in the exclusions', () => {
    for (const defect of [
      'buttons',
      'lettering',
      'signature',
      'tiled roofs',
      'lateen sails',
      'steel tools',
      'metal door hinges',
      'glass panes',
      'crenellations',
      'stirrups',
      'film still',
      'lens flare',
      'photographic realism',
    ]) {
      expect(NEGATIVES).toContain(defect)
      expect(buildArtPrompt({ subject: 'a jar' })).toContain(defect)
    }
  })

  it('carries the regional ground, foliage and materials into a prompt', () => {
    const cyprus = buildArtPrompt({
      subject: 'A landing below a low whitewashed house',
      region: 'Cyprus, c. 1230 BCE',
      type: 'day',
      compact: true,
    })
    expect(cyprus).toContain('red-brown soil')
    expect(cyprus).toContain('carob')
    expect(cyprus).toContain('open desert')

    const egypt = buildArtPrompt({
      subject: 'The river at first light',
      region: 'The Nile, Egypt, c. 1230 BCE',
      type: 'day',
      compact: true,
    })
    expect(egypt).toContain('date palm')
    expect(egypt).toContain('ochre desert')

    const aegean = buildArtPrompt({
      subject: 'A palace above its bay',
      region: 'Pylos, Aegean, c. 1230 BCE',
      type: 'day',
      compact: true,
    })
    expect(aegean).toContain('olive')
    expect(aegean).toContain('no sand desert')

    const portrait = buildArtPrompt({
      subject: 'A wool factor',
      region: 'Ugarit, Levantine coast, c. 1230 BCE',
      type: 'portrait',
      compact: true,
    })
    expect(portrait).toContain('No landscape background')
  })

  it('keeps every regional prompt generation-ready in compact form', () => {
    for (const profile of Object.values(REGION_PROFILES)) {
      for (const type of ART_SCENE_TYPES) {
        const prompt = buildArtPrompt({
          subject:
            'The palace gate at the hour when the shadow of the tower crosses the whole yard',
          regionKey: profile.key as keyof typeof REGION_PROFILES,
          type,
          scene: type === 'water' ? 'water' : type === 'interior' ? 'lived-in' : 'epic',
          compact: true,
        })
        expect(
          prompt.length,
          `${profile.key}.${type} is ${prompt.length} chars`,
        ).toBeLessThanOrEqual(2000)
      }
    }
  })

  it('keeps the story beat out of the image prompt', () => {
    const beat = 'A gate is a promise made to strangers.'
    const prompt = buildArtPrompt({
      subject: 'The palace gate at the hour when the shadow of the tower crosses the yard',
      regionKey: 'levant-coast',
      type: 'day',
      beat,
    })

    expect(prompt).not.toContain(beat)
    expect(prompt).not.toContain('Story beat')
  })

  it('uses the epic staging without turning the plate into a film still', () => {
    const prompt = buildArtPrompt({
      subject: 'The gate at the hour of the dust storm',
      regionKey: 'levant-coast',
      type: 'day',
      scene: 'epic',
    })
    for (const phrase of [
      'low or wide camera',
      'one hard directional source',
      'massed figures',
      'one intimate face',
    ]) {
      expect(prompt).toContain(phrase)
    }
    for (const name of ['Gladiator', 'The Odyssey', 'Spartacus', 'Ben-Hur']) {
      expect(prompt).not.toContain(name)
      expect(assets).toContain(name)
    }
    expect(prompt).toContain('not a film still')
    expect(prompt).toContain('no photographic realism')
  })
})
