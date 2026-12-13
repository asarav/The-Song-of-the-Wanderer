/**
 * Broken fixtures for the narrative-room gates.
 *
 * One rule broken per test, so a gate that stops checking fails here even while the real
 * design folder stays clean.
 */

import { describe, expect, it } from 'vitest'

import { checkBench, hashPage, type SnapshotEntry } from './bench'
import { checkCards, renderCard, type CardData } from './cards'
import { checkCanon, statusOf } from './canon-check'
import { audit, auditDialogue } from './clarity-audit'
import { BUDGETS, checkBrief, renderBrief, TOTAL_BUDGET } from './room-brief'
import { checkStories, type StorySnapshot } from './story'

const CARD: CardData = {
  who: 'Ada',
  nodes: ['yard'],
  wants: 'Ada: the firing finished',
  knows: 'the tin is late',
  conceals: 'pride',
  wontSay: 'stop',
  changes: [{ effect: 'relationship', text: 'Ada warms' }],
  understand: 'helping without taking',
  voice: 'imperatives',
  forbidden: 'a moral',
}

const TEMPLATE =
  '## Who speaks\n\n{{who}}\n\n## Nodes\n\n{{nodes}}\n\n## What changes\n\n{{changes}}\n'

function storySnapshot(overrides: Partial<StorySnapshot> = {}): StorySnapshot {
  const approved = [
    '---',
    'id: test-story',
    'status: approved',
    'scenes: [dlg.test]',
    'characters: [char.test]',
    '---',
    '',
    '# test-story',
    '',
    '## Premise',
    'A premise.',
    '',
    '## Human want and values',
    'Ada wants the count to stay true, and she will not shade the pan. The value is fairness.',
    '',
    '## Reader',
    'The reader knows nothing of the yard.',
    '',
    '## Beginning, middle, end',
    'A turn.',
    '',
    '## Character arcs',
    'An arc.',
    '',
    '## Causal outline',
    'A cause.',
    '',
    '## Scene outline',
    '- dlg.test',
    '',
    '## Draft',
    'Written.',
    '',
    '## Audit',
    'Holds.',
    '',
    '## Review',
    '2026-11-29. Read the scene. Reader test: pass.',
    '',
    '## Endings',
    '- char.test: keeps the yard.',
    '',
  ].join('\n')

  return {
    stories: new Map([['test-story.md', approved]]),
    dialogues: new Map([['dlg.test', true]]),
    characters: new Set(['char.test']),
    coverage: { 'dlg.test': { story: 'test-story' } },
    ...overrides,
  }
}

describe('canon:check', () => {
  it('reads the status field and refuses a missing one', () => {
    expect(statusOf('---\nstatus: canon\n---\n\n# x')).toBe('canon')
    expect(statusOf('# no front matter')).toBe('missing')
    const problems = checkCanon({
      files: new Map([['loose.md', '# loose']]),
      register: '# register',
    })
    expect(
      problems.some((problem) => problem.includes('loose.md') && problem.includes('status')),
    ).toBe(true)
  })

  it('requires canon to be registered and lets a folder line cover it', () => {
    const files = new Map([['characters/ada.md', '---\nstatus: canon\n---\n']])
    expect(checkCanon({ files, register: '- `characters/`' })).toEqual([])
    expect(checkCanon({ files, register: '- nothing here' })[0]).toContain('not listed')
  })

  it('refuses content that cites a draft, a non-canon or a missing design document', () => {
    const files = new Map([
      ['00-timeline.md', '---\nstatus: canon\n---\n'],
      ['dialogue-audit.md', '---\nstatus: draft\n---\n'],
    ])
    const register = '- `00-timeline.md`\n- `cast.json`'
    const cite = (text: string) => new Map([['src/content/packs/slice/x.json', text]])

    expect(
      checkCanon({
        files,
        register,
        content: cite('see docs/design/00-timeline.md and docs/design/cast.json'),
      }),
    ).toEqual([])
    expect(
      checkCanon({ files, register, content: cite('see docs/design/dialogue-audit.md') })[0],
    ).toContain('not canon')
    expect(checkCanon({ files, register, content: cite('see docs/design/ghost.md') })[0]).toContain(
      'does not exist',
    )
  })

  it('requires canon data files to be registered', () => {
    expect(
      checkCanon({ files: new Map(), register: '# register', canonJson: ['facts.json'] })[0],
    ).toContain('facts.json')
    expect(
      checkCanon({ files: new Map(), register: '- `facts.json`', canonJson: ['facts.json'] }),
    ).toEqual([])
  })

  it('does not require drafts or machine folders to be registered', () => {
    const files = new Map([
      ['dialogue-audit.md', '---\nstatus: draft\n---\n'],
      ['generated/facts.md', '# generated'],
      ['briefs/x.md', '# brief'],
    ])
    expect(checkCanon({ files, register: '' })).toEqual([])
  })
})

