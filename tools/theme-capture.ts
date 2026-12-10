/**
 * Region-theme evidence: the map and the journal in all four lights, plus the motion rule.
 *
 * The images come from the shipped measure page. No colour is drawn here; the page is put
 * into one destination and one region, then captured. The reduced-motion reading proves the
 * 0.8 s settle is removed, not merely shortened.
 *
 * Usage: `pnpm tsx tools/theme-capture.ts`
 */

import { REGION_THEMES } from '../src/ui/regions'
import { captureUiScreens, withBrowser } from './ui-measure'

const root = 'docs/playtests/agent/2026-12-09-act1-branch-sweep/captures'
const requests = REGION_THEMES.flatMap(({ slug, id, place }) => [
  {
    screen: 'map',
    width: 1280,
    path: `${root}/theme-${slug}-map.png`,
    region: id,
    destination: place,
  },
  {
    screen: 'journal',
    width: 1280,
    path: `${root}/theme-${slug}-journal.png`,
    region: id,
    destination: place,
  },
])

const written = await captureUiScreens(requests)
for (const path of written) process.stdout.write(`${path}\n`)

const motion = await withBrowser(async (cdp, base) => {
  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')
  await cdp.send('Page.navigate', { url: `${base}/measure.html?screen=map` })
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (await cdp.evaluate<boolean>('window.__measureReady === true')) break
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  const read = () =>
    cdp.evaluate<{ game: string; sidebar: string }>(`(() => {
      const game = getComputedStyle(document.querySelector('.game'))
      const sidebar = getComputedStyle(document.querySelector('.sidebar'))
      return { game: game.transitionDuration, sidebar: sidebar.transitionDuration }
    })()`)
  const baseState = await read()
  await cdp.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  })
  await new Promise((resolve) => setTimeout(resolve, 50))
  const reduced = await read()
  await cdp.send('Emulation.setEmulatedMedia', { features: [] })
  return { baseState, reduced }
})

// Standing in each place: the real App reads the store and sets the region attribute. This
// is a real dev-server page, not a copied token list.
const travel = await withBrowser(async (cdp, base) => {
  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')
  await cdp.send('Page.navigate', { url: `${base}/measure.html?screen=map` })
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (await cdp.evaluate<boolean>('window.__measureReady === true')) break
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  const seen: { place: string; region: string; bronze: string; wash: string }[] = []
  for (const { place } of REGION_THEMES) {
    seen.push(
      await cdp.evaluate<{ place: string; region: string; bronze: string; wash: string }>(
        `(async () => {
          const { useGameStore } = await import('/src/store/gameStore.ts')
          const state = useGameStore.getState().state
          if (!state) throw new Error('no game state to stand in')
          useGameStore.setState({
            state: { ...state, player: { ...state.player, location: ${JSON.stringify(place)} } },
          })
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          const style = getComputedStyle(document.documentElement)
          return {
            place: ${JSON.stringify(place)},
            region: document.documentElement.dataset.region ?? '',
            bronze: style.getPropertyValue('--bronze').trim(),
            wash: style.getPropertyValue('--map-wash-light').trim(),
          }
        })()`,
      ),
    )
  }
  return seen
})

const expectedRegions = REGION_THEMES.map((theme) => theme.id)
const problems: string[] = []
if (travel.map((stop) => stop.region).join('|') !== expectedRegions.join('|'))
  problems.push(
    `the region attribute does not follow the player (${travel.map((s) => s.place + '=' + s.region).join('; ')})`,
  )
if (new Set(travel.map((stop) => stop.bronze + stop.wash)).size !== travel.length)
  problems.push('two regions share the same bronze or ground token')
for (const [label, value] of [
  ['normal', motion.baseState],
  ['reduced', motion.reduced],
] as const) {
  const durations = `${value.game}/${value.sidebar}`
  if (label === 'normal' && !durations.includes('0.8s'))
    problems.push(`normal motion does not settle over 0.8 s (${durations})`)
  // The global reduced-motion rule sets 0.01ms rather than 0s, which is the standard
  // "no motion" value; anything above a millisecond would still be a visible settle.
  if (label === 'reduced' && durations.split('/').some((entry) => Number.parseFloat(entry) > 0.001))
    problems.push(`reduced motion still animates (${durations})`)
}
process.stdout.write(
  `theme:capture - ${written.length} images; ` +
    `${travel.map((stop) => `${stop.place.replace('dest.', '')}=${stop.region.replace('region.', '')}`).join(' ')}, ` +
    `normal ${motion.baseState.game}/${motion.baseState.sidebar}, ` +
    `reduced ${motion.reduced.game}/${motion.reduced.sidebar}, ${problems.length} problems\n`,
)
for (const problem of problems) process.stdout.write(`theme:capture ${problem}\n`)
if (problems.length > 0) process.exitCode = 1
