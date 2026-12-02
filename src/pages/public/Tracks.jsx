import { Link, useParams } from 'react-router-dom'
import { useCollection } from '../../api/store.js'
import { useFeature } from '../../hooks/useFeature.js'
import { Card, LinkButton, Badge } from '../../components/ui.jsx'
import NotFound from './NotFound.jsx'

export function TracksIndex() {
  const tracks = useCollection('tracks')
  return <div className="mx-auto max-w-6xl px-4 py-14"><h1 className="mb-2 text-4xl font-extrabold">Tracks</h1><p className="mb-8 max-w-2xl text-muted">Every track ends with the same independent review. Some tracks have a free path; others start on the paid path.</p>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{tracks.filter((t) => t.status === 'live').map((t) => <Link key={t.id} to={`/tracks/${t.slug}`}><Card className="h-full hover:border-ink"><h2 className="text-xl font-bold">{t.name}</h2><p className="mt-1 text-sm text-muted">{t.summary}</p><div className="mt-3"><Badge tone={t.freePath ? 'good' : 'neutral'}>{t.freePath ? 'Free path' : 'Paid path only'}</Badge></div></Card></Link>)}</div></div>
}
export function TrackPage({ landing }) {
  const { slug, track: lp } = useParams(); const tracks = useCollection('tracks'); const tasks = useCollection('tasks'); const projects = useCollection('projects'); const free = useFeature('freePath')
  const t = tracks.find((x) => x.slug === (slug || lp)); if (!t) return <NotFound />
  const canFree = t.freePath && free
  return <div className="mx-auto max-w-4xl px-4 py-14"><h1 className="text-4xl font-extrabold">{t.name}</h1><p className="mt-3 text-lg text-muted">{t.summary}</p>
    <div className="mt-6 flex flex-wrap gap-3">{canFree && <LinkButton variant="accent" to="/register">Start the free path</LinkButton>}<LinkButton variant={canFree ? 'outline' : 'accent'} to="/residency">{canFree ? 'See the paid residency' : 'Apply for the residency'}</LinkButton></div>
    {!landing && <div className="mt-10 grid gap-6 sm:grid-cols-2"><Card><h2 className="font-bold">Practice tasks</h2><p className="mt-1 text-sm text-muted">{canFree ? `${tasks.filter((x) => x.track === t.id && !x.mini).length} tasks with hidden tests and hints.` : 'This track has no free path.'}</p></Card><Card><h2 className="font-bold">Residency projects</h2><ul className="mt-1 list-disc pl-5 text-sm text-muted">{projects.filter((p) => p.track === t.id).map((p) => <li key={p.id}>{p.title}</li>)}</ul></Card></div>}</div>
}
