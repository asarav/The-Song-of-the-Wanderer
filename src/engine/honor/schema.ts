/**
 * Honor is one axis (ADR-0055, ADR-0062): an authored deed moves it, a caught deed
 * also lowers faction standing and leaves a witness, and an authored gate always has
 * a way around it. The engine is pure; the same save replays the same consequences.
 */

import { z } from 'zod'

import { DEED_KINDS } from '../state'

export const HONOR_ESCAPE_KINDS = ['restitution', 'debt', 'blame', 'leave-town'] as const
export type HonorEscapeKind = (typeof HONOR_ESCAPE_KINDS)[number]

/** One authored way around a gate, never a wall. */
export const HonorEscapeSchema = z
  .object({
    id: z.string().min(1),
    kind: z.enum(HONOR_ESCAPE_KINDS),
    title: z.string().min(1),
    text: z.string().min(1),
    /** Restitution's price in silver. */
    silver: z.int().min(1).optional(),
    /** A debt's price in days. */
    days: z.int().min(1).optional(),
  })
  .strict()

const envelope = {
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
}

/** One authored deed: what it does to honor, and the faction a caught deed hurts. */
export const HonorDeedEntrySchema = z
  .object({
    id: z.string().min(1),
    kind: z.literal('deed'),
    title: z.string().min(1),
    text: z.string().min(1),
    deed: z.enum(DEED_KINDS),
    /** The faction whose standing falls when this deed is caught. */
    faction: z.string().min(1).optional(),
    ...envelope,
  })
  .strict()

/** One authored quest beat: honor at least `requires`, or an authored way around. */
export const HonorGateEntrySchema = z
  .object({
    id: z.string().min(1),
    kind: z.literal('gate'),
    title: z.string().min(1),
    text: z.string().min(1),
    requires: z.int().min(0).max(100),
    escapes: z.array(HonorEscapeSchema).min(1),
    ...envelope,
  })
  .strict()

export const HonorEntrySchema = z.discriminatedUnion('kind', [
  HonorDeedEntrySchema,
  HonorGateEntrySchema,
])

export type HonorEscape = z.infer<typeof HonorEscapeSchema>
export type HonorDeedEntry = z.infer<typeof HonorDeedEntrySchema>
export type HonorGateEntry = z.infer<typeof HonorGateEntrySchema>
export type HonorEntry = z.infer<typeof HonorEntrySchema>
