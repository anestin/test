import { useCollection } from '../../api/store.js'
export default function Faq() {
  const faqs = useCollection('faqs').filter((f) => f.status === 'published').sort((a, b) => a.order - b.order)
  return <div className="mx-auto max-w-3xl px-4 py-14"><h1 className="mb-6 text-4xl font-extrabold">Frequently asked questions</h1><div className="divide-y divide-line rounded-xl border border-line bg-surface">{faqs.map((f) => <details key={f.id} className="group p-5"><summary className="cursor-pointer font-semibold">{f.q}</summary><p className="mt-2 text-muted">{f.a}</p></details>)}</div></div>
}
