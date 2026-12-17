import { describe, expect, it } from 'vitest'

import { readUiCss } from './sourceText'

/**
 * Layout contract for the paced reader. The widths themselves belong to the browser, so
 * these pin the rules a regression would quietly break: one column when the card is
 * narrow, whole art at a bounded size, no numeric progress, and a touch-sized choice.
 */
const css = readUiCss().replace(/\s+/g, ' ')

describe('paced reader layout', () => {
  it('stacks the beat card from its own width, not the window', () => {
    expect(css).toContain('.story { container-type: inline-size; }')
    expect(css).toContain('@container (max-width: 26rem)')
    expect(css).toContain(
      '@container (max-width: 26rem) { .story-beat { grid-template-columns: 1fr;',
    )
  })

  it('shows whole art inside the reading column at its natural ratio', () => {
    // `<ArtPlate>` owns frame and size. The reading picture grows with its column and
    // keeps its whole frame: no viewport cap and no cover crop hide the edges.
    expect(css).toContain('.art-plate { display: block; width: 100%; height: auto;')
    expect(css).toMatch(/\.art-plate \{[^}]*max-height: none;/)
    expect(css).toMatch(/\.art-plate \{[^}]*object-fit: contain;/)
    expect(css).not.toMatch(/\.art-plate \{[^}]*object-fit: cover;/)
    expect(css).not.toContain('max-height: min(44svh, 28rem);')
    expect(css).toMatch(/\.art-plate-place,\s*\.art-plate-good\s*\{\s*width: 100%;/)
    // A portrait keeps its own ratio instead of filling the reading column (G19).
    expect(css).toMatch(/\.art-plate-portrait\s*\{\s*width: auto;/)
    expect(css).not.toContain('max-height: 14rem;')
    expect(css).not.toContain('.beat-art img {')
    expect(css).not.toContain('.passage-art img {')
    expect(css).not.toMatch(/\.hero-art img \{[^}]*max-height/)
    expect(css).not.toContain('aspect-ratio: 16 / 9')
  })

  it('does not let a hovered choice push the list sideways', () => {
    expect(css).toContain('.choices { display: flex; flex-direction: column;')
    expect(css).toMatch(/\.choices \{[^}]*overflow-x: clip;/)
    expect(css).not.toContain('transform: translateX(3px)')
    expect(css).not.toContain('box-shadow: -3px 0 0 0 #9b6245')
  })

  it('gives a text-only passage the whole width', () => {
    expect(css).toContain('.story-beat-text { grid-template-columns: 1fr; }')
  })

  it('shows progress as dots that wrap as a unit, with no numeric counter rule left', () => {
    expect(css).toContain('.beat-dots .dot.on { background: var(--bronze); }')
    expect(css).toContain('.story-next { display: flex; flex-wrap: wrap;')
    expect(css).not.toContain('.beat-count')
  })

  it('gives choices a comfortable touch target', () => {
    expect(css).toContain('min-height: 2.75rem;')
  })

  it('removes the beat fade outright under reduced motion', () => {
    // A 0.01ms duration still starts at the keyframe's opacity 0, so the first frame
    // would be blank and the content would depend on the animation finishing.
    const reduce = css.split('@media (prefers-reduced-motion: reduce)').slice(1).join(' ')
    expect(reduce).toContain('.story-beat { animation: none !important; }')
  })

  it('drifts the backdrop only when motion is welcome', () => {
    expect(css).toContain('@keyframes backdrop-drift')
    expect(css).toContain('animation: backdrop-drift 52s ease-in-out infinite alternate;')
    const reduce = css.split('@media (prefers-reduced-motion: reduce)').slice(1).join(' ')
    expect(reduce).toContain(
      '.backdrop-layer { animation: none !important; transform: none !important; }',
    )
    expect(reduce).toContain('.backdrop-layer { transition: none !important; }')
    expect(reduce).toContain('.stage > section, .stage > article { animation: none !important; }')
  })
})
