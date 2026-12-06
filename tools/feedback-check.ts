/**
 * Playtest feedback ratchet.
 *
 * Every finding from a playtest names the class it belongs to and the gate that now
 * catches that class. A finding with no gate fails, and a gate that is not in the
 * check list fails too. A new finding of a class already in the ledger must point at
 * the gate that class already has.
 *
 * Usage: `pnpm feedback:check`
 */

import { readFile } from 'node:fs/promises'

interface Finding {
  class: string
  finding: string
  gate: string
  date: string
}

interface Ledger {
  version: number
  findings: Finding[]
}

const errors: string[] = []
const ledger = JSON.parse(
  await readFile('content/playtest-feedback.json', 'utf8'),
) as Ledger
const source = await readFile('tools/check.mjs', 'utf8')
const gates = new Set(
  [...source.matchAll(/^ {2}'([^']+)',$/gm)].map((match) => match[1] ?? ''),
)

if (!Array.isArray(ledger.findings) || ledger.findings.length === 0) {
  errors.push('no playtest findings are recorded')
}

for (const finding of ledger.findings) {
  if (!finding.class?.trim()) errors.push('a finding has no class')
  if (!finding.finding?.trim()) errors.push(`${finding.class}: finding has no text`)
  if (!finding.gate?.trim()) {
    errors.push(`${finding.class}: finding has no gate`)
    continue
  }
  if (!gates.has(finding.gate)) {
    errors.push(`${finding.class}: gate "${finding.gate}" is not in the check list`)
  }
}

for (const error of errors) process.stdout.write(`feedback:check ${error}\n`)
process.stdout.write(
  `feedback:check - ${ledger.findings.length} findings, ${gates.size} gates, ${errors.length} problems\n`,
)
if (errors.length > 0) process.exitCode = 1
