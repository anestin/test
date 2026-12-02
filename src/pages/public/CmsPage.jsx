import { useParams } from 'react-router-dom'
import { useCollection } from '../../api/store.js'
import { RichText, LinkButton } from '../../components/ui.jsx'
import LeadForm from './LeadForm.jsx'
import NotFound from './NotFound.jsx'
import Dossier from '../../components/Dossier.jsx'
import { useSettings } from '../../hooks/useFeature.js'
import { sum, money } from '../../lib/utils.js'

export default function CmsPage({ slug: fixed, form, cta, sample, transparency }) {
  const p = useParams(); const slug = fixed || p.slug; const pages = useCollection('pages'); const ledger = useCollection('ledger')
  const page = pages.find((x) => x.slug === slug && x.status === 'published')
  if (!page) return <NotFound />
  const byKind = (k) => sum(ledger.filter((l) => l.kind === k && (l.approvedBy || !l.relatedParty)), (l) => l.amount)
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="mb-6 text-4xl font-extrabold">{page.title}</h1>
      <RichText text={page.body} />
      {sample && <div className="mt-8"><Dossier sample data={{ student: 'Sample Student', project: 'Accessible booking form', code: 'KORI-SAMPLE', tier: 'verified_plus', score: 85, date: '2026-06-01' }} /></div>}
      {transparency && <div className="mt-8 grid gap-3 sm:grid-cols-3">{[['Income', byKind('income')], ['Released from restricted funds', byKind('release')], ['Expenses', byKind('expense')]].map(([l, v]) => <div key={l} className="rounded-xl border border-line bg-surface p-4"><p className="text-sm text-muted">{l}</p><p className="font-display text-2xl font-bold">{money(v)}</p></div>)}<p className="text-xs text-muted sm:col-span-3">Approved entries only. Pilot figures are demo values until the first audited report.</p></div>}
      {cta && <div className="mt-8"><LinkButton variant="accent" to={cta[0]}>{cta[1]}</LinkButton></div>}
      {form && <div className="mt-10"><LeadForm {...form} /></div>}
    </article>
  )
}
