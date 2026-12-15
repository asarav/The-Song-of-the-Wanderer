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
 * Usage: `pnpm art:prompt --subject "..." --region "..." --type day [--people "..."]`
 */

import { REGION_PROFILES, regionContractLine, regionFor, type ArtSceneType } from './art-regions'

export const STYLE_VERSION = 8

/** Verbatim for every plate. Do not paraphrase per subject or per region. */
export const STYLE_BLOCK = [
  'Late Bronze Age historical illustration, c. 1230 BCE, hand-painted gouache and oil',
  'sketch feel, visible brush strokes, textured brushwork, warm local light, deep mineral',
  'color with restrained saturation, strong value contrast, a regionally varied palette',
  '(malachite, lapis, madder, ochre, olive, blue-green water), no sepia wash or single',
  'brown-beige register, period materials, painted plaster and polychrome detail where the region',
  'and building type support them, grounded human proportions, readable at small sizes.',
  'Every person has exactly two arms and two legs, two hands and two feet, and five fingers',
  'on each hand; no extra, missing or detached limbs.',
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
  'A place is painted as it stood in 1230 BCE and not as its ruin: fresh plaster and lime wash,',
  'pigment on every painted face, a pyramid still wearing its smooth casing with its capstone',
  'gilded, painted temple pylons, a newly built ziggurat. The Sphinx is the one exception:',
  'it keeps its early erosion, its lost pigment and the masonry restoration between its paws.',
  "The ground and plants are the place's own: olive, fig, vine, cypress, pine, oak, cedar,",
  'tamarisk, poplar, reed or palm only where that region grows them; no open desert or',
  'dune field outside Egypt and the desert edge, no tropical jungle, no eucalyptus or',
  'cactus. Every visible foot, hand and limb connects to a body in the frame.',
  'Staging is historical epic: a deep foreground, middle ground and distance, human',
  'figures for scale, one hard directional source, dust, smoke or spray, and tactile worn',
  'surfaces. It is painted staging, not a film still: no letterbox, lens flare, anamorphic',
  'bokeh, photographic realism or 3D render.',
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
  'terracotta roof tiles',
  'classical orders',
  'pediments',
  'arches',
  'crenellations',
  'machicolations',
  'metal door hinges',
  'wrought iron',
  'iron tools',
  'stirrups',
  'glass panes',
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
  'film still',
  'letterbox',
  'lens flare',
  'anamorphic bokeh',
  'photographic realism',
  '3D render',
  'concept-art splash',
  'open desert in a green region',
  'sand dunes outside the desert',
  'palm trees in the Aegean or Anatolian highlands',
  'tropical jungle',
  'eucalyptus',
  'saguaro cactus',
  'baobab',
  'sheer fabric',
  'clinging fabric',
  'translucent fabric',
  'see-through clothing',
  'visible nipples',
  'nipples through fabric',
  'exposed female breasts',
  'nudity',
  'extra limbs',
  'extra arms',
  'extra legs',
  'three arms',
  'three legs',
  'extra fingers',
  'six fingers',
  'fused hands',
  'detached limbs',
  'thatch roofs',
  'straw thatch',
  'parchment scrolls',
  'bound books',
  'bookshelves',
  'portcullis',
  'battlements',
  'leather boots',
  'iron straps',
  'metal belt buckles',
  'glass bottles',
  'medieval dress',
  'later-period dress',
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
  /** A compact form for the 2,000-character generator limit; same direction, fewer words. */
  short?: {
    framing: string
    light: string
    depth: string
    life: string
    palette: string
  }
}

/**
 * Five directions that cover the scene types in the slice. They are starting points, not
 * costumes: add the specific objects of the beat, keep every field.
 */
