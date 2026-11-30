import { describe, expect, it } from 'vitest'

import { buildSchemaDocument, renderSchemaDocument } from './schema-export'

const doc = buildSchemaDocument()

function resolvePointer(pointer: string): unknown {
  const prefix = '#/$defs/'
  if (!pointer.startsWith(prefix)) return undefined
  const key = pointer
    .slice(prefix.length)
    .replaceAll('~1', '/')
    .replaceAll('~0', '~')
  return doc.$defs[key]
}

describe('schema export', () => {
  it('makes every schema a $ref into the shared $defs table', () => {
    const names = Object.keys(doc.schemas)
    expect(names.length).toBeGreaterThanOrEqual(29)
    for (const [name, entry] of Object.entries(doc.schemas)) {
      expect(Object.keys(entry)).toEqual(['$ref'])
      expect(resolvePointer(entry.$ref)).toBe(doc.$defs[name])
    }
  })

  it('emits no per-schema definitions or inline bodies', () => {
    for (const [name, definition] of Object.entries(doc.$defs)) {
      expect(definition, `${name} must not nest its own $defs`).not.toHaveProperty('$defs')
    }
    for (const [name, definition] of Object.entries(doc.schemas)) {
      expect(definition, `${name} must not duplicate a body`).not.toHaveProperty('properties')
    }
  })

  it('resolves every local $ref to a shared definition', () => {
    const broken: string[] = []
    const walk = (value: unknown, at: string): void => {
      if (Array.isArray(value)) {
        value.forEach((entry, index) => walk(entry, `${at}[${index}]`))
        return
      }
      if (value === null || typeof value !== 'object') return
      for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
        if (key === '$ref' && typeof child === 'string') {
          if (resolvePointer(child) === undefined) broken.push(`${at}: ${child}`)
          continue
        }
        walk(child, `${at}.${key}`)
      }
    }
    walk(doc, 'root')
    expect(broken).toEqual([])
  })

  it('renders deterministically', () => {
    expect(renderSchemaDocument()).toBe(renderSchemaDocument())
  })

  it('stays far below the per-schema-inlining size', () => {
    const bytes = Buffer.byteLength(renderSchemaDocument())
    expect(bytes).toBeLessThan(400 * 1024)
  })
})
