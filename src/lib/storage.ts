/** localStorage-backed state (spec §3.1 Saved, §3.2 continue/best scores). Nothing leaves the device. */
import { useCallback, useSyncExternalStore } from 'react'

const PREFIX = 'seerah:'
const listeners = new Map<string, Set<() => void>>()

export function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = globalThis.localStorage?.getItem(PREFIX + key)
    return raw == null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}
export function writeStore<T>(key: string, value: T): void {
  try {
    globalThis.localStorage?.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* storage full or blocked: state stays in memory for this session */
  }
  cache.set(key, value)
  listeners.get(key)?.forEach((l) => l())
}
const cache = new Map<string, unknown>()

export function useStore<T>(key: string, fallback: T): [T, (v: T | ((prev: T) => T)) => void] {
  const subscribe = useCallback((cb: () => void) => {
    if (!listeners.has(key)) listeners.set(key, new Set())
    listeners.get(key)!.add(cb)
    const onStorage = (e: StorageEvent) => e.key === PREFIX + key && (cache.delete(key), cb())
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.get(key)!.delete(cb)
      window.removeEventListener('storage', onStorage)
    }
  }, [key])
  const get = () => {
    if (!cache.has(key)) cache.set(key, readStore(key, fallback))
    return cache.get(key) as T
  }
  const value = useSyncExternalStore(subscribe, get, () => fallback)
  const set = useCallback((v: T | ((prev: T) => T)) => {
    const prev = (cache.has(key) ? cache.get(key) : readStore(key, fallback)) as T
    writeStore(key, typeof v === 'function' ? (v as (p: T) => T)(prev) : v)
  }, [key, fallback])
  return [value, set]
}

export type SavedKind = 'person' | 'event' | 'place' | 'character'
export interface SavedItem { kind: SavedKind; id: string }
const NO_SAVED: SavedItem[] = []
export function useSaved() {
  const [saved, setSaved] = useStore<SavedItem[]>('saved', NO_SAVED)
  const isSaved = (kind: SavedKind, id: string) => saved.some((s) => s.kind === kind && s.id === id)
  const toggle = (kind: SavedKind, id: string) =>
    setSaved((prev) => (prev.some((s) => s.kind === kind && s.id === id) ? prev.filter((s) => !(s.kind === kind && s.id === id)) : [...prev, { kind, id }]))
  return { saved, isSaved, toggle }
}

export type Mode = 'kids' | 'deep' | 'story'
export const useMode = () => useStore<Mode>('mode', 'kids')
export type ThemePref = 'system' | 'light' | 'dark'
export const useTheme = () => useStore<ThemePref>('theme', 'system')
export const useSidebarCollapsed = () => useStore<boolean>('sidebarCollapsed', false)
export interface LastVisited { path: string; title: string; at: number }
export const useLastVisited = () => useStore<LastVisited | null>('lastVisited', null)
