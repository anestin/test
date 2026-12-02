import { Link } from 'react-router-dom'
import { Check, Circle } from 'lucide-react'
import { useStore } from '../../api/store.js'
import { readiness } from '../../api/index.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { useSettings } from '../../hooks/useFeature.js'
import { Card, PageHeader, Stat, StatusBadge, LinkButton } from '../../components/ui.jsx'
import { isOn } from '../../data/constants.js'

export default function Dashboard() {
  const { user } = useAuth(); const db = useStore(); const s = db.settings
  const r = readiness(db, user.id); const app = db.applications.find((a) => a.student === user.id)
  const subs = db.submissions.filter((x) => x.student === user.id); const verified = subs.filter((x) => x.status === 'verified')
  const steps = [
    { label: 'Practice on the free path', done: r.score != null, to: '/app/free', on: isOn(s, 'freePath') },
    { label: 'Apply for the residency', done: !!app, to: '/app/vetting', on: isOn(s, 'vetting') },
    { label: 'Join a pod and build real projects', done: subs.length > 0, to: '/app/residency', on: isOn(s, 'residency') },
    { label: `Earn ${s.projectsRequired} verified projects`, done: verified.length >= s.projectsRequired, to: '/app/dossier', on: isOn(s, 'dossier') },
  ].filter((x) => x.on)
  const next = steps.find((x) => !x.done)
  const unread = db.notifications.filter((n) => n.user === user.id && !n.read)
  return <>
    <PageHeader title={`Hello, ${user.name.split(' ')[0]}`} sub="Your journey from training to verified proof." />
    <div className="grid gap-4 sm:grid-cols-3"><Stat label="Practice score" value={r.score == null ? '—' : r.score} hint={r.score == null ? 'Solve a task to get one. Marked as practice, not a credential.' : `Practice, not a credential. Threshold ${s.vettingThreshold}.`} /><Stat label="Verified projects" value={`${verified.length} / ${s.projectsRequired}`} /><Stat label="Application" value={app ? <StatusBadge value={app.status} /> : '—'} /></div>
    <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Card><h2 className="mb-3 text-lg font-bold">Your journey</h2><ol className="space-y-3">{steps.map((st) => <li key={st.label} className="flex items-center gap-3">{st.done ? <Check className="text-verified" size={20} /> : <Circle className="text-muted" size={20} />}<Link className={st.done ? 'text-muted line-through' : 'font-semibold hover:text-kori'} to={st.to}>{st.label}</Link></li>)}</ol>{next && <LinkButton className="mt-5" variant="accent" to={next.to}>Next: {next.label}</LinkButton>}</Card>
      <Card><h2 className="mb-3 text-lg font-bold">Notifications</h2>{unread.length ? <ul className="space-y-2 text-sm">{unread.map((n) => <li key={n.id}>{n.text}</li>)}</ul> : <p className="text-sm text-muted">You are all caught up.</p>}</Card>
    </div>
  </>
}
