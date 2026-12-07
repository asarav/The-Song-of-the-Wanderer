/**
 * The one prompt builder for painted art (`docs/ASSETS.md` §3).
 *
 * Every generation starts from `STYLE_BLOCK` — the same wording for a harbor, a goddess
 * and a coil of rope — and only the subject changes. Keeping the block in one place is
 * what makes "one visual language" checkable: `art-style.test.ts` pins it to the §2.2
 * anchors and fails a prompt built without it.
 *
 * Why the paint model keeps repeating itself. It is a text-to-image prior trained on
 * "ancient world" photography and film, so left alone it returns classical columns,
 * tiled roofs, tailored clothing with buttons and collars, lettering, a corner signature
 * and a 1950s haircut. There is no negative-prompt channel and no seed control, so the
 * only levers are the words, the framing, and changing one thing per re-roll. A defect
 * that survives two wordings is a generator limitation: record it, do not keep buying
 * takes. The repo also has no crop or composite step, so a stray signature cannot be
 * removed after the fact.
 *
 * Usage: `pnpm art:prompt --subject "..." --region "..." [--people "..."]`
 */

export const STYLE_VERSION = 4

/** Verbatim for every plate. Do not paraphrase per subject or per region. */
export const STYLE_BLOCK = [
  'Late Bronze Age historical illustration, c. 1230 BCE, hand-painted gouache and oil',
  'sketch feel, visible brush strokes, textured brushwork, warm local light, deep mineral',
  'color with restrained saturation, strong value contrast, a regionally varied palette',
  '(malachite, lapis, madder, ochre, olive, blue-green water), no sepia wash or single',
  'brown-beige register, period materials, painted plaster and polychrome detail where the region',
  'and building type support them, grounded human proportions, readable at small sizes.',
  'Clothing is opaque and not sheer. Women wear period clothing that covers the breasts;',
  'men may be bare-chested where their work and region support it; all figures are covered',
  'below the waist. No see-through, clinging or translucent fabric, no visible nipples or',
  'areolae through cloth, no exposed female breasts. Moderate necklines, sleeves and',
  'midriffs are allowed.',
  'Architecture is Bronze Age Levantine: mudbrick and rubble-stone walls, flat roofs of',
  'reed and packed earth, plain rectangular doorways; no pediments, no classical columns',
  'or capitals, no tiled roofs, no Roman arches. Ships are round-hulled with one square',
  'sail on a horizontal yard and a high stern; no lateen rig, no second mast. No text, no',
  'lettering, no signature, no modern elements, no fantasy glow, no cinematic lens',
  'effects, no photographic realism, no 3D render, no watermark.',
].join(' ')

/**
 * The objects and habits the model invents when a prompt leaves a gap. Each one has
 * produced a rejected take at least once, which is why it is named rather than implied.
 */
export const NEGATIVES = [
  'buttons',
  'button plackets',
  'lettering',
  'signature',
  'initials',
  'numbers in a corner',
  'buckles',
  'zippers',
  'metal grommets',
  'eyelets',
  'studs',
  'tailored collars',
  'sewn set-in sleeves',
  'T-shirt necklines',
  'drawstrings',
  'belt buckles',
  'glass windows',
  'stovepipes',
  'chimneys',
  'tiled roofs',
  'classical orders',
  'pediments',
  'arches',
  'lateen sails',
  'second masts',
  'steel tools',
  'plastic',
  'coins',
  'paper',
  'books',
  'quills',
  'pencils',
  'clipboards',
  'wall lamps',
  'modern haircuts',
  '1950s side partings',
  'cosmetic makeup',
  'sheer fabric',
  'clinging fabric',
  'translucent fabric',
  'see-through clothing',
  'visible nipples',
  'nipples through fabric',
  'exposed female breasts',
  'nudity',
] as const

/**
 * How a scene is directed. A plate is not a list of objects on a stage: the camera, the
 * light and the signs of use are chosen to say something. Each field is required because
 * the empty, flat, beige plate is what you get when one of them is left out.
 */
export interface SceneDirection {
  /** What the picture is for, in one line. */
  conveys: string
  /** Where the camera stands and what it frames, and why. */
  framing: string
  /** The named light source, its color and its falloff. */
  light: string
  /** Foreground, middle ground, distance. */
  depth: string
  /** Signs that people live and work here, or that weather has been at it. */
  life: string
  /** The color plan, with at least one saturated accent. */
  palette: string
}

/**
 * Four directions that cover the scene types in the slice. They are starting points, not
 * costumes: add the specific objects of the beat, keep every field.
 */
export const SCENE_PRESETS: Record<
  'lived-in' | 'sacred' | 'open-landscape' | 'water',
  SceneDirection
