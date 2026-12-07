import { describe, expect, it } from 'vitest'

import { placeActionFor } from './place'

describe('place actions', () => {
  it('opens trade as a sheet and passage on the map, never as a second screen', () => {
    expect(placeActionFor('trade')).toEqual({
      kind: 'trade',
      label: 'Trade at the market',
    })
    expect(placeActionFor('passage')).toEqual({
      kind: 'road',
      label: 'Choose a road on the map',
    })
  })
})
