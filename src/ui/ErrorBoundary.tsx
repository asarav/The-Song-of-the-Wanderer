/**
 * The last screen: a fault shows a readable panel, never a blank page.
 *
 * Two faults reach it. A render error in any surface is caught by `ErrorBoundary`; a
 * failure to load the authored packs is reported by the content module and rendered by
 * `App`. Both use the same panel, and both point at Reload, because the run is autosaved
 * after every accepted command.
 */

import { Component, type ErrorInfo, type ReactNode } from 'react'

interface InterfaceFailureProps {
  title: string
  message: string
  /** Tests pass their own action; the game reloads the page. */
  onReload?: () => void
}

/** The panel a player sees when the game cannot draw or cannot load its story. */
export function InterfaceFailure({ title, message, onReload }: InterfaceFailureProps) {
  return (
    <main className="crash">
      <div className="crash-alert" role="alert" aria-labelledby="crash-title">
        <h1 id="crash-title">{title}</h1>
        <p>{message}</p>
        <p className="crash-note">Your journey is saved after every action.</p>
        <button
          type="button"
          className="crash-reload"
          onClick={() => {
            if (onReload) onReload()
            else window.location.reload()
          }}
        >
          Reload the game
        </button>
      </div>
    </main>
  )
}

interface ErrorBoundaryState {
  failed: boolean
}

/**
 * Catches a render error in the tree below it. The error is logged for a bug report, and
 * the panel replaces the broken surface instead of unmounting the whole application.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { failed: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true }
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('The interface failed to draw', error, info.componentStack)
  }

  override render(): ReactNode {
    if (!this.state.failed) return this.props.children
    return (
      <InterfaceFailure
        title="The road stopped here"
        message="A screen failed to draw. This is a fault in the game, not in your journey."
      />
    )
  }
}
