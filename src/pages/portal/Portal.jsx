import { api } from '../../api/index.js'
import { useStore } from '../../api/store.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import ResourceManager from '../../components/ResourceManager.jsx'
import { Button, Card, Empty, PageHeader, Stat, StatusBadge, Table, useToast } from '../../components/ui.jsx'
import { fmtDate, money, sum } from '../../lib/utils.js'
import { tierLabel } from '../../data/constants.js'

export function PortalHome() {
  const { user } = useAuth(); const db = useStore()
  const stats = {
    company_partner: [['Briefs', db.projects.filter((p) => p.source === user.name).length], ['Placements', db.placements.filter((p) => p.company === user.name).length]],
    employer: [['Open roles', db.jobs.filter((j) => j.employer === user.id).length], ['Shortlisted', db.shortlists.filter((s) => s.employer === user.id).length]],
    sponsor: [['Seats funded', sum(db.seats.filter((s) => s.sponsor === user.id), (s) => s.seats)], ['Funds held', money(sum(db.ledger.filter((l) => l.source === 'sponsor' && l.kind === 'income'), (l) => l.amount) - sum(db.ledger.filter((l) => l.source === 'sponsor' && l.kind === 'release'), (l) => l.amount))]],
    partner_school: [['Applications from your learners', db.applications.length]], hackathon_host: [['Events', db.events.filter((e) => e.host === user.id).length]],
  }
  const mine = user.roles.flatMap((r) => stats[r] || [])
  return <><PageHeader title={`Welcome, ${user.name}`} sub="Your partner space." /><div className="grid gap-4 sm:grid-cols-3">{mine.map(([l, v]) => <Stat key={l} label={l} value={v} />)}</div></>
}
export const CompanyBriefs = () => { const { user } = useAuth(); return <ResourceManager entity="projects" title="Project briefs" sub="Real briefs your students will build. Staff review each brief before it goes live." where={(r) => r.source === user.name} defaults={{ source: user.name, status: 'draft' }} canDelete={false} fields={[{ key: 'title', label: 'Title', required: true }, { key: 'brief', label: 'Brief', type: 'textarea' }, { key: 'track', label: 'Track', type: 'ref', ref: 'tracks' }, { key: 'status', label: 'Status', type: 'status', options: ['draft'], readOnly: true }]} /> }
export function SignOff() {
  const { user } = useAuth(); const db = useStore(); const toast = useToast()
  const rows = db.submissions.filter((s) => db.projects.find((p) => p.id === s.project)?.source === user.name)
  return <><PageHeader title="Sign-off" sub="Confirm the delivered work meets your brief." /><Table rows={rows} empty="No submissions on your briefs yet." cols={[{ key: 'p', label: 'Project', render: (r) => db.projects.find((p) => p.id === r.project)?.title }, { key: 'student', label: 'Student', render: (r) => db.users.find((u) => u.id === r.student)?.name }, { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> }, { key: 'so', label: '', render: (r) => (r.companySignedOff ? <StatusBadge value="accepted" /> : <Button variant="outline" onClick={async () => { await api.update('submissions', r.id, { companySignedOff: true }); toast('Signed off') }}>Sign off</Button>) }]} /></>
}
export const CompanyPlacements = () => { const { user } = useAuth(); return <ResourceManager entity="placements" title="Placements" where={(r) => r.company === user.name} defaults={{ company: user.name, status: 'interviewing' }} canDelete={false} fields={[{ key: 'student', label: 'Student', type: 'ref', ref: 'users', refFilter: (u) => u.roles.includes('student') }, { key: 'role', label: 'Role' }, { key: 'status', label: 'Status', type: 'select', options: ['interviewing', 'offer', 'placed', 'declined'] }, { key: 'date', label: 'Date', type: 'date' }]} /> }

