import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import {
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
      for (const field of ['Composition:', 'Light:', 'Depth:', 'Life:', 'Palette:', 'The picture is for']) {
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
        people: 'Workers carrying sheaves up the road, a dog asleep in the shade, two round-hulled boats on the water',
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
    for (const rule of ['opaque and not sheer', 'covers the breasts', 'men may be bare-chested', 'no visible nipples']) {
      expect(STYLE_BLOCK).toContain(rule)
    }
    for (const defect of ['sheer fabric', 'visible nipples', 'see-through clothing', 'exposed female breasts']) {
      expect(NEGATIVES).toContain(defect)
      expect(buildArtPrompt({ subject: 'a wool factor' })).toContain(defect)
      expect(buildArtPrompt({ subject: 'a wool factor', compact: true })).toContain(defect)
    }
    for (const allowed of ['cleavage', 'low necklines', 'bare midriff']) {
      expect(NEGATIVES).not.toContain(allowed)
    }
    expect(STYLE_BLOCK).toContain('Moderate necklines')
  })

  it('names every recurring defect in the exclusions', () => {
    for (const defect of ['buttons', 'lettering', 'signature', 'tiled roofs', 'lateen sails', 'steel tools']) {
      expect(NEGATIVES).toContain(defect)
      expect(buildArtPrompt({ subject: 'a jar' })).toContain(defect)
    }
  })
})
