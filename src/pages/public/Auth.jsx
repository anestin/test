import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext.jsx'
import { api } from '../../api/index.js'
import { useCollection } from '../../api/store.js'
import { Button, Card, Field, Input, Select, Notice } from '../../components/ui.jsx'
import { homeFor, ROLES, roleLabel } from '../../data/constants.js'

export function Login() {
  const { login, loginAs } = useAuth(); const users = useCollection('users'); const go = useNavigate(); const loc = useLocation()
  const [email, setEmail] = useState(''); const [err, setErr] = useState('')
  const submit = async (e) => { e.preventDefault(); setErr(''); try { const u = await login(email); go(loc.state?.from || homeFor(u)) } catch (x) { setErr(x.message) } }
  return <div className="mx-auto max-w-lg px-4 py-14"><h1 className="mb-6 text-4xl font-extrabold">Log in</h1>
    <Card><form onSubmit={submit} className="space-y-4"><Field label="Email">{(id) => <Input id={id} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />}</Field>{err && <p role="alert" className="text-sm text-danger">{err}</p>}<Button type="submit" variant="accent" className="w-full">Log in</Button><p className="text-sm text-muted">New here? <Link className="font-semibold text-kori" to="/register">Create an account</Link></p></form></Card>
    {api.mode === 'mock' && <div className="mt-8"><Notice>Demo mode. Pick a persona to explore each interface. Real sign-in is handled by the Node API.</Notice><div className="mt-3 grid gap-2 sm:grid-cols-2">{users.map((u) => <button key={u.id} onClick={() => { loginAs(u.id); go(homeFor(u)) }} className="rounded-lg border border-line bg-surface px-3 py-2 text-left text-sm hover:border-ink"><span className="font-semibold">{u.name}</span><br /><span className="text-xs text-muted">{u.roles.map(roleLabel).join(', ')}{u.staffRole ? ` · ${u.staffRole}` : ''}</span></button>)}</div></div>}
  </div>
}
export function Register() {
  const { register } = useAuth(); const go = useNavigate(); const [f, setF] = useState({ name: '', email: '', role: 'student' }); const [err, setErr] = useState('')
  const submit = async (e) => { e.preventDefault(); setErr(''); try { const u = await register(f); go(homeFor(u)) } catch (x) { setErr(x.message) } }
  return <div className="mx-auto max-w-lg px-4 py-14"><h1 className="mb-6 text-4xl font-extrabold">Create your account</h1>
    <Card><form onSubmit={submit} className="space-y-4"><Field label="Full name">{(id) => <Input id={id} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" />}</Field><Field label="Email">{(id) => <Input id={id} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" />}</Field>
      <Field label="I am joining as">{(id) => <Select id={id} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{ROLES.filter((r) => r.id !== 'staff').map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</Select>}</Field>
      {err && <p role="alert" className="text-sm text-danger">{err}</p>}<Button type="submit" variant="accent" className="w-full">Create account</Button><p className="text-sm text-muted">Already registered? <Link className="font-semibold text-kori" to="/login">Log in</Link></p></form></Card></div>
}
