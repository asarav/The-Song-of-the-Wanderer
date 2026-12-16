import { describe, expect, it } from 'vitest'

import {
  budgetProblems,
  cardProblems,
  layoutProblems,
  pictureProblems,
  SCREENS,
  surfaceProblems,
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
      SCREENS.map((screen) => [screen, { maxViewportHeights: { '1280': 1.05, '768': 1.2 } }]),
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

describe('chart reading', () => {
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
      'the chart reading names a price at a port the traveller has not stood in',
    )
  })

  it('fails when the card does not render for the chosen place', () => {
    expect(cardProblems({ 'dest.ugarit': current })).toContain(
      'the chart reading did not render for a chosen place (dest.cyprus)',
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

  it('rejects a height limit on a reading picture', () => {
    const errors = pictureProblems({}, '.art-plate { max-height: 28rem; }')
    expect(errors.join('\n')).toContain(
      'picture rule .art-plate sets max-height: 28rem; the contract is min(44svh, 28rem)',
    )
  })

  it('rejects a height limit behind a comment above the rule', () => {
    const errors = pictureProblems(
      {},
      '/* one measure for every reading picture. */\n.art-plate { max-height: 20rem; }',
    )
    expect(errors.join('\n')).toContain(
      'picture rule .art-plate sets max-height: 20rem; the contract is min(44svh, 28rem)',
    )
  })

  it('rejects a height limit behind a comment containing braces', () => {
    const errors = pictureProblems(
      {},
      '/* the frame { fixed } */\n.art-plate { max-height: 20rem; }',
    )
    expect(errors.join('\n')).toContain(
      'picture rule .art-plate sets max-height: 20rem; the contract is min(44svh, 28rem)',
    )
  })

  it('rejects a reading picture that does not take its column width', () => {
    const errors = pictureProblems({}, '.art-plate { width: auto; }')
    expect(errors.join('\n')).toContain('sets width: auto; the contract is 100%')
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
    measured.journal = { '1280': 1.2, '768': 1.1 }
    expect(budgetProblems(budgets(), measured).join('\n')).toContain(
      'screen journal measured 1.2 viewport heights at 1280; the budget is 1.05',
    )
  })

  it('rejects a missing screen measurement and an unknown screen', () => {
    const data = budgets()
    delete data.screens.scene
    data.screens.stage = data.screens.journal!
    const measured = live()
    delete measured.map
    measured.stage = { '1280': 1, '768': 1 }
    const errors = budgetProblems(data, measured).join('\n')
    expect(errors).toContain('screen scene has no measured viewport budget')
    expect(errors).toContain('ui budgets name unknown screen stage')
    expect(errors).toContain('screen map has no live measurement at 1280')
    expect(errors).toContain('live measurement names unknown screen stage')
  })

  it('rejects a budget file with no viewports', () => {
    expect(budgetProblems(budgets({ viewports: [] }), live()).join('\n')).toContain(
      'ui budgets name no measured viewports',
    )
  })
})

describe('surface ownership', () => {
  const palette = [
    '/* --- palette: one owner per surface */',
    '.title-shell, .menu { background: var(--surface-title); }',
    '.title-shell .panel { background: var(--surface-title-panel); }',
    '.game-atlas, .game-scene, .game-atlas .sidebar, .game-scene .sidebar { background: var(--surface-cockpit); }',
    '.game-atlas .map-world, .map-canvas { background: var(--surface-chart); }',
    '.map-canvas .map-frame:not(.map-frame-local) { background: var(--surface-chart-frame); }',
    '.stage .panel, .scene, .map-journey .panel, .dialog-panel { background: var(--surface-stone); }',
    '.ledger-screen { background: var(--surface-ledger-back); }',
    '.map-canvas-local .map-frame { background: var(--surface-local-map); }',
    '.art-plate { background: var(--surface-art-frame); }',
  ].join('\n')

  it('accepts one solid owner for every named surface', () => {
    expect(surfaceProblems(palette)).toEqual([])
  })

  it('fails a wash, a grain layer, a blend or a filter', () => {
    expect(
      surfaceProblems(`${palette}\n.backdrop-wash { background: #000; }`).join('\n'),
    ).toContain('the retired overlay .backdrop-wash is still present')
    expect(surfaceProblems(`${palette}\n.backdrop-grain { opacity: .3; }`).join('\n')).toContain(
      'the retired overlay .backdrop-grain is still present',
    )
    expect(
      surfaceProblems(`${palette}\n.art-plate { mix-blend-mode: overlay; }`).join('\n'),
    ).toContain('a mix-blend-mode shortcut is still present')
    expect(
      surfaceProblems(`${palette}\n.art-plate { filter: saturate(.8); }`).join('\n'),
    ).toContain('a CSS filter or backdrop-filter is still present')
  })

  it('fails a second owner for a surface and a missing title band', () => {
    expect(
      surfaceProblems(`${palette}\n.scene { background: var(--surface-stone); }`).join('\n'),
    ).toContain('surface --surface-stone has 2 owners; expected one')
    expect(
      surfaceProblems(
        palette.replace('background: var(--surface-title)', 'background: #181512'),
      ).join('\n'),
    ).toContain('the title has no solid --surface-title owner')
  })

  it('fails a literal second owner, a portrait fill, an inset map shadow or a pseudo-scrim', () => {
    expect(surfaceProblems(`${palette}\n.art-plate { background: #b6aa92; }`).join('\n')).toContain(
      'surface .art-plate still has a non-token background',
    )
    expect(
      surfaceProblems(`${palette}\n.portrait { background: var(--parchment-deep); }`).join('\n'),
    ).toContain('surface .portrait still has a non-token background')
    expect(
      surfaceProblems(`${palette}\n.map-frame { box-shadow: inset 0 0 2px #000; }`).join('\n'),
    ).toContain('surface .map-frame still has an inset shadow')
    expect(
      surfaceProblems(`${palette}\n.map-frame::before { content: ''; inset: 0; }`).join('\n'),
    ).toContain('surface .map-frame::before uses a pseudo-element overlay')
  })

  it('fails a chart frame that also paints the local map', () => {
    expect(
      surfaceProblems(
        palette.replace('.map-canvas .map-frame:not(.map-frame-local)', '.map-canvas .map-frame'),
      ).join('\n'),
    ).toContain('the chart-frame surface also paints the local map')
  })

  it('fails a reintroduced superseded palette block', () => {
    expect(surfaceProblems(`${palette}\n/* --- middle ground: old layer */`).join('\n')).toContain(
      'a superseded palette block is still present',
    )
  })
})

describe('layout contracts', () => {
  const app = [
    '<h1 className="sr-only">Map of {here}</h1>',
    "<section className={active ? 'map-world' : 'map-world map-world-passive'}",
    "className={`${active ? 'map-world' : 'map-world map-world-passive'}${inspection ? ' has-reading' : ''}`}",
    'aria-label="World zoom"',
    '<Sketch />',
    '<LocalSketch onVisit={(entry) => { visitPlace(entry.id) }} onHover={setHoveredMark} />',
    '<Sketch onHover={setHoveredPlace} />',
    '<PlaceCard onTrade={open} onRoad={open} onClose={close} />',
    '<DedicatedScreen label="Journal">',
    '{roadsOpen || travelRoute ? <Roads onClose={close} /> : null}',
    '<Market onClose={close} />',
    '</section>',
  ].join('')
  const css =
    '.map-world { position: absolute; } .map-canvas { display: grid; } .map-hud { display: flex; } .map-inspector { position: absolute; } .stage-ledger { position: absolute; } .ledger-screen { overflow: auto; } .game-scene { height: 100dvh; } .dialog-panel { position: relative; } .map-card { display: grid; } .map-journey { inset: 0 0 0 var(--rail-w); } .game-atlas .sidebar .nav { flex-direction: row; }'

  it('passes the chart world, the reading margin and the dedicated ledgers', () => {
    expect(layoutProblems(app, css)).toEqual([])
  })

  it('fails a rail sheet that came back over the chart', () => {
    expect(layoutProblems(`${app}<RailSheet label="Journal">`, css).join('\n')).toContain(
      'the traveller ledgers are still rail sheets over the chart',
    )
  })

  it('fails a coast depth that came back', () => {
    expect(layoutProblems(`${app}The coast`, css).join('\n')).toContain(
      'the retired coast depth is still in the chart',
    )
  })

  it('fails a full-stage market or a second place page', () => {
    expect(
      layoutProblems(`${app}screen === 'market' ? <Market /> : null`, css).join('\n'),
    ).toContain('the retired market page is still routed as a top-level screen')
    expect(layoutProblems(`${app}function Place() {}`, css).join('\n')).toContain(
      'the retired Place page is still rendered',
    )
  })

  it('fails a lost map cockpit or a second map renderer', () => {
    expect(layoutProblems(app, '.map-canvas { display: grid; }').join('\n')).toContain(
      'missing chart-world contract: .map-world {',
    )
    expect(layoutProblems(`${app}<RegionalSketch />`, css).join('\n')).toContain(
      'a second map renderer exists',
    )
  })

  it('fails a second list of places beside the chart', () => {
    expect(layoutProblems(`${app}<ol className="map-place-list">`, css).join('\n')).toContain(
      'places are still listed beside the chart instead of inside it',
    )
  })

  it('fails a crossing under the rail', () => {
    const noJourney = css.replace('.map-journey { inset: 0 0 0 var(--rail-w); }', '')
    expect(layoutProblems(app, noJourney).join('\n')).toContain(
      'the crossing is not offset past the traveller rail',
    )
  })

  it('fails a tablet rail navigation that stays a column', () => {
    const noRow = css.replace('.game-atlas .sidebar .nav { flex-direction: row; }', '')
    expect(layoutProblems(app, noRow).join('\n')).toContain(
      'the tablet rail navigation is still a column',
    )
  })
})
