/**
 * Local studio server.
 *
 * The studio page is read-only, but two things need the real engine: loading a save and
 * advancing the clock. This loopback server runs those through `deserialize` and
 * `reduce`, then returns the inspector payload. It never writes a save or content file.
 *
 * Usage: `pnpm studio:serve [--port 5210]`
 */

import { readFile } from 'node:fs/promises'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { join } from 'node:path'

import type { ContentIndex } from '../src/engine/content'
import { reduce } from '../src/engine/kernel'
import { inspectState } from '../src/engine/qa'
import { deserialize, serialize } from '../src/engine/save'
import { createInitialState } from '../src/engine/state'
import { loadContent } from './simulate'

const SAVED_AT = '1970-01-01T00:00:00.000Z'
const MAX_BODY = 20 * 1024 * 1024
const PAGE = join(process.cwd(), 'dist', 'studio', 'index.html')

function send(
  response: ServerResponse,
  status: number,
  body: string,
  type = 'application/json',
): void {
  response.writeHead(status, {
    'content-type': type,
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  response.end(body)
}

function json(response: ServerResponse, status: number, value: unknown): void {
  send(response, status, JSON.stringify(value))
}

async function body(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buffer.byteLength
    if (size > MAX_BODY) throw new Error('request is too large; the limit is 20 MB')
    chunks.push(buffer)
  }
  if (chunks.length === 0) return null
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown
}

function initial(index: ContentIndex) {
  const state = createInitialState({
    seed: 'studio-inspector',
    location: 'dest.ugarit',
    money: 40,
    health: 8,
    capacity: 20,
    knownDestinations: [...index.destinations.keys()],
    knownRoutes: [...index.routes.keys()],
  })
  return {
    save: serialize(state, { savedAt: SAVED_AT }),
    inspection: inspectState(state, index),
  }
}

async function main(): Promise<void> {
  const args = process.argv.slice(2)
  const portArg = args.includes('--port') ? Number(args[args.indexOf('--port') + 1]) : 5210
  const port = Number.isInteger(portArg) && portArg > 0 ? portArg : 5210
  const index = await loadContent()
  let page: string
  try {
    page = await readFile(PAGE, 'utf8')
  } catch {
    throw new Error(`${PAGE} is missing; run pnpm studio first`)
  }

  const server = createServer((request, response) => {
    void (async () => {
      const url = new URL(request.url ?? '/', 'http://127.0.0.1')
      if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
        send(response, 200, page, 'text/html; charset=utf-8')
        return
      }
      if (request.method === 'GET' && url.pathname === '/api/initial') {
        json(response, 200, initial(index))
        return
      }
      if (request.method === 'POST' && url.pathname === '/api/inspect') {
        const payload = (await body(request)) as { save?: unknown } | null
        if (!payload || payload.save === undefined) {
          json(response, 400, { error: 'Send { "save": <envelope> }.' })
          return
        }
        const loaded = deserialize(payload.save)
        if (!loaded.ok) {
          json(response, 400, { error: loaded.error.message, code: loaded.error.code })
          return
        }
        json(response, 200, {
          save: serialize(loaded.state, { savedAt: SAVED_AT }),
          inspection: inspectState(loaded.state, index),
          migratedFrom: loaded.migratedFrom ?? null,
        })
        return
      }
      if (request.method === 'POST' && url.pathname === '/api/advance') {
        const payload = (await body(request)) as { save?: unknown; days?: unknown } | null
        if (!payload || payload.save === undefined) {
          json(response, 400, { error: 'Send { "save": <envelope>, "days": 1..365 }.' })
          return
        }
        const days = Number(payload.days)
        if (!Number.isInteger(days) || days < 1 || days > 365) {
          json(response, 400, { error: 'The clock can advance 1 to 365 days at a time.' })
          return
        }
        const loaded = deserialize(payload.save)
        if (!loaded.ok) {
          json(response, 400, { error: loaded.error.message, code: loaded.error.code })
          return
        }
        const result = reduce(loaded.state, { type: 'advanceTime', days }, index)
        if (result.rejected) {
          json(response, 400, {
            error: result.rejected.reason,
            inspection: inspectState(loaded.state, index),
          })
          return
        }
        json(response, 200, {
          save: serialize(result.state, { savedAt: SAVED_AT }),
          inspection: inspectState(result.state, index),
          events: result.events,
          rejected: null,
        })
        return
      }
      if (request.method === 'GET' && url.pathname === '/api/health') {
        json(response, 200, { ok: true, entities: index.byId.size })
        return
      }
      json(response, 404, { error: 'Not found.' })
    })().catch((error: unknown) => {
      json(response, 500, { error: (error as Error).message })
    })
  })

  server.listen(port, '127.0.0.1', () => {
    process.stdout.write(`studio:serve - http://127.0.0.1:${port}/\n`)
    process.stdout.write('studio:serve - read-only inspector; saves stay on this machine\n')
  })
}

void main().catch((error: unknown) => {
  process.stderr.write(`studio:serve - ${(error as Error).message}\n`)
  process.exitCode = 1
})
