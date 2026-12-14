/**
 * The production content fetch, driven through an injected fetcher.
 *
 * A rejected fetch used to end module evaluation before React mounted, so the test that
 * matters is the one that proves the failure is turned into a readable message rather than
 * a blank page.
 */

import { describe, expect, it, vi } from 'vitest'

import { fetchPacks } from './content'

describe('the built content index fetch', () => {
  it('names the status when the index is missing', async () => {
    const fetcher = vi.fn(async () => ({ ok: false, status: 404 }) as Response)
    await expect(fetchPacks(fetcher)).rejects.toThrow(
      'The content index could not be loaded (404).',
    )
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it('reads the pack list when the index is served', async () => {
    const packs = [{ manifest: { id: 'pack.test' }, files: [] }]
    const fetcher = vi.fn(
      async () => ({ ok: true, status: 200, json: async () => packs }) as unknown as Response,
    )
    await expect(fetchPacks(fetcher)).resolves.toEqual(packs)
  })
})
