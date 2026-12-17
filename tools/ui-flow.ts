/**
 * Browser flow gate: the title settings, the post-gate first-step destinations, the
 * local-conversation return to its place card, the Open quarter landing, and the cold
 * Act I walk out of Ugarit to the Mycenae curtain.
 *
 * The cold run starts the real app's store on a new Wanderer game with the default purse,
 * two jars of oil and no known route. Every command is dispatched through the real store
 * against the real content index, and the rendered app is checked at the surfaces the
 * flow promises. The command list is the same `scenario.slice.cold-act-one` that the
 * Vitest flow test runs in the engine.
 *
 * Usage: `pnpm ui:flow`
 */

import { readFile } from 'node:fs/promises'

import { withBrowser, type Cdp } from './ui-measure'

const SCENARIO = 'src/engine/scenarios/slice-cold-act-one.json'

interface FlowFailure {
  check: string
  message: string
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

async function waitFor(cdp: Cdp, selector: string, timeoutMs = 60000): Promise<void> {
  const started = Date.now()
  while (Date.now() - started < timeoutMs) {
    if (
      await cdp.evaluate<boolean>(`document.querySelector(${JSON.stringify(selector)}) !== null`)
    ) {
      return
    }
    await sleep(50)
  }
  throw new Error(`the real app never showed ${selector}`)
}

async function clickText(cdp: Cdp, text: string): Promise<void> {
  const clicked = await cdp.evaluate<boolean>(
    `(() => {
      const wanted = ${JSON.stringify(text)};
      const el = [...document.querySelectorAll('button, a')].find((node) =>
        node instanceof HTMLElement &&
        node.textContent?.trim() === wanted &&
        !node.hasAttribute('disabled') &&
        node.offsetParent !== null
      );
      if (!(el instanceof HTMLElement)) return false;
      el.click();
      return true;
    })()`,
  )
  if (!clicked) throw new Error(`the app offered no ${text} control`)
}

async function openTitle(cdp: Cdp, base: string): Promise<void> {
  await cdp.send('Page.navigate', { url: `${base}/?flow=${Date.now()}` })
  await waitFor(cdp, '.menu')
  await cdp.evaluate<void>('localStorage.clear(); sessionStorage.clear()')
  await cdp.send('Page.navigate', { url: `${base}/` })
  await waitFor(cdp, '.menu')
}

function flowScript(scenario: unknown): string {
  return `(async () => {
    const { useGameStore } = await import('/src/store/gameStore.ts');
    const { conflictMoveOrder } = await import('/src/engine/conflict/engine.ts');
    const scenario = ${JSON.stringify(scenario)};
    const store = useGameStore;
    const failures = [];
    const fail = (check, message) => failures.push({ check, message });
    const paint = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const check = (condition, checkName, message) => {
      if (!condition) fail(checkName, message);
    };

    const choose = (dialogue, node, choiceId) => {
      const s = store.getState();
      const pending = s.state?.narrative.pending;
      if (!pending || pending.kind !== 'dialogue') {
        throw new Error('no dialogue open for ' + dialogue + ':' + node + ' (' + choiceId + ')');
      }
      if (pending.dialogue !== dialogue || pending.node !== node) {
        throw new Error('expected ' + dialogue + ':' + node + ', found ' + pending.dialogue + ':' + pending.node);
      }
      const definition = s.index.dialogues.get(dialogue)?.nodes[node];
      const index = definition?.choices.findIndex((choice) => choice.id === choiceId) ?? -1;
      if (index < 0) throw new Error('choice ' + choiceId + ' missing at ' + dialogue + ':' + node);
      const before = store.getState().state;
      store.getState().dispatch({ type: 'chooseDialogue', choice: index });
      if (store.getState().state === before) {
        throw new Error('choice ' + choiceId + ' was refused: ' + (store.getState().feedback ?? 'unknown'));
      }
    };

    const startFresh = (seed) => {
      store.getState().start({ seed, difficulty: 'wanderer' });
      const started = store.getState();
      if (started.screen !== 'scene' || started.state?.narrative.pending?.dialogue !== 'dlg.slice.opening') {
        throw new Error('new journey did not open the opening scene');
      }
      return started.state;
    };

    const openingToGate = () => {
      choose('dlg.slice.opening', 'shore', 'go-up-the-hill');
      choose('dlg.ugarit.arrival', 'gate', 'give-your-name-and');
    };

    const resolveTravel = () => {
      for (let guard = 0; guard < 320; guard += 1) {
        const st = store.getState();
        const state = st.state;
        if (!state) throw new Error('no game state during travel');
        if (state.narrative.conflict) {
          const conflict = state.narrative.conflict;
          if (conflict.ended) {
            const before = store.getState().state;
            store.getState().dispatch({ type: 'leaveConflict' });
            if (store.getState().state === before) {
              throw new Error('a finished conflict could not be left: ' + (store.getState().feedback ?? 'unknown'));
            }
            continue;
          }
          const def = st.index.conflicts.get(conflict.encounter);
          if (!def) throw new Error('a travel conflict is missing from the content');
          const wild = state.narrative.wild?.place ?? null;
          let moved = false;
          for (const move of conflictMoveOrder(state, def, wild)) {
            const before = store.getState().state;
            store.getState().dispatch({ type: 'conflictMove', move });
            if (store.getState().state !== before) {
              moved = true;
              break;
            }
          }
          if (!moved) throw new Error('a travel conflict offered no accepted move');
          continue;
        }
        if (st.sceneClosure) {
          store.getState().dismissSceneClosure();
          continue;
        }
        const pending = state.narrative.pending;
        const travelling = Boolean(state.narrative.journey);
        const arrivalScene =
          pending?.kind === 'dialogue' &&
          (pending.dialogue.endsWith('.arrival') || Boolean(pending.event?.endsWith('.arrival')));
        if (!travelling && !arrivalScene) return;
        if (!pending) {
          if (!travelling) return;
          const before = store.getState().state;
          store.getState().dispatch({ type: 'advanceTime', days: 1 });
          if (store.getState().state === before) {
            throw new Error('a crossing day was refused: ' + (store.getState().feedback ?? 'unknown'));
          }
          continue;
        }
        if (pending.kind !== 'dialogue') {
          throw new Error('unexpected ' + pending.kind + ' during travel');
        }
        const node = st.index.dialogues.get(pending.dialogue)?.nodes[pending.node];
        const choices = node?.choices ?? [];
        if (choices.length === 0) throw new Error('travel scene ' + pending.dialogue + ':' + pending.node + ' offers no answer');
        const deltas = choices.map((entry) =>
          (entry.effects ?? []).reduce((sum, effect) => sum + (typeof effect.health === 'number' ? effect.health : 0), 0),
        );
        const order = [
          ...deltas.map((delta, choice) => ({ delta, choice })).filter((entry) => entry.delta >= 0).map((entry) => entry.choice),
          ...deltas.map((_, choice) => choice),
        ];
        let resolved = false;
        for (const choice of order) {
          const before = store.getState().state;
          store.getState().dispatch({ type: 'chooseDialogue', choice });
          if (store.getState().state !== before) {
            resolved = true;
            break;
          }
        }
        if (!resolved) throw new Error('travel scene ' + pending.dialogue + ':' + pending.node + ' refused every answer');
      }
      throw new Error('travel did not settle within 320 steps');
    };

    const apply = (command) => {
      if (store.getState().sceneClosure) store.getState().dismissSceneClosure();
      if (command && typeof command === 'object' && 'kind' in command) {
        if (command.kind !== 'resolveTravel') throw new Error('unknown scenario action ' + command.kind);
        resolveTravel();
        return;
      }
      if (command.type === 'chooseChoice') {
        choose(command.dialogue, command.node, command.choiceId);
        return;
      }
      const before = store.getState().state;
      store.getState().dispatch(command);
      if (store.getState().state === before) {
        throw new Error('command ' + JSON.stringify(command) + ' was refused: ' + (store.getState().feedback ?? 'unknown'));
      }
    };

    // 1. Post-gate first-step choices open the place they name.
    const firstSteps = [
      { choice: 'first-market', flag: 'aim.crossing', dialogue: 'dlg.ugarit.amnit.meeting', journal: 'journal.slice.aim-crossing' },
      { choice: 'first-archive', flag: 'aim.letters', dialogue: 'dlg.ugarit.yada.lesson', journal: 'journal.slice.aim-letters' },
      { choice: 'first-workshop', flag: 'aim.house', dialogue: 'dlg.ugarit.sibtu.ask', journal: 'journal.slice.aim-house' },
    ];
    for (const entry of firstSteps) {
      startFresh('ui-flow-first-' + entry.choice);
      openingToGate();
      if (entry.choice !== 'first-market') {
        choose('dlg.ugarit.arrival', 'ledger', 'ask-where-a-person');
      }
      choose('dlg.ugarit.arrival', entry.choice === 'first-market' ? 'ledger' : 'work', entry.choice);
      const after = store.getState().state;
      check(after?.narrative.pending?.dialogue === entry.dialogue, 'first-step', entry.choice + ' opened ' + (after?.narrative.pending?.dialogue ?? 'nothing') + ' instead of ' + entry.dialogue);
      check(after?.player.flags[entry.flag] === true, 'first-step', entry.choice + ' did not set ' + entry.flag);
      check(after?.knowledge.journalEntries.includes(entry.journal) === true, 'first-step', entry.choice + ' did not add ' + entry.journal);
    }

    // 2. A local conversation lands back on its place card with its outcome line.
    startFresh('ui-flow-local-return');
    openingToGate();
    choose('dlg.ugarit.arrival', 'ledger', 'go-up-the-hill');
    await paint();
    const leaveArrival = document.querySelector('.scene-closure-leave');
    check(leaveArrival !== null, 'local-return', 'going up the hill did not close the talk with Hannu inside the scene');
    if (leaveArrival instanceof HTMLElement) leaveArrival.click();
    await paint();
    check(store.getState().sceneClosure === null, 'local-return', 'leaving Hannu kept the closing step open');
    check(store.getState().visitPlace('act.ugarit.market'), 'local-return', 'the market place card did not open after the talk with Hannu');
    await paint();
    await paint();
    check(document.querySelector('.place-card') !== null, 'local-return', 'the market place card did not open');
    store.getState().dispatch({ type: 'talkTo', character: 'char.ugarit.amnit' });
    choose('dlg.ugarit.amnit.meeting', 'greet', 'the-palace-is-buying');
    choose('dlg.ugarit.amnit.meeting', 'contract-grain', 'i-will-bring-two');
    const local = store.getState();
    check(local.screen === 'scene', 'local-return', 'local close landed on ' + local.screen + ' instead of the closing step');
    check(local.placeId === 'act.ugarit.market', 'local-return', 'local close lost the place card: ' + String(local.placeId));
    check(local.sceneExit === null, 'local-return', 'local close still showed the result card');
    check(
      (local.sceneClosure?.text ?? '').includes('Amnit writes two measures'),
      'local-return',
      'the closing step did not show the answer outcome: ' + String(local.sceneClosure?.text),
    );
    check(
      local.sceneClosure?.leaveLabel === 'Leave Amnit',
      'local-return',
      'the closing step did not name the leave button: ' + String(local.sceneClosure?.leaveLabel),
    );
    await paint();
    await new Promise((resolve) => setTimeout(resolve, 700));
    const closure = document.querySelector('.scene-closure');
    check(closure !== null, 'local-return', 'the closing step did not render inside the scene');
    check(
      (closure?.textContent ?? '').includes('Amnit writes two measures'),
      'local-return',
      'the closing step did not render the outcome line',
    );
    if (closure) {
      const rect = closure.getBoundingClientRect();
      const visible = rect.width > 0 && rect.height > 0 && rect.top >= 0 && rect.left >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight;
      check(visible, 'local-return', 'the closing step is outside the viewport: ' + JSON.stringify(rect));
    }
    const leave = document.querySelector('.scene-closure-leave');
    if (leave instanceof HTMLElement) leave.click();
    else fail('local-return', 'the closing step offered no leave button');
    await paint();
    const afterClose = store.getState();
    check(afterClose.screen === 'map', 'local-return', 'leaving the closing step landed on ' + afterClose.screen + ' instead of map');
    check(afterClose.placeId === 'act.ugarit.market', 'local-return', 'leaving lost the place card: ' + String(afterClose.placeId));
    check(afterClose.sceneClosure === null, 'local-return', 'leaving kept the closing step open');
    check(document.querySelector('.place-card') !== null, 'local-return', 'the market place card did not render after the conversation');

    // 3. Open quarter lands on the destination's quarter/city card.
    const opened = store.getState().openQuarter();
    const quarter = store.getState();
    check(opened === true, 'open-quarter', 'Open quarter was refused on the map');
    check(quarter.screen === 'map', 'open-quarter', 'Open quarter left the ' + quarter.screen + ' screen');
    check(quarter.placeId === null, 'open-quarter', 'Open quarter left a place card selected');
    check(quarter.mapPlace === 'dest.ugarit', 'open-quarter', 'Open quarter landed on ' + String(quarter.mapPlace));
    check(quarter.mapDepth === 'local', 'open-quarter', 'Open quarter did not set the local chart');
    await paint();
    const mapCard = document.querySelector('.map-card')?.textContent ?? '';
    check(mapCard.includes('Ugarit'), 'open-quarter', 'the destination card did not render: ' + mapCard.slice(0, 80));

    // 4. Cold Act I run: default purse, two jars of oil, no known route, out of Ugarit to the curtain.
    const cold = startFresh(scenario.seed);
    check(cold !== null, 'cold-run', 'the cold run did not start');
    check(cold?.player.location === 'dest.ugarit', 'cold-run', 'the cold run started at ' + String(cold?.player.location));
    check(cold?.player.money === 40, 'cold-run', 'the cold run started with ' + String(cold?.player.money) + ' shekels, not the default 40');
    check(cold?.knowledge.knownRoutes.length === 0, 'cold-run', 'the cold run started knowing routes: ' + JSON.stringify(cold?.knowledge.knownRoutes));
    check(
      cold?.player.inventory.find((entry) => entry.item === 'good.olive-oil')?.quantity === 2,
      'cold-run',
      'the cold run did not start with two jars of oil',
    );
    const commands = scenario.commands;
    for (const command of commands) apply(command);
    const finished = store.getState().state;
    check(finished?.player.location === 'dest.mycena', 'cold-run', 'the cold run ended at ' + String(finished?.player.location));
    check(finished?.player.flags['act1.curtain'] === true, 'cold-run', 'the cold run did not set act1.curtain');
    check(finished?.narrative.pending === null, 'cold-run', 'the cold run ended with a pending scene');
    check(
      ['route.ugarit-cyprus', 'route.cyprus-byblos', 'route.byblos-kadesh', 'route.kadesh-hattusa', 'route.hattusa-rhodes', 'route.rhodes-knossos', 'route.knossos-pylos', 'route.pylos-mycenae'].every((route) => finished?.knowledge.knownRoutes.includes(route)),
      'cold-run',
      'the cold run did not learn the crossing chain: ' + JSON.stringify(finished?.knowledge.knownRoutes),
    );
    await paint();
    check(
      document.querySelector('.map-world, .scene, .scene-exit, .ledger-screen') !== null,
      'cold-run',
      'the app rendered no surface after the curtain',
    );
    return failures;
  })()`
}

export async function runFlowChecks(): Promise<FlowFailure[]> {
  const scenario = JSON.parse(await readFile(SCENARIO, 'utf8')) as {
    seed: string
    commands: unknown[]
    start?: { money?: number; knownRoutes?: string[]; inventory?: unknown[] }
  }
  return withBrowser(async (cdp, base) => {
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    })
    await openTitle(cdp, base)
    const failures: FlowFailure[] = []

    // Title Settings works on the real title surface and returns to the title.
    await clickText(cdp, 'Settings')
    await waitFor(cdp, '.title-settings')
    const settings = await cdp.evaluate<{
      text: string
      ranges: number
      selects: number
      checkboxes: number
      back: boolean
    }>(`(() => {
      const panel = document.querySelector('.title-settings');
      return {
        text: panel?.textContent ?? '',
        ranges: panel?.querySelectorAll('input[type="range"]').length ?? 0,
        selects: panel?.querySelectorAll('select').length ?? 0,
        checkboxes: panel?.querySelectorAll('input[type="checkbox"]').length ?? 0,
        back: [...(panel?.querySelectorAll('button') ?? [])].some((button) => button.textContent?.trim() === 'Back to the title'),
      };
    })()`)
    if (!settings.text.includes('Music volume'))
      failures.push({ check: 'title-settings', message: 'Music control missing' })
    if (!settings.text.includes('Ambience volume'))
      failures.push({ check: 'title-settings', message: 'Ambience control missing' })
    if (!settings.text.includes('Text size'))
      failures.push({ check: 'title-settings', message: 'Text size control missing' })
    if (!settings.text.includes('Color names'))
      failures.push({ check: 'title-settings', message: 'Name colour control missing' })
    if (settings.ranges < 2)
      failures.push({
        check: 'title-settings',
        message: `expected 2 volume ranges, found ${settings.ranges}`,
      })
    if (settings.selects < 1)
      failures.push({ check: 'title-settings', message: 'text size select missing' })
    if (settings.checkboxes < 1)
      failures.push({ check: 'title-settings', message: 'name colour checkbox missing' })
    if (!settings.back)
      failures.push({ check: 'title-settings', message: 'Back to the title button missing' })
    const backRect = await cdp.evaluate<{ top: number; bottom: number } | null>(`(() => {
      const button = [...document.querySelectorAll('.title-settings button')].find((node) => node.textContent?.trim() === 'Back to the title');
      if (!button) return null;
      const rect = button.getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom };
    })()`)
    if (!backRect || backRect.top < 0 || backRect.bottom > 800) {
      failures.push({
        check: 'title-settings',
        message: `Back to the title is outside the 1280x800 viewport: ${JSON.stringify(backRect)}`,
      })
    }
    await clickText(cdp, 'Back to the title')
    await waitFor(cdp, '.menu')
    const backToTitle = await cdp.evaluate<boolean>(
      `document.querySelector('.title-settings') === null`,
    )
    if (!backToTitle)
      failures.push({
        check: 'title-settings',
        message: 'Back to the title did not close the panel',
      })

    await cdp.evaluate<void>('localStorage.clear(); sessionStorage.clear()')
    await cdp.send('Page.navigate', { url: `${base}/` })
    await waitFor(cdp, '.menu')
    const result = await cdp.evaluate<FlowFailure[]>(flowScript(scenario))
    failures.push(...result)
    return failures
  })
}

async function main(): Promise<void> {
  const failures = await runFlowChecks()
  if (process.argv.includes('--json')) {
    process.stdout.write(`${JSON.stringify({ failures }, null, 2)}\n`)
  } else {
    for (const failure of failures) {
      process.stdout.write(`ui:flow ${failure.check}: ${failure.message}\n`)
    }
    process.stdout.write(`ui:flow - ${failures.length} failures\n`)
  }
  if (failures.length > 0) process.exitCode = 1
}

if (process.argv[1]?.endsWith('ui-flow.ts')) {
  await main()
}
