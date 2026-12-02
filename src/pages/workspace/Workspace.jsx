import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../../api/index.js'
import { useStore, useCollection } from '../../api/store.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { Button, Card, Empty, Field, Input, Notice, PageHeader, Stat, StatusBadge, Table, Textarea, useToast } from '../../components/ui.jsx'
import { RUBRIC, scoreFromRubric, tierFor, tierLabel } from '../../data/constants.js'
import { fmtDate, money, sum } from '../../lib/utils.js'

const has = (u, ...r) => r.some((x) => u.roles.includes(x))
export function WorkHome() {
  const { user } = useAuth(); const db = useStore()
  const pods = db.pods.filter((p) => p.mentor === user.id); const reviews = db.submissions.filter((s) => s.reviewer === user.id && s.status === 'in_review')
  const owed = sum(db.payouts.filter((p) => p.mentor === user.id && p.status === 'scheduled'), (p) => p.amount)
  return <><PageHeader title={`Welcome, ${user.name.split(' ')[0]}`} sub="Everything assigned to you in one place." />
    <div className="grid gap-4 sm:grid-cols-3">{has(user, 'base_mentor', 'volunteer_mentor', 'graduate_mentor') && <Stat label="Your pods" value={pods.length} />}{has(user, 'reviewer') && <Stat label="Reviews waiting" value={reviews.length} />}{has(user, 'judge') && <Stat label="Entries to score" value={db.entries.filter((e) => e.status !== 'scored').length} />}<Stat label="Scheduled pay" value={money(owed)} /></div></>
}

