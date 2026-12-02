import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api, setActor } from '../api/index.js'
import { useStore } from '../api/store.js'

const Ctx = createContext(null)
const KEY = 'kori.session'
const read = () => { try { return localStorage.getItem(KEY) } catch { return null } }
export function AuthProvider({ children }) {
  const [uid, setUid] = useState(read)
  const [ready, setReady] = useState(api.mode === 'mock')
  const users = useStore((s) => s.users)
  const user = users.find((u) => u.id === uid) || null
  useEffect(() => { setActor(user?.id || null) }, [user])
  useEffect(() => { if (api.mode === 'rest') api.hydrate().finally(() => setReady(true)) }, [])
  const persist = (id) => { try { id ? localStorage.setItem(KEY, id) : localStorage.removeItem(KEY) } catch { /* ignore */ } setUid(id) }
  const login = useCallback(async (email) => { const u = await api.action('login', { email }); persist(u.id); return u }, [])
  const register = useCallback(async (data) => { const u = await api.action('register', data); persist(u.id); return u }, [])
  const loginAs = useCallback((id) => persist(id), [])
  const logout = useCallback(() => persist(null), [])
  return <Ctx.Provider value={{ user, ready, login, register, loginAs, logout }}>{children}</Ctx.Provider>
}
export const useAuth = () => useContext(Ctx)
