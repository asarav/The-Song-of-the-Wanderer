/**
 * Crime is authored data (ADR-0065). Stealing, robbing and murdering use the same
 * grammar in a town, a city and a wild place: a requirement, an authored witness
 * condition, the act's own movement of the one honor axis, and — when there is a
 * witness — the faction's standing, a guard response and a rival's opened favour.
 * Nothing here is generated at runtime.
 */

import { z } from 'zod'

import { WILD_KINDS } from '../wild/schema'
import type { DEED_KINDS } from '../state'

export const CRIME_KINDS = ['steal', 'rob', 'murder'] as const
export type CrimeKind = (typeof CRIME_KINDS)[number]

/** The honor deed each crime performs. The act is the act, witnessed or not. */
export const CRIME_DEEDS: Record<CrimeKind, (typeof DEED_KINDS)[number]> = {
  steal: 'stole',
  rob: 'robbed',
  murder: 'murdered',
}

const condition = z
  .object({
    all: z.array(z.unknown()).optional(),
    any: z.array(z.unknown()).optional(),
    not: z.unknown().optional(),
  })
  .passthrough()

/** The authored guard/faction answer to a witnessed crime. */
export const CrimeResponseSchema = z
  .object({
    /** The authored conflict scene the guards open; it must exist in `conflicts/`. */
    encounter: z.string().min(1),
    /** The rival whose favour this answer opens, if any. */
    rival: z.string().min(1).optional(),
    /** The authored guard variant that answers this crime, when one fits it best. */
    variant: z.string().min(1).optional(),
  })
  .strict()

export const CrimePayoffSchema = z
  .object({
    silver: z.int().min(1).optional(),
    goods: z
      .array(z.object({ item: z.string().min(1), quantity: z.int().min(1) }).strict())
      .optional(),
  })
  .strict()
  .refine((payoff) => payoff.silver !== undefined || (payoff.goods ?? []).length > 0, {
    message: 'a crime must name what it yields',
  })

/**
 * The authored sentences the screen shows beside an act. They are data, not prose
 * generated at runtime, and the gate checks the payoff line against the numbers the
 * act actually yields.
 */
export const CrimeOfferSchema = z
  .object({
    /** The authored requirement, required whenever the act has a `when`. */
    requirement: z.string().min(1).optional(),
    risk: z.string().min(1),
    payoff: z.string().min(1),
  })
  .strict()

export const CrimeSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    text: z.string().min(1),
    kind: z.enum(CRIME_KINDS),
    /** The faction whose standing falls and whose guards answer when caught. */
    faction: z.string().min(1),
    /** Where it can be attempted: authored destinations, places and/or wild kinds. */
    destinations: z.array(z.string().min(1)).optional(),
    places: z.array(z.string().min(1)).optional(),
    wilds: z.array(z.enum(WILD_KINDS)).optional(),
    /** The authored requirement before it is offered. */
    when: condition.optional(),
    /** The authored condition under which there is a witness. */
    witnessed: condition,
    /**
     * The sentence the square gives when the same act is tried again on the same day. An
     * act that paid every press was a slot machine, not a theft: the first press is the
     * crime, and the second finds the stall already watched (M9r-T03).
     */
    repeat: z.string().min(1).optional(),
    offer: CrimeOfferSchema,
    payoff: CrimePayoffSchema.optional(),
    response: CrimeResponseSchema,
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
  .refine((crime) => crime.when === undefined || crime.offer.requirement !== undefined, {
    message: 'a crime with a requirement needs its authored sentence',
    path: ['offer', 'requirement'],
  })

export type CrimeEntity = z.infer<typeof CrimeSchema>
export type CrimeResponse = z.infer<typeof CrimeResponseSchema>
