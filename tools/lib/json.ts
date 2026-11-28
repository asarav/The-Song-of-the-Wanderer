/**
 * Small file readers for the design tools.
 *
 * Several gates read an optional document and treat "absent" as "empty": a register that
 * does not exist, a card data file on a fresh checkout, an allowlist nobody has needed yet.
 * These keep that shorthand in one place instead of a `let` plus a try/catch everywhere.
 */

import { readFile } from 'node:fs/promises'

/** Read and parse JSON, or return the fallback when the file is missing or unreadable. */
export async function readJson<T>(path: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(path, 'utf8')) as T
  } catch {
    return fallback
  }
}

/** Read a text file, or `null` when it does not exist. */
export async function readText(path: string): Promise<string | null> {
  try {
    return await readFile(path, 'utf8')
  } catch {
    return null
  }
}
