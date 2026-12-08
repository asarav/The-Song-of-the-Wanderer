/**
 * A modal reading surface.
 *
 * The map stays the base. A place, a market or a crossing opens over it rather than
 * growing the page below it. Escape and a click on the surrounding wash close the
 * surface; focus enters it, stays inside it, and returns to the control that opened it.
 */

import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  'summary',
].join(',')

export function Dialog({
  labelledBy,
  onClose,
  className,
  children,
}: {
  labelledBy: string
  onClose: () => void
  className?: string
  children: ReactNode
}) {
  const panel = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  // The handler is kept current by an effect rather than written during render: a ref is
  // not render state, and the listeners below read it after mount anyway.
  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusable = () =>
      Array.from(panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
        (element) => !element.hasAttribute('hidden') && element.getClientRects().length > 0,
      )

    const first = panel.current?.querySelector<HTMLElement>('[data-autofocus]') ?? focusable()[0]
    first?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close.current()
        return
      }
      if (event.key !== 'Tab') return

      const items = focusable()
      if (items.length === 0) {
        event.preventDefault()
        panel.current?.focus()
        return
      }
      const firstItem = items[0]
      const lastItem = items.at(-1)
      if (!firstItem || !lastItem) return
      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault()
        lastItem.focus()
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault()
        firstItem.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [])

  const reading = (
    <div
      className="dialog-wash"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close.current()
      }}
    >
      <div
        ref={panel}
        className={className ? `dialog-panel ${className}` : 'dialog-panel'}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
      >
        {children}
      </div>
    </div>
  )

  // A modal must escape the map's stacking context; otherwise the rail and the chart
  // controls can paint above it even though the dialog asks for the top layer. During a
  // server render there is no body to portal into, so the markup is returned inline.
  if (typeof document === 'undefined') return reading
  return createPortal(reading, document.body)
}
