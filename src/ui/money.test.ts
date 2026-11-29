import { readdirSync, readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

/**
 * There is one purse. Every price and the traveler's own money are weighed silver
 * (ADR-0009, ADR-0035), so a place that references no currency, or one that would take
 * something other than silver, promises a second balance the rules do not have.
 */
interface Currency {
  id: string
  acceptance: string[]
  note: string
  coinage: boolean
}

const destinationDirectory = new URL('../content/packs/slice/destinations/', import.meta.url)
const currencyDirectory = new URL('../content/packs/core/currencies/', import.meta.url)

const destinations = readdirSync(destinationDirectory)
  .filter((name) => name.endsWith('.json'))
  .map(
    (name) =>
      JSON.parse(readFileSync(new URL(name, destinationDirectory), 'utf8')) as {
        id: string
        currency?: string
      },
  )

const currencies = readdirSync(currencyDirectory)
  .filter((name) => name.endsWith('.json'))
  .map(
    (name) =>
      JSON.parse(readFileSync(new URL(name, currencyDirectory), 'utf8')) as Currency,
  )

describe('one purse of silver', () => {
  it('references a defined currency from every place', () => {
    expect(destinations.length).toBeGreaterThan(0)
    for (const destination of destinations) {
      expect(destination.currency, destination.id).toBeTruthy()
      expect(
        currencies.some((currency) => currency.id === destination.currency),
        destination.id,
      ).toBe(true)
    }
  })

  it('keeps every place weighing silver against what it takes', () => {
    for (const destination of destinations) {
      const currency = currencies.find((entry) => entry.id === destination.currency)
      if (!currency) throw new Error(`missing currency for ${destination.id}`)
      expect([...currency.acceptance, currency.note].join(' '), destination.id).toMatch(/silver/i)
      expect(currency.coinage, destination.id).toBe(false)
    }
  })
})
