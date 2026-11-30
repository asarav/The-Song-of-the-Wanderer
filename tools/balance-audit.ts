/**
 * Balance v1 report. Read-only: a `watch` finding is tuning evidence, not a failed build.
 *
 * Usage: `pnpm balance:audit`
 */

import { auditBalance, BALANCE_THRESHOLDS } from '../src/engine/economy/balance'
import { loadContent } from './simulate'

async function main(): Promise<void> {
  const index = await loadContent()
  const report = auditBalance(index)

  process.stdout.write(
    `balance:audit - ${report.counts.ok} within thresholds, ${report.counts.watch} to watch\n`,
  )
  process.stdout.write(
    `thresholds: route <= ${BALANCE_THRESHOLDS.maxRouteCostPerDay}/day, contract >= ${BALANCE_THRESHOLDS.minContractRewardPerDay}/day, exposure <= ${BALANCE_THRESHOLDS.maxExposureDaysToConversational} days to conversational\n`,
  )
  for (const finding of report.findings.filter((entry) => entry.level === 'watch')) {
    process.stdout.write(`  ! ${finding.kind} ${finding.id}: ${finding.detail}\n`)
  }
  process.stdout.write('Read-only report; tune the content, never a hidden mechanic.\n')
}

void main()
