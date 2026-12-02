import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../api/index.js'
import { Button, Card, Field, Input, Textarea } from '../../components/ui.jsx'
import { track } from '../../lib/analytics.js'

export default function LeadForm({ type = 'contact', heading = 'Send us a message', message = true, cta = 'Send message' }) {
  const [f, setF] = useState({ name: '', email: '', message: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const go = useNavigate()
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true)
    try { await api.action('submitLead', { type, ...f }); track('lead', { type }); go(`/thanks/${type}`) } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  return (
    <Card><form onSubmit={submit} className="space-y-4"><h2 className="text-xl font-bold">{heading}</h2>
      <Field label="Name">{(id) => <Input id={id} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" />}</Field>
      <Field label="Email">{(id) => <Input id={id} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" />}</Field>
      {message && <Field label="Message">{(id) => <Textarea id={id} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />}</Field>}
      {err && <p role="alert" className="text-sm text-danger">{err}</p>}
      <Button type="submit" variant="accent" disabled={busy}>{cta}</Button></form></Card>
  )
}
