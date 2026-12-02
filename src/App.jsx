import { Navigate, Route, Routes } from 'react-router-dom'
import { LayoutDashboard, Code, FileCheck, Users, BookOpen, Wallet, ShieldCheck, Trophy, Briefcase, MessageSquare, Bell, Settings as Cog, CalendarCheck, ClipboardCheck, Gavel, Building2, Search, Banknote, Globe, Flag, Handshake, ScrollText, Layers, HelpCircle, Megaphone, Inbox, GraduationCap, Rocket, Star, Navigation, ListChecks, Eye } from 'lucide-react'
import PublicLayout from './components/PublicLayout.jsx'
import Shell from './components/Shell.jsx'
import { RequireInterface, staffCan } from './components/Guards.jsx'
import { useAuth } from './auth/AuthContext.jsx'
import { Notice } from './components/ui.jsx'
import Home from './pages/public/Home.jsx'
import CmsPage from './pages/public/CmsPage.jsx'
import Thanks from './pages/public/Thanks.jsx'
import NotFound from './pages/public/NotFound.jsx'
import { TracksIndex, TrackPage } from './pages/public/Tracks.jsx'
import Pricing from './pages/public/Pricing.jsx'
import Faq from './pages/public/Faq.jsx'
import { CompetitionsIndex, CompetitionPage } from './pages/public/Competitions.jsx'
import Verify from './pages/public/Verify.jsx'
import Profile from './pages/public/Profile.jsx'
import { Login, Register } from './pages/public/Auth.jsx'
import Dashboard from './pages/student/Dashboard.jsx'
import { FreePath, TaskRunner } from './pages/student/Free.jsx'
import { Vetting, Residency, Habits, Mentors, Payments } from './pages/student/Residency.jsx'
import { DossierPage, StudentCompetitions, Opportunities, Community, Notifications, StudentSettings } from './pages/student/Proof.jsx'
import { WorkHome, Pods, ReviewList, ReviewDetail, Judging, MyPayouts } from './pages/workspace/Workspace.jsx'
import * as P from './pages/portal/Portal.jsx'
import * as A from './pages/admin/Admin.jsx'

