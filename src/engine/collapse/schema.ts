/**
 * The collapse is an authored reset (ADR-0056, ADR-0063). One content entity names
 * the region, the roads that close and open, what is lost, the factions that re-form,
 * the relationships that scatter, and the fate of every pre-collapse thread. The
 * engine applies it once; nothing here is generated at runtime.
 */

import { z } from 'zod'

import { POST_COLLAPSE_FATES } from '../state'

export const CollapseLossSchema = z
  .object({
    silver: z.int().min(0).optional(),
    goods: z
      .array(z.object({ item: z.string().min(1), quantity: z.int().min(1) }).strict())
      .optional(),
  })
  .strict()

/** One authored pre-collapse thread and how it comes out of the reset. */
export const CollapseThreadFateSchema = z
  .object({
    thread: z.string().min(1),
    fate: z.enum(POST_COLLAPSE_FATES),
    note: z.string().min(1).optional(),
  })
  .strict()

export const CollapseEntitySchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    text: z.string().min(1),
    /** The region id the authored point of no return belongs to. */
    region: z.string().min(1),
    /** Old roads close; both lists are authored, never computed. */
    closes: z.array(z.string().min(1)),
    opens: z.array(z.string().min(1)),
    loses: CollapseLossSchema,
    /** Characters whose relationships scatter; the trust is lost, not the person. */
    scatters: z.array(z.string().min(1)),
    /** Factions that re-form: their standing starts again at `unknown`. */
    reforms: z.array(z.string().min(1)),
    /** Every pre-collapse thread known to content declares its fate. */
    threads: z.array(CollapseThreadFateSchema).min(1),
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
  })
  .strict()

export type CollapseEntity = z.infer<typeof CollapseEntitySchema>
export type CollapseLoss = z.infer<typeof CollapseLossSchema>
export type CollapseThreadFate = z.infer<typeof CollapseThreadFateSchema>
