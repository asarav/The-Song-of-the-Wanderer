import { useEffect, useRef } from 'react'

import { addressFor, knackHeld } from '@engine/culture'
import { createDslContent } from '@engine/content'
import { conflictLine, conflictOffers, enemyStatuses, fightOptions } from '@engine/conflict'
import { deriveScene, type SceneChoiceCost } from '@engine/narrative'
import { bodyOf } from '@engine/state'
import { formatDisplayDate } from '@engine/time'
import { wildCrimeOffers, type CrimeOfferView } from '@engine/views'
import { useGameStore } from '@store/gameStore'
import { artFor } from './art'
import { Story, useBeats } from './reading'
import { passageKey } from './story'
import { shekels } from './units'

// --- scene surface ---

export function SceneExitCard() {
  const exit = useGameStore((s) => s.sceneExit)
  const onRoad = useGameStore((s) => Boolean(s.state?.narrative.journey))
  const actClosed = useGameStore((s) => Boolean(s.state?.player.flags['act1.curtain']))
  // A conflict is staged on the scene screen. The card must not be able to step around it.
  const conflict = useGameStore((s) => Boolean(s.state?.narrative.conflict))
  const pending = useGameStore((s) => Boolean(s.state?.narrative.pending))
  const dismiss = useGameStore((s) => s.dismissSceneExit)
  const openQuarter = useGameStore((s) => s.openQuarter)
  if (!exit) return null

  return (
    <aside className="scene-exit" aria-label="The moment closes">
      <p className="eyebrow">The moment closes</p>
      <h2>{exit.speaker ?? 'The road'}</h2>
      {exit.outcome ? <p className="scene-exit-outcome">{exit.outcome}</p> : null}
      {actClosed ? <p className="scene-exit-act">Act I is complete; the roads stay open.</p> : null}
      {exit.destination && exit.destinationId && !onRoad && !conflict && !pending ? (
        <button
          type="button"
          className="note scene-exit-next scene-exit-jump"
          title={`Open the quarter of ${exit.destination} on the map`}
          onClick={() => {
            openQuarter()
          }}
        >
          Now: {exit.destination} · open the quarter
        </button>
      ) : exit.destination ? (
        <p className="note scene-exit-next">
          {onRoad ? 'Next' : 'Now'}: {exit.destination}
        </p>
      ) : null}
      {exit.night ? (
        <p className="note scene-exit-night">
          Night has fallen. The day is not lost; it waits beyond this card.
        </p>
      ) : null}
      <button type="button" className="btn small" onClick={dismiss}>
        Continue
      </button>
    </aside>
  )
}

/** How long a passing day stays on screen; the CSS fade runs for the same window. */

function choiceCostLabel(cost: SceneChoiceCost): string {
  const parts: string[] = []
  if (cost.money) parts.push(shekels(cost.money))
  for (const item of cost.items ?? []) {
    parts.push(`${item.quantity} ${item.name.toLowerCase()}`)
  }
  if (cost.cargo) {
    parts.push(`${cost.cargo} cargo ${cost.cargo === 1 ? 'item' : 'items'}`)
  }
  if (cost.days) parts.push(`${cost.days} ${cost.days === 1 ? 'day' : 'days'}`)
  if (cost.health) parts.push(`${cost.health} health`)
  return `Costs ${parts.join(' · ')}`
}

const CONFLICT_LABELS: Record<string, string> = {
  bribe: 'Offer silver',
  persuade: 'Persuade',
  intimidate: 'Intimidate',
  flee: 'Flee',
  fight: 'Fight',
  feint: 'Feint',
  strike: 'Strike',
  sand: 'Throw sand',
  ranged: 'Throw from a distance',
  guard: 'Guard',
  trip: 'Trip it',
  grapple: 'Grapple',
  disarm: 'Disarm it',
  distract: 'Distract it',
  shove: 'Drive it back',
  terrain: 'Use the ground',
  around: 'Go around (days)',
  across: 'Cross the ford',
}