> = {
  'lived-in': {
    conveys: 'a working place that people have shaped, worn down and made their own',
    framing:
      'camera at standing eye height in three-quarter view, looking through a doorway or across a yard, with close foreground objects framing the middle ground',
    light:
      'one named source — hearth fire, lamp, or raking sun through the door — warm light, cool shadow, visible falloff into the back of the room',
    depth:
      'three layers: a close foreground of worn tools and vessels, a middle ground where the work happens, and a farther room, street or landscape through an opening',
    life:
      'at least three signs of use: soot, smoke, patched plaster, stacked jars, drying herbs, a dog, a child, laundry, footprints, spills',
    palette:
      'deep mineral pigments with one muted accent (copper green, madder red, ochre) against cool plaster and dark wood, never a beige wash',
  },
  sacred: {
    conveys: 'a place where people come to ask for something, with the wear of their asking',
    framing:
      'low camera just inside the precinct, a strong vertical (doorpost, stela, flame) off center, the altar or image at one third of the frame',
    light:
      'the fire is the brightest thing, throwing warm light up the wall; daylight enters from one side and cools the shadow, with smoke catching the beam',
    depth:
      'foreground offerings and worn threshold, middle ground altar and officiant, a dark cella or a bright landscape beyond',
    life:
      'signs of devotion and use: burnt fat, ash, ribbons, poured oil, a swept threshold, sandals left at the step, a bowl of grain, a sleeping dog',
    palette:
      'smoke-stained plaster and dark wood, with pigment surviving in patches: deep lapis, madder, malachite, muted gold, the white of linen',
  },
  'open-landscape': {
    conveys: 'the scale of the land and how small a person is inside it',
    framing:
      'camera high or wide above the land, with a foreground ridge or grass in the near frame and the country running to a low horizon, one human trace for scale',
    light:
      'low sun from one side: long shadows across the ground, warm rim light on the ridges, cool blue shadow in the folds, haze at the horizon',
    depth:
      'a sharp near foreground, a middle ground of fields, herds or walls, and two receding distances that fade in atmosphere',
    life:
      'weather in the land: wind in the grass, birds, a track, smoke from one steading, water standing after rain, animals small in the distance',
    palette:
      'a dominant regional green, blue-green or ochre with a low-saturation sky and one warm accent at the horizon',
  },
  water: {
    conveys: 'the sea as a presence with its own mood, not a blue floor',
    framing:
      'camera just above the water or from the gunwale, horizon low or high rather than dead center, one strong diagonal of wave, rope or hull',
    light:
      'a named sky: dawn, squall or late sun, with a bright path on the water and dark weather behind it, spray catching the light',
    depth:
      'close water and wet wood in the foreground, a swell in the middle ground, a dim coast or empty horizon beyond',
    life:
      'weather and work: foam, weed, a distant sail, fish under the surface, a rope trailing, gulls, the wake of something that has passed',
    palette:
      'deep green-black water, cold slate sky, one warm note of wood or sail, white only where the water breaks',
  },
}

/**
 * The style constraints in the form the image generator accepts. The generator rejects
 * prompts over 2000 characters, so this carries the same rules in fewer words: medium,
 * palette, architecture, rigging and the text/modern-object exclusions. It is not a
 * different style, and `tools/art-style.test.ts` fails if it drifts from the locked one.
 * The full block above stays the record.
 */
export const COMPACT_STYLE_BLOCK =
  'Late Bronze Age illustration, c. 1230 BCE, hand-painted gouache and oil, visible ' +
  'brushwork, warm local light, deep mineral color, restrained saturation, strong value ' +
  'contrast, regional palette, painted plaster, grounded proportions, legible small. ' +
  'Clothing is opaque: women\'s breasts covered, men may be bare-chested; no sheer or ' +
  'clinging fabric, no visible nipples. Architecture: mudbrick and rubble stone, flat ' +
  'reed roofs, plain doorways; no classical columns, pediments, tiled roofs or arches. ' +
  'Ships: round hull, one square sail, high stern; no lateen rig or second mast. No text, ' +
  'signature, modern objects or photo realism.'

/**
 * The exclusions that matter for every plate, used when the 2000-character limit bites.
 * Each one is also in NEGATIVES; this is a subset, never an exemption.
 */
export const CORE_NEGATIVES = [
  'buttons',
  'button plackets',
  'signature',
  'lettering',
  'buckles',
  'sewn set-in sleeves',
  'glass windows',
  'chimneys',
  'classical orders',
  'pediments',
  'arches',
  'lateen sails',
  'second masts',
  'steel tools',
  'modern haircuts',
  'cosmetic makeup',
  'sheer fabric',
  'see-through clothing',
  'visible nipples',
  'exposed female breasts',
] as const

export interface ArtPromptOptions {
  /** The one thing the plate shows, in the beat's own words. */
  subject: string
  /** Region and date, e.g. "Byblos, Levantine coast, c. 1230 BCE". */
  region?: string
  /** For a figure: garment construction, hair, ornament, work traces. */
  people?: string
  /** The scene direction: a preset name, or a preset with the beat's own details. */
  scene?: keyof typeof SCENE_PRESETS | SceneDirection
  /** Plate-specific exclusions, e.g. "no belt ring" for a doorkeeper. */
  extraNegatives?: readonly string[]
  /** Emit the generation-ready form: condensed style, core exclusions, under 2000 chars. */
  compact?: boolean
}

/** Style first, then the subject, the direction, then everything to keep out. */
export function buildArtPrompt(options: ArtPromptOptions): string {
  const lines = [options.compact ? COMPACT_STYLE_BLOCK : STYLE_BLOCK, '', `Subject: ${options.subject}`]
  if (options.region) lines.push(`Place: ${options.region}.`)
  if (options.people) lines.push(`People: ${options.people}`)
  const scene =
    typeof options.scene === 'string' ? SCENE_PRESETS[options.scene] : options.scene
  if (scene) {
    lines.push(
      `Composition: ${scene.framing}.`,
      `Light: ${scene.light}.`,
      `Depth: ${scene.depth}.`,
      `Life: ${scene.life}.`,
      `Palette: ${scene.palette}.`,
      `The picture is for ${scene.conveys}.`,
    )
  }
  const avoid = [
    ...(options.compact ? CORE_NEGATIVES : NEGATIVES),
    ...(options.extraNegatives ?? []),
  ]
  lines.push('', `Avoid: ${avoid.join(', ')}.`)
  return lines.join('\n')
}
