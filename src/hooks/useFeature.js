import { useStore } from '../api/store.js'
import { isOn } from '../data/constants.js'
export const useSettings = () => useStore((s) => s.settings)
export const useFeature = (key) => isOn(useSettings(), key)
