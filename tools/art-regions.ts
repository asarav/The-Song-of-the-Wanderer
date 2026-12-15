/**
 * The regional half of the art prompt contract.
 *
 * `docs/ASSETS.md` §2.7–2.11 and §3 already say that a place has its own ecology,
 * ground and materials. This module turns that prose into data the prompt builder uses
 * on every generation: the same regional palette, ground, foliage and period materials
 * are injected before the exclusions, and a region that is not desert is told so in
 * positive words rather than relying on the model's "ancient world" prior.
 *
 * The profiles are deliberately narrow. They are not a claim that a region has only one
 * biome; they are the default season and setting of this slice. A beat can add a
 * specific orchard, marsh or mountain, but it cannot silently turn Cyprus into sand or
 * Mycenae into palm groves.
 */

export const REGION_CONTRACT_VERSION = 1

export const ART_SCENE_TYPES = ['day', 'water', 'interior', 'night', 'portrait', 'good'] as const
export type ArtSceneType = (typeof ART_SCENE_TYPES)[number]

export interface RegionProfile {
  key: string
  label: string
  palette: string
  ground: string
  foliage: string
  materials: string
  /** Regional traps, appended to the global exclusions. */
  avoid: readonly string[]
}

export const REGION_PROFILES: Record<string, RegionProfile> = {
  'levant-coast': {
    key: 'levant-coast',
    label: 'Levantine coast — Ugarit and Byblos',
    palette:
      'warm limestone and pale lime plaster, olive and cedar green, madder and ochre accents, deep blue-green sea',
    ground:
      'pale limestone soil, beaten earth streets and green terraces; sand only in a narrow shore strip, never a dune field',
    foliage:
      'olive, fig, vine, pomegranate, tamarisk and cedar on the hills; a date palm only in a walled garden or at the shore',
    materials:
      'mudbrick on stone socles, lime plaster, cedar and local timber, linen, wool, bronze, unfired clay',
    avoid: [
      'open desert',
      'sand dunes',
      'palm groves on the hills',
      'tropical jungle',
      'eucalyptus',
      'saguaro',
    ],
  },
  cyprus: {
    key: 'cyprus',
    label: 'Cyprus — Late Cypriot IIC',
    palette:
      'red earth and pale limestone, olive and carob green, copper-green, intense blue water, mauve and red plaster accents',
    ground:
      'red-brown soil and limestone, green scrub and wooded hills; no dune field, no bare rock desert',
    foliage: 'olive, carob, terebinth, fig, vine, pine and oak on the Troodos; no palm grove',
    materials:
      'rough limestone and ashlar, plastered mudbrick, local timber, linen, wool, bronze, White Slip and Base Ring clay',
    avoid: ['open desert', 'sand dunes', 'palm groves', 'baobab', 'tropical jungle', 'eucalyptus'],
  },
  emar: {
    key: 'emar',
    label: 'Emar — the Euphrates bend',
    palette:
      'river green and poplar, mudbrick and straw, irrigated barley, dry steppe ochre at the horizon, blue river',
    ground:
      'green Euphrates floodplain, irrigated barley fields and river mud; dry steppe at the horizon, not a dune or a fortified desert hill',
    foliage: 'poplar, willow, tamarisk, reeds, barley and a date palm in a garden; no cedar forest',
    materials:
      'mudbrick, river reed, poplar and willow timber, lime plaster, linen, wool, bronze, unfired clay',
    avoid: ['desert dunes', 'fortified desert hill', 'rocky mesa', 'cactus', 'cedar forest'],
  },
  kadesh: {
    key: 'kadesh',
    label: 'Kadesh — the Orontes',
    palette:
      'river green and reed, poplar and willow, mudbrick and basalt, damp meadow, blue-grey hills',
    ground:
      'green Orontes meadow, reeds and a damp riverbank; dry limestone hills behind, never open sand',
    foliage: 'poplar, willow, tamarisk, reeds, fig and olive; a palm only in a garden',
    materials:
      'mudbrick and basalt, river reed, poplar timber, lime plaster, linen, wool, bronze, unfired clay',
    avoid: ['desert dunes', 'open sand', 'rocky mesa', 'palm grove'],
  },
  hattusa: {
    key: 'hattusa',
    label: 'Hattusa — the Anatolian plateau',
    palette:
      'buff steppe grass, dark stone, oak and juniper green, cold blue shadow, warm ochre earth',
    ground:
      'buff steppe grass, rocky slopes and a cultivated valley; no sand sea, no Mediterranean beach',
    foliage:
      'oak, juniper, pine, terebinth, wild pear and steppe grass; no palm, no cypress avenue',
    materials:
      'stone, timber, mudbrick, lime plaster, wool, linen, bronze, unfired clay; restrained painted bands',
    avoid: ['desert dunes', 'sand sea', 'date palms', 'cypress avenue', 'tropical foliage'],
  },
  aegean: {
    key: 'aegean',
    label: 'Aegean — Mycenae, Pylos, Knossos and Rhodes',
    palette:
      'limestone and terra rossa, olive and cypress green, pine, wine-dark sea, white plaster with red, blue and yellow bands',
    ground:
      'limestone, terra rossa and dry grass with olive terraces; no sand desert, no dune field',
    foliage:
      'olive, cypress, pine, oak, fig, vine and terebinth; no palm, no papyrus, no tropical foliage',
    materials:
      'limestone and rubble, lime plaster, cypress and olive timber, wool, linen, bronze, painted clay',
    avoid: ['desert dunes', 'sand sea', 'date palms', 'papyrus', 'tropical foliage', 'eucalyptus'],
  },
  egypt: {
    key: 'egypt',
    label: 'Egypt and Nubia — the Nile',
    palette:
      'black Nile alluvium and green fields, date-palm green, ochre desert, lapis and turquoise, gold and white limestone',
    ground:
      'black irrigated alluvium, fields and canals; ochre desert only beyond the green ribbon',
    foliage:
      'date palm, papyrus, acacia, sycamore fig, wheat and flax; no oak forest or cypress avenue',
    materials:
      'mudbrick, white limestone, sycamore and acacia timber, linen, wool, bronze, faience and painted plaster',
    avoid: ['European oak forest', 'cypress avenue', 'tropical jungle', 'eucalyptus'],
  },
  mesopotamia: {
    key: 'mesopotamia',
    label: 'Mesopotamia — the alluvium',
    palette:
      'mudbrick and bitumen, irrigated barley green, date-palm green, lapis and blue-green glaze, ochre steppe',
    ground:
      'irrigated alluvium, canals and barley; dry steppe beyond the water, no dunes inside the city',
    foliage:
      'date palm, tamarisk, poplar, reeds and barley; no olive grove, no cypress avenue, no oak forest',
    materials:
      'mudbrick, bitumen, reed, date-palm timber, lime plaster, wool, linen, bronze, glazed brick where evidenced',
    avoid: ['olive terraces', 'cypress avenue', 'oak forest', 'desert dunes inside the city'],
  },
  indus: {
    key: 'indus',
    label: 'The Indus — Mohenjo-daro',
    palette: 'baked brick, river green, monsoon scrub, ochre earth, dark blue water, cotton white',
    ground: 'river floodplain, irrigated fields and green scrub; no sand sea',
    foliage: 'pipal, neem, cotton, barley and reeds; no Mediterranean olive, cypress or palm grove',
    materials: 'baked brick, mudbrick, river timber, cotton, wool, bronze, painted clay',
    avoid: ['Sahara dunes', 'Mediterranean olive', 'cypress avenue', 'tropical jungle'],
  },
  china: {
    key: 'china',
    label: 'The Yellow River — Anyang',
    palette: 'loess yellow, millet and mulberry green, bronze green, dark timber, river blue-grey',
    ground: 'loess plain, millet fields and river; no sand desert',
    foliage: 'millet, mulberry, bamboo, willow and peach; no palm, olive or cypress',
    materials: 'rammed earth, timber, thatch, bronze, silk, hemp, painted clay',
    avoid: ['desert dunes', 'date palms', 'Mediterranean olive', 'cypress avenue'],
  },
  miletus: {
    key: 'miletus',
    label: 'Miletus, Aegean coast, c. 1230 BCE',
    palette:
      'warm limestone and pale lime plaster, olive and cypress green, wine-dark sea, madder and ochre accents on painted plaster',
    ground:
      'limestone, terra rossa and dry grass with olive terraces, a reed marsh and a sheltered bay; no sand desert, no dune field',
    foliage:
      'olive, cypress, pine, oak, fig, vine and terebinth; no palm, no papyrus, no tropical foliage',
    materials:
      'mudbrick on stone socles, rubble limestone, lime plaster with red, blue and yellow bands, cypress and olive timber, wool, linen, bronze, painted clay',
    avoid: ['desert dunes', 'sand sea', 'date palms', 'papyrus', 'tropical foliage', 'eucalyptus'],
  },
  wilusa: {
    key: 'wilusa',
    label: 'Wilusa (Troy), the Troad, c. 1230 BCE',
    palette:
      'buff grass and pale limestone, oak and pine green, cold blue shadow, warm ochre earth, grey-blue sea',
    ground:
      'a low limestone ridge above a shingle bay with a reed marsh and a cultivated plain; no sand desert',
    foliage:
      'oak, pine, juniper, terebinth, fig, vine and olive; no palm, no cypress avenue, no tropical foliage',
    materials:
      'rubble limestone and mudbrick on stone socles, lime plaster, oak and pine timber, reed matting, wool, linen, bronze, unfired clay',
    avoid: ['desert dunes', 'sand sea', 'date palms', 'cypress avenue', 'tropical foliage'],
  },
  tarsus: {
    key: 'tarsus',
    label: 'Tarsus, the Cilician plain, c. 1230 BCE',
    palette:
      'pale mudbrick and limestone, reed and barley green, ochre earth, blue-grey river, madder and blue painted plaster accents',
    ground:
      'a broad river plain with reed beds and barley stubble, low hills beyond; no sand desert',
    foliage:
      'poplar, willow, tamarisk, reeds, oak, pine, olive, fig and vine; no palm grove, no tropical foliage',
    materials:
      'mudbrick on stone socles, lime plaster, timber, flat reed-and-earth roofs, wool, linen, bronze, unfired clay',
    avoid: ['desert dunes', 'sand sea', 'date palms', 'tropical foliage'],
  },
  aleppo: {
    key: 'aleppo',
    label: 'Aleppo (Halab), inland Syria, c. 1230 BCE',
    palette:
      'pale mudbrick and limestone, olive and barley green, golden steppe ochre, madder and blue painted accents, deep blue sky',
    ground:
      'a steep earth tell above a broad dry steppe plain with irrigated gardens and olive groves; no sand dunes, no cedar forest',
    foliage:
      'olive, fig, vine, pistachio, barley, poplar and willow near water; no palm groves, no cedar forest, no tropical foliage',
    materials:
      'mudbrick on stone socles, rubble limestone, lime plaster, timber, reed awnings, wool, linen, bronze, unfired clay',
    avoid: ['sand dunes', 'open desert', 'cedar forest', 'rocky mesa', 'tropical foliage'],
  },
  sea: {
    key: 'sea',
    label: 'The eastern Mediterranean by sea',
    palette:
      'deep green-black water, cold slate sky, warm wood and sail, one warm light note, white only where water breaks',
    ground: 'open water and a distant coast; no landscape ground, no beach resort',
    foliage: "none on the water; a distant headland carries only the region's own scrub",
    materials:
      'round-hulled wood, one square sail on a horizontal yard, rope, linen, bronze fittings',
    avoid: ['land landscape', 'palm grove', 'desert shore', 'tropical island'],
  },
  object: {
    key: 'object',
    label: 'A handled object',
    palette: "warm dark ground, one side light, the material's own colour, one muted accent",
    ground: 'no landscape; a close object on a dark warm ground',
    foliage: 'none',
    materials: 'period clay, stone, metal, textile, wood or food, shown as handled and worn',
    avoid: ['landscape', 'palm', 'desert', 'modern tool'],
  },
  generic: {
    key: 'generic',
    label: 'The region shown',
    palette:
      'warm local light, deep mineral colour, restrained saturation and strong value contrast',
    ground:
      "the region's actual ground and season; no generic desert backdrop, no dune field where the region is green",
    foliage:
      "the region's period trees, scrub and crops; no palm outside Egypt and the desert edge, no tropical foliage",
    materials:
      'period local materials — mudbrick, stone, timber, plaster, linen, wool, bronze, unfired clay',
    avoid: ['generic desert backdrop', 'palm trees in the wrong region', 'tropical foliage'],
  },
}

