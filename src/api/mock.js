import { getState, setState, insert, update, remove } from './store.js'
import { uid, today, avg } from '../lib/utils.js'
import { scoreFromRubric, tierFor, RUBRIC } from '../data/constants.js'

let actorId = null
export const setActor = (id) => { actorId = id }
export const getActor = () => actorId
const fail = (m) => { throw new Error(m) }
const audit = (action, entity, ref, detail = '') => insert('audit', { id: uid('ad'), at: new Date().toISOString(), actor: actorId || 'system', action, entity, ref, detail })

export function readiness(db, studentId) {
  const s = db.settings
  const mine = db.attempts.filter((a) => a.student === studentId)
  const miniIds = db.tasks.filter((t) => t.mini).map((t) => t.id)
  const pct = (a) => (a.total ? (a.passed / a.total) * 100 : 0)
  const practice = mine.filter((a) => !miniIds.includes(a.task))
  const mini = mine.filter((a) => miniIds.includes(a.task))
  const practiceAvg = practice.length ? avg(practice.map(pct)) : null
  const miniScore = mini.length ? Math.max(...mini.map(pct)) : null
  if (practiceAvg == null && miniScore == null) return { practiceAvg, miniScore, score: null }
  const score = Math.round((s.practiceWeight * (practiceAvg ?? 0) + s.miniWeight * (miniScore ?? 0)) * 10) / 10
  return { practiceAvg, miniScore, score }
}

const code = () => { const h = () => Math.random().toString(16).slice(2, 6).toUpperCase(); return `KORI-${h()}-${h()}` }

