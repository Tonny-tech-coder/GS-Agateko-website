// Demo backend: everything lives in this browser's localStorage.
// It lets you try the admin without any setup. It is NOT shared between
// devices and NOT secure, so it must never be used for real applications.
import { DEFAULT_PROGRAMS, mergeSettings, toApplicationRow } from './defaults.js'

const KEY = 'agateko-demo-db'
const SESSION = 'agateko-demo-admin'
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()))
const now = () => new Date().toISOString()

function seed() {
  const day = (d) => new Date(2026, 10, d, 9).toISOString()
  const mk = (id, d, en, sum) => ({
    id, title: { en }, summary: { en: sum }, body: { en: sum + '\n\nThis is sample content. Edit or delete it from the admin area.' },
    image_url: '/images/hero.webp', status: 'published', published_at: day(d), created_at: day(d), updated_at: day(d)
  })
  return {
    news: [
      mk('demo-1', 15, 'National Exam Results Released', "GS Agateko celebrates another strong performance in this year's national exams."),
      mk('demo-2', 8, 'Annual Sports Day', 'A full day of athletics, teamwork, and house competitions across all grades.'),
      mk('demo-3', 3, 'New Library Opens', 'Our new library is now open with quiet study spaces for every class.')
    ],
    announcements: [], applications: [], messages: [], settings: {},
    programs: DEFAULT_PROGRAMS.map(p => ({ ...p, created_at: day(1) })), events: [], gallery: []
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const db = JSON.parse(raw)
      const fresh = seed()
      for (const t of Object.keys(fresh)) if (!db[t]) db[t] = fresh[t] // tables added in newer versions
      return db
    }
  } catch { /* fall through */ }
  const db = seed()
  save(db)
  return db
}
function save(db) {
  try { localStorage.setItem(KEY, JSON.stringify(db)) }
  catch { throw new Error('Demo storage is full. Delete some photos, or connect Supabase for real storage.') }
}
const byNewest = (a, b) => (b.created_at || '').localeCompare(a.created_at || '')

export const localAdapter = {
  mode: 'demo',

  // ---- auth
  async signIn(_email, password) {
    const expected = import.meta.env.VITE_DEMO_ADMIN_PASSWORD || 'agateko-demo'
    if (password !== expected) throw new Error('Wrong password.')
    sessionStorage.setItem(SESSION, '1')
    return { email: 'demo admin' }
  },
  async signOut() { sessionStorage.removeItem(SESSION) },
  async getSession() { return sessionStorage.getItem(SESSION) ? { email: 'demo admin' } : null },

  // ---- public reads
  async getPublicNews() {
    return load().news.filter(n => n.status === 'published' && n.published_at <= now())
      .sort((a, b) => b.published_at.localeCompare(a.published_at))
  },
  async getNewsItem(id) {
    return load().news.find(n => n.id === id && n.status === 'published') || null
  },
  async getActiveAnnouncements() {
    const today = now().slice(0, 10)
    return load().announcements.filter(a => a.active && (!a.expires_at || a.expires_at >= today)).sort(byNewest)
  },
  async getSettings() { return mergeSettings(load().settings) },
  async getPrograms() {
    return load().programs.filter(p => p.active).sort((a, b) => a.sort_order - b.sort_order)
  },
  async getGallery() {
    return load().gallery.filter(g => g.active).sort(byNewest)
  },
  async getPublicEvents() {
    const today = now().slice(0, 10)
    return load().events.filter(e => e.published && e.starts_on >= today).sort((a, b) => a.starts_on.localeCompare(b.starts_on))
  },

  // ---- public writes
  async submitApplication(form, file) {
    const db = load()
    db.applications.push({
      id: uid(), created_at: now(), status: 'new', admin_notes: '',
      ...toApplicationRow(form),
      report_file_path: file ? `demo-only:${file.name}` : null
    })
    save(db)
  },
  async submitMessage({ name, email, message }) {
    const db = load()
    db.messages.push({ id: uid(), created_at: now(), status: 'new', name: name.trim(), email: email.trim(), message: message.trim() })
    save(db)
  },

  // ---- admin: generic helpers
  async list(table) { return [...load()[table]].sort(byNewest) },
  async upsert(table, record) {
    const db = load()
    const i = db[table].findIndex(r => r.id === record.id)
    if (i >= 0) db[table][i] = { ...db[table][i], ...record }
    else db[table].push({ id: uid(), created_at: now(), ...record })
    save(db)
    return i >= 0 ? db[table][i] : db[table][db[table].length - 1]
  },
  async remove(table, id) {
    const db = load()
    db[table] = db[table].filter(r => r.id !== id)
    save(db)
  },
  async saveSettings(settings) {
    const db = load()
    db.settings = { ...db.settings, ...settings } // keep keys this call did not send
    save(db)
  },
  async uploadNewsImage(file) {
    if (file.size > 1.5 * 1024 * 1024) throw new Error('In demo mode images must be under 1.5 MB.')
    return await new Promise((res, rej) => {
      const r = new FileReader()
      r.onload = () => res(r.result)
      r.onerror = () => rej(new Error('Could not read the image.'))
      r.readAsDataURL(file)
    })
  },
  async getApplicationFileUrl() { return null },
  async getCounts() {
    const db = load()
    return {
      newApplications: db.applications.filter(a => a.status === 'new').length,
      newMessages: db.messages.filter(m => m.status === 'new').length,
      publishedNews: db.news.filter(n => n.status === 'published').length,
      activeAnnouncements: db.announcements.filter(a => a.active).length,
      totalApplications: db.applications.length
    }
  }
}
