/**
 * Authored decorative ground for the quarter sketch.
 *
 * Kept apart from the React surface so the map audit can read the data without pulling
 * the UI. Every field is a closed cubic path: ground that no one surveyed should not
 * regress to a hard-edged quadrilateral.
 */

export interface LocalFieldView {
  d: string
  tone: 'a' | 'b' | 'c'
}

export const LOCAL_FIELDS: readonly LocalFieldView[] = [
  { d: 'M -8 11 C 6 2 21 4 29 13 C 35 22 25 31 9 30 C -4 29 -12 19 -8 11 Z', tone: 'a' },
  { d: 'M 127 6 C 140 1 153 7 155 17 C 156 28 146 32 134 28 C 123 24 120 13 127 6 Z', tone: 'b' },
  { d: 'M -10 39 C 4 32 19 35 22 46 C 25 56 15 61 3 58 C -8 55 -15 46 -10 39 Z', tone: 'b' },
  {
    d: 'M 131 35 C 142 30 154 35 155 45 C 156 56 146 59 137 55 C 128 51 125 41 131 35 Z',
    tone: 'a',
  },
  { d: 'M -2 68 C 11 63 23 68 22 80 C 21 92 9 95 -3 89 C -11 84 -10 73 -2 68 Z', tone: 'c' },
  {
    d: 'M 130 66 C 141 61 153 66 155 77 C 156 89 144 93 133 87 C 125 83 123 72 130 66 Z',
    tone: 'c',
  },
]

/** Unnamed town blocks. Architecture, so these stay rectilinear; they are rounded and
 * rotated only to avoid a grid of identical sheds. */
export const LOCAL_BLOCKS: readonly (readonly [number, number, number, number, number])[] = [
  [8, 12, 8, 4, 0],
  [18, 18, 5, 8, 0],
  [132, 13, 7, 6, 0],
  [140, 27, 8, 4, 0],
  [6, 48, 6, 9, 0],
  [13, 58, 5, 5, 0],
  [134, 58, 7, 5, 0],
  [141, 69, 6, 8, 0],
  [16, 78, 8, 5, 0],
  [24, 84, 5, 6, 0],
  [124, 89, 9, 5, 0],
  [114, 94, 6, 4, 0],
  [4, 22, 5, 5, 0],
  [146, 44, 5, 7, 0],
  [58, 92, 8, 4, 0],
  [77, 95, 6, 4, 0],
]

export const LOCAL_TREES: readonly (readonly [number, number])[] = [
  [14, 27],
  [21, 32],
  [27, 11],
  [129, 20],
  [137, 18],
  [145, 36],
  [10, 63],
  [15, 73],
  [133, 78],
  [142, 82],
  [120, 94],
  [31, 89],
]

export const LOCAL_WALL_TOWERS: readonly (readonly [number, number])[] = [
  [15, 55],
  [19, 29],
  [35, 11],
  [63, 6],
  [87, 14],
  [99, 34],
  [97, 60],
  [84, 82],
  [57, 91],
  [31, 83],
]
