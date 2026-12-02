import { Link, useParams } from 'react-router-dom'
import { useCollection } from '../../api/store.js'
import { useFeature } from '../../hooks/useFeature.js'
import { Card, StatusBadge, LinkButton } from '../../components/ui.jsx'
import { fmtDate } from '../../lib/utils.js'
import NotFound from './NotFound.jsx'
export function CompetitionsIndex() {
  const on = useFeature('competitions'); const list = useCollection('competitions')
  if (!on) return <div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="text-4xl font-extrabold">Competitions are coming</h1><p className="mt-3 text-muted">Seasons of competitions and hackathons open in a later release wave.</p><LinkButton className="mt-6" variant="accent" to="/waitlist">Join the waitlist</LinkButton></div>
  return <div className="mx-auto max-w-5xl px-4 py-14"><h1 className="mb-2 text-4xl font-extrabold">Competitions and hackathons</h1><p className="mb-8 text-muted">Blind judging. Rankings use verified work only.</p><div className="space-y-3">{list.map((c) => <Link key={c.id} to={`/competitions/${c.id}`}><Card className="mb-3 flex flex-wrap items-center justify-between gap-3 hover:border-ink"><div><h2 className="text-lg font-bold">{c.title}</h2><p className="text-sm text-muted">{fmtDate(c.start)} to {fmtDate(c.end)} · {c.type}</p></div><StatusBadge value={c.status} /></Card></Link>)}</div></div>
}
export function CompetitionPage() {
  const { id } = useParams(); const c = useCollection('competitions').find((x) => x.id === id)
  if (!c) return <NotFound />
  return <div className="mx-auto max-w-3xl px-4 py-14"><StatusBadge value={c.status} /><h1 className="mt-3 text-4xl font-extrabold">{c.title}</h1><p className="mt-3 text-lg text-muted">{c.summary}</p><dl className="mt-6 grid grid-cols-2 gap-4 text-sm"><div><dt className="text-muted">Starts</dt><dd className="font-semibold">{fmtDate(c.start)}</dd></div><div><dt className="text-muted">Ends</dt><dd className="font-semibold">{fmtDate(c.end)}</dd></div><div className="col-span-2"><dt className="text-muted">Prize</dt><dd className="font-semibold">{c.prize}</dd></div></dl>{c.status === 'open' && <LinkButton className="mt-6" variant="accent" to="/app/competitions">Enter in the student app</LinkButton>}</div>
}
