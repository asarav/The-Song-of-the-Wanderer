import { describe, expect, it } from 'vitest'

import { knowledgeDeliverable } from './region-status'

describe('region readiness: knowledge plan', () => {
  it('passes when facts or rumors exist and a dialogue teaches one', () => {
    const entry = knowledgeDeliverable({ facts: 2, rumors: 0, dialogueFacts: 1, dossier: false })
    expect(entry.ok).toBe(true)
    expect(entry.note).toContain('2 fact(s)')
  })

  it('passes on the dossier section when the data cannot see a destination', () => {
    const entry = knowledgeDeliverable({ facts: 0, rumors: 0, dialogueFacts: 0, dossier: true })
    expect(entry.ok).toBe(true)
    expect(entry.note).toContain('dossier section')
  })

  it('fails when facts exist but nothing teaches them and no dossier names them', () => {
    const entry = knowledgeDeliverable({ facts: 2, rumors: 1, dialogueFacts: 0, dossier: false })
    expect(entry.ok).toBe(false)
    expect(entry.note).toContain('0 taught in dialogue')
  })

  it('fails an empty destination', () => {
    expect(knowledgeDeliverable({ facts: 0, rumors: 0, dialogueFacts: 0, dossier: false }).ok).toBe(
      false,
    )
  })
})
