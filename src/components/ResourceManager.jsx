import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { api } from '../api/index.js'
import { useStore } from '../api/store.js'
import { Button, Field, Input, Modal, Select, StatusBadge, Table, Textarea, useToast, PageHeader } from './ui.jsx'
import { fmtDate } from '../lib/utils.js'

const refLabel = (db, ref, id) => { const r = (db[ref] || []).find((x) => x.id === id); return r ? r.name || r.title || r.label || r.slug || r.id : id }
function show(db, f, row) {
  const v = row[f.key]
  if (f.type === 'ref') return refLabel(db, f.ref, v) || '—'
  if (f.type === 'refs') return (v || []).map((x) => refLabel(db, f.ref, x)).join(', ') || '—'
  if (f.type === 'bool') return v ? 'Yes' : 'No'
  if (f.type === 'status') return <StatusBadge value={v} />
  if (f.type === 'date') return fmtDate(v)
  if (f.type === 'tags' || f.type === 'multi') return (v || []).join(', ')
  if (f.type === 'json') return `${(v || []).length} items`
  return v === '' || v == null ? '—' : String(v)
}
function Input_({ f, db, value, onChange }) {
  const opts = typeof f.options === 'function' ? f.options(db) : f.options
  if (f.type === 'textarea' || f.type === 'json') return <Textarea value={f.type === 'json' ? (typeof value === 'string' ? value : JSON.stringify(value ?? [], null, 2)) : value ?? ''} onChange={(e) => onChange(e.target.value)} />
  if (f.type === 'bool') return <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} /> {f.checkLabel || 'Yes'}</label>
  if (f.type === 'select' || f.type === 'status') return <Select value={value ?? ''} onChange={(e) => onChange(e.target.value)}><option value="">Choose…</option>{opts.map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}</Select>
  if (f.type === 'ref') return <Select value={value ?? ''} onChange={(e) => onChange(e.target.value)}><option value="">None</option>{(db[f.ref] || []).filter((r) => !f.refFilter || f.refFilter(r)).map((r) => <option key={r.id} value={r.id}>{refLabel(db, f.ref, r.id)}</option>)}</Select>
  if (f.type === 'refs') return <select multiple className="w-full rounded-lg border border-line bg-surface p-2 text-sm" value={value || []} onChange={(e) => onChange([...e.target.selectedOptions].map((o) => o.value))}>{(db[f.ref] || []).filter((r) => !f.refFilter || f.refFilter(r)).map((r) => <option key={r.id} value={r.id}>{refLabel(db, f.ref, r.id)}</option>)}</select>
  if (f.type === 'multi') return <div className="flex flex-wrap gap-3">{(typeof f.options === 'function' ? f.options(db) : f.options).map((o) => <label key={o.value} className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={(value || []).includes(o.value)} onChange={(e) => onChange(e.target.checked ? [...(value || []), o.value] : (value || []).filter((x) => x !== o.value))} /> {o.label}</label>)}</div>
  if (f.type === 'tags') return <Input value={(value || []).join(', ')} onChange={(e) => onChange(e.target.value.split(',').map((x) => x.trim()).filter(Boolean))} />
  return <Input type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'} value={value ?? ''} onChange={(e) => onChange(f.type === 'number' ? Number(e.target.value) : e.target.value)} />
}

/** Generic CMS table + editor. Every managed entity in the admin console and portals uses this. */
export default function ResourceManager({ entity, title, sub, fields, where, defaults = {}, canCreate = true, canEdit = true, canDelete = true, rowActions, searchable = true, extra }) {
  const db = useStore()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState(null)
  const [err, setErr] = useState('')
  const rows = useMemo(() => (db[entity] || []).filter((r) => (!where || where(r)) && (!q || JSON.stringify(r).toLowerCase().includes(q.toLowerCase()))), [db, entity, where, q])
  const listFields = fields.filter((f) => !f.hidden)
  const save = async () => {
    setErr('')
    try {
      const data = { ...editing }
      for (const f of fields) {
        if (f.required && (data[f.key] == null || data[f.key] === '')) throw new Error(`${f.label} is required.`)
        if (f.type === 'json' && typeof data[f.key] === 'string') { try { data[f.key] = JSON.parse(data[f.key]) } catch { throw new Error(`${f.label} must be valid JSON.`) } }
      }
      if (data.id) { const { id, ...patch } = data; await api.update(entity, id, patch) } else await api.create(entity, data)
      toast('Saved'); setEditing(null)
    } catch (e) { setErr(e.message) }
  }
  const del = async (r) => { if (window.confirm('Delete this item? This is logged in the audit trail.')) { await api.remove(entity, r.id); toast('Deleted') } }
  const cols = [
    ...listFields.filter((f) => f.list !== false).slice(0, 6).map((f) => ({ key: f.key, label: f.label, render: (r) => show(db, f, r) })),
    { key: '_a', label: '', render: (r) => <div className="flex justify-end gap-1">{rowActions?.(r)}{canEdit && <button aria-label={`Edit ${r.name || r.title || r.id}`} className="rounded p-1.5 hover:bg-black/5" onClick={() => setEditing({ ...r })}><Pencil size={16} /></button>}{canDelete && <button aria-label={`Delete ${r.name || r.title || r.id}`} className="rounded p-1.5 text-danger hover:bg-danger-soft" onClick={() => del(r)}><Trash2 size={16} /></button>}</div> },
  ]
  return (
    <section aria-label={title}>
      <PageHeader title={title} sub={sub} actions={canCreate && <Button variant="accent" onClick={() => setEditing({ ...defaults })}><Plus size={16} /> Add</Button>} />
      {extra}
      {searchable && <div className="mb-4 max-w-xs"><Input aria-label={`Search ${title}`} placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} /></div>}
      <Table cols={cols} rows={rows} empty={`No ${title.toLowerCase()} yet. Add the first one.`} />
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? `Edit ${title.replace(/s$/, '')}` : `Add ${title.replace(/s$/, '')}`} wide>
        {editing && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save() }}>
            {fields.filter((f) => !f.readOnly).map((f) => <Field key={f.key} label={f.label + (f.required ? ' *' : '')} hint={f.hint}>{(id) => <div id={id}><Input_ f={f} db={db} value={editing[f.key]} onChange={(v) => setEditing((e) => ({ ...e, [f.key]: v }))} /></div>}</Field>)}
            {err && <p role="alert" className="text-sm text-danger">{err}</p>}
            <div className="flex gap-2 pt-2"><Button type="submit" variant="accent">Save changes</Button><Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button></div>
          </form>
        )}
      </Modal>
    </section>
  )
}