describe('story:check', () => {
  it('accepts a complete approved story that covers its scene', () => {
    expect(checkStories(storySnapshot())).toEqual([])
  })

  it.each(['Reader', 'Review'])('fails an approved story with no %s section', (heading) => {
    const snapshot = storySnapshot()
    const text = snapshot.stories.get('test-story.md') ?? ''
    const start = text.indexOf(`## ${heading}`)
    expect(start).toBeGreaterThanOrEqual(0)
    const next = text.indexOf('## ', start + 3)
    snapshot.stories.set('test-story.md', text.slice(0, start) + (next < 0 ? '' : text.slice(next)))
    const problems = checkStories(snapshot)
    expect(problems.some((problem) => problem.includes(`missing "${heading}"`))).toBe(true)
  })

  it('fails an approved story that still has a TODO', () => {
    const snapshot = storySnapshot()
    const text = snapshot.stories.get('test-story.md')?.replace('A turn.', 'TODO: the turn')
    snapshot.stories.set('test-story.md', text ?? '')
    expect(checkStories(snapshot).some((problem) => problem.includes('TODO'))).toBe(true)
  })

  it('fails a scene contract with no story', () => {
    const snapshot = storySnapshot({ coverage: {} })
    expect(checkStories(snapshot).some((problem) => problem.includes('no story'))).toBe(true)
  })

  it('fails a character with no ending and an unknown scene', () => {
    const snapshot = storySnapshot()
    const text = snapshot.stories.get('test-story.md')?.replace('- char.test: keeps the yard.', '')
    snapshot.stories.set('test-story.md', `${text ?? ''}\n`)
    const problems = checkStories(snapshot)
    expect(problems.some((problem) => problem.includes('no ending'))).toBe(true)

    snapshot.stories.set(
      'test-story.md',
      (text ?? '').replace('scenes: [dlg.test]', 'scenes: [dlg.test, dlg.ghost]'),
    )
    expect(checkStories(snapshot).some((problem) => problem.includes('unknown scene'))).toBe(true)
  })
})

describe('card:check', () => {
  const facts = { hasScene: true, nodes: new Set(['yard']), effectKinds: new Set(['relationship']) }

  function snapshot(
    overrides: Partial<{ cards: Record<string, CardData>; rendered: string }> = {},
  ) {
    const cards = overrides.cards ?? { 'dlg.test': CARD }
    return {
      cards,
      dialogues: new Map([['dlg.test', facts]]),
      rendered: new Map([
        [
          'dlg.test',
          overrides.rendered ?? renderCard('dlg.test', cards['dlg.test'] as CardData, TEMPLATE),
        ],
      ]),
      template: TEMPLATE,
    }
  }

  it('accepts a rendered card that matches its dialogue', () => {
    expect(checkCards(snapshot())).toEqual([])
  })

  it('fails a node that does not exist and an effect the dialogue never carries', () => {
    const bad = { ...CARD, nodes: ['cellar'], changes: [{ effect: 'money', text: 'paid' }] }
    const problems = checkCards(snapshot({ cards: { 'dlg.test': bad } }))
    expect(problems.some((problem) => problem.includes('cellar'))).toBe(true)
    expect(problems.some((problem) => problem.includes('money'))).toBe(true)
  })

  it('fails a stale render and a scene contract without a card', () => {
    const stale = checkCards(snapshot({ rendered: 'old' }))
    expect(stale.some((problem) => problem.includes('stale'))).toBe(true)
    const missing = checkCards({
      cards: {},
      dialogues: new Map([['dlg.test', facts]]),
      rendered: new Map(),
      template: TEMPLATE,
    })
    expect(missing.some((problem) => problem.includes('no card'))).toBe(true)
  })
})