const STUDENT_NAV = [
  { to: '', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/free', label: 'Free path', icon: Code, feature: 'freePath', group: 'Learn' },
  { to: '/vetting', label: 'Apply', icon: FileCheck, feature: 'vetting', group: 'Learn' },
  { to: '/residency', label: 'Residency', icon: BookOpen, feature: 'residency', group: 'Residency' },
  { to: '/habits', label: 'Work habits', icon: CalendarCheck, feature: 'residency', group: 'Residency' },
  { to: '/mentors', label: 'Book a mentor', icon: Users, feature: 'residency', group: 'Residency' },
  { to: '/payments', label: 'Payments', icon: Wallet, feature: 'payments', group: 'Residency' },
  { to: '/dossier', label: 'Proof dossier', icon: ShieldCheck, feature: 'dossier', group: 'Proof' },
  { to: '/competitions', label: 'Competitions', icon: Trophy, feature: 'competitions', group: 'Proof' },
  { to: '/opportunities', label: 'Opportunities', icon: Briefcase, feature: 'jobBoard', group: 'Proof' },
  { to: '/community', label: 'Community', icon: MessageSquare, feature: 'community', group: 'More' },
  { to: '/notifications', label: 'Notifications', icon: Bell, group: 'More' },
  { to: '/settings', label: 'Settings', icon: Cog, group: 'More' },
]
const has = (...r) => (u) => u.roles.some((x) => r.includes(x))
const mentor = has('base_mentor', 'volunteer_mentor', 'graduate_mentor')
const WORK_NAV = [
  { to: '', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/pods', label: 'Pods', icon: Users, show: mentor },
  { to: '/reviews', label: 'Reviews', icon: ClipboardCheck, show: has('reviewer'), feature: 'reviews' },
  { to: '/judging', label: 'Judging', icon: Gavel, show: has('judge'), feature: 'competitions' },
  { to: '/pay', label: 'Pay', icon: Banknote },
]
const PORTAL_NAV = [
  { to: '', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/briefs', label: 'Project briefs', icon: Layers, show: has('company_partner'), feature: 'companyPortal' },
  { to: '/signoff', label: 'Sign-off', icon: ClipboardCheck, show: has('company_partner'), feature: 'companyPortal' },
  { to: '/placements', label: 'Placements', icon: Handshake, show: has('company_partner'), feature: 'placementsPortal' },
  { to: '/talent', label: 'Talent search', icon: Search, show: has('employer'), feature: 'employerSearch' },
  { to: '/shortlist', label: 'Shortlist', icon: Star, show: has('employer'), feature: 'employerSearch' },
  { to: '/jobs', label: 'Jobs', icon: Briefcase, show: has('employer'), feature: 'jobBoard' },
  { to: '/challenges', label: 'Hiring challenges', icon: Flag, show: has('employer'), feature: 'hiringChallenges' },
  { to: '/seats', label: 'Seats', icon: Users, show: has('sponsor') },
  { to: '/fund-report', label: 'Fund report', icon: ScrollText, show: has('sponsor') },
  { to: '/institute', label: 'Your institute', icon: GraduationCap, show: has('partner_school'), feature: 'schoolLicensing' },
  { to: '/events', label: 'Events', icon: Rocket, show: has('hackathon_host'), feature: 'hackathonTools' },
  { to: '/check-in', label: 'Check-in', icon: ListChecks, show: has('hackathon_host'), feature: 'hackathonTools' },
]
const ADMIN_NAV = [
  { to: '', label: 'Dashboard', icon: LayoutDashboard, end: true, section: 'dashboard' },
  { to: '/applications', label: 'Applications', icon: FileCheck, group: 'Programme', section: 'applications' },
  { to: '/submissions', label: 'Submissions', icon: ClipboardCheck, group: 'Programme', section: 'submissions' },
  ...A.SECTIONS.filter((s) => ['Programme', 'Curriculum', 'Partners', 'People', 'Standards'].includes(s.group)).map((s) => ({ to: `/${s.path}`, label: s.label, icon: Layers, group: s.group, section: s.section })),
  { to: '/finance', label: 'Ledger', icon: Banknote, group: 'Finance', section: 'finance' },
  { to: '/transparency', label: 'Transparency report', icon: Eye, group: 'Finance', section: 'transparency' },
  ...A.SECTIONS.filter((s) => s.group === 'Finance').map((s) => ({ to: `/${s.path}`, label: s.label, icon: Wallet, group: 'Finance', section: s.section })),
  ...A.SECTIONS.filter((s) => s.group === 'Site CMS').map((s) => ({ to: `/${s.path}`, label: s.label, icon: s.path === 'leads' ? Inbox : s.path === 'announcements' ? Megaphone : s.path === 'faqs' ? HelpCircle : s.path === 'nav' ? Navigation : Globe, group: 'Site CMS', section: s.section })),
  { to: '/waves', label: 'Release waves', icon: Rocket, group: 'System', section: 'settings' },
  { to: '/settings', label: 'Settings', icon: Cog, group: 'System', section: 'settings' },
  { to: '/audit', label: 'Audit log', icon: ScrollText, group: 'System', section: 'audit' },
].map((n) => ({ ...n, show: (u) => staffCan(u, n.section) }))

function Gate({ section, children }) {
  const { user } = useAuth()
  return staffCan(user, section) ? children : <Notice tone="bad">Your staff role does not include this area.</Notice>
}
const CMS = [
  ['how-it-works', 'how-it-works', { cta: ['/start-free', 'Start free'] }], ['about', 'about'], ['residency', 'residency', { cta: ['/waitlist', 'Join the waitlist'] }], ['start-free', 'start-free', { cta: ['/register', 'Create a free account'] }],
  ['fees', 'fees', { transparency: true }], ['standards', 'standards'], ['mentors', 'mentors'], ['resources', 'resources'], ['sample-dossier', 'sample-dossier', { sample: true }],
  ['for-companies', 'for-companies', { form: { type: 'company', heading: 'Talk to partnerships', cta: 'Send enquiry' } }], ['for-sponsors', 'for-sponsors', { form: { type: 'sponsor', heading: 'Talk to partnerships', cta: 'Send enquiry' } }], ['for-schools', 'for-schools', { form: { type: 'school', heading: 'Talk to partnerships', cta: 'Send enquiry' } }],
  ['become-a-mentor', 'become-a-mentor', { form: { type: 'mentor', heading: 'Apply to join', cta: 'Apply' } }], ['host-a-hackathon', 'host-a-hackathon', { form: { type: 'hackathon', heading: 'Tell us about your event', cta: 'Send details' } }],
  ['info-session', 'info-session', { form: { type: 'info_session', heading: 'Register for the next session', message: false, cta: 'Register' } }], ['waitlist', null, {}], ['contact', 'contact', { form: { type: 'contact' } }],
]
export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        {CMS.map(([path, slug, props]) => <Route key={path} path={path} element={path === 'waitlist' ? <WaitlistPage /> : <CmsPage slug={slug} {...props} />} />)}
        <Route path="legal/:slug" element={<CmsPage />} />
        <Route path="tracks" element={<TracksIndex />} /><Route path="tracks/:slug" element={<TrackPage />} /><Route path="lp/:track" element={<TrackPage landing />} />
        <Route path="pricing" element={<Pricing />} /><Route path="faq" element={<Faq />} />
        <Route path="competitions" element={<CompetitionsIndex />} /><Route path="competitions/:id" element={<CompetitionPage />} />
        <Route path="verify" element={<Verify />} /><Route path="verify/:code" element={<Verify />} /><Route path="u/:handle" element={<Profile />} />
        <Route path="login" element={<Login />} /><Route path="register" element={<Register />} /><Route path="thanks/:type" element={<Thanks />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/app" element={<RequireInterface base="/app"><Shell title="Student app" base="/app" nav={STUDENT_NAV} /></RequireInterface>}>
        <Route index element={<Dashboard />} /><Route path="free" element={<FreePath />} /><Route path="free/:taskId" element={<TaskRunner />} />
        <Route path="vetting" element={<Vetting />} /><Route path="residency" element={<Residency />} /><Route path="habits" element={<Habits />} /><Route path="mentors" element={<Mentors />} /><Route path="payments" element={<Payments />} />
        <Route path="dossier" element={<DossierPage />} /><Route path="competitions" element={<StudentCompetitions />} /><Route path="opportunities" element={<Opportunities />} /><Route path="community" element={<Community />} /><Route path="notifications" element={<Notifications />} /><Route path="settings" element={<StudentSettings />} />
      </Route>
      <Route path="/workspace" element={<RequireInterface base="/workspace"><Shell title="Workspace" base="/workspace" nav={WORK_NAV} /></RequireInterface>}>
        <Route index element={<WorkHome />} /><Route path="pods" element={<Pods />} /><Route path="reviews" element={<ReviewList />} /><Route path="reviews/:id" element={<ReviewDetail />} /><Route path="judging" element={<Judging />} /><Route path="pay" element={<MyPayouts />} />
      </Route>
      <Route path="/portal" element={<RequireInterface base="/portal"><Shell title="Partner portal" base="/portal" nav={PORTAL_NAV} /></RequireInterface>}>
        <Route index element={<P.PortalHome />} /><Route path="briefs" element={<P.CompanyBriefs />} /><Route path="signoff" element={<P.SignOff />} /><Route path="placements" element={<P.CompanyPlacements />} />
        <Route path="talent" element={<P.Talent />} /><Route path="shortlist" element={<P.Shortlist />} /><Route path="jobs" element={<P.Jobs />} /><Route path="challenges" element={<P.Challenges />} />
        <Route path="seats" element={<P.SponsorSeats />} /><Route path="fund-report" element={<P.SponsorReports />} /><Route path="institute" element={<P.SchoolLearners />} /><Route path="events" element={<P.HostEvents />} /><Route path="check-in" element={<P.CheckIn />} />
      </Route>
      <Route path="/admin" element={<RequireInterface base="/admin"><Shell title="Admin console" base="/admin" nav={ADMIN_NAV} /></RequireInterface>}>
        <Route index element={<A.AdminDashboard />} />
        <Route path="applications" element={<Gate section="applications"><A.Applications /></Gate>} /><Route path="submissions" element={<Gate section="submissions"><A.Submissions /></Gate>} />
        {A.SECTIONS.map((s) => <Route key={s.path} path={s.path} element={<Gate section={s.section}><A.Section s={s} /></Gate>} />)}
        <Route path="finance" element={<Gate section="finance"><A.Finance /></Gate>} /><Route path="transparency" element={<Gate section="transparency"><A.Transparency /></Gate>} />
        <Route path="waves" element={<Gate section="settings"><A.Waves /></Gate>} /><Route path="settings" element={<Gate section="settings"><A.Settings /></Gate>} /><Route path="audit" element={<Gate section="audit"><A.AuditLog /></Gate>} />
      </Route>
      <Route path="/home" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
function WaitlistPage() {
  return <article className="mx-auto max-w-3xl px-4 py-14"><h1 className="mb-6 text-4xl font-extrabold">Join the waitlist</h1><p className="mb-6 text-muted">Pilot cohorts are small. Tell us where to reach you.</p><LeadFormLazy /></article>
}
import LeadForm from './pages/public/LeadForm.jsx'
const LeadFormLazy = () => <LeadForm type="waitlist" heading="Get early access" message={false} cta="Join the waitlist" />
