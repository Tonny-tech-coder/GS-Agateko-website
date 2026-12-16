import { ref } from 'vue'
import { api } from './api.js'
import { DEFAULT_SETTINGS } from './defaults.js'

// Shared, loaded once. Falls back to defaults if the backend is unreachable.
const settings = ref(structuredClone(DEFAULT_SETTINGS))
let loaded = false

export function useSettings() {
  if (!loaded) {
    loaded = true
    api.getSettings().then(s => { settings.value = s }).catch(() => {})
  }
  return settings
}
