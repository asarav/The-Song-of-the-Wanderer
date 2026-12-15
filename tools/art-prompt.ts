/**
 * Print the prompt for one plate, built from the locked style block and the regional
 * ground/foliage/materials contract.
 *
 * Usage:
 *   pnpm art:prompt --subject "A cedar quay from the water" --region "Byblos, Levantine coast, c. 1230 BCE" --type water
 *   pnpm art:prompt --subject "The temple doorkeeper" --people "bald, long white beard, undyed knee-length tunic tied with a cord" --extra "no belt ring"
 *   pnpm art:prompt --preset sacred --subject "The cella at first light" --region "Byblos, c. 1230 BCE" --type interior
 *   pnpm art:prompt --subject "The landing" --region-key cyprus --type water --beat "The sea gives back one body and takes another" --compact
 */

import { ART_SCENE_TYPES, REGION_PROFILES, type ArtSceneType } from './art-regions'
import { SCENE_PRESETS, STYLE_VERSION, buildArtPrompt } from './art-style'

const PRESETS = Object.keys(SCENE_PRESETS) as (keyof typeof SCENE_PRESETS)[]

function value(flag: string): string | undefined {
  const index = process.argv.indexOf(flag)
  if (index < 0) return undefined
  return process.argv[index + 1]
}

function main(): void {
  const subject = value('--subject')
  const preset = value('--preset')
  const regionKey = value('--region-key')
  const type = value('--type')
  const beat = value('--beat')
  if (!subject) {
    process.stderr.write(
      'usage: pnpm art:prompt --subject "..." [--region "City, region, c. 1230 BCE"] [--region-key ' +
        Object.keys(REGION_PROFILES).join('|') +
        '] [--type ' +
        ART_SCENE_TYPES.join('|') +
        '] [--beat "..."] [--people "..."] [--preset ' +
        PRESETS.join('|') +
        '] [--extra "..."]\n',
    )
    process.exitCode = 1
    return
  }
  if (preset && !PRESETS.includes(preset as (typeof PRESETS)[number])) {
    process.stderr.write(`unknown preset ${preset}; use ${PRESETS.join(', ')}\n`)
    process.exitCode = 1
    return
  }
  if (regionKey && !(regionKey in REGION_PROFILES)) {
    process.stderr.write(
      `unknown region key ${regionKey}; use ${Object.keys(REGION_PROFILES).join(', ')}\n`,
    )
    process.exitCode = 1
    return
  }
  if (type && !ART_SCENE_TYPES.includes(type as ArtSceneType)) {
    process.stderr.write(`unknown type ${type}; use ${ART_SCENE_TYPES.join(', ')}\n`)
    process.exitCode = 1
    return
  }
  const prompt = buildArtPrompt({
    subject,
    ...(value('--region') ? { region: value('--region')! } : {}),
    ...(regionKey ? { regionKey: regionKey as keyof typeof REGION_PROFILES } : {}),
    ...(type ? { type: type as ArtSceneType } : {}),
    ...(beat ? { beat } : {}),
    ...(value('--people') ? { people: value('--people')! } : {}),
    ...(preset ? { scene: preset as (typeof PRESETS)[number] } : {}),
    ...(value('--extra') ? { extraNegatives: [value('--extra')!] } : {}),
    ...(process.argv.includes('--compact') ? { compact: true } : {}),
  })
  const beatNote = beat
    ? `# story beat for composition (never paste this line)\n# ${beat.replace(/\n/g, ' ')}\n`
    : ''
  process.stdout.write(`${beatNote}# art style v${STYLE_VERSION}\n\n${prompt}\n`)
}

main()
