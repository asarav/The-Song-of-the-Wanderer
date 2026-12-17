import { useEffect, useRef } from 'react'

import { addressFor, knackHeld } from '@engine/culture'
import { createDslContent } from '@engine/content'
import { conflictLine, fightOptions, parleyChance, refusalOf, standingBand } from '@engine/conflict'
import { deriveScene, type SceneChoiceCost } from '@engine/narrative'
import { bodyOf } from '@engine/state'
import { formatDisplayDate } from '@engine/time'
import { wildCrimeOffers, type CrimeOfferView } from '@engine/views'
import { wildOffers } from '@engine/wild'
import { useGameStore } from '@store/gameStore'
import { artFor } from './art'
import { ArtPlate } from './ArtPlate'
import { JourneyStrip } from './RoadsScreen'
import {
  DISPOSITION_LABELS,
  conflictCue,
  conflictFacts,
  conflictGroups,
  conflictLabel,
  conflictPlate,
  conflictPortrait,
  dispositionOf,
  lastExchange,
  lastExchangeLines,
  parleyCost,
  parleyLine,
  stanceOf,
} from './conflict-view'
import { wildActionLabel } from './labels'
import { WildPlate } from './WildPlate'
import { Story, useBeats } from './reading'
import { passageKey } from './story'
import { shekels } from './units'

// --- scene surface ---

