import { useState } from 'react'
import { api, readiness } from '../../api/index.js'
import { useStore } from '../../api/store.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { useSettings } from '../../hooks/useFeature.js'
import { Button, Card, Field, Input, Notice, PageHeader, Select, StatusBadge, Table, Empty, useToast } from '../../components/ui.jsx'
import { fmtDate, money } from '../../lib/utils.js'
import { tierLabel } from '../../data/constants.js'

export function Vetting() {
  const { user } = useAuth(); const db = useStore(); const toast = useToast(); const s = db.settings
  const [track, setTrack] = useState(user.track || ''); const [err, setErr] = useState('')
  const r = readiness(db, user.id); const mine = db.applications.filter((a) => a.student === user.id)
  const apply = async (e) => { e.preventDefault(); setErr(''); if (!track) return setErr('Choose a track.'); try { const a = await api.action('applyVetting', { student: user.id, track }); toast(a.status === 'pending' ? 'Application sent' : 'Below the threshold', a.status === 'pending' ? 'good' : 'bad') } catch (x) { setErr(x.message) } }
  return <><PageHeader title="Apply for the residency" sub="Applications are vetted against your readiness score and track. Practice scores are not credentials." />
    <div className="grid gap-6 lg:grid-cols-2"><Card><form onSubmit={apply} className="space-y-4"><p className="text-sm">Readiness score: <strong>{r.score ?? 'none yet'}</strong> (threshold {s.vettingThreshold})</p><Field label="Track">{(id) => <Select id={id} value={track} onChange={(e) => setTrack(e.target.value)}><option value="">Choose a track…</option>{db.tracks.filter((t) => t.status === 'live').map((t) => <option key={t.id} value={t.id}>{t.name}{t.freePath ? '' : ' (paid path only)'}</option>)}</Select>}</Field>{err && <p role="alert" className="text-sm text-danger">{err}</p>}<Button type="submit" variant="accent">Submit application</Button></form></Card>
      <div><h2 className="mb-2 font-bold">Your applications</h2>{mine.length ? <Table rows={mine} cols={[{ key: 'date', label: 'Date', render: (r) => fmtDate(r.date) }, { key: 'track', label: 'Track', render: (r) => db.tracks.find((t) => t.id === r.track)?.name }, { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> }, { key: 'note', label: 'Note' }]} /> : <Empty title="No applications yet">Submit one to start.</Empty>}</div></div></>
}

