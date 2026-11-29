import { beforeEach, describe, expect, it } from 'vitest'
import { readStore, writeStore } from '../src/lib/storage'

class MemStorage {
  m = new Map<string, string>()
  getItem(k: string) { return this.m.has(k) ? this.m.get(k)! : null }
  setItem(k: string, v: string) { this.m.set(k, v) }
  removeItem(k: string) { this.m.delete(k) }
}
describe('storage', () => {
  beforeEach(() => { (globalThis as { localStorage?: unknown }).localStorage = new MemStorage() })
  it('round-trips JSON under a namespaced key', () => {
    writeStore('saved', [{ kind: 'place', id: 'masjid-quba' }])
    expect(readStore('saved', [])).toEqual([{ kind: 'place', id: 'masjid-quba' }])
    expect((globalThis.localStorage as unknown as MemStorage).m.has('seerah:saved')).toBe(true)
  })
  it('falls back on missing or corrupt data', () => {
    expect(readStore('nope', 42)).toBe(42)
    globalThis.localStorage.setItem('seerah:bad', '{not json')
    expect(readStore('bad', 'fallback')).toBe('fallback')
  })
  it('survives blocked storage', () => {
    (globalThis as { localStorage?: unknown }).localStorage = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }
    expect(readStore('x', 1)).toBe(1)
    expect(() => writeStore('x', 2)).not.toThrow()
  })
})
