/**
 * Portrait brief guardrail.
 *
 * The first portrait pass gave every character the same placeholder sentence, and
 * the faces came out alike. A brief now has to name the hair or headwear, the
 * garment, how that garment is closed and what the hands are doing, and two people
 * who share a destination may not share the same hair and garment pairing.
 *
 * The second failure was hardware: whenever a brief left a fastening or a tool
 * vague, the painted result invented a belt buckle, a button placket, a metal
 * grommet, a pencil or a steel hammer. A brief therefore names the period object
 * that does the job (a bone pin, a woven sash, a rope tie, a clay tablet and a cut
 * reed) and is rejected if it names a modern object at all.
 *
 * The check is text-only: it catches the brief that would produce a lookalike or a
 * modern prop, not the paint. The visual read stays with the monthly art review.
 */

export interface PortraitBrief {
  id: string
  destination: string
  culture?: string | undefined
  appearance: string
}

/** Ordered: the first match names the character's head. */
const HAIR = [
  'head-band',
  'head-cloth',
  'head-wrap',
  'veil',
  'felt cap',
  'conical',
  'helmet',
  'cap',
  'crest',
  'topknot',
  'temple locks',
  'plait',
  'braids',
  'braid',
  'shaved',
  'bald',
  'tail',
  'queue',
  'cropped',
  'thong',
  'curly',
  'gray hair',
  'white hair',
  'tied back',
  'knotted',
  'coiled',
  'coils',
]

const GARMENT = [
  'kilt',
  'sheath',
  'tunic',
  'dress',
  'robe',
  'cloak',
  'shawl',
  'apron',
  'bodice',
  'skirt',
  'cape',
]

/** A culture's own dress must be named in its people's briefs. */
const CULTURE_DRESS: Record<string, string[]> = {
  // Regional garment forms, not a costume: a wrapped kilt, a sleeveless tunic, a robe,
  // a shawl. The list stays narrow enough that a generic "tunic" does not pass for
  // Hittite dress, which is the failure the fixture below guards.
  'culture.anatolia.hittite': ['braid', 'felt cap', 'conical', 'robe', 'cloak'],
  'culture.levant.coastal': [
    'head-band',
    'head-cloth',
    'head-wrap',
    'veil',
    'kilt',
    'sleeveless tunic',
    'fringed tunic',
    'fringed shawl',
    'striped shawl',
    'shawl',
    'robe',
    'cloak',
    'shaved',
    'bald',
  ],
  'culture.levant.canaanite': [
    'head-band',
    'head-cloth',
    'head-wrap',
    'veil',
    'kilt',
    'sleeveless tunic',
    'fringed tunic',
    'fringed shawl',
    'striped shawl',
    'shawl',
    'robe',
    'cloak',
    'shaved',
    'bald',
  ],
  'culture.aegean.palace': [
    'braid',
    'braided',
    'coiled',
    'topknot',
    'plait',
    'temple locks',
    'kilt',
    'cloak',
    'heavy wool tunic',
    'wool tunic',
    'wool dress',
    'linen dress',
    'sleeveless tunic',
    'dress',
    'robe',
    'shawl',
    'fringed shawl',
    'apron',
  ],
  'culture.cyprus.harbour': [
    'head-cloth',
    'apron',
    'soot',
    'hide apron',
    'striped shawl',
    'linen tunic',
    'robe',
    'shawl',
  ],
}

/**
 * Objects the paint invents when a brief leaves a gap. Each one replaces the
 * period object that actually did the job, so naming it is a defect in the brief,
 * not a wording preference.
 */
const MODERN = [
  'button',
  'buttons',
  'buckle',
  'buckles',
  'zipper',
  'placket',
  'grommet',
  'grommets',
  'rivet',
  'rivets',
  'metal studs',
  'velcro',
  'necktie',
  'jeans',
  't-shirt',
  'hoodie',
  'wristwatch',
  'pencil',
  'ballpoint',
  'steel',
  'sledgehammer',
  'abacus',
  'cross pendant',
  'photograph',
  'chalkboard',
]

/** How the garment is closed or held on: pins, cord, sash, knot, folded cloth. */
const FASTENING = [
  'pin',
  'pins',
  'cord',
  'rope',
  'sash',
  'thong',
  'knot',
  'knotted',
  'loop',
  'loops',
  'lash',
  'lashed',
  'tied',
  'folded',
  'belt',
  'bone',
  'bronze',
  'band',
  'woven',
]

