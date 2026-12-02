import { useSyncExternalStore } from 'react'
export const DB_KEY = 'kori.db.v1'
let state = null
const subs = new Set()
const persist = () => { try { localStorage.setItem(DB_KEY, JSON.stringify(state)) } catch { /* storage unavailable */ } }
const emit = () => subs.forEach((s) => s())
export function initStore(seed) {
  if (state) return state
  try { const raw = localStorage.getItem(DB_KEY); state = raw ? JSON.parse(raw) : structuredClone(seed()) } catch { state = structuredClone(seed()) }
  return state
}
export const getState = () => state
export function setState(fn) { state = fn(state); persist(); emit() }
export const insert = (name, row) => setState((s) => ({ ...s, [name]: [...(s[name] || []), row] }))
export const update = (name, id, patch) => setState((s) => ({ ...s, [name]: s[name].map((r) => (r.id === id ? { ...r, ...patch } : r)) }))
export const remove = (name, id) => setState((s) => ({ ...s, [name]: s[name].filter((r) => r.id !== id) }))
export const merge = (name, rows) => setState((s) => ({ ...s, [name]: rows }))
export function resetDb(seed) { try { localStorage.removeItem(DB_KEY) } catch { /* ignore */ } state = structuredClone(seed()); persist(); emit() }
const subscribe = (cb) => { subs.add(cb); return () => subs.delete(cb) }
export const useStore = (sel = (s) => s) => useSyncExternalStore(subscribe, () => sel(state))
export const useCollection = (name) => useStore((s) => s[name]) || EMPTY
const EMPTY = []
