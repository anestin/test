import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, readiness } from '../../api/index.js'
import { useStore } from '../../api/store.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { runTests, feedbackFor } from '../../lib/runner.js'
import { Badge, Button, Card, Notice, PageHeader, LinkButton, useToast } from '../../components/ui.jsx'
import { track } from '../../lib/analytics.js'

export function FreePath() {
  const { user } = useAuth(); const db = useStore(); const t = db.tracks.find((x) => x.id === user.track)
  const r = readiness(db, user.id)
  if (user.track && t && !t.freePath) return <><PageHeader title="Free path" /><Notice>The {t.name} track has no free path. Apply for the paid residency instead.</Notice><LinkButton className="mt-4" variant="accent" to="/app/vetting">Apply for the residency</LinkButton></>
  const tasks = db.tasks.filter((x) => x.status === 'live' && (!user.track || x.track === user.track) && db.tracks.find((tr) => tr.id === x.track)?.freePath)
  const best = (id) => Math.max(0, ...db.attempts.filter((a) => a.student === user.id && a.task === id).map((a) => (a.total ? Math.round((a.passed / a.total) * 100) : 0)))
  return <><PageHeader title="Free path" sub="Solve tasks against hidden tests. Feedback is automated, so there is no mentor or reviewer on this path." />
    <Card className="mb-6 flex flex-wrap gap-6"><div><p className="text-sm text-muted">Practice score</p><p className="font-display text-3xl font-bold">{r.score ?? '—'}</p></div><div><p className="text-sm text-muted">Practice average</p><p className="font-display text-3xl font-bold">{r.practiceAvg == null ? '—' : Math.round(r.practiceAvg)}</p></div><div><p className="text-sm text-muted">Mini-project</p><p className="font-display text-3xl font-bold">{r.miniScore == null ? '—' : Math.round(r.miniScore)}</p></div></Card>
    <div className="space-y-3">{tasks.map((x) => <Link key={x.id} to={`/app/free/${x.id}`}><Card className="mb-3 flex items-center justify-between hover:border-ink"><div><p className="font-semibold">{x.title}</p><p className="text-xs text-muted">{db.tracks.find((tr) => tr.id === x.track)?.name}</p></div><div className="flex items-center gap-3"><Badge tone={x.mini ? 'info' : 'neutral'}>{x.difficulty}</Badge><span className="text-sm font-semibold">{best(x.id)}%</span></div></Card></Link>)}</div></>
}

export function TaskRunner() {
  const { taskId } = useParams(); const { user } = useAuth(); const db = useStore(); const toast = useToast()
  const task = db.tasks.find((x) => x.id === taskId)
  const [code, setCode] = useState(task?.starter || ''); const [res, setRes] = useState(null); const [hints, setHints] = useState(0); const [busy, setBusy] = useState(false)
  if (!task) return <Notice tone="bad">Task not found.</Notice>
  const run = async () => {
    setBusy(true); const out = await runTests(code, task.tests); setRes(out); setBusy(false)
    const passed = out.filter((x) => x.ok).length
    await api.action('recordAttempt', { student: user.id, task: task.id, passed, total: out.length, hintsUsed: hints }); track('practice_run', { task: task.id, passed })
    toast(passed === out.length ? 'All tests passed' : `${passed} of ${out.length} tests passed`, passed === out.length ? 'good' : 'bad')
  }
  const fb = res ? feedbackFor(task.tests, res) : []
  return <><Link to="/app/free" className="text-sm font-semibold text-kori">Back to tasks</Link><PageHeader title={task.title} sub={`${task.difficulty}. Hidden tests run on your code.`} />
    <div className="grid gap-6 lg:grid-cols-2">
      <div><label htmlFor="code" className="mb-1 block text-sm font-semibold">Your code</label><textarea id="code" spellCheck={false} value={code} onChange={(e) => setCode(e.target.value)} className="h-72 w-full rounded-lg border border-line bg-ink p-4 font-mono text-sm text-white" /><div className="mt-3 flex gap-2"><Button variant="accent" onClick={run} disabled={busy}>Run tests</Button><Button variant="outline" disabled={hints >= 3} onClick={() => setHints(hints + 1)}>{hints ? `Next hint (${hints}/3)` : 'Get a hint'}</Button></div></div>
      <div className="space-y-4"><Card><h2 className="mb-2 font-bold">Tests</h2><ul className="space-y-1.5 text-sm">{task.tests.map((t, i) => <li key={t.name} className="flex items-center gap-2"><span aria-hidden>{!res ? '○' : res[i]?.ok ? '✓' : '✗'}</span><span className={res && !res[i]?.ok ? 'text-danger' : ''}>{t.name}</span></li>)}</ul></Card>
        {fb.length > 0 && <Card><h2 className="mb-2 font-bold">Feedback</h2><ul className="space-y-2 text-sm">{fb.map((f) => <li key={f.name}><strong>{f.name}.</strong> {f.text}</li>)}</ul></Card>}
        {hints > 0 && <Card><h2 className="mb-2 font-bold">Hints</h2><ol className="list-decimal space-y-1 pl-5 text-sm">{task.hints.slice(0, hints).map((h) => <li key={h}>{h}</li>)}</ol><p className="mt-2 text-xs text-muted">Hints used lower nothing, but they are recorded.</p></Card>}
        {res && res.every((x) => x.ok) && <Notice tone="good">All tests passed. <Link className="font-semibold underline" to="/app/vetting">Apply for the residency</Link> when you are ready.</Notice>}</div>
    </div></>
}
