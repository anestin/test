import { createContext, useContext, useState, useCallback, useEffect, useId } from 'react'
import { Link } from 'react-router-dom'
import { X, CheckCircle2, AlertTriangle } from 'lucide-react'
import { cn } from '../lib/utils.js'

const V = {
  primary: 'bg-ink text-white hover:bg-black',
  accent: 'bg-kori text-white hover:brightness-110',
  outline: 'border border-line bg-surface text-ink hover:border-ink',
  ghost: 'text-ink hover:bg-black/5',
  danger: 'bg-danger text-white hover:brightness-110',
}
const base = 'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 disabled:pointer-events-none'
export const Button = ({ variant = 'primary', className, ...p }) => <button type="button" className={cn(base, V[variant], className)} {...p} />
export const LinkButton = ({ variant = 'primary', className, ...p }) => <Link className={cn(base, V[variant], className)} {...p} />
export const Card = ({ className, ...p }) => <div className={cn('rounded-xl border border-line bg-surface p-5', className)} {...p} />
const B = { neutral: 'bg-black/5 text-ink', good: 'bg-verified-soft text-verified', warn: 'bg-stamp-soft text-[#8a5d00]', bad: 'bg-danger-soft text-danger', info: 'bg-kori-soft text-kori' }
export const Badge = ({ tone = 'neutral', children }) => <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold', B[tone])}>{children}</span>
const TONES = { verified: 'good', accepted: 'good', paid: 'good', open: 'good', live: 'good', published: 'good', active: 'good', running: 'info', enrolling: 'info', scored: 'good', in_review: 'warn', pending: 'warn', scheduled: 'warn', submitted: 'info', upcoming: 'info', negotiating: 'warn', draft: 'neutral', new: 'info', rejected: 'bad', below_threshold: 'bad', needs_work: 'bad', paused: 'bad', closed: 'neutral', waitlisted: 'warn', interviewing: 'info', allocated: 'good' }
export const StatusBadge = ({ value }) => <Badge tone={TONES[value] || 'neutral'}>{String(value ?? '—').replace(/_/g, ' ')}</Badge>

export function Field({ label, hint, error, children }) {
  const id = useId()
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      {typeof children === 'function' ? children(id) : children}
      {hint && <p className="text-xs text-muted">{hint}</p>}
      {error && <p role="alert" className="text-xs text-danger">{error}</p>}
    </div>
  )
}
const ctl = 'w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm placeholder:text-muted/70 focus:border-kori'
export const Input = (p) => <input className={ctl} {...p} />
export const Textarea = (p) => <textarea rows={4} className={ctl} {...p} />
export const Select = ({ children, ...p }) => <select className={ctl} {...p}>{children}</select>

export function Modal({ open, onClose, title, children, wide }) {
  useEffect(() => { if (!open) return; const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/40" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={cn('h-full w-full overflow-y-auto bg-surface p-6 shadow-2xl', wide ? 'max-w-2xl' : 'max-w-lg')}>
        <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-bold">{title}</h2><button aria-label="Close" onClick={onClose} className="rounded-md p-1 hover:bg-black/5"><X size={20} /></button></div>
        {children}
      </div>
    </div>
  )
}
export const Stat = ({ label, value, hint }) => (
  <Card><p className="text-sm text-muted">{label}</p><p className="mt-1 font-display text-3xl font-bold">{value}</p>{hint && <p className="mt-1 text-xs text-muted">{hint}</p>}</Card>
)
export const Empty = ({ title, children }) => (
  <div className="rounded-xl border border-dashed border-line bg-surface/60 p-8 text-center"><p className="font-display text-lg font-semibold">{title}</p>{children && <div className="mt-2 text-sm text-muted">{children}</div>}</div>
)
export const PageHeader = ({ title, sub, actions }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>{sub && <p className="mt-1 max-w-2xl text-sm text-muted">{sub}</p>}</div>{actions}</div>
)
export const Notice = ({ tone = 'info', children }) => (
  <div role={tone === 'bad' ? 'alert' : 'status'} className={cn('flex items-start gap-2 rounded-lg px-4 py-3 text-sm', B[tone])}>{tone === 'good' ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> : <AlertTriangle size={18} className="mt-0.5 shrink-0" />}<div>{children}</div></div>
)
export function Tabs({ tabs, value, onChange }) {
  return <div role="tablist" className="mb-4 flex gap-1 overflow-x-auto border-b border-line">{tabs.map((t) => <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)} className={cn('whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold', value === t.id ? 'border-kori text-kori' : 'border-transparent text-muted hover:text-ink')}>{t.label}</button>)}</div>
}
export function Table({ cols, rows, empty = 'Nothing here yet.' }) {
  if (!rows.length) return <Empty title={empty} />
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-surface">
      <table className="w-full text-left text-sm">
        <thead className="bg-black/[.03] text-xs text-muted"><tr>{cols.map((c) => <th key={c.key} className="px-4 py-3 font-semibold">{c.label}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={r.id || i} className="border-t border-line">{cols.map((c) => <td key={c.key} className="px-4 py-3 align-top">{c.render ? c.render(r) : String(r[c.key] ?? '—')}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}
// Renders the simple CMS body format: "## Heading" lines and blank-line separated paragraphs.
export function RichText({ text = '' }) {
  return <div className="space-y-4">{text.split(/\n+/).filter(Boolean).map((l, i) => l.startsWith('## ') ? <h2 key={i} className="pt-4 text-2xl font-bold">{l.slice(3)}</h2> : <p key={i} className="max-w-[68ch] leading-relaxed text-ink/90">{l}</p>)}</div>
}

const ToastCtx = createContext(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const push = useCallback((text, tone = 'good') => { const id = Math.random(); setItems((x) => [...x, { id, text, tone }]); setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 4000) }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div aria-live="polite" className="fixed bottom-4 right-4 z-[60] space-y-2">{items.map((i) => <div key={i.id} className={cn('rounded-lg px-4 py-3 text-sm font-semibold shadow-lg', i.tone === 'bad' ? 'bg-danger text-white' : 'bg-ink text-white')}>{i.text}</div>)}</div>
    </ToastCtx.Provider>
  )
}
