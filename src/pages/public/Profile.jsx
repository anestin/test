import { useParams } from 'react-router-dom'
import { useCollection } from '../../api/store.js'
import Dossier from '../../components/Dossier.jsx'
import NotFound from './NotFound.jsx'
export default function Profile() {
  const { handle } = useParams(); const users = useCollection('users'); const subs = useCollection('submissions'); const projects = useCollection('projects')
  const u = users.find((x) => x.handle === handle && x.roles.includes('student'))
  if (!u || !u.consentVisible) return <NotFound />
  const verified = subs.filter((s) => s.student === u.id && s.status === 'verified')
  return <div className="mx-auto max-w-3xl px-4 py-14"><h1 className="text-4xl font-extrabold">{u.name}</h1><p className="mt-2 text-muted">{u.bio}</p><div className="mt-6 space-y-4">{verified.length ? verified.map((s) => <Dossier key={s.id} data={{ student: u.name, project: projects.find((p) => p.id === s.project)?.title, code: s.code, tier: s.tier, score: s.score, date: s.date }} />) : <p className="text-muted">No verified projects yet.</p>}</div></div>
}
