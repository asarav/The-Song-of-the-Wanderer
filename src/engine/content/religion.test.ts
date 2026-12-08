import { describe, expect, it } from 'vitest'

import { testPack } from '../testing'
import { buildContentIndex, type RawEntityFile, type RawPack } from './registry'

const provenance = {
  confidence: 'fictional',
  sources: ['test'],
  notes: 'A test fixture.',
}

function religion(id: string, powerIds: string[], extra: Record<string, unknown> = {}) {
  return {
    id,
    pack: 'pack.test',
    contentVersion: 1,
    name: id,
    culture: 'culture.levant.coastal',
    powers: powerIds.map((powerId) => ({
      id: powerId,
      name: powerId,
      domains: ['test'],
      character: 'A test power.',
      provenance,
    })),
    secrecy: 'open',
    provenance,
    ...extra,
  }
}

function withFiles(files: RawEntityFile[]): RawPack {
  const base = testPack()
  return { ...base, files: [...base.files, ...files] }
}

function errors(pack: RawPack): string[] {
  return buildContentIndex([pack])
    .issues.filter((issue) => issue.level === 'error')
    .map((issue) => issue.message)
}

describe('religion graph', () => {
  it('refuses a power id declared by two religions', () => {
    const messages = errors(
      withFiles([
        {
          folder: 'religions',
          file: 'a.json',
          data: religion('religion.test.a', ['power.test.shared']),
        },
        {
          folder: 'religions',
          file: 'b.json',
          data: religion('religion.test.b', ['power.test.shared']),
        },
      ]),
    )

    expect(messages.join('\n')).toMatch(/power "power\.test\.shared" is already declared/)
  })

  it('refuses a cult that keeps a power from another religion', () => {
    const messages = errors(
      withFiles([
        {
          folder: 'religions',
          file: 'a.json',
          data: religion('religion.test.a', ['power.test.one']),
        },
        {
          folder: 'religions',
          file: 'b.json',
          data: religion('religion.test.b', ['power.test.two']),
        },
        {
          folder: 'cults',
          file: 'a.json',
          data: {
            id: 'cult.test.a',
            pack: 'pack.test',
            contentVersion: 1,
            name: 'A cult',
            religion: 'religion.test.a',
            place: 'act.ugarit.market',
            powers: ['power.test.one', 'power.test.two'],
            provenance,
          },
        },
      ]),
    )

    expect(messages.join('\n')).toMatch(
      /power "power\.test\.two" does not belong to religion "religion\.test\.a"/,
    )
  })

  it('refuses a sacred place or a cult place that is not a place', () => {
    const messages = errors(
      withFiles([
        {
          folder: 'religions',
          file: 'a.json',
          data: religion('religion.test.a', ['power.test.one'], { sacredPlaces: ['act.nowhere'] }),
        },
        {
          folder: 'cults',
          file: 'a.json',
          data: {
            id: 'cult.test.a',
            pack: 'pack.test',
            contentVersion: 1,
            name: 'A cult',
            religion: 'religion.test.a',
            place: 'act.nowhere',
            powers: ['power.test.one'],
            provenance,
          },
        },
      ]),
    )

    const text = messages.join('\n')
    expect(text).toMatch(/sacredPlaces cites unknown place "act\.nowhere"/)
    expect(text).toMatch(/place "act\.nowhere" is not a place in any destination/)
  })

  it('accepts a cult whose powers belong and whose place exists', () => {
    const messages = errors(
      withFiles([
        {
          folder: 'religions',
          file: 'a.json',
          data: religion('religion.test.a', ['power.test.one']),
        },
        {
          folder: 'cults',
          file: 'a.json',
          data: {
            id: 'cult.test.a',
            pack: 'pack.test',
            contentVersion: 1,
            name: 'A cult',
            religion: 'religion.test.a',
            place: 'act.ugarit.market',
            powers: ['power.test.one'],
            provenance,
          },
        },
      ]),
    )

    expect(messages).toEqual([])
  })
})

describe('work citations', () => {
  it('refuses a work whose culture does not exist', () => {
    const messages = errors(
      withFiles([
        {
          folder: 'works',
          file: 'a.json',
          data: {
            id: 'work.test.a',
            pack: 'pack.test',
            contentVersion: 1,
            name: 'A work',
            kind: 'song',
            culture: 'culture.nowhere',
            language: 'lang.akkadian',
            medium: 'voice',
            variants: [{ id: 'one', text: 'One version.' }],
            provenance,
          },
        },
      ]),
    )

    expect(messages.join('\n')).toMatch(/references unknown culture "culture\.nowhere"/)
  })
})