export function Talent() {
  const { user } = useAuth(); const db = useStore(); const toast = useToast()
  const rows = db.users.filter((u) => u.roles.includes('student') && u.consentVisible).map((u) => ({ ...u, best: db.submissions.filter((s) => s.student === u.id && s.status === 'verified').sort((a, b) => b.score - a.score)[0] })).filter((u) => u.best)
  return <><PageHeader title="Talent search" sub="Only students who consented and have verified work appear here." />
    <Table rows={rows} empty="No consented, verified students yet." cols={[{ key: 'name', label: 'Name' }, { key: 't', label: 'Track', render: (r) => db.tracks.find((t) => t.id === r.track)?.name }, { key: 'tier', label: 'Tier', render: (r) => tierLabel(r.best.tier) }, { key: 'code', label: 'Verify', render: (r) => <a className="font-mono text-kori underline" href={`/verify/${r.best.code}`}>{r.best.code}</a> }, { key: 'a', label: '', render: (r) => db.shortlists.some((s) => s.employer === user.id && s.student === r.id) ? <StatusBadge value="accepted" /> : <Button variant="outline" onClick={async () => { await api.create('shortlists', { employer: user.id, student: r.id, note: '' }); toast('Shortlisted') }}>Shortlist</Button> }]} /></>
}
const listing = (entity, title, type) => function L() { const { user } = useAuth(); return <ResourceManager entity={entity} title={title} where={(r) => r.employer === user.id} defaults={{ employer: user.id, type, status: 'open' }} fields={[{ key: 'title', label: 'Title', required: true }, { key: 'location', label: 'Location', hidden: type !== 'job' }, { key: 'description', label: 'Description', type: 'textarea' }, { key: 'status', label: 'Status', type: 'select', options: ['open', 'closed'], list: true }]} /> }
export const Jobs = listing('jobs', 'Jobs', 'job')
export const Challenges = listing('challenges', 'Hiring challenges', 'hiring_challenge')
export function Shortlist() { const { user } = useAuth(); const db = useStore(); return <><PageHeader title="Shortlist" /><Table rows={db.shortlists.filter((s) => s.employer === user.id)} empty="Nobody shortlisted yet." cols={[{ key: 'student', label: 'Student', render: (r) => db.users.find((u) => u.id === r.student)?.name }, { key: 'note', label: 'Note' }]} /></> }

export function SponsorSeats() { const { user } = useAuth(); const db = useStore(); return <><PageHeader title="Seats you fund" /><Table rows={db.seats.filter((s) => s.sponsor === user.id)} empty="No seats funded yet." cols={[{ key: 'cohort', label: 'Cohort', render: (r) => db.cohorts.find((c) => c.id === r.cohort)?.name }, { key: 'seats', label: 'Seats' }, { key: 'fund', label: 'Restricted fund' }, { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> }]} /></> }
export function SponsorReports() {
  const db = useStore(); const rows = db.ledger.filter((l) => l.fund && (l.approvedBy || !l.relatedParty))
  return <><PageHeader title="Impact and fund report" sub="Every movement of your restricted funds." /><Table rows={rows} empty="No movements yet." cols={[{ key: 'date', label: 'Date', render: (r) => fmtDate(r.date) }, { key: 'kind', label: 'Type' }, { key: 'fund', label: 'Fund' }, { key: 'amount', label: 'Amount', render: (r) => money(r.amount) }, { key: 'description', label: 'Details' }]} /></>
}
export function SchoolLearners() {
  const { user } = useAuth(); const db = useStore(); const partner = db.partners.find((p) => p.contact === user.id)
  return <><PageHeader title="Your institute" sub="Applications from your graduates and your agreement status." />{partner && <Card className="mb-4"><p className="font-semibold">{partner.name}</p><p className="text-sm text-muted">Agreement: {partner.agreement}</p></Card>}
    <Table rows={db.applications} empty="No applications yet." cols={[{ key: 'student', label: 'Learner', render: (r) => db.users.find((u) => u.id === r.student)?.name }, { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> }, { key: 'score', label: 'Practice score' }]} /></>
}
export const HostEvents = () => { const { user } = useAuth(); return <ResourceManager entity="events" title="Events" where={(r) => r.host === user.id} defaults={{ host: user.id, registered: 0, checkedIn: 0 }} fields={[{ key: 'name', label: 'Name', required: true }, { key: 'venue', label: 'Venue' }, { key: 'date', label: 'Date', type: 'date' }, { key: 'competition', label: 'Competition', type: 'ref', ref: 'competitions' }, { key: 'registered', label: 'Registered', type: 'number' }, { key: 'checkedIn', label: 'Checked in', type: 'number' }]} /> }
export function CheckIn() {
  const { user } = useAuth(); const db = useStore(); const evs = db.events.filter((e) => e.host === user.id)
  return <><PageHeader title="Check-in" />{evs.length ? evs.map((e) => <Card key={e.id} className="mb-3 flex items-center justify-between"><div><p className="font-bold">{e.name}</p><p className="text-sm text-muted">{e.checkedIn} of {e.registered} checked in</p></div><Button variant="accent" disabled={e.checkedIn >= e.registered} onClick={() => api.update('events', e.id, { checkedIn: e.checkedIn + 1 })}>Check in one attendee</Button></Card>) : <Empty title="No events yet" />}</>
}