describe('clarity:audit', () => {
  it('reports a pronoun with nothing to point at, and only then', () => {
    const nodes = new Map([
      ['orphan', { text: 'She says it twice.', choices: [] }],
      ['anchored', { text: 'Ada says it twice.', choices: [] }],
    ])
    const findings = auditDialogue('dlg.test', nodes, ['Ada'])
    expect(findings.filter((finding) => finding.rule === 'pronoun-open')).toHaveLength(1)
    expect(findings[0]?.node).toBe('orphan')
    expect(findings[0]?.severity).toBe('warning')
  })

  it('errors on a polarity-only answer and on narrator knowledge', () => {
    const nodes = new Map([
      ['beat', { text: 'You know the word now.', choices: [{ id: 'yes', text: 'Yes.' }] }],
    ])
    const findings = auditDialogue('dlg.test', nodes)
    expect(
      findings.some((finding) => finding.rule === 'bare-answer' && finding.severity === 'error'),
    ).toBe(true)
    expect(findings.some((finding) => finding.rule === 'narrator-knowledge')).toBe(true)
    expect(findings.some((finding) => finding.rule === 'pronoun-open')).toBe(false)
  })

  it('takes a reasoned allowlist and fails a stale one', () => {
    const dialogues = new Map([
      ['dlg.test', new Map([['beat', { text: 'It comes later.', choices: [] }]])],
    ])
    const live = audit({
      dialogues,
      names: [],
      allowlist: [
        { dialogue: 'dlg.test', node: 'beat', rule: 'pronoun-open', reason: 'deliberate' },
      ],
    })
    expect(live.findings).toEqual([])
    expect(live.problems).toEqual([])

    const stale = audit({
      dialogues,
      names: [],
      allowlist: [
        { dialogue: 'dlg.test', node: 'gone', rule: 'pronoun-open', reason: 'deliberate' },
      ],
    })
    expect(stale.problems.some((problem) => problem.includes('matches nothing'))).toBe(true)
  })
})

describe('bench:check', () => {
  const scenes = [{ id: 'page', dialogue: 'dlg.test', node: 'beat', why: 'the standard' }]

  function entry(text: string): SnapshotEntry {
    return { id: 'page', dialogue: 'dlg.test', node: 'beat', hash: hashPage(text, []), text }
  }

  it('passes when the page has not changed', () => {
    expect(checkBench(scenes, [entry('Old.')], new Map([['page', entry('Old.')]]), [])).toEqual([])
  })

  it('fails a change without an approval and passes with one', () => {
    const changed = new Map([['page', entry('New.')]])
    expect(checkBench(scenes, [entry('Old.')], changed, [])[0]).toContain('re-approval')
    const approval = {
      id: 'page',
      hash: hashPage('New.', []),
      date: '2026-11-28',
      reason: 'better',
    }
    expect(checkBench(scenes, [entry('Old.')], changed, [approval])).toEqual([])
  })

  it('fails a benchmark page that no longer exists', () => {
    expect(checkBench(scenes, [entry('Old.')], new Map(), [])[0]).toContain('does not exist')
  })
})

describe('room:brief', () => {
  const input = {
    id: 'dlg.test',
    storyId: 'test-story',
    story:
      '---\nid: test-story\n---\n# test-story\n\n## Premise\nA premise.\n\n## Beginning, middle, end\nA turn.\n\n## Character arcs\nAn arc.\n',
    card: '---\ndialogue: dlg.test\n---\n# card\n\n## Who speaks\n\nAda\n',
    contract: 'Scene: `dlg.test`\nGoal: sell tin.',
    examples: [{ id: 'page', why: 'the standard', text: 'A page.' }],
    scenes: ['dlg.test'],
  }

  it('renders within budget and names what it left out', () => {
    const markdown = renderBrief(input)
    expect(markdown.length).toBeLessThanOrEqual(TOTAL_BUDGET)
    expect(markdown).toContain('## Not included')
    expect(checkBrief('dlg.test', ['dlg.test'], markdown)).toEqual([])
  })

  it('fails a section over its budget and a leaked scene', () => {
    // renderBrief trims to budget, so an over-long section is simulated on disk.
    const over = renderBrief(input).replace(
      '## Contract\n\n',
      `## Contract\n\n${'x'.repeat(BUDGETS.contract + 10)}\n`,
    )
    expect(
      checkBrief('dlg.test', ['dlg.test'], over).some((problem) => problem.includes('over')),
    ).toBe(true)
    const leaked = `${renderBrief(input)}\n\nSee also dlg.other for the other half.\n`
    expect(
      checkBrief('dlg.test', ['dlg.test'], leaked).some((problem) => problem.includes('leaks')),
    ).toBe(true)
  })
})
