// Demo-only runner. Production must run hidden tests server-side (see docs/API-CONTRACT.md).
const body = `
self.onmessage = (e) => {
  const { code, tests } = e.data
  const results = tests.map((t) => {
    try { const ok = new Function(code + '\\n;return (' + t.expr + ')')(); return { name: t.name, ok: ok === true } }
    catch (err) { return { name: t.name, ok: false, error: String(err.message || err) } }
  })
  self.postMessage(results)
}`
function inThread(code, tests) {
  return tests.map((t) => {
    try { const ok = new Function(`${code}\n;return (${t.expr})`)(); return { name: t.name, ok: ok === true } }
    catch (err) { return { name: t.name, ok: false, error: String(err.message || err) } }
  })
}
export function runTests(code, tests, timeout = 2000) {
  if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL.createObjectURL !== 'function') return Promise.resolve(inThread(code, tests))
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([body], { type: 'text/javascript' }))
    const w = new Worker(url)
    const done = (r) => { clearTimeout(t); w.terminate(); URL.revokeObjectURL(url); resolve(r) }
    const t = setTimeout(() => done(tests.map((x) => ({ name: x.name, ok: false, error: 'Timed out. Check for an infinite loop.' }))), timeout)
    w.onmessage = (e) => done(e.data)
    w.onerror = (e) => done(tests.map((x) => ({ name: x.name, ok: false, error: e.message || 'Code error' })))
    w.postMessage({ code, tests })
  })
}
// Pre-written feedback for each failing test, hidden test source never leaves this function's inputs.
export const feedbackFor = (tests, results) => results.map((r, i) => (r.ok ? null : { name: r.name, text: r.error ? `Your code threw an error: ${r.error}` : tests[i].feedback })).filter(Boolean)
