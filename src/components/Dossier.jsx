import { BadgeCheck } from 'lucide-react'
import { fmtDate } from '../lib/utils.js'
import { tierLabel } from '../data/constants.js'
export default function Dossier({ data, stamped = true, sample }) {
  if (!data) return null
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-6 pb-16 shadow-sm" aria-label="Proof dossier">
      <div className="flex items-start justify-between gap-4">
        <div><p className="text-xs text-muted">Proof dossier{sample ? ' (sample)' : ''}</p><p className="font-display text-2xl font-bold">{data.student}</p><p className="text-sm text-muted">{data.project}</p></div>
        <div className="text-right"><p className="font-mono text-xs text-muted">{data.code}</p><p className="text-xs text-muted">{fmtDate(data.date)}</p></div>
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-dashed border-line pt-4 text-sm">
        <div><dt className="text-muted">Tier</dt><dd className="font-display text-lg font-semibold">{tierLabel(data.tier)}</dd></div>
        <div><dt className="text-muted">Independent review score</dt><dd className="font-display text-lg font-semibold">{data.score} / 100</dd></div>
      </dl>
      {stamped && <div className="stamp-in absolute bottom-4 right-4 flex items-center gap-1 rounded-md border-2 border-verified px-3 py-1 font-display text-lg font-bold text-verified"><BadgeCheck size={20} /> Verified</div>}
    </div>
  )
}
