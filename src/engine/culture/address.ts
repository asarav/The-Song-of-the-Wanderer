/**
 * How one person addresses another.
 *
 * A culture authors a few forms — a stranger, a guest, a superior — and the scene shows
 * the one that fits. It never rewrites dialogue prose: the line is shown above the
 * speaker's first beat, so the words stay the author's and the form stays the culture's.
 */

import type { AddressForm, ContentIndex } from '../content'
import type { GameState } from '../state'

export type AddressAudience = AddressForm['audience']

/** The form this culture uses for this audience, falling back to its plain register. */
export function addressFor(
  state: GameState,
  index: ContentIndex,
  speakerId: string,
  audience: AddressAudience = 'stranger',
): string | null {
  const character = index.characters.get(speakerId)
  if (!character) return null
  const culture = character.culture ? index.cultures.get(character.culture) : undefined
  const forms = culture?.address ?? []
  if (forms.length === 0) return null

  const exact = forms.find((form) => form.audience === audience)
  if (exact) return exact.text
  // Someone the traveller knows well falls back to the familiar register; everyone else
  // to the plain one. Still one authored line each, never a generated sentence.
  const trust = state.narrative.relationships[speakerId]?.trust ?? 0
  const preferred = trust >= 4 ? 'familiar' : 'plain'
  const fallback = forms.find((form) => form.register === preferred)
  if (fallback) return fallback.text
  const plain = forms.find((form) => form.register === 'plain')
  if (plain) return plain.text
  return forms[0]?.text ?? null
}

/**
 * Whether the speaker is here to be addressed at all. A scene with a dead or absent
 * speaker never shows an address line; the venue is not the culture.
 */
export function speakerPresentAt(
  state: GameState,
  index: ContentIndex,
  speakerId: string,
): boolean {
  const character = index.characters.get(speakerId)
  if (!character) return false
  const runtime = state.narrative.characterStates[speakerId]
  const status = runtime?.status ?? 'alive'
  if (status !== 'alive') return false
  const home = runtime?.location ?? character.home
  return home === state.player.location
}