/** One conflict, one screen, one decision (ADR-0057). */
function ConflictPanel() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const dispatch = useGameStore((s) => s.dispatch)
  if (!state) return null
  const conflict = state.narrative.conflict
  if (!conflict) return null
  const def = index.conflicts.get(conflict.encounter)
  if (!def) return <p className="empty">The encounter has gone missing.</p>
  const variant = def.variants.find((v) => v.id === conflict.variant) ?? def.variants[0]
  const wild = state.narrative.wild?.place ?? null
  const body = bodyOf(state)
  const options = fightOptions({ state }, def, wild)
  const statuses = enemyStatuses(conflict)
  return (
    <section className="scene conflict" tabIndex={-1} aria-label="A conflict">
      <h2 className="scene-title">{variant?.title ?? def.title}</h2>
      <p className="scene-text">{variant?.text ?? ''}</p>
      <p className="conflict-line">{conflictLine(conflict, def)}</p>
      <p className="conflict-state">
        {conflict.phase === 'fight' ? 'A fight' : 'Before violence'} · distance {conflict.distance}{' '}
        · enemy morale {conflict.morale} · its condition {conflict.condition}
        {statuses.length > 0 ? ` · it is ${statuses.join(', ')}` : ''}
      </p>
      {conflict.ended ? (
        <button className="choice" onClick={() => dispatch({ type: 'leaveConflict' })}>
          Step back
        </button>
      ) : (
        <div className="scene-choices">
          {conflictOffers(conflict, def, body, wild).map((move) => {
            const option = options.find((entry) => entry.move === move)
            return (
              <button
                key={move}
                className="choice"
                title={option ? `${option.line} ${Math.round(option.chance * 100)}%` : undefined}
                onClick={() => dispatch({ type: 'conflictMove', move })}
              >
                {CONFLICT_LABELS[move] ?? move}
              </button>
            )
          })}
        </div>
      )}
      {conflict.phase === 'fight' && !conflict.ended ? (
        <details className="conflict-ground">
          <summary>What the ground offers</summary>
          <ul>
            {options.map((option) => (
              <li key={option.move}>
                <strong>{option.label}</strong> {option.line}{' '}
                {option.available ? `${Math.round(option.chance * 100)}%` : option.reason}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  )
}

/**
 * The wild scene the traveller is standing in. It is the Scene screen, not a second one:
 * the authored crime offers are shown here, with their requirement, risk and payoff.
 * Gathering is not wired here; this surface exists so crime in the wild can be taken.
 */
function WildPanel() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const dispatch = useGameStore((s) => s.dispatch)

  if (!state) return null
  const wild = state.narrative.wild
  if (!wild) return null
  const place = index.wilds.get(wild.place)
  const variant = place?.variants.find((entry) => entry.id === wild.variant)
  const offers = wildCrimeOffers(state, index)

  return (
    <section className="scene wild-scene">
      <p className="eyebrow">Out in the wild</p>
      <h2>{place?.title ?? 'The wild'}</h2>
      {variant?.text ? <p className="beat">{variant.text}</p> : null}
      {offers.length > 0 ? (
        <>
          <h3>Crimes here</h3>
          <CrimeOffers offers={offers} />
        </>
      ) : null}
      <div className="actions">
        <button type="button" className="btn" onClick={() => dispatch({ type: 'leaveWild' })}>
          Back to the road
        </button>
      </div>
    </section>
  )
}

/**
 * The authored crime offers at a place. Each names its requirement, its risk and its
 * payoff in authored sentences, and the act runs through the ordinary reducer command.
 */
function CrimeOffers({ offers }: { offers: readonly CrimeOfferView[] }) {
  const dispatch = useGameStore((s) => s.dispatch)

  return (
    <ul className="list crime-offers">
      {offers.map((crime) => (
        <li key={crime.id} className="crime-offer">
          <strong>{crime.title}</strong>
          <span className="note">
            {crime.requirement ? `Requires: ${crime.requirement}. ` : ''}
            Risk: {crime.risk} Payoff: {crime.payoff}
          </span>
          <button
            type="button"
            className="btn small"
            title={crime.text}
            onClick={() => dispatch({ type: 'crime', entry: crime.id })}
          >
            Attempt it
          </button>
        </li>
      ))}
    </ul>
  )
}

export function Scene() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const dispatch = useGameStore((s) => s.dispatch)
  const markPassageRead = useGameStore((s) => s.markPassageRead)
  const choices = useRef<HTMLDivElement>(null)
  const sceneSection = useRef<HTMLElement>(null)

  const scene = state ? deriveScene(state, index, createDslContent(index)) : null
  const story = useBeats(scene?.text ?? '')
  const sceneId = scene ? `${scene.dialogue}:${scene.node}` : null
  const hasSceneExit = useGameStore((s) => Boolean(s.sceneExit))

  // A new scene node replaces the control the reader just used, so put focus on the
  // scene itself rather than letting it fall to the body. If a scene-exit card is up,
  // leave focus on the card: focusing the scene would scroll the transition out of view
  // and make the next scene feel like a cut.
  useEffect(() => {
    if (sceneId && !hasSceneExit) sceneSection.current?.focus()
  }, [sceneId, hasSceneExit])

  if (!state) return null
  if (state.narrative.conflict) return <ConflictPanel />
  if (state.narrative.wild && !state.narrative.pending) return <WildPanel />
  if (!scene) return <p className="empty">Nothing is waiting.</p>

  const command = (choice: number) =>
    dispatch(
      scene.event ? { type: 'resolveEncounter', choice } : { type: 'chooseDialogue', choice },
    )

  const speakerArt = artFor(scene.speaker ? index.characters.get(scene.speaker)?.art : undefined)
  // Only the form that means something. A stranger is not told how strangers are greeted;
  // the guest line appears when the traveller is actually received — by this person's
  // regard, or by the customs knack — so it reads as a small welcome, never a caption.
  // The stranger form stays authored, for the reading that carries the forms (knack.customs).
  const speakerId = scene.speaker
  const received =
    (speakerId ? (state.narrative.relationships[speakerId]?.trust ?? 0) : 0) >= 2 ||
    knackHeld(state, 'knack.customs')
  const addressLine = speakerId && received ? addressFor(state, index, speakerId, 'guest') : null
  // The beat's own picture, then the speaker's portrait. The stage never borrows the
  // place's hero, because the world behind this scene already shows that place.
  const sceneArt = artFor(scene.art)
  const beatArt = sceneArt ?? speakerArt
  const finalBeatArt = artFor(scene.beatArt?.at(-1))

  return (
    <section className="scene" ref={sceneSection} tabIndex={-1}>
      <h1 className="sr-only">{scene.speakerName ? `${scene.speakerName} speaks` : 'A scene'}</h1>
      <DialogueRecorder
        dialogue={scene.dialogue}
        node={scene.node}
        speaker={scene.speakerName}
        text={scene.text}
        day={state.calendar.day}
        date={formatDisplayDate(state.calendar.day)}
      />
      {scene.speakerName ? (
        <div className="scene-head">
          {speakerArt && story.done ? (
            <img className="portrait speaker-portrait" src={speakerArt.src} alt={speakerArt.alt} />
          ) : null}
          <p className="speaker">{scene.speakerName}</p>
          {addressLine ? <p className="note address-line">{addressLine}</p> : null}
        </div>
      ) : null}
      <Story
        story={story}
        nextFocus={choices}
        beatArt={beatArt}
        beatArts={scene.beatArt}
        doneArt={finalBeatArt ?? sceneArt}
        paused={hasSceneExit}
        onDone={() => {
          if (scene) markPassageRead(passageKey.scene(scene.dialogue, scene.node))
        }}
      />
      {story.done ? (
        <div className="choices" ref={choices} tabIndex={-1}>
          {scene.choices.map((choice) => {
            /*
             * A locked answer's reason is the narrator, not the traveler. Kept inside
             * the button it read as part of the line, so "I have tin." was followed by
             * "You have no tin" in the same breath. It sits under the answer instead.
             */
            const noteId = `choice-note-${choice.index}`
            const note = choice.available ? undefined : choice.reason
            return (
              <div key={choice.index} className="choice-row">
                <button
                  type="button"
                  className="choice"
                  disabled={!choice.available}
                  title={note}
                  aria-describedby={note ? noteId : undefined}
                  onClick={() => command(choice.index)}
                >
                  {choice.text}
                  {choice.cost ? (
                    <small className="choice-cost">{choiceCostLabel(choice.cost)}</small>
                  ) : null}
                </button>
                {note ? (
                  <small id={noteId} className="locked">
                    {note}
                  </small>
                ) : null}
              </div>
            )
          })}
        </div>
      ) : null}
    </section>
  )
}

/** Records the line actually shown, once per node, for the Journal's conversation log. */
function DialogueRecorder({
  dialogue,
  node,
  speaker,
  text,
  day,
  date,
}: {
  dialogue: string
  node: string
  speaker: string | null
  text: string
  day: number
  date: string
}) {
  const noteDialogue = useGameStore((s) => s.noteDialogue)

  useEffect(() => {
    noteDialogue({ key: `${dialogue}:${node}`, dialogue, node, speaker, text, day, date })
  }, [dialogue, node, speaker, text, day, date, noteDialogue])

  return null
}

/**
 * One first-voyage hint at a time, chosen by where the traveler is standing. The old
 * onboarding panel listed every lesson at once; this follows the actual first errands and
 * disappears once the first crossing is a deed.
 */

// --- end scene surface ---
