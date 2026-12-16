/**
 * Choice and crime button semantics: every intent has its own cue, hover never moves a
 * choice sideways, and a crime is marked by a visible tag as well as terracotta colour.
 */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { CHOICE_INTENTS } from '@engine/content'
import { useGameStore } from '@store/gameStore'

import { PlaceCard } from './PlaceCard'

const sceneCss = readFileSync(join(process.cwd(), 'src', 'ui', 'scene.css'), 'utf8')
const sceneSource = readFileSync(join(process.cwd(), 'src', 'ui', 'SceneScreen.tsx'), 'utf8')

function cssBlock(selector: string): string {
  const start = sceneCss.indexOf(`${selector} {`)
  if (start < 0) throw new Error(`missing ${selector}`)
  const end = sceneCss.indexOf('}', start)
  return sceneCss.slice(start, end + 1)
}

function marketCard(): string {
  const store = useGameStore.getState()
  store.start({ seed: 'choice-semantics' })
  const state = useGameStore.getState().state
  if (!state) throw new Error('the store did not start a run')
  const place = useGameStore
    .getState()
    .index.destinations.get('dest.ugarit')
    ?.places.find((entry) => entry.kind === 'market')
  if (!place) throw new Error('Ugarit has no market')
  useGameStore.setState({ state, placeId: place.id, screen: 'map' })
  Object.assign(useGameStore.getInitialState(), useGameStore.getState())
  return renderToStaticMarkup(<PlaceCard onTrade={() => {}} onRoad={() => {}} onClose={() => {}} />)
}

describe('choice intent and crime semantics', () => {
  it('gives every authored intent its own non-colour cue', () => {
    for (const intent of CHOICE_INTENTS) {
      expect(sceneCss, `${intent} has no cue`).toContain(`.choice[data-intent='${intent}']`)
    }
    expect(sceneSource).toContain('data-intent={choice.intent}')
    expect(sceneSource).toContain('intent-${choice.intent}')
  })

  it('does not displace a choice on hover', () => {
    const hover = cssBlock('.choice:hover:not(:disabled)')
    expect(hover).not.toMatch(/translate|margin-left|padding-left|left:/)
    expect(cssBlock('.choices')).toMatch(/overflow-x:\s*clip/)
  })

  it('marks a place crime with a visible Crime tag and terracotta class', () => {
    const html = marketCard()
    expect(html).toContain('class="btn small crime"')
    expect(html).toContain('<span class="crime-tag">Crime</span>')
    expect(sceneCss).toContain('.btn.crime')
    expect(sceneCss).toContain('#8f3520')
    expect(sceneCss).toContain('.crime-offer .btn')
    expect(sceneSource).toContain('<span className="crime-tag">Crime</span> Attempt it')
  })
})
