import { ref, reactive } from 'vue'
import { api } from './api.js'

export const session = ref(null)
export const sessionReady = ref(false)
let loading

export function loadSession() {
  if (!loading) {
    loading = api.getSession().then(s => { session.value = s }).catch(() => { session.value = null })
      .finally(() => { sessionReady.value = true })
  }
  return loading
}
export async function login(email, password) { session.value = await api.signIn(email, password) }
export async function logout() { await api.signOut(); session.value = null }

// ---- toasts and sidebar counters shared by every admin page
export const toasts = ref([])
export function toast(text, kind = 'ok') {
  const id = Date.now() + Math.random()
  toasts.value.push({ id, text, kind })
  setTimeout(() => { toasts.value = toasts.value.filter(t => t.id !== id) }, kind === 'error' ? 6000 : 3000)
}

export const counts = reactive({ newApplications: 0, newMessages: 0, publishedNews: 0, activeAnnouncements: 0, totalApplications: 0 })
export async function refreshCounts() {
  try { Object.assign(counts, await api.getCounts()) } catch { /* sidebar badges are optional */ }
}
