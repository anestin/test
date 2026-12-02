import { getState, setState } from './store.js'
const BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '')
const tok = () => { try { return localStorage.getItem('kori.token') } catch { return null } }
async function http(method, path, body) {
  const res = await fetch(`${BASE}${path}`, { method, headers: { 'Content-Type': 'application/json', ...(tok() ? { Authorization: `Bearer ${tok()}` } : {}) }, body: body ? JSON.stringify(body) : undefined })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.message || `Request failed (${res.status})`)
  return json
}
const COLLECTIONS = ['users', 'tracks', 'tasks', 'projects', 'cohorts', 'pods', 'applications', 'submissions', 'reviews', 'audits', 'placements', 'ledger', 'payouts', 'rates', 'competitions', 'entries', 'checkpoints', 'scores', 'conflicts', 'partners', 'seats', 'events', 'jobs', 'challenges', 'shortlists', 'pages', 'faqs', 'nav', 'announcements', 'leads', 'attempts', 'habits', 'bookings', 'payments', 'posts', 'badges', 'notifications', 'audit']
export const restApi = {
  mode: 'rest',
  async hydrate() {
    const out = {}
    await Promise.all(COLLECTIONS.map(async (c) => { try { out[c] = await http('GET', `/entities/${c}`) } catch { out[c] = getState()[c] || [] } }))
    try { out.settings = await http('GET', '/entities/settings') } catch { /* keep defaults */ }
    setState((s) => ({ ...s, ...out }))
  },
  async create(entity, data) { const row = await http('POST', `/entities/${entity}`, data); await this.hydrate(); return row },
  async update(entity, id, patch) { const r = await http('PATCH', `/entities/${entity}/${id}`, patch); await this.hydrate(); return r },
  async remove(entity, id) { await http('DELETE', `/entities/${entity}/${id}`); await this.hydrate() },
  async action(name, payload = {}) {
    const r = await http('POST', `/actions/${name}`, payload)
    if (r?.token) { try { localStorage.setItem('kori.token', r.token) } catch { /* ignore */ } }
    if (!['verifyCode', 'login', 'register', 'submitLead'].includes(name)) await this.hydrate()
    return r?.result ?? r
  },
}