interface Alias {
  text: string
  key: keyof typeof REGION_PROFILES
}

const SHORT: Record<
  string,
  { palette: string; ground: string; foliage: string; materials: string }
> = {
  'levant-coast': {
    palette: 'warm limestone, olive and cedar green, blue-green sea',
    ground: 'pale limestone soil and green terraces; sand only at the shore',
    foliage: 'olive, fig, vine, pomegranate, cedar; date palm at the shore',
    materials: 'mudbrick, lime plaster, cedar, linen, wool, bronze',
  },
  cyprus: {
    palette: 'red earth, olive and carob green, copper-green, blue water',
    ground: 'red-brown soil and limestone, green scrub and wooded hills, no dunes',
    foliage: 'olive, carob, terebinth, fig, pine, oak',
    materials: 'limestone, plastered mudbrick, local timber, linen, bronze',
  },
  emar: {
    palette: 'river green, mudbrick, barley, steppe ochre',
    ground: 'green Euphrates floodplain and barley, dry steppe beyond',
    foliage: 'poplar, willow, tamarisk, reeds, date palm in gardens',
    materials: 'mudbrick, reed, poplar, plaster, bronze',
  },
  kadesh: {
    palette: 'river green, reed, mudbrick, basalt',
    ground: 'green Orontes meadow and reeds, dry hills behind',
    foliage: 'poplar, willow, tamarisk, reeds, fig, olive',
    materials: 'mudbrick, basalt, reed, plaster, bronze',
  },
  hattusa: {
    palette: 'steppe buff, dark stone, oak and juniper, cold blue',
    ground: 'steppe grass and rocky slopes, no sand',
    foliage: 'oak, juniper, pine, terebinth, steppe grass',
    materials: 'stone, timber, mudbrick, wool, bronze',
  },
  aegean: {
    palette: 'limestone, olive, cypress, wine-dark sea',
    ground: 'limestone, terra rossa and dry grass, no sand desert',
    foliage: 'olive, cypress, pine, oak, fig, vine',
    materials: 'limestone, lime plaster, cypress, wool, bronze',
  },
  egypt: {
    palette: 'Nile black and green, ochre desert, lapis, gold',
    ground: 'irrigated alluvium and canals, ochre desert beyond the green',
    foliage: 'date palm, papyrus, acacia, sycamore fig, wheat',
    materials: 'mudbrick, limestone, linen, faience, bronze',
  },
  mesopotamia: {
    palette: 'mudbrick, barley green, date palm, lapis glaze',
    ground: 'irrigated alluvium and canals, steppe beyond',
    foliage: 'date palm, tamarisk, poplar, reeds, barley',
    materials: 'mudbrick, bitumen, reed, wool, bronze',
  },
  indus: {
    palette: 'baked brick, river green, ochre, cotton',
    ground: 'river floodplain, irrigated fields, no sand sea',
    foliage: 'pipal, neem, cotton, barley, reeds',
    materials: 'baked brick, river timber, cotton, bronze',
  },
  china: {
    palette: 'loess yellow, millet green, bronze, river blue',
    ground: 'loess plain, millet fields and river, no desert',
    foliage: 'millet, mulberry, bamboo, willow, peach',
    materials: 'rammed earth, timber, thatch, silk, bronze',
  },
  miletus: {
    palette: 'limestone, olive, cypress, wine-dark sea',
    ground: 'limestone and dry grass with olive terraces and a reed marsh; no sand desert',
    foliage: 'olive, cypress, pine, oak, fig, vine',
    materials: 'mudbrick, rubble limestone, lime plaster, wool, bronze',
  },
  wilusa: {
    palette: 'pale limestone, oak and pine, buff grass, grey-blue sea',
    ground: 'a low limestone ridge above a shingle bay and reed marsh, no sand desert',
    foliage: 'oak, pine, juniper, terebinth, fig, vine, olive',
    materials: 'rubble limestone, mudbrick, lime plaster, timber, wool, bronze',
  },
  tarsus: {
    palette: 'mudbrick, reed and barley green, river blue, ochre',
    ground: 'a broad river plain with reed beds and barley stubble, no sand desert',
    foliage: 'poplar, willow, reeds, oak, pine, olive, fig, vine',
    materials: 'mudbrick, lime plaster, timber, reed roofs, wool, bronze',
  },
  aleppo: {
    palette: 'mudbrick, olive and barley, steppe ochre, deep blue sky',
    ground: 'a steep earth tell above a dry steppe plain with gardens, no dunes',
    foliage: 'olive, fig, vine, pistachio, barley, poplar, willow',
    materials: 'mudbrick, rubble limestone, lime plaster, timber, wool, bronze',
  },
  sea: {
    palette: 'deep green-black water, slate sky, warm wood, white break',
    ground: 'open water, distant coast',
    foliage: 'none on water; headland scrub',
    materials: 'round hull, one square sail, rope, bronze fittings',
  },
  object: {
    palette: 'warm dark ground, one side light',
    ground: 'no landscape',
    foliage: 'none',
    materials: 'period clay, stone, metal, textile, wood or food',
  },
  generic: {
    palette: 'warm local light, deep mineral colour',
    ground: "the region's actual ground, no generic desert",
    foliage: "the region's period scrub, no wrong palm",
    materials: 'period local materials',
  },
}

