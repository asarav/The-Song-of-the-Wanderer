/**
 * The delivered grain save renders its contract row as completed (M9q-T26).
 *
 * The 2026-12-14 pass reopened the contract ledger from a delivered save; the row must say
 * `completed` and name the payment day. This test replays the real `slice-contract-grain`
 * scenario through the runner, puts the resulting save in the store and renders the People
 * screen, so the row is read from the DOM path the player sees.
 */

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { runScenario, type Scenario } from '@engine/testing'
import { useGameStore } from '@store/gameStore'

import scenarioJson from '../engine/scenarios/slice-contract-grain.json'
import { App } from './App'

const GRAIN = 'contract.ugarit.grain-palace'

function visibleText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
}

describe('the delivered contract save', () => {
  it('renders the palace grain row as completed and paid', () => {
    const store = useGameStore
    const index = store.getState().index
    const result = runScenario(scenarioJson as unknown as Scenario, index)
    expect(result.ok).toBe(true)
    const delivered = result.finalState
    const record = delivered.narrative.contracts.find((entry) => entry.contract === GRAIN)
    expect(record?.status).toBe('completed')

    store.setState({ state: delivered, screen: 'characters' as never })
    Object.assign(store.getInitialState(), store.getState())
    const text = visibleText(renderToStaticMarkup(<App />))

    expect(text).toContain('Contracts')
    expect(text).toContain('Two measures for the palace')
    expect(text).toContain(`completed`)
    expect(text).toContain('paid')
  })
})
