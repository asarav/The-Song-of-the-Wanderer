/**
 * Headless 200-year simulation.
 *
 * Usage:
 *   pnpm simulate:long -- --persona trader --seed long-1 --years 200
 *   pnpm simulate:long -- --seeds 10 --persona curious
 *   pnpm simulate:long -- --persona helper --runs 2
 *   pnpm simulate:personas
 */

import { PERSONAS, runLongRun, type LongRunReport, type PersonaId } from '../src/engine/qa'
import { loadContent } from './simulate'

function parseArgs(): {
  persona: PersonaId | 'all'
  seed: string
  years: number
  seeds: number
  runs: number
  json: boolean
} {
  const args = process.argv.slice(2)
  const get = (flag: string, fallback?: string): string | undefined => {
    const index = args.indexOf(flag)
    return index >= 0 ? args[index + 1] : fallback
  }
  const persona = (get('--persona', 'trader') ?? 'trader') as PersonaId | 'all'
  return {
    persona,
    seed: get('--seed', 'long-run') ?? 'long-run',
    years: Number(get('--years', '200')),
    seeds: Number(get('--seeds', '1')),
    runs: Number(get('--runs', '1')),
    json: args.includes('--json'),
  }
}

function summary(report: LongRunReport): Record<string, unknown> {
  return {
    persona: report.persona,
    seed: report.seed,
    fromDay: report.fromDay,
    toDay: report.toDay,
    years: report.years,
    elapsedMs: report.elapsedMs,
    openingMoney: report.openingMoney,
    finalMoney: report.finalMoney,
    openingEvents: report.openingEvents,
    eventCounts: report.eventCounts,
    scenesResolved: report.scenesResolved,
    destinationsVisited: report.destinationsVisited,
    arcsActive: report.arcsActive,
    languagesStudied: report.languagesStudied,
    languageExposure: report.languageExposure,
    journalEntries: report.journalEntries,
    checkpoints: report.checkpoints,
    findings: report.findings,
    ok: report.ok,
  }
}

async function main(): Promise<void> {
  const options = parseArgs()
  if (options.persona !== 'all' && !(options.persona in PERSONAS)) {
    process.stderr.write(`simulate:long - unknown persona "${options.persona}"\n`)
    process.exitCode = 1
    return
  }
  const personas: PersonaId[] =
    options.persona === 'all' ? (Object.keys(PERSONAS) as PersonaId[]) : [options.persona]
  if (!Number.isInteger(options.years) || options.years < 1) {
    process.stderr.write('simulate:long - years must be a positive integer\n')
    process.exitCode = 1
    return
  }
  const index = await loadContent()
  const reports: LongRunReport[] = []

  for (const persona of personas) {
    for (let seedIndex = 0; seedIndex < options.seeds; seedIndex += 1) {
      const seed = options.seeds === 1 ? options.seed : `${options.seed}-${seedIndex + 1}`
      let previous: string | null = null
      for (let run = 0; run < options.runs; run += 1) {
        const report = runLongRun({ seed, persona, years: options.years }, index)
        const shape = JSON.stringify({ ...summary(report), elapsedMs: 0 })
        if (previous !== null && shape !== previous) {
          report.findings.push({
            code: 'non-deterministic',
            severity: 'error',
            entity: report.persona,
            day: report.toDay,
            message: 'two runs with the same seed produced different states or events',
          })
          report.ok = false
        }
        previous = shape
        reports.push(report)
      }
    }
  }

  if (options.json) {
    process.stdout.write(
      `${JSON.stringify({ runs: reports.map(summary), ok: reports.every((r) => r.ok) }, null, 2)}\n`,
    )
  } else {
    for (const report of reports) {
      process.stdout.write(
        `long-run ${report.persona}/${report.seed}: ${report.years}y in ${report.elapsedMs}ms, ` +
          `${report.checkpoints} checkpoints, ${report.scenesResolved} scenes, ` +
          `${report.destinationsVisited.length} destinations, ${report.arcsActive.length} arcs, ` +
          `${report.languagesStudied.length} languages, money ${report.openingMoney} -> ${report.finalMoney}, ` +
          `${Object.values(report.eventCounts).reduce((sum, count) => sum + count, 0)} events\n`,
      )
      for (const finding of report.findings) {
        process.stdout.write(
          `  ${finding.severity} [${finding.code}] ${finding.entity} day ${finding.day}: ${finding.message}\n`,
        )
      }
    }
    const failed = reports.filter((report) => !report.ok)
    process.stdout.write(
      `simulate:long - ${reports.length} runs, ${failed.length} failed\n`,
    )
  }

  if (reports.some((report) => !report.ok)) process.exitCode = 1
}

void main()
