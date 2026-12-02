import { useParams } from 'react-router-dom'
import { LinkButton } from '../../components/ui.jsx'
const COPY = { waitlist: 'You are on the waitlist.', contact: 'We got your message.', info_session: 'You are registered for the info session.', mentor: 'Thanks for applying to mentor.', company: 'Thanks. Our partnerships team will reply.', sponsor: 'Thanks. Our partnerships team will reply.', school: 'Thanks. Our partnerships team will reply.', hackathon: 'Thanks. We will be in touch about your event.' }
export default function Thanks() {
  const { type } = useParams()
  return <div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="text-4xl font-extrabold">{COPY[type] || 'Thanks, we have it.'}</h1><p className="mt-3 text-muted">We will reply by email. No spam, ever.</p><LinkButton className="mt-6" to="/">Back to home</LinkButton></div>
}
