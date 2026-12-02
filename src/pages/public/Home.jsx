import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/index.js'
import { useCollection } from '../../api/store.js'
import Dossier from '../../components/Dossier.jsx'
import { Button, Input, LinkButton, Card } from '../../components/ui.jsx'
import { track } from '../../lib/analytics.js'

export default function Home() {
  const [code, setCode] = useState('KORI-7F3A-92B1'); const [res, setRes] = useState(undefined); const tracks = useCollection('tracks')
  const verify = async (e) => { e.preventDefault(); track('verify_demo'); setRes(await api.action('verifyCode', { code })) }
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 lg:grid-cols-[1.1fr_1fr] lg:py-20">
        <div>
          <h1 className="text-5xl font-extrabold leading-[1.02] sm:text-6xl">You trained. Now prove you can do the work.</h1>
          <p className="mt-5 max-w-[52ch] text-lg text-muted">KORI is a school of experience for tech graduates: mentored real projects, review by someone who never coached you, and a dossier an employer can check in seconds.</p>
          <div className="mt-7 flex flex-wrap gap-3"><LinkButton variant="accent" to="/start-free" onClick={() => track('cta_start_free')}>Start free</LinkButton><LinkButton variant="outline" to="/how-it-works">See how it works</LinkButton></div>
          <p className="mt-4 text-sm text-muted">KORI gives you experience and proof. It does not promise jobs. Pilot in progress.</p>
        </div>
        <div>
          <Card className="space-y-4 bg-paper">
            <form onSubmit={verify} className="flex gap-2"><Input aria-label="Verification code" value={code} onChange={(e) => setCode(e.target.value)} /><Button type="submit" variant="primary">Verify</Button></form>
            {res === undefined && <p className="text-sm text-muted">Try the sample code to see what an employer sees.</p>}
            {res === null && <p role="alert" className="text-sm text-danger">No dossier matches that code. Check the code and try again.</p>}
            {res && <Dossier key={res.code} data={res} />}
          </Card>
        </div>
      </section>
      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-4">
          {[['Practice free', 'Hidden tests and hints show where you stand.'], ['Join a pod', 'Work with a paid mentor on a real brief.'], ['Get reviewed', 'An independent reviewer scores your work and you defend it live.'], ['Share proof', 'A verified dossier you control, visible to employers only if you consent.']].map(([t, d], i) => (
            <div key={t}><p className="font-mono text-sm text-kori">Step {i + 1}</p><h3 className="mt-1 text-xl font-bold">{t}</h3><p className="mt-2 text-sm text-muted">{d}</p></div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="mb-6 flex items-end justify-between"><h2 className="text-3xl font-bold">Tracks</h2><Link className="text-sm font-semibold text-kori" to="/tracks">All tracks</Link></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{tracks.filter((t) => t.status === 'live').map((t) => <Link key={t.id} to={`/tracks/${t.slug}`}><Card className="h-full hover:border-ink"><h3 className="text-lg font-bold">{t.name}</h3><p className="mt-1 text-sm text-muted">{t.summary}</p><p className="mt-3 text-xs font-semibold text-verified">{t.freePath ? 'Free path available' : 'Paid path only'}</p></Card></Link>)}</div>
      </section>
    </>
  )
}
