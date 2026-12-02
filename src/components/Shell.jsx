import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom'
import { LogOut, Menu } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import { useSettings } from '../hooks/useFeature.js'
import { isOn, interfacesFor, roleLabel } from '../data/constants.js'
import { cn } from '../lib/utils.js'

const NAMES = { '/app': 'Student app', '/workspace': 'Workspace', '/portal': 'Partner portal', '/admin': 'Admin console' }
export default function Shell({ title, base, nav }) {
  const { user, logout } = useAuth(); const settings = useSettings(); const [open, setOpen] = useState(false); const go = useNavigate()
  const items = nav.filter((n) => !n.feature || isOn(settings, n.feature)).filter((n) => !n.show || n.show(user))
  const groups = [...new Set(items.map((i) => i.group || ''))]
  const faces = interfacesFor(user)
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className={cn('border-r border-line bg-surface lg:block', open ? 'block' : 'hidden')}>
        <div className="flex h-full flex-col p-4 lg:sticky lg:top-0 lg:h-screen">
          <Link to="/" className="mb-1 font-display text-2xl font-extrabold tracking-tight">KORI</Link>
          <p className="mb-4 text-xs text-muted">{title}</p>
          <nav aria-label={title} className="flex-1 space-y-4 overflow-y-auto">
            {groups.map((g) => (
              <div key={g}>{g && <p className="mb-1 px-3 text-xs font-semibold text-muted">{g}</p>}
                {items.filter((i) => (i.group || '') === g).map((i) => (
                  <NavLink key={i.to} to={`${base}${i.to}`} end={i.end} onClick={() => setOpen(false)} className={({ isActive }) => cn('flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium', isActive ? 'bg-kori-soft text-kori' : 'text-ink/80 hover:bg-black/5')}>{i.icon && <i.icon size={17} />}{i.label}</NavLink>
                ))}
              </div>
            ))}
          </nav>
          <div className="mt-4 border-t border-line pt-3 text-sm">
            <p className="font-semibold">{user?.name}</p><p className="text-xs text-muted">{(user?.roles || []).map(roleLabel).join(', ')}{user?.staffRole ? ` · ${user.staffRole}` : ''}</p>
            {faces.length > 1 && <select aria-label="Switch interface" className="mt-2 w-full rounded-md border border-line bg-surface p-1.5 text-xs" value={base} onChange={(e) => go(e.target.value)}>{faces.map((f) => <option key={f} value={f}>{NAMES[f]}</option>)}</select>}
            <button onClick={() => { logout(); go('/') }} className="mt-3 flex items-center gap-2 text-xs font-semibold text-muted hover:text-ink"><LogOut size={14} /> Log out</button>
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3 lg:hidden"><button aria-label="Menu" onClick={() => setOpen(!open)}><Menu /></button><span className="font-display font-bold">KORI</span></header>
        <main className="mx-auto max-w-6xl p-4 sm:p-8"><Outlet /></main>
      </div>
    </div>
  )
}
