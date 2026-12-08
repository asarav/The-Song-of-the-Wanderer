/**
 * Shared reading primitives: the toned prose, the beat pacer, and the paced passage.
 * They live outside App because the Journal reads entries and codex cards through the
 * same machinery as a scene.
 */

import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'

import { useGameStore } from '@store/gameStore'
import { artFor, type ArtAsset } from './art'
import { ArtPlate } from './ArtPlate'
import { beatAt, parseRuns, splitBeats } from './story'
import { nameTerms } from './terms'

/**
 * One run of prose. `**key words**` are set in bold instead of shown as markers, and the
 * proper names the slice uses are toned: places in the bronze of the maps, people in the
 * cool of the ink. The tone is a comfort preference, not content.
 */
export function Rich({ text }: { text: string }) {
  const index = useGameStore((s) => s.index)
  const runs = useMemo(() => parseRuns(text, nameTerms(index)), [text, index])

  return (
    <>
      {runs.map((run, key) =>
        run.bold ? (
          <strong key={key}>{run.text}</strong>
        ) : run.tone ? (
          <span key={key} className={`name name-${run.tone}`}>
            {run.text}
          </span>
        ) : (
          run.text
        ),
      )}
    </>
  )
}

/**
 * Reveal a passage one beat at a time. Pacing is presentation state, never a save field:
 * entering a scene again starts at its first beat.
 */
export function useBeats(text: string, startAtEnd = false) {
  const beats = useMemo(() => splitBeats(text), [text])
  const [shown, setShown] = useState(startAtEnd ? beats.length : 1)
  const [tracked, setTracked] = useState(text)

  // A new node or a new place resets the pacing. This is the sanctioned
  // "adjust state when a prop changes" pattern, not an effect.
  if (tracked !== text) {
    setTracked(text)
    setShown(startAtEnd ? splitBeats(text).length : 1)
  }

  const frame = beatAt(beats, shown)

  return {
    beats,
    current: frame.current,
    index: frame.index,
    total: frame.total,
    done: frame.done,
    next: () => setShown((value) => Math.min(value + 1, beats.length)),
  }
}

/**
 * The paced passage itself: one beat beside its picture, then the whole passage at once
 * with a different picture when the caller has one.
 */
export function Story({
  story,
  onDone,
  nextFocus,
  beatArt,
  beatArts,
  doneArt,
  paused = false,
}: {
  story: ReturnType<typeof useBeats>
  onDone?: () => void
  /** Where focus should land when the passage ends; defaults to the passage itself. */
  nextFocus?: RefObject<HTMLElement | null>
  /** A fallback picture for the passage, when a beat has no plate of its own. */
  beatArt?: ArtAsset | null | undefined
  /** One authored plate per beat, in the order the beats are read. */
  beatArts?: readonly string[] | undefined
  /** A different picture for the finished passage, when one exists. */
  doneArt?: ArtAsset | null
  /** The scene-exit card owns the only Continue while it is up. */
  paused?: boolean
}) {
  const passage = useRef<HTMLDivElement>(null)
  const finishing = story.index + 1 >= story.total
  const moveFocus = useRef(false)
  const shownArt = artFor(beatArts?.[story.index - 1]) ?? beatArt

  // The control unmounts with the last beat, which would drop focus onto <body>. An
  // effect runs after that commit; a frame callback would not run in a hidden tab.
  useEffect(() => {
    if (!story.done || !moveFocus.current) return
    moveFocus.current = false
    const target = nextFocus?.current ?? passage.current
    target?.focus()
  }, [story.done, nextFocus])

  const advance = () => {
    moveFocus.current = finishing
    story.next()
    if (finishing) onDone?.()
  }

  return (
    <>
      <div className="story" aria-live="polite" ref={passage} tabIndex={-1}>
        {story.done ? (
          <div className="story-complete">
            {doneArt ? (
              <figure className="passage-art">
                <ArtPlate art={doneArt} />
              </figure>
            ) : null}
            {story.beats.map((beat, index) => (
              <p key={index}>
                <Rich text={beat} />
              </p>
            ))}
          </div>
        ) : (
          <div className={shownArt ? 'story-beat' : 'story-beat story-beat-text'}>
            {shownArt ? (
              <figure className={`beat-art beat-art-${shownArt.kind}`}>
                <ArtPlate art={shownArt} />
              </figure>
            ) : null}
            <p className="beat">
              <Rich text={story.current} />
            </p>
          </div>
        )}
      </div>
      {story.done || paused ? null : (
        <div className="story-next">
          <button type="button" className="btn primary" onClick={advance}>
            Continue
          </button>
          <span className="beat-dots" aria-hidden="true">
            {Array.from({ length: story.total }, (_, index) => (
              <span key={index} className={index < story.index ? 'dot on' : 'dot'} />
            ))}
          </span>
        </div>
      )}
    </>
  )
}
