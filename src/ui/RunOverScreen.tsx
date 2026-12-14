import { runOver } from '@engine/state'
import { formatDisplayDate } from '@engine/time'
import { useGameStore } from '@store/gameStore'
import { TextSizeControl } from './ComfortControls'
import { shekels } from './units'

/**
 * The one screen a perilous run cannot walk away from.
 *
 * `runOver` blocks every command at zero health. Without a surface for it the player was
 * left on the last screen with silent refusals. This is the closing reading: what ended,
 * what was left, and the one control that starts again.
 */
export function RunOverScreen() {
  const state = useGameStore((s) => s.state)
  const index = useGameStore((s) => s.index)
  const reset = useGameStore((s) => s.reset)

  if (!state || !runOver(state)) return null
  const place =
    index.destinations.get(state.player.location)?.name ??
    index.routes.get(state.player.location)?.name ??
    state.player.location

  return (
    <main className="shell title-shell run-over" aria-labelledby="run-over-title">
      <section className="panel run-over-panel">
        <p className="eyebrow">Perilous road</p>
        <h1 id="run-over-title">The road ends here.</h1>
        <p className="run-over-lead">Your health is gone. This journey is over.</p>
        <p>
          You stopped at {place} on {formatDisplayDate(state.calendar.day)} with{' '}
          {shekels(state.player.money)}, {state.player.food} days of food and {state.player.water}{' '}
          days of water.
        </p>
        <p className="note">
          The road will not answer another command. Return to the title to begin a new journey.
        </p>
        <div className="actions">
          <button type="button" className="btn primary" onClick={reset}>
            Return to the title
          </button>
        </div>
        <TextSizeControl />
      </section>
    </main>
  )
}
