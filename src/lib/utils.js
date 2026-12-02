export const cn = (...a) => a.flat().filter(Boolean).join(' ')
export const uid = (p = 'id') => `${p}_${Math.random().toString(36).slice(2, 9)}`
export const today = () => new Date().toISOString().slice(0, 10)
export const fmtDate = (d) => { if (!d) return '—'; const x = new Date(d); return isNaN(x) ? String(d) : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) }
export const money = (n, cur = 'USD') => new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n || 0)
export const slugify = (s = '') => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
export const sum = (a, f = (x) => x) => a.reduce((t, x) => t + (Number(f(x)) || 0), 0)
export const avg = (a) => (a.length ? sum(a) / a.length : 0)