/**
 * A separating feature: a working tool, a personal ornament, a mark of work or a scar.
 * Clothing and hair alone make the cast interchangeable; every brief needs one detail
 * that belongs to this person and not to the next face in the same town.
 */
const SIGNATURE = [
  'tally',
  'adze',
  'tongs',
  'spindle',
  'loom',
  'shuttle',
  'satchel',
  'basket',
  'tablet',
  'weight',
  'seal',
  'ladle',
  'keys',
  'loaves',
  'cup',
  'bowl',
  'lyre',
  'drum',
  'spear',
  'shield',
  'staff',
  'crook',
  'flask',
  'waterskin',
  'rope',
  'net',
  'hook',
  'sling',
  'oar',
  'whip',
  'hammer',
  'saw',
  'brush',
  'stylus',
  'mirror',
  'comb',
  'razor',
  'yoke',
  'halter',
  'curry comb',
  'tray',
  'ingot',
  'anvil',
  'yarn',
  'lamp',
  'jug',
  'armlet',
  'bracelet',
  'earrings',
  'necklace',
  'bead',
  'seal ring',
  'scar',
  'tattoo',
  'stain',
  'soot',
  'flour',
  'clay jar',
  'water jar',
] as const

/** What the hands are doing. Idle hands attract a modern prop. */
const HANDS = [
  'carrying',
  'braced',
  'holds',
  'holding',
  'grips',
  'gripping',
  'grasps',
  'presses',
  'passes',
  'knots',
  'twists',
  'carries',
  'weighs',
  'strikes',
  'lifts',
  'ties',
  'braids',
  'pours',
  'cuts',
  'winds',
  'pulls',
  'steadies',
  'spins',
  'beats',
  'sorts',
  'counts',
  'folds',
  'offers',
  'shows',
  'threads',
  'paints',
  'grinds',
  'fills',
  'hangs',
  'rests',
  'measures',
  'weaves',
  'stretches',
  'cupped',
]

function firstMatch(text: string, tokens: readonly string[]): string | null {
  const lower = text.toLowerCase()
  for (const token of tokens) if (lower.includes(token)) return token
  return null
}

function allMatches(text: string, tokens: readonly string[]): string[] {
  const lower = text.toLowerCase()
  return tokens.filter((token) => lower.includes(token))
}

export function portraitBriefProblems(briefs: PortraitBrief[]): string[] {
  const problems: string[] = []
  const seen = new Map<string, string>()
  const pairs = new Map<string, string>()
  for (const brief of briefs) {
    const text = brief.appearance ?? ''
    if (!text.trim()) {
      problems.push(`${brief.id}: no appearance brief`)
      continue
    }
    const hair = firstMatch(text, HAIR)
    const garment = firstMatch(text, GARMENT)
    if (!hair) problems.push(`${brief.id}: brief names no hair or headwear`)
    if (!garment) problems.push(`${brief.id}: brief names no garment`)
    if (brief.culture) {
      const dress = CULTURE_DRESS[brief.culture]
      if (dress && !dress.some((token) => text.toLowerCase().includes(token))) {
        problems.push(`${brief.id}: brief names nothing from ${brief.culture}`)
      }
    }
    for (const token of allMatches(text, MODERN)) {
      problems.push(`${brief.id}: brief names a modern ${token}`)
    }
    if (!firstMatch(text, FASTENING)) {
      problems.push(`${brief.id}: brief does not say how the garment is closed`)
    }
    const mentionsHands = /\b(hand|hands|palm|palms|arm|arms|wrist|fingers|fist)\b/.test(
      text.toLowerCase(),
    )
    if (!firstMatch(text, HANDS) && !mentionsHands) {
      problems.push(`${brief.id}: brief gives the hands nothing to do`)
    }
    if (!firstMatch(text, SIGNATURE)) {
      problems.push(`${brief.id}: brief names no separating feature`)
    }
    const normalized = text
      .toLowerCase()
      .replace(/[^a-z ]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
    const duplicate = seen.get(normalized)
    if (duplicate) problems.push(`${brief.id}: shares a brief with ${duplicate}`)
    else seen.set(normalized, brief.id)
    if (hair && garment) {
      const key = `${brief.destination}|${hair}|${garment}`
      const twin = pairs.get(key)
      if (twin) problems.push(`${brief.id}: same head and garment as ${twin}`)
      else pairs.set(key, brief.id)
    }
  }
  return problems
}
