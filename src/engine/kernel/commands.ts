/**
 * The command vocabulary.
 *
 * Commands are intents. They never carry state and never name a rule; the reducer
 * validates them against content and player state. Expected failure is a rejection, not
 * an exception (`docs/ARCHITECTURE.md` §2).
 *
 * Each command is a registry entry: a structural schema plus a handler. The schema only
 * rejects malformed intents; policy limits (how far time may jump, how much a passage
 * holds) stay in the handler, which owns the player-facing reason.
 */

import { z } from 'zod'
import type { ZodType } from 'zod'

import type { KernelContext } from './context'

export type Command =
  | { type: 'advanceTime'; days: number }
  | { type: 'travel'; route: string; mode: string }
  | { type: 'explore'; x: number; y: number; mode: 'foot' | 'boat' }
  | { type: 'book'; route: string; service: string }
  | { type: 'giveUpBooking' }
  | { type: 'abandonContract'; contract: string }
  | { type: 'buy'; item: string; quantity: number }
  | { type: 'sell'; item: string; quantity: number }
  | { type: 'provision'; supply: 'food' | 'water'; quantity: number }
  | { type: 'talkTo'; character: string }
  | { type: 'resolveEncounter'; choice: number }
  | { type: 'chooseDialogue'; choice: number }
  | {
      type: 'chooseChoice'
      choiceId: string
      dialogue?: string | undefined
      node?: string | undefined
    }
  | { type: 'rest'; days: number }
  | { type: 'work'; days: number }
  | { type: 'survivalAction'; action: 'hunt' | 'fish' | 'gather' | 'camp' | 'cook' }
  | { type: 'conflictMove'; move: string }
  | { type: 'leaveConflict' }
  | { type: 'wildAction'; action: string }
  | { type: 'enterWild'; place: string }
  | { type: 'leaveWild' }
  | { type: 'visitPlace'; place: string }
  | { type: 'honorDeed'; entry: string; caught: boolean }
  | { type: 'honorGate'; gate: string; escape?: string | undefined }
  | { type: 'crime'; entry: string }

export type CommandType = Command['type']

/**
 * One schema per command. `.strict()` so an interface bug (a stray field) is refused
 * rather than silently ignored.
 */
export const COMMAND_SCHEMAS: Record<CommandType, ZodType<Command>> = {
  advanceTime: z.object({ type: z.literal('advanceTime'), days: z.int() }).strict(),
  rest: z.object({ type: z.literal('rest'), days: z.int() }).strict(),
  work: z.object({ type: z.literal('work'), days: z.int() }).strict(),
  conflictMove: z.object({ type: z.literal('conflictMove'), move: z.string().min(1) }).strict(),
  leaveConflict: z.object({ type: z.literal('leaveConflict') }).strict(),
  wildAction: z.object({ type: z.literal('wildAction'), action: z.string().min(1) }).strict(),
  enterWild: z.object({ type: z.literal('enterWild'), place: z.string().min(1) }).strict(),
  leaveWild: z.object({ type: z.literal('leaveWild') }).strict(),
  visitPlace: z.object({ type: z.literal('visitPlace'), place: z.string().min(1) }).strict(),
  honorDeed: z
    .object({ type: z.literal('honorDeed'), entry: z.string().min(1), caught: z.boolean() })
    .strict(),
  honorGate: z
    .object({
      type: z.literal('honorGate'),
      gate: z.string().min(1),
      escape: z.string().min(1).optional(),
    })
    .strict(),
  crime: z.object({ type: z.literal('crime'), entry: z.string().min(1) }).strict(),
  survivalAction: z
    .object({
      type: z.literal('survivalAction'),
      action: z.enum(['hunt', 'fish', 'gather', 'camp', 'cook']),
    })
    .strict(),
  travel: z
    .object({ type: z.literal('travel'), route: z.string().min(1), mode: z.string().min(1) })
    .strict(),
  explore: z
    .object({
      type: z.literal('explore'),
      x: z.number().min(0).max(100),
      y: z.number().min(0).max(100),
      mode: z.enum(['foot', 'boat']),
    })
    .strict(),
  book: z
    .object({ type: z.literal('book'), route: z.string().min(1), service: z.string().min(1) })
    .strict(),
  giveUpBooking: z.object({ type: z.literal('giveUpBooking') }).strict(),
  abandonContract: z
    .object({ type: z.literal('abandonContract'), contract: z.string().min(1) })
    .strict(),
  buy: z.object({ type: z.literal('buy'), item: z.string().min(1), quantity: z.int() }).strict(),
  sell: z.object({ type: z.literal('sell'), item: z.string().min(1), quantity: z.int() }).strict(),
  provision: z
    .object({
      type: z.literal('provision'),
      supply: z.enum(['food', 'water']),
      quantity: z.int().min(1).max(12),
    })
    .strict(),
  talkTo: z.object({ type: z.literal('talkTo'), character: z.string().min(1) }).strict(),
  resolveEncounter: z.object({ type: z.literal('resolveEncounter'), choice: z.int() }).strict(),
  chooseDialogue: z.object({ type: z.literal('chooseDialogue'), choice: z.int() }).strict(),
  chooseChoice: z
    .object({
      type: z.literal('chooseChoice'),
      choiceId: z.string().min(1),
      dialogue: z.string().min(1).optional(),
      node: z.string().min(1).optional(),
    })
    .strict(),
}

/** A handler returns a reason to reject, or `null` when the intent was carried out. */
export type CommandHandler = (ctx: KernelContext, command: Command) => string | null

/** A command is its schema plus its handler; `reduce` reads the registry, never a switch. */
export interface CommandDefinition {
  schema: ZodType<Command>
  run: CommandHandler
}

/** Read a command's name from the registry. Returns `null` for anything unregistered. */
export function commandTypeOf(command: { type: string }): CommandType | null {
  return Object.prototype.hasOwnProperty.call(COMMAND_SCHEMAS, command.type)
    ? (command.type as CommandType)
    : null
}

/** Every command name known to the engine. Used by coverage and documentation checks. */
export function commandNames(): CommandType[] {
  return Object.keys(COMMAND_SCHEMAS).sort() as CommandType[]
}
