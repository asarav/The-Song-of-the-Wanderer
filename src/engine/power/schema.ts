/**
 * The epilogue power (ADR-0059, ADR-0064). One authored act, offered once, only in
 * the epilogue, at a visible cost. It is never combat power and never the answer to
 * the divine mystery. Nothing here is generated at runtime.
 */

import { z } from 'zod'

import { RELATIONSHIP_DIMENSIONS } from '../state'
import { POWER_ACT } from './record'

export { EPILOGUE_FLAG, POWER_ACT, PowerStateSchema } from './record'
export type { PowerState } from './record'

/** Every cost the engine knows how to spend. A cost outside this list is refused. */
export const POWER_COST_KEYS = ['silver', 'days', 'relationship'] as const

/** A power may never touch these: they decide a fight. */
export const POWER_COMBAT_EFFECTS = ['health', 'conflict', 'affliction', 'treatment'] as const

/** A power may never touch these: they would answer the mystery. */
export const POWER_MYSTERY_EFFECTS = ['knowledge', 'learnPower', 'learnWork'] as const

/**
 * What the act spends, authored. At least one cost must be positive, so a free power
 * cannot be written; every cost is visible before the player commits.
 */
export const PowerCostSchema = z
  .object({
    silver: z.int().min(0).optional(),
    /** Days the act takes, advanced through the ordinary calendar. */
    days: z.int().min(0).optional(),
    /** Trust given up; `delta` is negative. The person is not deleted. */
    relationship: z
      .object({
        character: z.string().min(1),
        dimension: z.enum(RELATIONSHIP_DIMENSIONS),
        delta: z.int().max(-1),
      })
      .strict()
      .optional(),
  })
  .strict()
  .refine(
    (costs) =>
      (costs.silver ?? 0) > 0 || (costs.days ?? 0) > 0 || costs.relationship !== undefined,
    { message: 'a power must declare a visible cost' },
  )

/** A named human signs the scene, as with any authored content. */
export const PowerReviewSchema = z
  .object({
    owner: z.string().min(1),
    note: z.string().min(1).optional(),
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

export const EpiloguePowerSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    /** The text the player reads before committing; it states the cost. */
    text: z.string().min(1),
    /** The cost line, shown before committing. Every number in `costs` appears here. */
    costText: z.string().min(1),
    act: z.literal(POWER_ACT),
    costs: PowerCostSchema,
    /**
     * The authored consequence, applied through the ordinary effect pipeline. A
     * `power` effect inside it is refused: once means once.
     */
    effects: z.array(z.unknown()).max(10).optional(),
    review: PowerReviewSchema,
    ...envelope,
  })
  .strict()

export type EpiloguePowerEntity = z.infer<typeof EpiloguePowerSchema>
export type PowerCost = z.infer<typeof PowerCostSchema>