export function Residency() {
  const { user } = useAuth(); const db = useStore(); const toast = useToast(); const s = db.settings
  const pod = db.pods.find((p) => p.students.includes(user.id)); const mentor = db.users.find((u) => u.id === pod?.mentor)
  const subs = db.submissions.filter((x) => x.student === user.id); const [repo, setRepo] = useState(''); const [proj, setProj] = useState(pod?.project || ''); const [err, setErr] = useState('')
  const submit = async (e) => { e.preventDefault(); setErr(''); if (!proj || !repo) return setErr('Choose a project and add the pull request link.'); try { await api.action('submitProject', { student: user.id, project: proj, repo }); setRepo(''); toast('Submitted for independent review') } catch (x) { setErr(x.message) } }
  if (!pod) return <><PageHeader title="Residency" /><Empty title="You are not in a pod yet">Apply for the residency. Once accepted, your pod and projects appear here.</Empty></>
  return <><PageHeader title="Residency" sub={`${pod.name} · Mentor ${mentor?.name}`} />
    <div className="grid gap-6 lg:grid-cols-2"><Card><h2 className="mb-3 font-bold">Submit a project</h2><form onSubmit={submit} className="space-y-4"><Field label="Project">{(id) => <Select id={id} value={proj} onChange={(e) => setProj(e.target.value)}><option value="">Choose…</option>{db.projects.filter((p) => p.status === 'live').map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</Select>}</Field><Field label="Pull request link">{(id) => <Input id={id} value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="https://github.com/…/pull/1" />}</Field>{err && <p role="alert" className="text-sm text-danger">{err}</p>}<Button type="submit" variant="accent">Submit for review</Button></form><p className="mt-3 text-xs text-muted">You need {s.projectsRequired} verified projects. Your reviewer is independent and never coached you.</p></Card>
      <div><h2 className="mb-2 font-bold">Your submissions</h2><Table rows={subs} empty="No submissions yet." cols={[{ key: 'p', label: 'Project', render: (r) => db.projects.find((p) => p.id === r.project)?.title }, { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> }, { key: 'score', label: 'Score' }, { key: 'tier', label: 'Tier', render: (r) => tierLabel(r.tier) }]} /></div></div></>
}

export function Habits() {
  const { user } = useAuth(); const db = useStore(); const toast = useToast(); const [f, setF] = useState({ standup: true, hours: 3, note: '' })
  const save = async (e) => { e.preventDefault(); await api.action('logHabit', { student: user.id, ...f }); setF({ standup: true, hours: 3, note: '' }); toast('Logged') }
  const rows = db.habits.filter((h) => h.student === user.id)
  return <><PageHeader title="Work habits" sub="Stand-ups, hours and notes count toward the work-habits part of your review." />
    <Card className="mb-6"><form onSubmit={save} className="grid gap-4 sm:grid-cols-4"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.standup} onChange={(e) => setF({ ...f, standup: e.target.checked })} /> Attended stand-up</label><Field label="Hours">{(id) => <Input id={id} type="number" min="0" max="16" value={f.hours} onChange={(e) => setF({ ...f, hours: e.target.value })} />}</Field><div className="sm:col-span-2"><Field label="What did you do?">{(id) => <Input id={id} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />}</Field></div><Button type="submit" variant="accent">Log today</Button></form></Card>
    <Table rows={rows} empty="No entries yet." cols={[{ key: 'date', label: 'Date', render: (r) => fmtDate(r.date) }, { key: 'standup', label: 'Stand-up', render: (r) => (r.standup ? 'Yes' : 'No') }, { key: 'hours', label: 'Hours' }, { key: 'note', label: 'Note' }]} /></>
}

export function Mentors() {
  const { user } = useAuth(); const db = useStore(); const toast = useToast(); const [m, setM] = useState(''); const [slot, setSlot] = useState(''); const [err, setErr] = useState('')
  const mentors = db.users.filter((u) => u.roles.some((r) => ['base_mentor', 'volunteer_mentor', 'graduate_mentor'].includes(r)) && u.id !== user.id)
  const book = async (e) => { e.preventDefault(); setErr(''); try { if (!m) throw new Error('Choose a mentor.'); await api.action('bookMentor', { student: user.id, mentor: m, slot }); toast('Session booked') } catch (x) { setErr(x.message) } }
  return <><PageHeader title="Book a mentor" sub="Office hours with your pod mentor or a volunteer or graduate mentor." />
    <Card className="mb-6"><form onSubmit={book} className="grid gap-4 sm:grid-cols-3"><Field label="Mentor">{(id) => <Select id={id} value={m} onChange={(e) => setM(e.target.value)}><option value="">Choose…</option>{mentors.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>}</Field><Field label="Time">{(id) => <Input id={id} type="datetime-local" value={slot} onChange={(e) => setSlot(e.target.value)} />}</Field><div className="flex items-end"><Button type="submit" variant="accent">Book session</Button></div>{err && <p role="alert" className="text-sm text-danger sm:col-span-3">{err}</p>}</form></Card>
    <Table rows={db.bookings.filter((b) => b.student === user.id)} empty="No sessions booked." cols={[{ key: 'm', label: 'Mentor', render: (r) => db.users.find((u) => u.id === r.mentor)?.name }, { key: 'slot', label: 'When' }, { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> }]} /></>
}

export function Payments() {
  const { user } = useAuth(); const db = useStore(); const s = useSettings()
  return <><PageHeader title="Payments" />{!s.priceConfirmed && <div className="mb-4"><Notice>Pilot pricing is being finalised. Amounts below are demo values.</Notice></div>}<Table rows={db.payments.filter((p) => p.student === user.id)} empty="No payments yet." cols={[{ key: 'date', label: 'Date', render: (r) => fmtDate(r.date) }, { key: 'label', label: 'Item' }, { key: 'amount', label: 'Amount', render: (r) => money(r.amount) }, { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> }]} /></>
}