const actions = {
  login({ email }) {
    const u = getState().users.find((x) => x.email.toLowerCase() === String(email).toLowerCase())
    if (!u) fail('No account uses that email. Check the address or register.')
    if (u.status !== 'active') fail('This account is paused. Contact support.')
    return u
  },
  register({ name, email, role = 'student' }) {
    if (!name || !email) fail('Enter your name and email.')
    if (getState().users.some((x) => x.email.toLowerCase() === email.toLowerCase())) fail('An account with that email already exists. Log in instead.')
    const u = { id: uid('u'), name, email, roles: [role], status: 'active', handle: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), consentVisible: false, country: '' }
    insert('users', u); return u
  },
  submitLead({ type, name, email, message = '' }) {
    if (!email) fail('Enter an email so we can reply.')
    const l = { id: uid('ld'), type, name, email, message, status: 'new', date: today() }
    insert('leads', l); return l
  },
  recordAttempt({ student, task, passed, total, hintsUsed = 0 }) {
    insert('attempts', { id: uid('at'), student, task, passed, total, hintsUsed, date: today() })
    return readiness(getState(), student)
  },
  applyVetting({ student, track, plan = 'paid' }) {
    const db = getState()
    if (db.applications.some((a) => a.student === student && ['pending', 'accepted'].includes(a.status))) fail('You already have an open application.')
    const r = readiness(db, student)
    const status = r.score != null && r.score < db.settings.vettingThreshold ? 'below_threshold' : 'pending'
    const a = { id: uid('a'), student, track, status, score: r.score, note: status === 'below_threshold' ? 'Readiness score is below the threshold. Practice more and re-apply.' : 'Awaiting review', date: today(), plan }
    insert('applications', a); audit('apply', 'applications', a.id); return a
  },
  decideApplication({ id, decision, note = '' }) {
    if (!['accepted', 'rejected', 'waitlisted'].includes(decision)) fail('Unknown decision.')
    update('applications', id, { status: decision, note }); audit('decide', 'applications', id, decision)
  },
  submitProject({ student, project, repo }) {
    const db = getState()
    const pod = db.pods.find((p) => p.students.includes(student))
    const s = { id: uid('s'), student, project, pod: pod?.id || '', status: 'in_review', reviewer: '', score: null, tier: null, code: '', repo, date: today(), scores: {} }
    insert('submissions', s); audit('submit', 'submissions', s.id); return s
  },
  assignReviewer({ submissionId, reviewerId }) {
    const db = getState()
    const sub = db.submissions.find((s) => s.id === submissionId); if (!sub) fail('Submission not found.')
    const pod = db.pods.find((p) => p.id === sub.pod)
    const cohort = db.cohorts.find((c) => c.id === pod?.cohort)
    const coached = pod?.mentor === reviewerId || (cohort?.mentors || []).includes(reviewerId) || pod?.students?.includes(reviewerId)
    if (coached) fail('Independence rule: this reviewer coached the student, so they cannot review this work.')
    const rev = db.users.find((u) => u.id === reviewerId)
    if (!rev?.roles.includes('reviewer')) fail('Pick someone with the reviewer role.')
    update('submissions', submissionId, { reviewer: reviewerId, status: 'in_review' }); audit('assign_reviewer', 'submissions', submissionId, reviewerId)
  },
  submitReview({ submissionId, scores, notes = '' }) {
    const db = getState()
    const sub = db.submissions.find((s) => s.id === submissionId); if (!sub) fail('Submission not found.')
    if (sub.reviewer !== actorId) fail('Only the assigned reviewer can submit this review.')
    const rubric = db.settings.rubric || RUBRIC
    if (rubric.some((r) => scores[r.key] == null || scores[r.key] === '')) fail('Score every rubric dimension from 0 to 100.')
    const score = scoreFromRubric(scores, rubric); const tier = tierFor(score, db.settings.passThreshold)
    update('submissions', submissionId, { scores, score, tier, status: tier ? 'verified' : 'needs_work', code: tier ? sub.code || code() : '' })
    insert('reviews', { id: uid('r'), submission: submissionId, reviewer: actorId, score, notes, date: today() })
    audit('review', 'submissions', submissionId, `${score}`); return { score, tier }
  },
  approveLedger({ id }) {
    const row = getState().ledger.find((l) => l.id === id); if (!row) fail('Entry not found.')
    if (row.createdBy === actorId) fail('Related-party and flagged entries must be approved by someone other than their creator.')
    update('ledger', id, { approvedBy: actorId }); audit('approve', 'ledger', id)
  },
  enterCompetition({ competition, student, title }) {
    const db = getState()
    if (db.entries.some((e) => e.competition === competition && e.student === student)) fail('You have already entered this competition.')
    insert('entries', { id: uid('en'), competition, student, title, status: 'submitted' })
  },
  judgeScore({ entry, score }) {
    const db = getState()
    const e = db.entries.find((x) => x.id === entry); if (!e) fail('Entry not found.')
    if (db.conflicts.some((c) => c.judge === actorId && c.student === e.student)) fail('Conflict of interest recorded for this entry.')
    if (db.scores.some((s) => s.entry === entry && s.judge === actorId)) fail('You already scored this entry.')
    if (score < 0 || score > 100) fail('Score must be between 0 and 100.')
    insert('scores', { id: uid('sc'), entry, judge: actorId, score: Number(score) }); update('entries', entry, { status: 'scored' })
  },
  declareConflict({ entry }) {
    const e = getState().entries.find((x) => x.id === entry); insert('conflicts', { id: uid('cf'), judge: actorId, student: e.student, entry })
  },
  setConsent({ student, consent }) { update('users', student, { consentVisible: !!consent }); audit('consent', 'users', student, String(consent)) },
  logHabit({ student, standup, hours, note }) { insert('habits', { id: uid('h'), student, date: today(), standup, hours: Number(hours) || 0, note }) },
  bookMentor({ student, mentor, slot }) {
    if (!slot) fail('Choose a time slot.')
    insert('bookings', { id: uid('b'), student, mentor, slot, status: 'booked' })
  },
  verifyCode({ code: c }) {
    const db = getState(); const s = db.submissions.find((x) => x.code && x.code.toLowerCase() === String(c).trim().toLowerCase())
    if (!s) return null
    const u = db.users.find((x) => x.id === s.student); const p = db.projects.find((x) => x.id === s.project)
    return { code: s.code, student: u?.name, handle: u?.handle, project: p?.title, tier: s.tier, score: s.score, date: s.date }
  },
  markRead({ id }) { update('notifications', id, { read: true }) },
}

export const mockApi = {
  mode: 'mock',
  async hydrate() {},
  async create(entity, data) { const row = { id: uid(entity.slice(0, 3)), ...data }; insert(entity, row); audit('create', entity, row.id); return row },
  async update(entity, id, patch) {
    if (entity === 'settings') setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }))
    else update(entity, id, patch)
    audit('update', entity, id, Object.keys(patch).join(',')); return patch
  },
  async remove(entity, id) { remove(entity, id); audit('delete', entity, id) },
  async action(name, payload = {}) {
    const fn = actions[name]; if (!fn) throw new Error(`Unknown action: ${name}`)
    return fn(payload)
  },
}