export const SCENE_PRESETS: Record<
  'lived-in' | 'sacred' | 'open-landscape' | 'water' | 'epic',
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
    life: 'at least three signs of use: soot, smoke, patched plaster, stacked jars, drying herbs, a dog, a child, laundry, footprints, spills',
    palette:
      'deep mineral pigments with one muted accent (copper green, madder red, ochre) against cool plaster and dark wood, never a beige wash',
    short: {
      framing:
        'eye-height three-quarter camera through a door or across a yard, foreground objects framing the work',
      light: 'one hearth, lamp or raking sun; warm light, cool shadow, falloff into the room',
      depth: 'close tools, middle-ground work, a farther room or street beyond',
      life: 'soot, patched plaster, stacked jars, drying herbs, a dog or child, footprints',
      palette:
        'deep mineral pigment, one muted copper, madder or ochre accent, cool plaster and dark wood',
    },
  },
  sacred: {
    conveys: 'a place where people come to ask for something, with the wear of their asking',
    framing:
      'low camera just inside the precinct, a strong vertical (doorpost, stela, flame) off center, the altar or image at one third of the frame',
    light:
      'the fire is the brightest thing, throwing warm light up the wall; daylight enters from one side and cools the shadow, with smoke catching the beam',
    depth:
      'foreground offerings and worn threshold, middle ground altar and officiant, a dark cella or a bright landscape beyond',
    life: 'signs of devotion and use: burnt fat, ash, ribbons, poured oil, a swept threshold, sandals left at the step, a bowl of grain, a sleeping dog',
    palette:
      'smoke-stained plaster and dark wood, with pigment surviving in patches: deep lapis, madder, malachite, muted gold, the white of linen',
    short: {
      framing:
        'low camera inside the precinct, strong off-center doorpost or flame, altar at one third',
      light: 'fire brightest, warm light up the wall, cool side daylight, smoke in the beam',
      depth: 'offerings and threshold, altar and officiant, dark cella or bright land beyond',
      life: 'burnt fat, ash, ribbons, poured oil, swept threshold, grain bowl, sleeping dog',
      palette:
        'smoke-stained plaster, dark wood, lapis, madder, malachite, muted gold, linen white',
    },
  },
  'open-landscape': {
    conveys: 'the scale of the land and how small a person is inside it',
    framing:
      'camera high or wide above the land, with a foreground ridge or grass in the near frame and the country running to a low horizon, one human trace for scale',
    light:
      'low sun from one side: long shadows across the ground, warm rim light on the ridges, cool blue shadow in the folds, haze at the horizon',
    depth:
      'a sharp near foreground, a middle ground of fields, herds or walls, and two receding distances that fade in atmosphere',
    life: 'weather in the land: wind in the grass, birds, a track, smoke from one steading, water standing after rain, animals small in the distance',
    palette:
      'a dominant regional green, blue-green or ochre with a low-saturation sky and one warm accent at the horizon',
    short: {
      framing: 'high or wide over the land, near grass or ridge, one human trace for scale',
      light: 'low side sun, long shadows, warm rim light, cool folds, haze at the horizon',
      depth: 'sharp near ground, fields or herds or walls, two receding distances',
      life: 'wind in grass, birds, a track, one smoke, standing water, small animals',
      palette: 'regional green, blue-green or ochre, low-saturation sky, one warm horizon accent',
    },
  },
  water: {
    conveys: 'the sea as a presence with its own mood, not a blue floor',
    framing:
      'camera just above the water or from the gunwale, horizon low or high rather than dead center, one strong diagonal of wave, rope or hull',
    light:
      'a named sky: dawn, squall or late sun, with a bright path on the water and dark weather behind it, spray catching the light',
    depth:
      'close water and wet wood in the foreground, a swell in the middle ground, a dim coast or empty horizon beyond',
    life: 'weather and work: foam, weed, a distant sail, fish under the surface, a rope trailing, gulls, the wake of something that has passed',
    palette:
      'deep green-black water, cold slate sky, one warm note of wood or sail, white only where the water breaks',
    short: {
      framing:
        'just above water or from the gunwale, horizon off center, one diagonal wave, rope or hull',
      light: 'named sky — dawn, squall or late sun; bright path, dark weather, spray in light',
      depth: 'close water and wet wood, a swell, dim coast or empty horizon',
      life: 'foam, weed, a distant sail, fish below, trailing rope, gulls, a wake',
      palette: 'deep green-black water, cold slate sky, warm wood or sail, white break',
    },
  },
  epic: {
    conveys: 'the scale of a historical moment and the small human life caught inside it',
    framing:
      'low or wide camera at the edge of a crowd or procession, a near figure anchoring one third of the frame, monumental architecture or weather filling the rest, never a symmetrical postcard',
    light:
      'one hard directional source — low sun through dust, fire in a dark hall, or a break in storm cloud — with warm light on faces and cool deep shadow, smoke or spray catching the beam',
    depth:
      'three clear planes: a sharp foreground of worn hands, cloth or stone; a middle ground of massed figures and work; a distant gate, ship or ridge that gives the scale',
    life: 'weather and labour in the frame: dust on feet, sweat, wind in cloth, smoke, animals, a crowd that is working rather than posing, one intimate face among many',
    palette:
      'a restrained epic script — ochre, olive, oxblood and warm limestone against slate, sea-green or cold shadow — with one saturated accent, never a sepia or Technicolor wash',
    short: {
      framing:
        'low or wide at crowd edge, one near figure at a third, monumental architecture or weather, no postcard symmetry',
      light:
        'one hard source — low sun through dust, fire, storm break; warm faces, cool shadow, smoke or spray',
      depth:
        'sharp foreground of hands, cloth or stone, massed workers, distant gate or ship or ridge',
      life: 'dust on feet, sweat, wind in cloth, smoke, animals, working crowd, one intimate face',
      palette:
        'ochre, olive, oxblood and limestone against slate or sea-green, one saturated accent',
    },
  },
}

