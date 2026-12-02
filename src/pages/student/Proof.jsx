import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/index.js'
import { useStore } from '../../api/store.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import Dossier from '../../components/Dossier.jsx'
import { Button, Card, Field, Input, PageHeader, StatusBadge, Table, Empty, Notice, Textarea, useToast } from '../../components/ui.jsx'
import { fmtDate } from '../../lib/utils.js'

export function DossierPage() {
  const { user } = useAuth(); const db = useStore(); const toast = useToast()
  const me = db.users.find((u) => u.id === user.id); const verified = db.submissions.filter((s) => s.student === user.id && s.status === 'verified')
  return <><PageHeader title="Proof dossier" sub="Verified work you can share. You decide who can see it." />
    <Card className="mb-6 flex flex-wrap items-center justify-between gap-4"><div><p className="font-semibold">Recruiter visibility</p><p className="text-sm text-muted">Off by default. When on, employers can find your verified dossier in talent search.</p></div><label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={!!me.consentVisible} onChange={async (e) => { await api.action('setConsent', { student: user.id, consent: e.target.checked }); toast(e.target.checked ? 'Recruiter visibility on' : 'Recruiter visibility off') }} /> Visible to employers</label></Card>
    {verified.length ? <div className="grid gap-4 md:grid-cols-2">{verified.map((s) => <div key={s.id}><Dossier data={{ student: user.name, project: db.projects.find((p) => p.id === s.project)?.title, code: s.code, tier: s.tier, score: s.score, date: s.date }} /><p className="mt-2 text-sm">Share: <Link className="font-mono text-kori" to={`/verify/${s.code}`}>/verify/{s.code}</Link></p></div>)}</div> : <Empty title="No verified work yet">Submit a residency project. Once an independent reviewer verifies it, it appears here.</Empty>}</>
}

export function StudentCompetitions() {
  const { user } = useAuth(); const db = useStore(); const toast = useToast(); const [title, setTitle] = useState({}); const [err, setErr] = useState('')
  const enter = async (c) => { setErr(''); try { await api.action('enterCompetition', { competition: c.id, student: user.id, title: title[c.id] || c.title + ' entry' }); toast('Entered') } catch (x) { setErr(x.message) } }
  return <><PageHeader title="Competitions" sub="Blind-judged. Entries are scored without names." />{err && <p role="alert" className="mb-3 text-sm text-danger">{err}</p>}
    <div className="space-y-3">{db.competitions.map((c) => { const mine = db.entries.find((e) => e.competition === c.id && e.student === user.id); return <Card key={c.id} className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-bold">{c.title}</p><p className="text-sm text-muted">{fmtDate(c.start)} to {fmtDate(c.end)} · {c.prize}</p></div><div className="flex items-center gap-3"><StatusBadge value={c.status} />{mine ? <StatusBadge value={mine.status} /> : c.status === 'open' ? <><Input aria-label={`Entry title for ${c.title}`} className="w-44" placeholder="Entry title" onChange={(e) => setTitle({ ...title, [c.id]: e.target.value })} /><Button variant="accent" onClick={() => enter(c)}>Enter</Button></> : null}</div></Card> })}</div></>
}

export function Opportunities() {
  const db = useStore()
  return <><PageHeader title="Opportunities" sub="Jobs and hiring challenges from employers. KORI does not promise placement." />
    <div className="grid gap-4 md:grid-cols-2">{[...db.jobs, ...db.challenges].filter((j) => j.status === 'open').map((j) => <Card key={j.id}><StatusBadge value={j.type === 'job' ? 'open' : 'open'} /><h2 className="mt-2 font-bold">{j.title}</h2><p className="text-sm text-muted">{j.type === 'job' ? j.location : 'Hiring challenge'}</p><p className="mt-2 text-sm">{j.description}</p></Card>)}</div></>
}

export function Community() {
  const { user } = useAuth(); const db = useStore(); const [f, setF] = useState({ title: '', body: '' })
  const post = async (e) => { e.preventDefault(); if (!f.title) return; await api.create('posts', { author: user.id, ...f, date: new Date().toISOString().slice(0, 10) }); setF({ title: '', body: '' }) }
  return <><PageHeader title="Community" sub="Ask, answer and share. Follow the code of conduct." />
    <Card className="mb-6"><form onSubmit={post} className="space-y-3"><Field label="Title">{(id) => <Input id={id} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />}</Field><Field label="Details">{(id) => <Textarea id={id} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} />}</Field><Button type="submit" variant="accent">Post</Button></form></Card>
    <div className="space-y-3">{[...db.posts].reverse().map((p) => <Card key={p.id}><h2 className="font-bold">{p.title}</h2><p className="text-sm text-muted">{db.users.find((u) => u.id === p.author)?.name} · {fmtDate(p.date)}</p><p className="mt-2 text-sm">{p.body}</p></Card>)}</div></>
}

export function Notifications() {
  const { user } = useAuth(); const db = useStore()
  const rows = db.notifications.filter((n) => n.user === user.id)
  return <><PageHeader title="Notifications" />{rows.length ? <div className="space-y-2">{rows.map((n) => <Card key={n.id} className="flex items-center justify-between gap-3"><p className={n.read ? 'text-muted' : 'font-semibold'}>{n.text}</p>{!n.read && <Button variant="outline" onClick={() => api.action('markRead', { id: n.id })}>Mark read</Button>}</Card>)}</div> : <Empty title="No notifications" />}</>
}

export function StudentSettings() {
  const { user } = useAuth(); const toast = useToast(); const [f, setF] = useState({ name: user.name, bio: user.bio || '' })
  return <><PageHeader title="Settings" /><Card className="max-w-xl"><form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); await api.update('users', user.id, f); toast('Saved') }}><Field label="Name">{(id) => <Input id={id} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />}</Field><Field label="Short bio" hint="Shown on your public profile only if you turn on recruiter visibility.">{(id) => <Textarea id={id} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />}</Field><Button type="submit" variant="accent">Save changes</Button></form></Card></>
}
