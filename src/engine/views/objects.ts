/**
 * Objects the traveller knows about, at their current place.
 *
 * Truth lives in `world.objects` (an override) or the authored definition; this view
 * reveals only objects recorded in `knowledge.objects`. Knowing an object is not knowing
 * where every other object is.
 */

import { characterName, factionName, subjectName, type ContentIndex } from '../content'
import type { GameState, ObjectHolderState } from '../state'

export interface ObjectView {
  id: string
  name: string
  description: string
  kind: string
  condition: string
  /** "You", a person's name, a faction, or a place. */
  holder: string
  /** How the traveller came to know it. */
  learnedFrom: string
}

export interface ObjectPlacement {
  holder?: ObjectHolderState | undefined
  location?: string | undefined
  condition?: string | undefined
}

/** The current placement, with the authored placement as the default. */
export function objectPlacement(
  index: ContentIndex,
  state: GameState,
  id: string,
): ObjectPlacement | undefined {
  const def = index.objects.get(id)
  if (!def) return undefined
  const override = state.world.objects.find((entry) => entry.id === id)
  return {
    holder: override?.holder ?? def.holder,
    location: override?.location ?? def.location,
    condition: override?.condition ?? def.condition,
  }
}

export function objectHolderLabel(
  index: ContentIndex,
  holder: ObjectHolderState | undefined,
  location: string | undefined,
): string {
  if (holder) {
    if (holder.kind === 'player') return 'You'
    if (holder.kind === 'character') return characterName(index, holder.id ?? '')
    if (holder.kind === 'faction') return factionName(index, holder.id ?? '')
    return subjectName(index, holder.id ?? '')
  }
  if (location) return subjectName(index, location)
  return 'Nowhere you can name'
}

/** Known objects only, deterministically ordered by name. */
export function deriveObjects(index: ContentIndex, state: GameState): ObjectView[] {
  return Object.entries(state.knowledge.objects)
    .flatMap(([id, knowledge]) => {
      const def = index.objects.get(id)
      if (!def) return []
      const placement = objectPlacement(index, state, id)
      return [
        {
          id,
          name: def.name,
          description: def.description,
          kind: def.kind,
          condition: placement?.condition ?? 'sound',
          holder: objectHolderLabel(index, placement?.holder, placement?.location),
          learnedFrom: knowledge.source,
        },
      ]
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}
