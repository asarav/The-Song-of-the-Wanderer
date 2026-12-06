import { describe, expect, it } from 'vitest'

import {
  budgetProblems,
  cardProblems,
  layoutProblems,
  pictureProblems,
  SCREENS,
  type Budgets,
} from './ui-check'

function budgets(overrides: Partial<Budgets> = {}): Budgets {
  return {
    version: 3,
    viewportHeight: 900,
    viewports: ['1280', '768'],
    destinationMaxPlaces: 7,
    destinationMaxRoutes: 6,
    marketMaxGoods: 10,
    screens: Object.fromEntries(
      SCREENS.map((screen) => [
        screen,
        { maxViewportHeights: { '1280': 1.05, '768': 1.2 } },
      ]),
    ),
    ...overrides,
  }
}

function live(): Record<string, Record<string, number>> {
  return Object.fromEntries(SCREENS.map((screen) => [screen, { '1280': 1, '768': 1.1 }]))
}

const artPlate = `export function ArtPlate({ art }: { art: ArtAsset }) {
  return <img className={\`art-plate art-plate-\${art.kind}\`} src={art.src} alt={art.alt} />
}`

describe('map card', () => {
  const unvisited =
    'Port Cyprus The Cyprus crossing 3 days from Ugarit You have not traded in Cyprus. ' +
    "A market's prices are learned by standing in it, or by asking someone who has just come from there."
  const current = 'Port Ugarit You are standing here.'

  it('passes a card that makes a price be learned by standing there', () => {
    expect(cardProblems({ 'dest.cyprus': unvisited, 'dest.ugarit': current })).toEqual([])
  })

  it('fails a card that names a price at a port never stood in', () => {
    const problems = cardProblems({
      'dest.cyprus': `${unvisited} Copper 22 shekels there`,
      'dest.ugarit': current,
    })
    expect(problems).toContain(
      'the map card names a price at a port the traveller has not stood in',
    )
  })

  it('fails when the card does not render for the chosen place', () => {
    expect(cardProblems({ 'dest.ugarit': current })).toContain(
      'the map card did not render for a chosen place (dest.cyprus)',
    )
  })
})

describe('picture contract', () => {
  it('passes the component and the named thumbnails', () => {
    const files = {
      'src/ui/ArtPlate.tsx': artPlate,
      'src/ui/App.tsx':
        '<img className="portrait" src={art.src} alt={art.alt} /><ArtPlate art={art} />',
    }
    expect(pictureProblems(files, '')).toEqual([])
  })

  it('rejects a reading picture that bypasses ArtPlate', () => {
    const errors = pictureProblems({ 'src/ui/App.tsx': '<img src={art.src} alt="" />' }, '')
    expect(errors.join('\n')).toContain('a reading picture bypasses ArtPlate')
  })

  it('rejects inline width or height on any picture', () => {
    const errors = pictureProblems(
      { 'src/ui/App.tsx': '<img className="portrait" width={40} src={x} alt="" />' },
      '',
    )
    expect(errors.join('\n')).toContain('sets its own size inline')
  })

  it('rejects a size class or inline style passed to ArtPlate', () => {
    const errors = pictureProblems(
      {
        'src/ui/App.tsx':
          '<ArtPlate art={art} className="hero" /><ArtPlate art={art} style={{ height: 300 }} />',
      },
      '',
    )
    expect(errors.join('\n')).toContain('ArtPlate takes no size class')
    expect(errors.join('\n')).toContain('ArtPlate takes no inline style')
  })

  it('rejects a new hard-coded picture height', () => {
    const errors = pictureProblems({}, '.art-plate-huge { height: 900px; }')
    expect(errors.join('\n')).toContain('a new picture size bypasses ArtPlate: .art-plate-huge')
  })

  it('rejects a changed height in an allowed picture rule', () => {
    const errors = pictureProblems({}, '.art-plate { max-height: 28rem; }')
    expect(errors.join('\n')).toContain('sets max-height: 28rem; the contract is 14rem')
  })

  it('rejects a changed height behind a comment above the rule', () => {
    const errors = pictureProblems(
      {},
      '/* one measure for every reading picture. */\n.art-plate { max-height: 20rem; }',
    )
    expect(errors.join('\n')).toContain('sets max-height: 20rem; the contract is 14rem')
  })

  it('rejects a changed height behind a comment containing braces', () => {
    const errors = pictureProblems(
      {},
      '/* the frame { fixed } */\n.art-plate { max-height: 20rem; }',
    )
    expect(errors.join('\n')).toContain('sets max-height: 20rem; the contract is 14rem')
  })

  it('rejects a changed thumbnail size', () => {
    const errors = pictureProblems({}, '.portrait { width: 4rem; height: 4rem; }')
    expect(errors.join('\n')).toContain('picture rule .portrait sets width: 4rem')
  })
})

describe('measured viewport budgets', () => {
  it('passes a screen measured under its ceiling', () => {
    expect(budgetProblems(budgets(), live())).toEqual([])
  })

  it('rejects a live screen that grew past its budget', () => {
    const measured = live()
    measured.journey = { '1280': 1.2, '768': 1.1 }
    expect(budgetProblems(budgets(), measured).join('\n')).toContain(
      'screen journey measured 1.2 viewport heights at 1280; the budget is 1.05',
    )
  })

  it('rejects a missing screen measurement and an unknown screen', () => {
    const data = budgets()
    delete data.screens.scene
    data.screens.stage = data.screens.journey!
    const measured = live()
    delete measured.destination
    measured.stage = { '1280': 1, '768': 1 }
    const errors = budgetProblems(data, measured).join('\n')
    expect(errors).toContain('screen scene has no measured viewport budget')
    expect(errors).toContain('ui budgets name unknown screen stage')
    expect(errors).toContain('screen destination has no live measurement at 1280')
    expect(errors).toContain('live measurement names unknown screen stage')
  })

  it('rejects a budget file with no viewports', () => {
    expect(budgetProblems(budgets({ viewports: [] }), live()).join('\n')).toContain(
      'ui budgets name no measured viewports',
    )
  })
})

describe('layout contracts', () => {
  const app =
    '<header className="destination-head"></header><details className="roads-out"></details><Sketch />'
  const css =
    '.destination-head { position: sticky; } .destination-place-list { display: grid; } .place-tabs { display: flex; } .roads-out { margin: 0; }'

  it('passes the sticky heading, two-up places, tabs and roads fold', () => {
    expect(layoutProblems(app, css)).toEqual([])
  })

  it('fails a lost sticky heading or a second map renderer', () => {
    expect(layoutProblems(app, '.destination-place-list { display: grid; }').join('\n')).toContain(
      'missing layout contract: .destination-head { position: sticky;',
    )
    expect(layoutProblems(`${app}<RegionalSketch />`, css).join('\n')).toContain(
      'a second map renderer exists',
    )
  })
})
