import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { homeFor, INTERFACES } from '../data/constants.js'
export const STAFF_ACCESS = { admin: '*', oversight: '*', standards: ['dashboard', 'tasks', 'projects', 'tracks', 'rubrics', 'submissions', 'reviews', 'audit'], operations: ['dashboard', 'applications', 'cohorts', 'pods', 'users', 'placements', 'submissions', 'notifications'], partnerships: ['dashboard', 'partners', 'competitions', 'sponsors', 'jobs'], finance: ['dashboard', 'finance', 'transparency', 'payouts', 'rates'], support: ['dashboard', 'leads', 'pages', 'faqs', 'nav', 'announcements'] }
export const staffCan = (user, section) => { const a = STAFF_ACCESS[user?.staffRole]; return a === '*' || (a || []).includes(section) }
export const readOnly = (user) => user?.staffRole === 'oversight'
export function RequireInterface({ base, children }) {
  const { user, ready } = useAuth(); const loc = useLocation()
  if (!ready) return <p className="p-8">Loading…</p>
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />
  const ok = (user.roles || []).some((r) => INTERFACES[r] === base)
  if (!ok) return <Navigate to={homeFor(user)} replace />
  return children
}
