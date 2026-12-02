# KORI API contract (for the Node.js engineers)

The frontend talks to the API through one adapter (`src/api/`). With `VITE_API_URL` empty it runs on a localStorage mock. With it set, it uses the REST adapter below. Every business rule in `src/api/mock.js` must be enforced **server-side**; the mock is the executable specification.

## Auth
- `POST /actions/login {email}` -> `{ result: user, token }`; `POST /actions/register {name,email,role}` -> same. Send `Authorization: Bearer <token>` afterwards.
- A user has `roles[]` (student, base_mentor, volunteer_mentor, graduate_mentor, reviewer, judge, company_partner, employer, sponsor, partner_school, hackathon_host, staff) and, for staff, `staffRole` (admin, standards, operations, partnerships, finance, support, oversight = read-only). Enforce role and staffRole on every endpoint (see `STAFF_ACCESS` in `src/components/Guards.jsx`).

## Entities (generic CRUD)
`GET /entities/:name` -> array (or object for `settings`). `POST /entities/:name`, `PATCH /entities/:name/:id`, `DELETE /entities/:name/:id`.
Names: users, tracks, tasks, projects, cohorts, pods, applications, submissions, reviews, audits, placements, ledger, payouts, rates, competitions, entries, checkpoints, scores, conflicts, partners, seats, events, jobs, challenges, shortlists, pages, faqs, nav, announcements, leads, attempts, habits, bookings, payments, posts, badges, notifications, audit, settings. Field shapes: see `src/data/seed.js`.
Each list endpoint must filter by what the caller may see (e.g. a student only their own attempts; `tasks[].tests` and `starter` hidden tests are **never** sent to students in production; employers see only users with `consentVisible` and verified work; judges see entries without student identity).
`audit` is append-only. Write one row for every create, update, delete and action.

## Actions (`POST /actions/:name`, body = payload, response `{ result }`)
| Action | Rule to enforce |
|---|---|
| recordAttempt | Run hidden tests server-side and compute `passed/total`. Do not trust the client count. |
| applyVetting | Readiness = practiceWeight x practice average + miniWeight x best mini-project. Below `settings.vettingThreshold` -> `below_threshold`. One open application per student. |
| decideApplication | accepted / rejected / waitlisted. Operations or admin only. |
| submitProject | Creates a submission in `in_review`. |
| assignReviewer | **Reject** if reviewer is the pod mentor, in the cohort's mentors, or in the pod. Reviewer must hold the `reviewer` role. |
| submitReview | Only the assigned reviewer. All rubric dimensions 0-100. Score = sum(weight x score/100). Pass at `settings.passThreshold`. Tier by thresholds (Verified 70, Plus 82, Lead 92). Generate a unique `KORI-XXXX-XXXX` code when verified. |
| approveLedger | **Reject** if the approver created the entry. Related-party entries do not count in reports until approved. |
| judgeScore / declareConflict | Blind scoring, one score per judge per entry, block judges with a recorded conflict. |
| enterCompetition | One entry per student per competition. |
| setConsent | Recruiter visibility is **off by default**. |
| verifyCode | Public, unauthenticated. Returns name, project, tier, score, date, or null. |
| submitLead | Public. Rate-limit and validate. |
| bookMentor, logHabit, markRead | Own records only. |

## Settings and release waves
`settings.waves {1..4: bool}` and `settings.featureOverrides {key: bool}`; the UI uses `isOn()` in `src/data/constants.js`. The API should also reject calls to features that are switched off.

## Money
`ledger` kinds: income, release, expense. Restricted sponsor money carries `fund`; releases and expenses against a fund must not exceed its balance. KORI's books are independent of Rework Academy and Rework Lab. Pricing is shown on the site only when `settings.priceConfirmed` is true.

## Security notes
The in-browser test runner (`src/lib/runner.js`) is demo only. Production must execute hidden tests in a server-side sandbox. Replace persona login with real authentication. Legal pages in the seed are placeholders pending legal review.