/** The closing step of a terminal choice: one reply, one way out, no result card. */
function SceneClosure() {
  const closure = useGameStore((s) => s.sceneClosure)
  const state = useGameStore((s) => s.state)
  const dismiss = useGameStore((s) => s.dismissSceneClosure)
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    if (closure) section.current?.focus()
  }, [closure?.id])
  if (!closure || !state) return null
  const actClosed = Boolean(state.player.flags['act1.curtain'])
  return (
    <section className="scene scene-closure" ref={section} tabIndex={-1}>
      <JourneyStrip />
      <h1 className="sr-only">Conversation closing</h1>
      {closure.speaker ? <p className="speaker">{closure.speaker}</p> : null}
      <p className="scene-closure-text">{closure.text}</p>
      {actClosed ? <p className="note">Act I is complete; the roads stay open.</p> : null}
      <div className="choices">
        <button
          type="button"
          className="choice scene-closure-leave"
          data-autofocus
          autoFocus
          onClick={dismiss}
        >
          {closure.leaveLabel}
        </button>
      </div>
    </section>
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

const FORCE_MOVES = new Set(['strike', 'shove', 'trip', 'grapple', 'disarm', 'terrain'])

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
  const stance = stanceOf(conflict)
  const cue = conflictCue(conflict, def)
  const plate = conflictPlate(conflict, def, variant, wild)
  const portrait = conflictPortrait(def)
  const groups = conflictGroups(conflict, def)
  const disposition = dispositionOf(def)
  const exchange = lastExchange(conflict)
  const exchangeLines = exchange ? lastExchangeLines(exchange, def) : []
  const signed = (value: number | undefined): string =>
    !value ? '' : value < 0 ? `−${Math.abs(value)}` : `+${value}`

  // A parley's refusal is the engine's, plus the one price the engine checks only
  // when the move resolves. The fight's refusals come from its own options.
  const reasons = new Map<string, string>()
  for (const move of [
    'bribe',
    'persuade',
    'intimidate',
    'flee',
    'fight',
    'around',
    'across',
  ] as const) {
    const reason = refusalOf(conflict, def, move, standingBand(state), body, wild)
    if (reason) reasons.set(move, reason)
  }
  if (def.bribe && state.player.money < def.bribe.silver) {
    reasons.set('bribe', `You need ${def.bribe.silver} silver.`)
  }
  if (def.crossing && state.player.money < def.crossing.acrossCost) {
    reasons.set('across', `You need ${def.crossing.acrossCost} silver.`)
  }

  // Only an answer that can be used now is a button. A refused move is not a dead
  // control; the stance, distance and the authored line say what is open.
  const visibleGroups = groups
    .map((group) => ({
      ...group,
      moves: group.moves.filter((move) => {
        const option = options.find((entry) => entry.move === move)
        return option ? option.available : !reasons.get(move)
      }),
    }))
    .filter((group) => group.moves.length > 0)

  return (
    <section
      className={`scene conflict conflict-${conflict.phase}`}
      tabIndex={-1}
      aria-label="A conflict"
    >
      <div className="conflict-layout">
        <div className="conflict-main">
          <figure className="conflict-art">
            <ArtPlate art={plate} />
          </figure>
          <h2 className="scene-title">{variant?.title ?? def.title}</h2>
          <div className="scene-head conflict-head">
            {portrait ? (
              <img className="portrait conflict-portrait" src={portrait.src} alt={portrait.alt} />
            ) : null}
            <div>
              <p className="speaker">{def.enemy.name}</p>
              <p className="conflict-stance" data-stance={stance}>
                {def.crossing ? null : (
                  <>
                    <span className={`conflict-disposition is-${disposition}`}>
                      {DISPOSITION_LABELS[disposition]}
                    </span>
                    <strong>{stance}</strong>
                    <span className="conflict-sep" aria-hidden="true">
                      ·
                    </span>
                  </>
                )}
                <span className="conflict-facts">{conflictFacts(conflict)}</span>
              </p>
            </div>
          </div>
          <p className="scene-text">{variant?.text ?? ''}</p>
          {def.crossing ? null : (
            <div className="conflict-meters" aria-label="Enemy condition and morale">
              <div className="conflict-meter">
                <span className="conflict-meter-label">Condition</span>
                <span
                  className="conflict-meter-track"
                  role="meter"
                  aria-label="Enemy condition"
                  aria-valuemin={0}
                  aria-valuemax={def.enemy.condition}
                  aria-valuenow={conflict.condition}
                >
                  <span
                    className="conflict-meter-fill"
                    style={{
                      width: `${Math.max(0, Math.min(100, (conflict.condition / def.enemy.condition) * 100))}%`,
                    }}
                  />
                </span>
                {exchange && exchange.conditionDelta ? (
                  <small className="conflict-meter-delta">{signed(exchange.conditionDelta)}</small>
                ) : null}
              </div>
              <div className="conflict-meter">
                <span className="conflict-meter-label">Morale</span>
                <span
                  className="conflict-meter-track"
                  role="meter"
                  aria-label="Enemy morale"
                  aria-valuemin={0}
                  aria-valuemax={def.enemy.morale}
                  aria-valuenow={conflict.morale}
                >
                  <span
                    className="conflict-meter-fill"
                    style={{
                      width: `${Math.max(0, Math.min(100, (conflict.morale / def.enemy.morale) * 100))}%`,
                    }}
                  />
                </span>
                {exchange && exchange.moraleDelta ? (
                  <small className="conflict-meter-delta">{signed(exchange.moraleDelta)}</small>
                ) : null}
              </div>
            </div>
          )}
          {conflict.ended ? (
            <p className="conflict-line">{conflictLine(conflict, def)}</p>
          ) : cue ? (
            <p className="conflict-cue">{cue}</p>
          ) : null}
          {conflict.fledFailed ? (
            <p className="conflict-fled-failed" role="status">
              Your attempt to break away failed. There is no second run from this fight.
            </p>
          ) : null}
          {exchange && exchangeLines.length > 0 ? (
            <section className="conflict-exchange" aria-label="Last exchange">
              <h3>Last exchange</h3>
              <ul>
                {exchangeLines.map((line, index) => (
                  <li key={index}>{line}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {conflict.ended ? (
            <div className="conflict-actions">
              <button
                type="button"
                className="choice conflict-action is-leave"
                onClick={() => dispatch({ type: 'leaveConflict' })}
              >
                Step back
              </button>
            </div>
          ) : (
            visibleGroups.map((group) => (
              <section
                key={group.id}
                className={`conflict-group conflict-group-${group.id}`}
                aria-labelledby={`conflict-group-${group.id}`}
              >
                <h3 id={`conflict-group-${group.id}`} className="conflict-group-title">
                  {group.title}
                </h3>
                {group.note ? <p className="conflict-group-note">{group.note}</p> : null}
                <div className="conflict-actions">
                  {group.moves.map((move) => {
                    const option = options.find((entry) => entry.move === move)
                    const parley =
                      move === 'bribe' || move === 'persuade' || move === 'intimidate'
                        ? parleyChance({ state }, def, move)
                        : null
                    const chance =
                      option?.available && option.chance > 0
                        ? Math.round(option.chance * 100)
                        : parley !== null
                          ? Math.round(parley * 100)
                          : null
                    const line = option ? option.line : parleyLine(move, def)
                    const cost = parleyCost(move, def)
                    const meta =
                      chance !== null ? (cost ? `${cost} · ${chance}%` : `${chance}%`) : cost
                    const tone =
                      move === 'fight'
                        ? 'hostile'
                        : move === 'flee'
                          ? 'leave'
                          : option
                            ? FORCE_MOVES.has(move)
                              ? 'force'
                              : 'guile'
                            : move === 'around' || move === 'across'
                              ? 'crossing'
                              : 'social'
                    return (
                      <button
                        key={move}
                        type="button"
                        className={`choice conflict-action is-${tone}`}
                        onClick={() => dispatch({ type: 'conflictMove', move })}
                      >
                        <span className="conflict-action-head">
                          <span>{conflictLabel(move, def)}</span>
                          {meta ? <span className="conflict-action-meta">{meta}</span> : null}
                        </span>
                        {line ? <small className="conflict-action-line">{line}</small> : null}
                      </button>
                    )
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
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
  // The authored gathers are the place's own actions, never a runtime guess. A place that
  // stands on a town's ground is left back into the town, not onto a road (ADR-0090).
  const gathers = place ? wildOffers(place) : []

  return (
    <section className="scene wild-scene">
      <p className="eyebrow">{place?.at ? 'Outside the town' : 'Out in the wild'}</p>
      <h2>{place?.name ?? 'The wild'}</h2>
      {place ? (
        <figure className="wild-plate-figure" aria-hidden="true">
          <WildPlate kind={place.kind} />
        </figure>
      ) : null}
      {variant?.text ? (
        <p className="beat">
          <strong>{variant.title}.</strong> {variant.text}
        </p>
      ) : null}
      {gathers.length > 0 ? (
        <>
          <h3>What you can do here</h3>
          <div className="actions wild-gathers">
            {gathers.map((action) => (
              <button
                key={action}
                type="button"
                className="btn"
                onClick={() => dispatch({ type: 'wildAction', action })}
              >
                {wildActionLabel(action)}
              </button>
            ))}
          </div>
        </>
      ) : null}
      {offers.length > 0 ? (
        <>
          <h3>Crimes here</h3>
          <CrimeOffers offers={offers} />
        </>
      ) : null}
      <div className="actions">
        <button type="button" className="btn" onClick={() => dispatch({ type: 'leaveWild' })}>
          {place?.at ? 'Back to the town' : 'Back to the road'}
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
          <span className="crime-witness">
            <strong>{crime.witnessNow}</strong>
          </span>
          <button
            type="button"
            className="btn small crime"
            title={crime.text}
            onClick={() => dispatch({ type: 'crime', entry: crime.id })}
          >
            <span className="crime-tag">Crime</span> Attempt it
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

  const closure = useGameStore((s) => s.sceneClosure)
  const scene = state && !closure ? deriveScene(state, index, createDslContent(index)) : null
  const story = useBeats(scene?.text ?? '')
  const sceneId = scene ? `${scene.dialogue}:${scene.node}` : null
  const answerOutcome = useGameStore((s) => s.answerOutcome)

  // A new scene node replaces the control the reader just used, so put focus on the
  // scene itself rather than letting it fall to the body.
  useEffect(() => {
    if (sceneId) sceneSection.current?.focus()
  }, [sceneId])

  if (!state) return null
  if (closure) return <SceneClosure />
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
      <JourneyStrip />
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
        paused={false}
        onDone={() => {
          if (scene) markPassageRead(passageKey.scene(scene.dialogue, scene.node))
        }}
      />
      {/* The line the last answer printed, while this same node is still in front of it. */}
      {story.done && answerOutcome && scene.node === answerOutcome.node ? (
        <p className="scene-answer">{answerOutcome.text}</p>
      ) : null}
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
                  className={`choice${choice.intent ? ` intent-${choice.intent}` : ''}`}
                  data-intent={choice.intent}
                  disabled={!choice.available}
                  title={note}
                  aria-describedby={note ? noteId : undefined}
                  onClick={() => command(choice.index)}
                >
                  {choice.text}
                  {choice.endsConversation ? (
                    <small className="choice-ends">Ends conversation</small>
                  ) : null}
                  {choice.cost ? (
                    <small className="choice-cost">{choiceCostLabel(choice.cost)}</small>
                  ) : null}
                  {choice.forfeit ? (
                    <small className="choice-forfeit">{choice.forfeit}</small>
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