/**
 * The style constraints in the form the image generator accepts. The generator rejects
 * prompts over 2000 characters, so this carries the same rules in fewer words: medium,
 * palette, architecture, rigging and the text/modern-object exclusions. It is not a
 * different style, and `tools/art-style.test.ts` fails if it drifts from the locked one.
 * The full block above stays the record.
 */
/**
 * Staging references, not finish references. The films are named in the asset document
 * and this code so a future art pass can recover the intent; their names never enter a
 * generation prompt, where they would pull the model toward Roman costume, actor
 * likeness, film grain or a literal film still. The usable grammar is in `SCENE_PRESETS`.
 */
export const EPIC_REFERENCES = [
  {
    film: 'Gladiator',
    year: 2000,
    use: 'hard sun through dust and smoke, low camera, intimate faces inside massed action, tactile worn material',
    doNotImport: 'Roman armour, sandals, marble, tiled roofs, actor likeness, film grade',
  },
  {
    film: 'The Odyssey',
    year: 2026,
    use: 'large-format naturalism, real sea and weather, practical fire, intimate story inside elemental scale',
    doNotImport: 'mythic creatures, film still, IMAX grain or lens artefacts, actor likeness',
  },
  {
    film: 'Spartacus',
    year: 1960,
    use: 'massed figures as a moral force, bold colour blocks, theatrical wide tableau',
    doNotImport: 'Technicolor saturation as a default, Roman costume, arena spectacle',
  },
  {
    film: 'Ben-Hur',
    year: 1959,
    use: 'deep staging, monumental scale, heat and dust, crowd rhythm, one human anchor',
    doNotImport: 'Roman monument vocabulary, chariot spectacle, actor likeness',
  },
] as const

/**
 * Storytelling references are about what a picture does in a sequence, not how it is
 * painted. The Prince of Egypt earns its place because images carry stakes, dread, scale
 * and emotion without prose, and a sequence can hold a whole beat. Its frames are not a
 * compositional target; its sail rigs, dress, architecture, 2D design, musical staging and
 * animation finish are not imported.
 */
export const STORY_REFERENCES = [
  {
    film: 'The Prince of Egypt',
    year: 1998,
    use: 'stakes, dread, scale and emotion carried without prose; one decisive gesture; a sequence of images can hold a whole beat',
    doNotImport:
      'its shots as a compositional or stylistic target, its sail rigs, dress or architecture, DreamWorks 2D character design, musical-number staging, animation finish, Exodus iconography as literal plot',
  },
] as const

export const COMPACT_STYLE_BLOCK =
  'Late Bronze Age illustration, c. 1230 BCE, gouache and oil, ' +
  'mineral color, restrained saturation, value contrast, ' +
  'plaster, grounded proportions. Two arms, two legs, five fingers; no extra limbs. ' +
  'Ground and plants follow the place: no desert dunes outside Egypt, no palms in the ' +
  'Aegean, no tropical foliage. Epic staging: deep planes, human scale, hard ' +
  'directional light, dust or spray; no film still. Clothing opaque: breasts ' +
  'covered, no sheer fabric. Architecture: mudbrick and rubble stone, flat reed roofs, ' +
  'plain doorways; no classical columns, tiled roofs or arches. Ships: round hull, one ' +
  'square sail, high stern. No text, signature or modern objects.'

