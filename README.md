# KORI platform (frontend)

React + Vite + Tailwind CSS v4. Five interfaces on one codebase, plus a CMS.

| Interface | Path | Who |
|---|---|---|
| Public site | `/` | Everyone |
| Student app | `/app` | Students |
| Workspace | `/workspace` | Base, volunteer and graduate mentors, reviewers, judges |
| Partner portal | `/portal` | Company partners, employers, sponsors, partner schools, hackathon hosts |
| Admin console and CMS | `/admin` | Staff (admin, standards, operations, partnerships, finance, support, oversight) |

## Run
```
npm install
npm run dev      # demo mode on a localStorage mock, pick a persona at /login
npm test         # route smoke tests for every persona + business rules
npm run build
```

## Connect the Node API
Copy `.env.example` to `.env`, set `VITE_API_URL`, and build the endpoints in `docs/API-CONTRACT.md`. Nothing else in the UI changes.

## Release waves
All features are built. `VITE_ENABLED_WAVES` sets the starting waves; staff change them live in Admin > Release waves, with per-feature overrides.

## CMS
Admin > Site CMS manages pages, legal, FAQ, navigation, announcements and leads. Curriculum, partners, competitions, finance, users and settings each have a managed table. Every change is written to the audit log.

## Decisions still open (do not affect the build)
Pricing (hidden until `priceConfirmed`), the four finance questions, tier names and thresholds, and Academy agreement terms. Legal pages are placeholders.
