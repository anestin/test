import { Link, NavLink, Outlet } from 'react-router-dom'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { useCollection } from '../api/store.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { homeFor } from '../data/constants.js'
import { LinkButton } from './ui.jsx'

export default function PublicLayout() {
  const nav = useCollection('nav'); const ann = useCollection('announcements'); const pages = useCollection('pages'); const { user } = useAuth(); const [open, setOpen] = useState(false)
  const main = [...nav].filter((n) => n.area === 'main').sort((a, b) => a.order - b.order)
  const note = ann.find((a) => a.audience === 'public' && a.status === 'published')
  const legal = pages.filter((p) => p.kind === 'legal' && p.status === 'published')
  return (
    <div className="flex min-h-screen flex-col">
      {note && <div className="bg-ink px-4 py-2 text-center text-sm text-white">{note.text} <Link className="underline" to="/waitlist">Join the waitlist</Link></div>}
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="font-display text-2xl font-extrabold tracking-tight">KORI</Link>
          <nav aria-label="Main" className="hidden items-center gap-6 md:flex">{main.map((n) => <NavLink key={n.id} to={n.to} className={({ isActive }) => `text-sm font-medium ${isActive ? 'text-kori' : 'text-ink/80 hover:text-ink'}`}>{n.label}</NavLink>)}</nav>
          <div className="hidden items-center gap-2 md:flex">{user ? <LinkButton to={homeFor(user)}>Open my space</LinkButton> : <><LinkButton variant="ghost" to="/login">Log in</LinkButton><LinkButton variant="accent" to="/start-free">Start free</LinkButton></>}</div>
          <button className="md:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
        {open && <div className="space-y-1 border-t border-line px-4 py-3 md:hidden">{main.map((n) => <Link key={n.id} onClick={() => setOpen(false)} to={n.to} className="block py-2 text-sm font-medium">{n.label}</Link>)}<Link to="/login" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium">Log in</Link><LinkButton variant="accent" to="/start-free" className="w-full">Start free</LinkButton></div>}
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-4">
          <div><p className="font-display text-xl font-extrabold">KORI</p><p className="mt-2 text-sm text-muted">A school of experience. Its own company, its own books.</p></div>
          <FooterCol title="Learn" links={[['/start-free', 'Start free'], ['/residency', 'Paid residency'], ['/tracks', 'Tracks'], ['/pricing', 'Pricing'], ['/faq', 'FAQ']]} />
          <FooterCol title="Partner" links={[['/for-companies', 'Companies'], ['/for-sponsors', 'Sponsors'], ['/for-schools', 'Training institutes'], ['/become-a-mentor', 'Mentors and reviewers'], ['/host-a-hackathon', 'Host a hackathon']]} />
          <FooterCol title="KORI" links={[['/about', 'About'], ['/standards', 'Standards'], ['/fees', 'Fees and transparency'], ['/contact', 'Contact'], ...legal.map((p) => [`/legal/${p.slug}`, p.title])]} />
        </div>
      </footer>
    </div>
  )
}
const FooterCol = ({ title, links }) => <div><p className="mb-2 text-sm font-semibold">{title}</p><ul className="space-y-1.5 text-sm text-muted">{links.map(([to, l]) => <li key={to}><Link className="hover:text-ink" to={to}>{l}</Link></li>)}</ul></div>
