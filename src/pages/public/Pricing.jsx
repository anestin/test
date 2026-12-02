import { useSettings } from '../../hooks/useFeature.js'
import { Card, LinkButton } from '../../components/ui.jsx'
import { money } from '../../lib/utils.js'
export default function Pricing() {
  const s = useSettings()
  return <div className="mx-auto max-w-4xl px-4 py-14"><h1 className="text-4xl font-extrabold">Pricing</h1><p className="mt-2 text-muted">Two paths. Start free, move to paid when you need mentors and independent review.</p>
    <div className="mt-8 grid gap-5 md:grid-cols-2">
      <Card><h2 className="text-2xl font-bold">Free path</h2><p className="mt-1 font-display text-3xl font-bold">{money(0)}</p><ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted"><li>Practice tasks with hidden tests</li><li>Automated feedback and hints</li><li>One graded mini-project</li><li>A practice score, marked as practice</li></ul><LinkButton className="mt-5" variant="outline" to="/register">Start free</LinkButton></Card>
      <Card className="border-ink"><h2 className="text-2xl font-bold">Paid residency</h2><p className="mt-1 font-display text-3xl font-bold">{s.priceConfirmed ? `${money(s.feeMonthly, s.currency)} / month` : 'Pilot pricing is being finalised'}</p><ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted"><li>Mentor-led pod and real briefs</li><li>Independent review and live defence</li><li>Verified tier and proof dossier</li><li>Optional recruiter visibility with your consent</li></ul><LinkButton className="mt-5" variant="accent" to="/waitlist">Join the waitlist</LinkButton></Card>
    </div></div>
}
