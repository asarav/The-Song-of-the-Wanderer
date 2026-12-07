/**
 * The persisted record of the one epilogue power (ADR-0059, ADR-0064). This module
 * deliberately imports nothing from `state`: the state schema imports it, so a cycle
 * would make the enum init read an undefined table.
 */

import { z } from 'zod'

/** The only act where the power may be spent. */
export const POWER_ACT = 'epilogue' as const

/** The flag an authored epilogue scene sets; the engine reads it and nothing else. */
export const EPILOGUE_FLAG = 'act.epilogue'

/** The record of a spent power. It is written once and never cleared. */
export const PowerStateSchema = z
  .object({
    id: z.string().min(1),
    act: z.literal(POWER_ACT),
    day: z.int().min(0),
  })
  .strict()

export type PowerState = z.infer<typeof PowerStateSchema>
