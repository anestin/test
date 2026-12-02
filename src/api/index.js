import { initStore } from './store.js'
import { seed } from '../data/seed.js'
import { mockApi, setActor, readiness } from './mock.js'
import { restApi } from './rest.js'

const useRest = !!import.meta.env?.VITE_API_URL
const emptySeed = () => { const s = seed(); Object.keys(s).forEach((k) => { if (Array.isArray(s[k])) s[k] = [] }); return s }
initStore(useRest ? emptySeed : seed)
export const resetSeed = seed
export const api = useRest ? restApi : mockApi
export { setActor, readiness }
