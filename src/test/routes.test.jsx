import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App.jsx'
import { AuthProvider } from '../auth/AuthContext.jsx'
import { ToastProvider } from '../components/ui.jsx'
import { api } from '../api/index.js'
import { getState } from '../api/store.js'
import { setActor } from '../api/mock.js'
import { seed } from '../data/seed.js'

const mount = (path, user) => { localStorage.setItem('kori.session', user || ''); if (!user) localStorage.removeItem('kori.session'); return render(<MemoryRouter initialEntries={[path]}><ToastProvider><AuthProvider><App /></AuthProvider></ToastProvider></MemoryRouter>) }
beforeEach(() => { cleanup() })

describe('public routes render', () => {
  const paths = ['/', '/how-it-works', '/about', '/residency', '/start-free', '/fees', '/standards', '/mentors', '/resources', '/sample-dossier', '/for-companies', '/for-sponsors', '/for-schools', '/become-a-mentor', '/host-a-hackathon', '/info-session', '/waitlist', '/contact', '/legal/terms', '/legal/privacy', '/legal/cookies', '/legal/refund', '/legal/conduct', '/tracks', '/tracks/frontend', '/lp/backend', '/pricing', '/faq', '/competitions', '/competitions/cp1', '/verify', '/verify/KORI-7F3A-92B1', '/u/amaka', '/login', '/register', '/thanks/waitlist', '/nope']
  for (const p of paths) it(`renders ${p}`, () => { const { container } = mount(p); expect(container.textContent.length).toBeGreaterThan(20) })
})
describe('interfaces by persona', () => {
  const cases = { u_amaka: ['/app', '/app/free', '/app/free/k1', '/app/vetting', '/app/residency', '/app/habits', '/app/mentors', '/app/payments', '/app/dossier', '/app/competitions', '/app/opportunities', '/app/community', '/app/notifications', '/app/settings'], u_david: ['/workspace', '/workspace/pods', '/workspace/pay'], u_rafael: ['/workspace', '/workspace/reviews', '/workspace/reviews/s1'], u_chen: ['/workspace/judging'], u_northwind: ['/portal', '/portal/briefs', '/portal/signoff', '/portal/placements'], u_talentco: ['/portal', '/portal/talent', '/portal/shortlist', '/portal/jobs', '/portal/challenges'], u_sponsor: ['/portal/seats', '/portal/fund-report'], u_school: ['/portal/institute'], u_host: ['/portal/events', '/portal/check-in'], u_admin: ['/admin', '/admin/applications', '/admin/submissions', '/admin/finance', '/admin/transparency', '/admin/waves', '/admin/settings', '/admin/audit', '/admin/users', '/admin/cohorts', '/admin/pods', '/admin/placements', '/admin/tracks', '/admin/tasks', '/admin/projects', '/admin/partners', '/admin/competitions', '/admin/payouts', '/admin/rates', '/admin/pages', '/admin/faqs', '/admin/nav', '/admin/announcements', '/admin/leads', '/admin/audits'] }
  for (const [u, paths] of Object.entries(cases)) for (const p of paths) it(`${u} opens ${p}`, () => { const { container } = mount(p, u); expect(container.textContent.length).toBeGreaterThan(20); expect(container.textContent).not.toMatch(/Page not found/) })
  it('redirects a student away from the admin console', () => { const { container } = mount('/admin', 'u_amaka'); expect(container.textContent).toMatch(/Hello, Amaka/) })
  it('sends logged-out visitors to log in', () => { const { container } = mount('/app'); expect(container.textContent).toMatch(/Log in/) })
})
describe('business rules', () => {
  beforeEach(() => setActor('u_ops'))
  it('rejects a reviewer who coached the student', async () => {
    await api.update('users', 'u_david', { roles: ['base_mentor', 'reviewer'] })
    await expect(api.action('assignReviewer', { submissionId: 's1', reviewerId: 'u_david' })).rejects.toThrow(/coached/)
  })
  it('accepts an independent reviewer and scores a review', async () => {
    await api.action('assignReviewer', { submissionId: 's1', reviewerId: 'u_rafael' }); setActor('u_rafael')
    const r = await api.action('submitReview', { submissionId: 's1', scores: Object.fromEntries(['correctness', 'testing', 'vcs', 'delivery', 'ai', 'defence', 'habits'].map((k) => [k, 90])), notes: 'ok' })
    expect(r.score).toBe(90); expect(r.tier).toBe('verified_plus'); expect(getState().submissions.find((s) => s.id === 's1').code).toMatch(/^KORI-/)
  })
  it('blocks the creator from approving a related-party ledger entry', async () => {
    setActor('u_finance'); await expect(api.action('approveLedger', { id: 'l5' })).rejects.toThrow(/someone other/)
    setActor('u_admin'); await api.action('approveLedger', { id: 'l5' }); expect(getState().ledger.find((l) => l.id === 'l5').approvedBy).toBe('u_admin')
  })
  it('keeps recruiter visibility off by default and verifies codes', async () => {
    expect(seed().users.find((u) => u.id === 'u_tunde').consentVisible).toBe(false)
    expect((await api.action('verifyCode', { code: 'kori-7f3a-92b1' })).tier).toBe('verified_plus'); expect(await api.action('verifyCode', { code: 'nope' })).toBeNull()
  })
  it('runs hidden tests and flags failures', async () => {
    const { runTests } = await import('../lib/runner.js'); const t = seed().tasks[0].tests
    expect((await runTests('function sumPositive(a){return a.filter(n=>n>0).reduce((x,y)=>x+y,0)}', t)).every((r) => r.ok)).toBe(true)
    expect((await runTests('function sumPositive(a){return 0}', t)).some((r) => !r.ok)).toBe(true)
  })
})
