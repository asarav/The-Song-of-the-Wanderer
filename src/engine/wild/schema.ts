/**
 * A wild place is authored content: forest, canyon, mountain, cave, tomb or ruin
 * (ADR-0061). The engine turns an authored action into a seeded yield, so the same
 * save replays the same gathering. It never forces a conflict and never rolls an
 * unseeded die; the variant tables are clamped conditions, authored ahead.
 */

import { z } from 'zod'

export const WILD_KINDS = ['forest', 'canyon', 'mountain', 'cave', 'tomb', 'ruin'] as const
export type WildKind = (typeof WILD_KINDS)[number]

/** What the traveller may do out in the open. */
export const WILD_ACTIONS = ['forage', 'hunt', 'mine', 'harvest'] as const
export type WildAction = (typeof WILD_ACTIONS)[number]

export interface WildActionRow {
  food?: number
  water?: number
  silver?: number
  goods?: number
  /** The seeded spread above the base; `cursor.nextInt(0, spread)` draws it. */
  spread: number
}

/**
 * The authored base yields, pinned. `docs/design/wild-places.md` carries the same
 * table in a fenced `wild-tables` block; `pnpm wild:check` compares the two.
 */
export const WILD_ACTIONS_TABLE: Record<WildAction, WildActionRow> = {
  forage: { food: 2, water: 1, spread: 1 },
  hunt: { food: 1, silver: 4, spread: 2 },
  mine: { silver: 3, goods: 1, spread: 1 },
  harvest: { food: 3, goods: 1, spread: 1 },
}

const condition = z
  .object({
    all: z.array(z.unknown()).optional(),
    any: z.array(z.unknown()).optional(),
    not: z.unknown().optional(),
  })
  .passthrough()

/** One authored variant of a wild place; the seed and the conditions pick one. */
export const WildVariantSchema = z
  .object({
    id: z.string().min(1),
    weight: z.int().min(1),
    when: condition.optional(),
    title: z.string().min(1),
    text: z.string().min(1),
  })
  .strict()

/** What a gather can leave behind; a place authors only what it gives. */
export const WildYieldSchema = z
  .object({
    food: z.int().min(1).optional(),
    water: z.int().min(1).optional(),
    silver: z.int().min(1).optional(),
    goods: z
      .array(z.object({ item: z.string().min(1), quantity: z.int().min(1) }).strict())
      .optional(),
    knowledge: z.string().min(1).optional(),
    thread: z.string().min(1).optional(),
  })
  .strict()

export const WildPlaceSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    kind: z.enum(WILD_KINDS),
    /** The authored actions this place offers; never a runtime guess. */
    actions: z.array(z.enum(WILD_ACTIONS)).min(1),
    /** The good an action that yields goods gathers, e.g. grave cloth. */
    goods: z.string().min(1).optional(),
    /** A journal or codex entry the first gather in the place gives. */
    knowledge: z.string().min(1).optional(),
    /** A quest line the place hands on, the first gather only. */
    thread: z.string().min(1).optional(),
    /** The short name the chart writes beside the mark once the place is known. */
    name: z.string().min(1),
    /** Where the place sits; projected by the one map projection, like every mark. */
    geo: z.object({ lon: z.number(), lat: z.number() }).strict(),
    /**
     * The town whose ground it stands on, when it can be walked to from a harbor. A place
     * with `at` draws on that town's quarter and is entered from there (ADR-0090).
     */
    at: z.string().min(1).optional(),
    /** Where it draws on that town's quarter, in 0–150 × 0–100 sketch units. */
    localPosition: z.object({ x: z.number(), y: z.number() }).strict().optional(),
    variants: z.array(WildVariantSchema).min(1),
  })
  .strict()

export const WildPlaceEntitySchema = WildPlaceSchema.extend({
  pack: z.string().min(1).optional(),
  contentVersion: z.int().min(0).optional(),
  tags: z.array(z.string()).optional(),
  provenance: z
    .object({
      confidence: z.enum([
        'documented',
        'strongly-supported',
        'plausible',
        'fictional',
        'unresolved',
      ]),
      sources: z.array(z.string()),
      notes: z.string().optional(),
    })
    .strict(),
  art: z.string().min(1).optional(),
}).strict()

/** The open wild place in front of the traveller, if one is open (ADR-0061). */
export const WildSceneSchema = z
  .object({
    place: z.string().min(1),
    variant: z.string().min(1),
    taken: z.int().min(0),
  })
  .strict()

export type WildPlaceDef = z.infer<typeof WildPlaceSchema>
export type WildPlaceEntity = z.infer<typeof WildPlaceEntitySchema>
export type WildVariant = z.infer<typeof WildVariantSchema>
export type WildYield = z.infer<typeof WildYieldSchema>
export type WildScene = z.infer<typeof WildSceneSchema>