export function Pods() {
  const { user } = useAuth(); const db = useStore(); const toast = useToast(); const cps = useCollection('checkpoints'); const [f, setF] = useState({ pod: '', note: '' })
  const pods = db.pods.filter((p) => p.mentor === user.id || db.cohorts.find((c) => c.id === p.cohort)?.mentors.includes(user.id))
  const add = async (e) => { e.preventDefault(); if (!f.pod || !f.note) return toast('Choose a pod and write a note', 'bad'); await api.create('checkpoints', { ...f, by: user.id, date: new Date().toISOString().slice(0, 10) }); setF({ pod: '', note: '' }); toast('Checkpoint saved') }
  if (!pods.length) return <><PageHeader title="Pods" /><Empty title="No pods assigned yet">Operations will assign you to a cohort pod.</Empty></>
  return <><PageHeader title="Pods" sub="Students, projects and checkpoints." />
    {pods.map((p) => <Card key={p.id} className="mb-4"><h2 className="text-lg font-bold">{p.name}</h2><p className="text-sm text-muted">Project: {db.projects.find((x) => x.id === p.project)?.title}</p><ul className="mt-3 space-y-1 text-sm">{p.students.map((id) => { const s = db.users.find((u) => u.id === id); const sub = db.submissions.find((x) => x.student === id); return <li key={id} className="flex justify-between"><span>{s?.name}</span>{sub && <StatusBadge value={sub.status} />}</li> })}</ul></Card>)}
    <Card><h2 className="mb-3 font-bold">Add a checkpoint</h2><form onSubmit={add} className="space-y-3"><Field label="Pod">{(id) => <select id={id} className="w-full rounded-lg border border-line p-2.5 text-sm" value={f.pod} onChange={(e) => setF({ ...f, pod: e.target.value })}><option value="">Choose…</option>{pods.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>}</Field><Field label="Note">{(id) => <Textarea id={id} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />}</Field><Button type="submit" variant="accent">Save checkpoint</Button></form></Card>
    <h2 className="mb-2 mt-6 font-bold">Recent checkpoints</h2><Table rows={cps.filter((c) => pods.some((p) => p.id === c.pod))} empty="No checkpoints yet." cols={[{ key: 'date', label: 'Date', render: (r) => fmtDate(r.date) }, { key: 'pod', label: 'Pod', render: (r) => db.pods.find((p) => p.id === r.pod)?.name }, { key: 'note', label: 'Note' }]} /></>
}

export function ReviewList() {
  const { user } = useAuth(); const db = useStore(); const rows = db.submissions.filter((s) => s.reviewer === user.id)
  return <><PageHeader title="Reviews" sub="Work assigned to you. You are never assigned students you coached." />
    <Table rows={rows} empty="No reviews assigned." cols={[{ key: 'p', label: 'Project', render: (r) => <Link className="font-semibold text-kori" to={`/workspace/reviews/${r.id}`}>{db.projects.find((p) => p.id === r.project)?.title}</Link> }, { key: 'student', label: 'Student', render: (r) => db.users.find((u) => u.id === r.student)?.name }, { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> }, { key: 'score', label: 'Score' }]} /></>
}

export function ReviewDetail() {
  const { id } = useParams(); const { user } = useAuth(); const db = useStore(); const toast = useToast(); const sub = db.submissions.find((s) => s.id === id)
  const rubric = db.settings.rubric || RUBRIC; const [scores, setScores] = useState(sub?.scores || {}); const [notes, setNotes] = useState(''); const [err, setErr] = useState('')
  if (!sub || sub.reviewer !== user.id) return <Notice tone="bad">This submission is not assigned to you.</Notice>
  const live = scoreFromRubric(scores, rubric); const tier = tierFor(live, db.settings.passThreshold)
  const submit = async (e) => { e.preventDefault(); setErr(''); try { const r = await api.action('submitReview', { submissionId: id, scores, notes }); toast(r.tier ? `Verified: ${tierLabel(r.tier)}` : 'Marked as needs work') } catch (x) { setErr(x.message) } }
  return <><Link to="/workspace/reviews" className="text-sm font-semibold text-kori">Back to reviews</Link><PageHeader title={db.projects.find((p) => p.id === sub.project)?.title} sub={`Student: ${db.users.find((u) => u.id === sub.student)?.name}`} />
    <Card className="mb-4 text-sm">Pull request: <a className="font-mono text-kori underline" href={sub.repo} target="_blank" rel="noreferrer">{sub.repo}</a></Card>
    <form onSubmit={submit} className="space-y-4"><div className="grid gap-4 sm:grid-cols-2">{rubric.map((r) => <Field key={r.key} label={`${r.label} (weight ${r.weight})`}>{(i) => <Input id={i} type="number" min="0" max="100" value={scores[r.key] ?? ''} onChange={(e) => setScores({ ...scores, [r.key]: e.target.value })} disabled={sub.status === 'verified'} />}</Field>)}</div>
      <Card className="flex items-center justify-between"><div><p className="text-sm text-muted">Weighted score (pass {db.settings.passThreshold})</p><p className="font-display text-3xl font-bold">{live}</p></div><p className="font-semibold">{tier ? tierLabel(tier) : 'Below pass'}</p></Card>
      <Field label="Review notes">{(i) => <Textarea id={i} value={notes} onChange={(e) => setNotes(e.target.value)} />}</Field>{err && <p role="alert" className="text-sm text-danger">{err}</p>}{sub.status !== 'verified' && <Button type="submit" variant="accent">Submit review</Button>}</form></>
}

export function Judging() {
  const { user } = useAuth(); const db = useStore(); const toast = useToast(); const [val, setVal] = useState({}); const [err, setErr] = useState('')
  const mine = new Set(db.scores.filter((s) => s.judge === user.id).map((s) => s.entry))
  const score = async (e) => { setErr(''); try { await api.action('judgeScore', { entry: e.id, score: val[e.id] }); toast('Score recorded') } catch (x) { setErr(x.message) } }
  return <><PageHeader title="Judging" sub="Entries are anonymous. Declare a conflict if you know the entrant." />{err && <p role="alert" className="mb-3 text-sm text-danger">{err}</p>}
    <div className="space-y-3">{db.entries.map((e, i) => <Card key={e.id} className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-semibold">Entry {i + 1}: {e.title}</p><p className="text-sm text-muted">{db.competitions.find((c) => c.id === e.competition)?.title}</p></div>{mine.has(e.id) ? <StatusBadge value="scored" /> : <div className="flex items-center gap-2"><Input aria-label={`Score for entry ${i + 1}`} className="w-24" type="number" min="0" max="100" onChange={(x) => setVal({ ...val, [e.id]: x.target.value })} /><Button variant="accent" onClick={() => score(e)}>Score</Button><Button variant="outline" onClick={() => api.action('declareConflict', { entry: e.id })}>Declare conflict</Button></div>}</Card>)}</div></>
}

export function MyPayouts() {
  const { user } = useAuth(); const db = useStore()
  const roles = user.roles.map((r) => r.replace('volunteer_mentor', 'base_mentor').replace('graduate_mentor', 'base_mentor'))
  return <><PageHeader title="Pay" sub="Mentors, reviewers and judges are paid from the start." />
    <h2 className="mb-2 font-bold">Rate card</h2><Table rows={db.rates.filter((r) => roles.includes(r.role))} empty="No rates published for your role." cols={[{ key: 'role', label: 'Role' }, { key: 'unit', label: 'Unit' }, { key: 'amount', label: 'Rate', render: (r) => money(r.amount) }]} />
    <h2 className="mb-2 mt-6 font-bold">Payouts</h2><Table rows={db.payouts.filter((p) => p.mentor === user.id)} empty="No payouts yet." cols={[{ key: 'period', label: 'Period' }, { key: 'amount', label: 'Amount', render: (r) => money(r.amount) }, { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> }]} /></>
}
