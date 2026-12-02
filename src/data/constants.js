export const STAFF_ROLES = [
  { id: 'admin', label: 'Administrator', desc: 'Full access to every module' },
  { id: 'standards', label: 'Standards', desc: 'Rubrics, tasks, projects, review quality, audits' },
  { id: 'operations', label: 'Operations', desc: 'Applications, cohorts, pods, placements' },
  { id: 'partnerships', label: 'Partnerships', desc: 'Partners, sponsors, schools, competitions' },
  { id: 'finance', label: 'Finance', desc: 'Ledgers, payouts, restricted funds, related-party approvals' },
  { id: 'support', label: 'Support', desc: 'Leads, site content, announcements' },
  { id: 'oversight', label: 'Oversight', desc: 'Read-only view of everything' },
]
export const INTERFACES = { student: '/app', base_mentor: '/workspace', volunteer_mentor: '/workspace', graduate_mentor: '/workspace', reviewer: '/workspace', judge: '/workspace', company_partner: '/portal', employer: '/portal', sponsor: '/portal', partner_school: '/portal', hackathon_host: '/portal', staff: '/admin' }
export const ROLES = [
  { id: 'student', label: 'Student', desc: 'Learns, builds and earns a verified dossier' },
  { id: 'base_mentor', label: 'Base mentor', desc: 'Paid mentor who leads a pod from day one' },
  { id: 'volunteer_mentor', label: 'Volunteer mentor', desc: 'Industry volunteer who runs sessions and office hours' },
  { id: 'graduate_mentor', label: 'Graduate mentor', desc: 'Verified alumnus mentoring newer cohorts' },
  { id: 'reviewer', label: 'Independent reviewer', desc: 'Scores work against the rubric; never coached the student' },
  { id: 'judge', label: 'Competition judge', desc: 'Blind-scores competition entries' },
  { id: 'company_partner', label: 'Company partner', desc: 'Supplies real project briefs and signs off' },
  { id: 'employer', label: 'Employer / recruiter', desc: 'Searches consented dossiers, posts jobs, runs hiring challenges' },
  { id: 'sponsor', label: 'Sponsor', desc: 'Funds seats and prizes; receives impact reports' },
  { id: 'partner_school', label: 'Partner school', desc: 'Training institute that sends graduates to KORI' },
  { id: 'hackathon_host', label: 'Hackathon host', desc: 'Runs events with KORI tools' },
  { id: 'staff', label: 'KORI staff', desc: 'Runs the platform through the admin console' },
]
export const roleLabel = (id) => ROLES.find((r) => r.id === id)?.label || id
export const homeFor = (user) => {
  const roles = user?.roles || []
  for (const r of roles) if (INTERFACES[r]) return INTERFACES[r]
  return '/'
}
export const interfacesFor = (user) => [...new Set((user?.roles || []).map((r) => INTERFACES[r]).filter(Boolean))]

export const FEATURES = [
  { key: 'freePath', label: 'Free path (practice, hints, mini-project)', wave: 1 },
  { key: 'vetting', label: 'Vetting and applications', wave: 1 },
  { key: 'residency', label: 'Paid residency and pods', wave: 1 },
  { key: 'reviews', label: 'Independent reviews and defence', wave: 1 },
  { key: 'dossier', label: 'Proof dossier and verification page', wave: 1 },
  { key: 'payments', label: 'Payments and fee ledger', wave: 1 },
  { key: 'competitions', label: 'Competitions and hackathons', wave: 2 },
  { key: 'community', label: 'Community', wave: 2 },
  { key: 'companyPortal', label: 'Company portal', wave: 2 },
  { key: 'employerSearch', label: 'Employer talent search', wave: 2 },
  { key: 'badges', label: 'Badges', wave: 2 },
  { key: 'placementsPortal', label: 'Placements portal', wave: 2 },
  { key: 'jobBoard', label: 'Job board', wave: 3 },
  { key: 'hiringChallenges', label: 'Hiring challenges', wave: 3 },
  { key: 'employerAlerts', label: 'Employer alerts', wave: 3 },
  { key: 'seasonRankings', label: 'Season rankings', wave: 3 },
  { key: 'referenceSolutions', label: 'Reference solutions', wave: 3 },
  { key: 'hackathonTools', label: 'Hackathon tools (teams, check-in)', wave: 3 },
  { key: 'schoolLicensing', label: 'School licensing', wave: 4 },
  { key: 'fundedAiFeedback', label: 'Funded AI feedback', wave: 4 },
  { key: 'credentialRenewal', label: 'Credential renewal', wave: 4 },
]
export const isOn = (settings, key) => {
  const o = settings?.featureOverrides?.[key]
  if (typeof o === 'boolean') return o
  const f = FEATURES.find((x) => x.key === key)
  if (!f) return true
  return !!settings?.waves?.[f.wave]
}

export const RUBRIC = [
  { key: 'correctness', label: 'Correctness and quality', weight: 25 },
  { key: 'testing', label: 'Testing', weight: 15 },
  { key: 'vcs', label: 'Version control and collaboration', weight: 15 },
  { key: 'delivery', label: 'Delivery', weight: 15 },
  { key: 'ai', label: 'AI-assisted workflow', weight: 10 },
  { key: 'defence', label: 'Live defence', weight: 10 },
  { key: 'habits', label: 'Work habits', weight: 10 },
]
export const TIERS = [
  { id: 'verified', label: 'Verified', min: 70 },
  { id: 'verified_plus', label: 'Verified Plus', min: 82 },
  { id: 'verified_lead', label: 'Verified Lead', min: 92 },
]
export const scoreFromRubric = (scores = {}, rubric = RUBRIC) =>
  Math.round(rubric.reduce((t, r) => t + ((Number(scores[r.key]) || 0) / 100) * r.weight, 0) * 10) / 10
export const tierFor = (score, pass = 70, tiers = TIERS) => {
  if (score < pass) return null
  return [...tiers].sort((a, b) => b.min - a.min).find((t) => score >= t.min)?.id || 'verified'
}
export const tierLabel = (id) => TIERS.find((t) => t.id === id)?.label || '—'