function shortFor(profile: RegionProfile): (typeof SHORT)[string] {
  return SHORT[profile.key] ?? SHORT.generic!
}

const ALIASES: Alias[] = [
  { text: 'ugarit', key: 'levant-coast' },
  { text: 'byblos', key: 'levant-coast' },
  { text: 'levantine coast', key: 'levant-coast' },
  { text: 'levant', key: 'levant-coast' },
  { text: 'cyprus', key: 'cyprus' },
  { text: 'cypriot', key: 'cyprus' },
  { text: 'emar', key: 'emar' },
  { text: 'euphrates', key: 'emar' },
  { text: 'kadesh', key: 'kadesh' },
  { text: 'orontes', key: 'kadesh' },
  { text: 'hattusa', key: 'hattusa' },
  { text: 'hittite', key: 'hattusa' },
  { text: 'anatolian plateau', key: 'hattusa' },
  { text: 'miletus', key: 'miletus' },
  { text: 'wilusa', key: 'wilusa' },
  { text: 'troad', key: 'wilusa' },
  { text: 'tarsus', key: 'tarsus' },
  { text: 'cilician', key: 'tarsus' },
  { text: 'aleppo', key: 'aleppo' },
  { text: 'halab', key: 'aleppo' },
  { text: 'mycenae', key: 'aegean' },
  { text: 'mycenaean', key: 'aegean' },
  { text: 'pylos', key: 'aegean' },
  { text: 'knossos', key: 'aegean' },
  { text: 'crete', key: 'aegean' },
  { text: 'rhodes', key: 'aegean' },
  { text: 'aegean', key: 'aegean' },
  { text: 'egypt', key: 'egypt' },
  { text: 'nile', key: 'egypt' },
  { text: 'karnak', key: 'egypt' },
  { text: 'giza', key: 'egypt' },
  { text: 'abu simbel', key: 'egypt' },
  { text: 'nubia', key: 'egypt' },
  { text: 'mesopotamia', key: 'mesopotamia' },
  { text: 'chogha zanbil', key: 'mesopotamia' },
  { text: 'dur-kurigalzu', key: 'mesopotamia' },
  { text: 'babylon', key: 'mesopotamia' },
  { text: 'elam', key: 'mesopotamia' },
  { text: 'indus', key: 'indus' },
  { text: 'mohenjo-daro', key: 'indus' },
  { text: 'anyang', key: 'china' },
  { text: 'yellow river', key: 'china' },
  { text: 'shang', key: 'china' },
  { text: 'eastern mediterranean', key: 'sea' },
  { text: 'mediterranean sea', key: 'sea' },
  { text: 'open sea', key: 'sea' },
]

