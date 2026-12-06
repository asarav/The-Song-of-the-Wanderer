/**
 * Print the prompt for one plate, built from the locked style block.
 *
 * Usage:
 *   pnpm art:prompt --subject "A cedar quay from the water" --region "Byblos, Levantine coast, c. 1230 BCE"
 *   pnpm art:prompt --subject "The temple doorkeeper" --people "bald, long white beard, undyed knee-length tunic tied with a cord" --extra "no belt ring"
 *   pnpm art:prompt --preset sacred --subject "The cella at first light" --region "Byblos, c. 1230 BCE"
 */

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
  if (!subject) {
    process.stderr.write(
      'usage: pnpm art:prompt --subject "..." [--region "..."] [--people "..."] [--preset ' +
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
  const prompt = buildArtPrompt({
    subject,
    ...(value('--region') ? { region: value('--region')! } : {}),
    ...(value('--people') ? { people: value('--people')! } : {}),
    ...(preset ? { scene: preset as (typeof PRESETS)[number] } : {}),
    ...(value('--extra') ? { extraNegatives: [value('--extra')!] } : {}),
    ...(process.argv.includes('--compact') ? { compact: true } : {}),
  })
  process.stdout.write(`# art style v${STYLE_VERSION}\n\n${prompt}\n`)
}

main()
