import { describe, expect, it } from 'vitest'

import {
  check,
  hashOf,
  type BacklogEntry,
  type Catalog,
  type Review,
} from './art-review'

const plates = new Set(['art.test'])

function review(overrides: Partial<Review> = {}): Review {
  const text = 'A gate opens on a courtyard.'
  return {
    depicts: 'a working gate with an open leaf',
    excludes: ['a niche'],
    reviewedAgainst: [{ passage: 'place:dest.test', hash: hashOf(text) }],
    verdict: 'residual',
    residuals: ['the guard is small in frame'],
    date: '2026-12-04',
    ...overrides,
  }
}

function legacy(plate: string, backlogReason = `pre-contract fixture plate ${plate}`): BacklogEntry {
  return { plate, backlogReason }
}

function catalog(entry: Review, backlog: BacklogEntry[] = []): Catalog {
  return {
    version: 2,
    backlogCap: backlog.length,
    backlogReason: 'pre-contract fixture plates',
    backlogSeal: hashOf(
      backlog
        .map((item) => item.plate)
        .sort()
        .join('\n'),
    ),
    backlog,
    reviews: { 'art.test': entry },
  }
}

const rows = new Map([
  [
    'place:dest.test',
    {
      key: 'place:dest.test',
      text: 'A gate opens on a courtyard.',
      beatArt: ['art.test'],
    },
  ],
])

describe('art review contract', () => {
  it('passes a reviewed plate used by the prose it names', () => {
    expect(check(catalog(review()), plates, rows)).toEqual([])
  })

  it('fails a plate with no verdict', () => {
    const entry = review({ verdict: undefined } as unknown as Partial<Review>)
    expect(check(catalog(entry), plates, rows).join('\n')).toContain('review has no verdict')
  })

  it('fails when the prose changed since the review', () => {
    const entry = review({
      reviewedAgainst: [{ passage: 'place:dest.test', hash: '0000000000000000' }],
    })
    expect(check(catalog(entry), plates, rows).join('\n')).toContain(
      'prose changed since review',
    )
  })

  it('fails a plate used by a passage outside its reviewedAgainst', () => {
    const second = new Map(rows)
    second.set('night:dest.test', {
      key: 'night:dest.test',
      text: 'The same gate after dark.',
      beatArt: ['art.test'],
    })
    const errors = check(catalog(review()), plates, second).join('\n')
    expect(errors).toContain('used by night:dest.test, which is not in reviewedAgainst')
  })

  it('fails a residual with no named residual', () => {
    expect(check(catalog(review({ residuals: [] })), plates, rows).join('\n')).toContain(
      'a residual verdict must name the residual',
    )
  })

  it('fails a new plate that is neither reviewed nor declared legacy', () => {
    const errors = check(catalog(review()), new Set(['art.test', 'art.new']), rows).join('\n')
    expect(errors).toContain('art.new: plate has no review and is not in the declared legacy list')
  })

  it('fails a legacy list that grew past its declared cap', () => {
    const backlog = [legacy('art.old-one'), legacy('art.old-two')]
    const base = catalog(review(), backlog)
    const errors = check(
      { ...base, backlogCap: 1 },
      new Set(['art.test', 'art.old-one', 'art.old-two']),
      rows,
    ).join('\n')
    expect(errors).toContain('backlog grew to 2; it may only shrink from 1')
  })

  it('fails a legacy list with no declared reason', () => {
    const base = catalog(review())
    const errors = check({ ...base, backlogReason: '' }, plates, rows).join('\n')
    expect(errors).toContain('the legacy backlog has no declared reason')
  })

  it('fails an individual legacy entry with no reason', () => {
    const base = catalog(review(), [legacy('art.old', '')])
    const errors = check(base, new Set(['art.test', 'art.old']), rows).join('\n')
    expect(errors).toContain('art.old: legacy entry has no backlogReason')
  })

  it('fails when a new plate replaces an old one in the sealed set', () => {
    const base = catalog(review(), [legacy('art.old')])
    const substituted = { ...base, backlog: [legacy('art.new')] }
    const errors = check(
      substituted,
      new Set(['art.test', 'art.old', 'art.new']),
      rows,
    ).join('\n')
    expect(errors).toContain('The declared legacy set changed')
  })

  it('fails a plate named twice in the legacy backlog', () => {
    const base = catalog(review(), [legacy('art.old'), legacy('art.old')])
    const errors = check(base, new Set(['art.test', 'art.old']), rows).join('\n')
    expect(errors).toContain('art.old: named twice in the legacy backlog')
  })

  it('names every legacy plate in strict mode', () => {
    const base = catalog(review(), [legacy('art.old')])
    const errors = check(base, new Set(['art.test', 'art.old']), rows, { strict: true }).join(
      '\n',
    )
    expect(errors).toContain(
      'art.old: no verdict; look at this plate and record what it shows',
    )
  })
})

describe('standalone plates', () => {
  // A title or goods plate is paced by no prose, so it is compared with its alt.
  const alt = 'A title plate: a caravan crossing cracked ground.'
  const standalones = new Set(['art.standalone'])

  function solo(overrides: Partial<Review> = {}): Review {
    return review({
      depicts: 'a caravan crossing cracked ground',
      reviewedAgainst: [{ passage: 'plate:art.standalone', hash: hashOf(alt) }],
      verdict: 'pass',
      residuals: [],
      ...overrides,
    })
  }

  function soloCatalog(entry: Review): Catalog {
    return {
      version: 2,
      backlogCap: 0,
      backlogReason: 'no pre-contract plate remains',
      backlogSeal: hashOf(''),
      backlog: [],
      reviews: { 'art.standalone': entry },
    }
  }

  const alts = new Map([['art.standalone', alt]])

  it('passes a standalone plate compared with its own alt', () => {
    expect(check(soloCatalog(solo()), standalones, new Map(), { alts })).toEqual([])
  })

  it('fails a standalone plate whose alt changed since the review', () => {
    const errors = check(soloCatalog(solo()), standalones, new Map(), {
      alts: new Map([['art.standalone', 'Another plate.']]),
    }).join('\n')
    expect(errors).toContain('authored alt changed since review')
  })

  it('fails a standalone review that names another plate', () => {
    const entry = solo({
      reviewedAgainst: [{ passage: 'plate:art.other', hash: hashOf(alt) }],
    })
    const errors = check(soloCatalog(entry), standalones, new Map(), { alts }).join('\n')
    expect(errors).toContain('a standalone review must name its own plate')
  })

  it('fails a standalone plate with no authored alt', () => {
    const errors = check(soloCatalog(solo()), standalones, new Map(), {
      alts: new Map(),
    }).join('\n')
    expect(errors).toContain('standalone plate has no authored alt to compare with')
  })

  it('fails a standalone review of a plate that a paced passage uses', () => {
    // A paced plate must be read beside its prose, not only against its alt.
    const entry = solo({
      reviewedAgainst: [{ passage: 'plate:art.test', hash: hashOf('A title alt.') }],
    })
    const errors = check(
      { ...soloCatalog(entry), reviews: { 'art.test': entry } },
      new Set(['art.test']),
      rows,
      { alts: new Map([['art.test', 'A title alt.']]) },
    ).join('\n')
    expect(errors).toContain('used by place:dest.test, which is not in reviewedAgainst')
  })
})