const ALIASES_BY_LENGTH = [...ALIASES].sort((a, b) => b.text.length - a.text.length)

/** Resolve a prose place string to one profile; unknown places use the generic contract. */
export function regionFor(place?: string): RegionProfile | undefined {
  if (!place) return undefined
  const lower = place.toLowerCase()
  const alias = ALIASES_BY_LENGTH.find((candidate) => lower.includes(candidate.text))
  return alias ? REGION_PROFILES[alias.key] : REGION_PROFILES.generic
}

export function regionForKey(key: string): RegionProfile {
  return REGION_PROFILES[key] ?? REGION_PROFILES.generic!
}

/** The short line injected into a generation prompt for this place and plate type. */
export function regionContractLine(
  profile: RegionProfile,
  type?: ArtSceneType,
  compact = false,
): string {
  const short = shortFor(profile)
  if (type === 'portrait' || type === 'good') {
    return compact
      ? `Region ${profile.label}; ${short.materials}. No landscape background.`
      : `Region ${profile.label}; materials ${profile.materials}. No landscape background.`
  }
  if (type === 'water' || type === 'night') {
    return compact
      ? `Place ${profile.label}; ${short.palette}. Water/coast ${short.ground}. Plants ${short.foliage}.`
      : `Place ${profile.label}; palette ${profile.palette}. Water/coast ${profile.ground}. Plants ${profile.foliage}.`
  }
  if (type === 'interior') {
    return compact
      ? `Place ${profile.label}; ${short.palette}. Interior ${short.materials}. Outside ${short.ground}.`
      : `Place ${profile.label}; palette ${profile.palette}. Interior ${profile.materials}. Any view outside shows ${profile.ground}.`
  }
  return compact
    ? `Place ${profile.label}; ${short.palette}. Ground ${short.ground}. Plants ${short.foliage}.`
    : `Place ${profile.label}; palette ${profile.palette}. Ground ${profile.ground}. Plants ${profile.foliage}.`
}
