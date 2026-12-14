/**
 * Which nodes and answers the checked-in scenarios never touch.
 *
 * Usage: `pnpm coverage:choices` (gate) or
 * `pnpm coverage:choices -- --update --reason "why these answers stay unscripted"`.
 *
 * An untried answer is a failure unless it is accepted in the quality baseline. The
 * baseline keeps one entry per answer, so a new untried answer cannot hide behind an
 * old blanket exception. A baseline entry whose finding is gone is stale: the answer is
 * now covered, or the answer no longer exists, so the entry must be removed with
 * `--update --reason` in the same change. A stale entry fails this tool.
 */

import { readdir, readFile } from 'node:fs/promises'

import { runScenario } from '../src/engine/testing/scenario'
import {
  applyBaseline,
  baselineFails,
  expiredEntries,
  loadBaseline,
  nextEntries,
  reasonArgument,
  saveBaseline,
  type FindingLike,
} from './lib/quality-baseline'
import { loadContent, SCENARIO_ROOT } from './simulate'

interface ChoiceFinding extends FindingLike {
  level: 'warning'
}

async function main(): Promise<void> {
  const args = process.argv.slice(2)
  const update = args.includes('--update')
  const reason = reasonArgument(args)
  if (update && !reason) {
    process.stderr.write('coverage:choices - --update needs --reason "why"\n')
    process.exit(2)
  }

  const index = await loadContent()
  const scenarios = (await readdir(SCENARIO_ROOT)).filter((file) => file.endsWith('.json'))

  const visited = new Set<string>()
  const taken = new Set<string>()

  for (const file of scenarios) {
    const scenario = JSON.parse(await readFile(`${SCENARIO_ROOT}/${file}`, 'utf8')) as Parameters<
      typeof runScenario
    >[0]
    const result = runScenario(scenario, index)
    for (const step of result.steps) {
      if (step.accepted && step.command?.type === 'chooseChoice') {
        const command = step.command
        taken.add(`${command.dialogue ?? ''}:${command.node ?? ''}:${command.choiceId}`)
      }
      for (const event of step.events) {
        if (event.type === 'DialoguePresented') visited.add(`${event.dialogue}:${event.node}`)
      }
    }
  }

  let untouchedNodes = 0
  let untouchedChoices = 0
  const findings: ChoiceFinding[] = []
  for (const dialogue of index.dialogues.values()) {
    const rows: string[] = []
    for (const [nodeId, node] of Object.entries(dialogue.nodes)) {
      if (!visited.has(`${dialogue.id}:${nodeId}`)) {
        rows.push(`  node ${nodeId}`)
        untouchedNodes += 1
      }
      for (const choice of node.choices) {
        if (!choice.id) continue
        const key = `${dialogue.id}:${nodeId}:${choice.id}`
        if (!taken.has(key)) {
          rows.push(`  choice ${nodeId}/${choice.id}`)
          untouchedChoices += 1
          findings.push({
            level: 'warning',
            rule: 'untried-answer',
            entity: dialogue.id,
            node: `${nodeId}/${choice.id}`,
            message: `answer "${choice.id}" at node "${nodeId}" is never chosen by a scenario`,
          })
        }
      }
    }
    if (rows.length > 0) {
      process.stdout.write(`${dialogue.id}\n${rows.slice(0, 12).join('\n')}\n`)
      if (rows.length > 12) process.stdout.write(`  … ${rows.length - 12} more\n`)
    }
  }

  const baseline = await loadBaseline()
  const { accepted, unexpected, stale } = applyBaseline('coverage:choices', findings, baseline)
  const expired = expiredEntries(accepted.length ? baseline.entries : [])

  if (update) {
    const entries = nextEntries('coverage:choices', findings, baseline, reason as string)
    await saveBaseline({ version: 1, entries })
    process.stdout.write(
      `coverage:choices - ${scenarios.length} scenarios, ${untouchedNodes} unvisited nodes, ${untouchedChoices} untried answers (${findings.length} baselined)\n`,
    )
    return
  }

  for (const finding of unexpected) {
    process.stderr.write(
      `${finding.entity}: ${finding.message} (add a scenario answer or baseline it with --update --reason "why")\n`,
    )
  }
  for (const entry of stale) {
    process.stderr.write(
      `coverage:choices - stale baseline entry ${entry.entity} ${entry.node ?? ''} (${entry.reason})\n`,
    )
  }
  for (const entry of expired) {
    process.stderr.write(
      `coverage:choices - baseline review date passed for ${entry.entity} ${entry.node ?? ''}\n`,
    )
  }

  process.stdout.write(
    `coverage:choices - ${scenarios.length} scenarios, ${untouchedNodes} unvisited nodes, ${untouchedChoices} untried answers, ${accepted.length} accepted, ${unexpected.length} unexpected\n`,
  )
  if (stale.length > 0) {
    process.stderr.write(
      'coverage:choices - remove the stale entries: run pnpm coverage:choices -- --update --reason "why the baseline shrank"\n',
    )
  }
  if (baselineFails({ unexpected, stale })) process.exit(1)
}

void main()
