/**
 * The screens the layout preflight measures. One list, imported by both the browser
 * entry (`src/measure.tsx`) and the Node runner (`tools/ui-measure.ts`), so a screen
 * cannot be measured at one place and rendered at another.
 *
 * The list is the current direction: the map cockpit, a crossing, the four rail
 * sheets, a scene and the Roads passage sheet. The place card is measured through the
 * map's card reader, not as a screen of its own. Roads is measured as the sheet itself:
 * its own-pace list and the conditional scheduled section must fit without the panel or
 * either list scrolling or clipping (ADR-0076).
 */
export const MEASURE_SCREENS = [
  'map',
  'crossing',
  'journal',
  'characters',
  'cargo',
  'settings',
  'scene',
  'roads',
] as const

export const MEASURE_VIEWPORTS = ['1280', '768'] as const
export const MEASURE_HEIGHT = 900
