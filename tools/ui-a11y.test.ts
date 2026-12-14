import { describe, expect, it } from 'vitest'

import { accessibilityProblems, type A11ySnapshot } from './ui-a11y'

function snapshot(overrides: Partial<A11ySnapshot> = {}): A11ySnapshot {
  return {
    surface: 'map',
    width: 1280,
    lang: 'en',
    title: 'The Song of the Wanderer',
    mains: 1,
    headings: [{ level: 1, text: 'Map of Ugarit' }],
    images: [
      { src: '/art/ugarit.jpg', alt: 'The gate at Ugarit', decorative: false, hidden: false },
    ],
    controls: [
      { tag: 'button', text: 'Zoom in', name: 'Zoom in', hidden: false },
      { tag: 'link', text: 'Journal', name: 'Journal', hidden: false },
    ],
    duplicateIds: [],
    brokenReferences: [],
    hiddenFocusable: [],
    contrast: [],
    contrastChecked: 12,
    contrastUnresolved: 0,
    ...overrides,
  }
}

describe('accessibility gate', () => {
  it('passes a named, landmarked screen with labelled controls and images', () => {
    expect(accessibilityProblems(snapshot())).toEqual([])
  })

  it('fails a missing language, title and main landmark', () => {
    const problems = accessibilityProblems(snapshot({ lang: '', title: '', mains: 0 }))
    expect(problems).toContain('map at 1280: the document has no lang')
    expect(problems).toContain('map at 1280: the document has no title')
    expect(problems).toContain('map at 1280: expected one main landmark, found 0')
  })

  it('fails an unnamed control and a missing image alt', () => {
    const problems = accessibilityProblems(
      snapshot({
        controls: [{ tag: 'button', text: '', name: '', hidden: false }],
        images: [{ src: '/art/gate.jpg', alt: null, decorative: false, hidden: false }],
      }),
    )
    expect(problems).toContain('map at 1280: button has no accessible name ()')
    expect(problems).toContain('map at 1280: image /art/gate.jpg has no alt attribute')
  })

  it('fails an empty alt on a non-decorative image', () => {
    const problems = accessibilityProblems(
      snapshot({
        images: [{ src: '/art/gate.jpg', alt: '', decorative: false, hidden: false }],
      }),
    )
    expect(problems).toContain(
      'map at 1280: image /art/gate.jpg has empty alt text but is not decorative',
    )
  })

  it('fails skipped heading levels, duplicate ids and broken references', () => {
    const problems = accessibilityProblems(
      snapshot({
        headings: [
          { level: 1, text: 'Map' },
          { level: 3, text: 'The gate' },
        ],
        duplicateIds: ['main'],
        brokenReferences: ['aria-labelledby=nowhere'],
        hiddenFocusable: ['button'],
      }),
    )
    expect(problems).toContain(
      'map at 1280: heading level 3 follows 1 without an intermediate level',
    )
    expect(problems).toContain('map at 1280: duplicate id main')
    expect(problems).toContain(
      'map at 1280: broken ARIA or label reference aria-labelledby=nowhere',
    )
    expect(problems).toContain('map at 1280: focusable content is inside aria-hidden (button)')
  })

  it('fails text that reads below the contrast threshold', () => {
    const problems = accessibilityProblems(
      snapshot({
        contrast: [
          {
            label: 'span.meta',
            text: 'At this place \u00b7 Amnit',
            color: 'rgb(95, 87, 72)',
            background: 'rgb(209, 194, 172)',
            ratio: 4.08,
            threshold: 4.5,
          },
        ],
      }),
    )
    expect(problems).toContain(
      'map at 1280: span.meta reads at 4.08:1, below 4.5:1 ' +
        '(rgb(95, 87, 72) on rgb(209, 194, 172); "At this place \u00b7 Amnit")',
    )
  })

  it('fails a text pair that misses the bar by less than the old 0.005 tolerance', () => {
    const problems = accessibilityProblems(
      snapshot({
        contrast: [
          {
            label: 'p.note',
            text: 'The road is closed',
            color: 'rgb(87, 80, 63)',
            background: 'rgb(148, 140, 120)',
            ratio: 4.49,
            threshold: 4.5,
          },
        ],
      }),
    )
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain('reads at 4.49:1')
  })

  it('passes a text pair exactly at the bar', () => {
    expect(
      accessibilityProblems(
        snapshot({
          contrast: [
            {
              label: 'p.note',
              text: 'The road is open',
              color: 'rgb(87, 80, 63)',
              background: 'rgb(148, 140, 120)',
              ratio: 4.5,
              threshold: 4.5,
            },
          ],
        }),
      ),
    ).toEqual([])
  })

  it('names the forced state a failing text pair was read in', () => {
    const problems = accessibilityProblems(
      snapshot({
        contrast: [
          {
            label: 'button.btn',
            text: 'Continue',
            color: 'rgb(242, 233, 216)',
            background: 'rgb(218, 206, 184)',
            ratio: 1.29,
            threshold: 4.5,
            state: 'active',
          },
        ],
      }),
    )
    expect(problems).toContain(
      'map at 1280: button.btn on active reads at 1.29:1, below 4.5:1 ' +
        '(rgb(242, 233, 216) on rgb(218, 206, 184); "Continue")',
    )
  })

  it('fails a focus indicator that reads below 3:1 against its adjacent background', () => {
    const problems = accessibilityProblems(
      snapshot({
        contrast: [
          {
            label: 'button.btn',
            text: 'outline',
            color: 'rgb(201, 188, 164)',
            background: 'rgb(217, 205, 183)',
            ratio: 1.19,
            threshold: 3,
            state: 'focus-indicator',
            kind: 'indicator',
          },
        ],
      }),
    )
    expect(problems).toContain(
      'map at 1280: button.btn focus indicator (outline) reads at 1.19:1 against ' +
        'rgb(217, 205, 183), below 3:1',
    )
  })

  it('passes a focus indicator at or above 3:1', () => {
    const problems = accessibilityProblems(
      snapshot({
        contrast: [
          {
            label: 'button.btn',
            text: 'outline',
            color: 'rgb(122, 64, 49)',
            background: 'rgb(217, 205, 183)',
            ratio: 5.13,
            threshold: 3,
            state: 'focus-indicator',
            kind: 'indicator',
          },
        ],
      }),
    )
    expect(problems).toEqual([])
  })

  it('passes text at or above the threshold for its size', () => {
    const problems = accessibilityProblems(
      snapshot({
        contrast: [
          {
            label: 'h1',
            text: 'Ugarit',
            color: 'rgb(40, 30, 20)',
            background: 'rgb(250, 245, 235)',
            ratio: 13.4,
            threshold: 3,
          },
        ],
      }),
    )
    expect(problems).toEqual([])
  })
})