/**
 * The exclusions that matter for every plate, used when the 2000-character limit bites.
 * Each one is also in NEGATIVES; this is a subset, never an exemption.
 */
export const CORE_NEGATIVES = [
  'buttons',
  'signature',
  'lettering',
  'glass windows',
  'chimneys',
  'metal door hinges',
  'crenellations',
  'tiled roofs',
  'classical orders',
  'arches',
  'lateen sails',
  'second masts',
  'steel tools',
  'film still',
  'lens flare',
  'sheer fabric',
  'see-through clothing',
  'visible nipples',
  'exposed female breasts',
  'extra limbs',
  'extra arms',
  'extra legs',
  'extra fingers',
  'thatch roofs',
] as const

export interface ArtPromptOptions {
  /** The one thing the plate shows, in the beat's own words. */
  subject: string
  /** Region and date, e.g. "Byblos, Levantine coast, c. 1230 BCE". */
  region?: string
  /** A profile key when the subject already knows its region. */
  regionKey?: keyof typeof REGION_PROFILES
  /** The plate's scene type; selects the ground/foliage/materials line. */
  type?: ArtSceneType
  /** The emotional turn the plate must carry, in one line. */
  beat?: string
  /** For a figure: garment construction, hair, ornament, work traces. */
  people?: string
  /** The scene direction: a preset name, or a preset with the beat's own details. */
  scene?: keyof typeof SCENE_PRESETS | SceneDirection
  /** Plate-specific exclusions, e.g. "no belt ring" for a doorkeeper. */
  extraNegatives?: readonly string[]
  /** Emit the generation-ready form: condensed style, core exclusions, under 2000 chars. */
  compact?: boolean
}

function firstClause(text: string, limit = 70): string {
  const clause = text.split(/[,;]/)[0] ?? text
  if (clause.length <= limit) return clause.replace(/[.,;]+$/, '')
  const words = clause.split(/\s+/)
  const kept: string[] = []
  for (const word of words) {
    if ([...kept, word].join(' ').length > limit) break
    kept.push(word)
  }
  while (
    kept.length > 1 &&
    /^(a|an|the|and|or|of|in|at|to|with|for|from)$/i.test(kept.at(-1) ?? '')
  ) {
    kept.pop()
  }
  return kept.join(' ').replace(/[.,;]+$/, '')
}

/** Style first, then the subject, the direction, then everything to keep out. */
export function buildArtPrompt(options: ArtPromptOptions): string {
  const lines = [
    options.compact ? COMPACT_STYLE_BLOCK : STYLE_BLOCK,
    '',
    `Subject: ${options.subject}`,
  ]
  if (options.region) lines.push(`Place: ${options.region}.`)
  // The beat is an authoring note, not prompt text. Text-to-image models have
  // rendered the sentence itself as a sign or caption; the beat still steers the
  // subject, but must never be pasted into the generator.
  if (options.people) lines.push(`People: ${options.people}`)
  const profile = options.regionKey
    ? REGION_PROFILES[options.regionKey]
    : (regionFor(options.region) ?? (options.type === 'water' ? REGION_PROFILES.sea : undefined))
  if (profile) lines.push(regionContractLine(profile, options.type, options.compact))
  const scene = typeof options.scene === 'string' ? SCENE_PRESETS[options.scene] : options.scene
  if (scene) {
    if (options.compact) {
      const short = scene.short
      lines.push(
        `Composition: ${short?.framing ?? firstClause(scene.framing)}.`,
        `Light: ${short?.light ?? firstClause(scene.light)}.`,
        `Depth: ${short?.depth ?? firstClause(scene.depth)}.`,
        `Life: ${short?.life ?? firstClause(scene.life)}.`,
        `Palette: ${short?.palette ?? firstClause(scene.palette)}.`,
      )
    } else {
      lines.push(
        `Composition: ${scene.framing}.`,
        `Light: ${scene.light}.`,
        `Depth: ${scene.depth}.`,
        `Life: ${scene.life}.`,
        `Palette: ${scene.palette}.`,
        `The picture is for ${scene.conveys}.`,
      )
    }
  }
  const avoid = [
    ...(options.compact ? CORE_NEGATIVES : NEGATIVES),
    ...(profile?.avoid ?? []),
    ...(options.extraNegatives ?? []),
  ]
  lines.push('', `Avoid: ${[...new Set(avoid)].join(', ')}.`)
  return lines.join('\n')
}
