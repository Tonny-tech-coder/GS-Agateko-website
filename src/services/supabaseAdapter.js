// Real backend: Supabase (Postgres + Auth + Storage).
// supabase-js is loaded on first use so it stays out of the main bundle.
import { mergeSettings, toApplicationRow } from './defaults.js'

let clientPromise
function client() {
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
    )
  }
  return clientPromise
}

function check({ data, error }) {
  if (error) throw new Error(error.message)
  return data
}

const safeName = (n) => n.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80)

export const supabaseAdapter = {
  mode: 'supabase',

  // ---- auth
  async signIn(email, password) {
    const sb = await client()
    const { data, error } = await sb.auth.signInWithPassword({ email, password })
    if (error) throw new Error('Wrong email or password.')
    const isAdmin = check(await sb.rpc('is_admin'))
    if (!isAdmin) {
      await sb.auth.signOut()
      throw new Error('This account is not an administrator.')
    }
    return { email: data.user.email }
  },
  async signOut() { (await client()).auth.signOut() },
  async getSession() {
    const sb = await client()
    const { data } = await sb.auth.getSession()
    if (!data.session) return null
    const isAdmin = check(await sb.rpc('is_admin'))
    return isAdmin ? { email: data.session.user.email } : null
  },

  // ---- public reads
  async getPublicNews() {
    const sb = await client()
    return check(await sb.from('news').select('*').eq('status', 'published')
      .lte('published_at', new Date().toISOString()).order('published_at', { ascending: false }))
  },
  async getNewsItem(id) {
    const sb = await client()
    return check(await sb.from('news').select('*').eq('id', id).eq('status', 'published').maybeSingle())
  },
  async getActiveAnnouncements() {
    const sb = await client()
    const today = new Date().toISOString().slice(0, 10)
    return check(await sb.from('announcements').select('*').eq('active', true)
      .or(`expires_at.is.null,expires_at.gte.${today}`).order('created_at', { ascending: false }))
  },
  async getSettings() {
    const sb = await client()
    const rows = check(await sb.from('site_settings').select('key,value'))
    const s = Object.fromEntries(rows.map(r => [r.key, r.value]))
    return mergeSettings(s)
  },
  async getPrograms() {
    const sb = await client()
    return check(await sb.from('programs').select('*').eq('active', true).order('sort_order', { ascending: true }))
  },
  async getGallery() {
    const sb = await client()
    return check(await sb.from('gallery').select('*').eq('active', true).order('created_at', { ascending: false }))
  },
  async getPublicEvents() {
    const sb = await client()
    const today = new Date().toISOString().slice(0, 10)
    return check(await sb.from('events').select('*').eq('published', true).gte('starts_on', today).order('starts_on', { ascending: true }))
  },

  // ---- public writes (anonymous visitors can insert, never read)
  async submitApplication(form, file) {
    const sb = await client()
    const row = toApplicationRow(form)
    if (file) {
      const path = `${crypto.randomUUID()}/${safeName(file.name)}`
      const up = await sb.storage.from('application-files').upload(path, file, { contentType: file.type })
      if (up.error) throw new Error(up.error.message)
      row.report_file_path = path
    }
    // No .select() here: visitors are not allowed to read applications back.
    const { error } = await sb.from('applications').insert(row)
    if (error) throw new Error(error.message)
  },
  async submitMessage({ name, email, message }) {
    const sb = await client()
    const { error } = await sb.from('messages').insert({ name: name.trim(), email: email.trim(), message: message.trim() })
    if (error) throw new Error(error.message)
  },

  // ---- admin
  async list(table) {
    const sb = await client()
    return check(await sb.from(table).select('*').order('created_at', { ascending: false }))
  },
  // Insert when there is no id, otherwise update only the fields given.
  async upsert(table, record) {
    const sb = await client()
    const { id, ...fields } = record
    const q = id ? sb.from(table).update(fields).eq('id', id) : sb.from(table).insert(fields)
    return check(await q.select().single())
  },
  async remove(table, id) {
    const sb = await client()
    // Remove the stored report file together with its application.
    if (table === 'applications') {
      const row = check(await sb.from('applications').select('report_file_path').eq('id', id).maybeSingle())
      if (row?.report_file_path) await sb.storage.from('application-files').remove([row.report_file_path])
    }
    check(await sb.from(table).delete().eq('id', id))
  },
  async saveSettings(settings) {
    const sb = await client()
    const rows = Object.entries(settings).map(([key, value]) => ({ key, value }))
    check(await sb.from('site_settings').upsert(rows))
  },
  async uploadNewsImage(file) {
    const sb = await client()
    const path = `${crypto.randomUUID()}-${safeName(file.name)}`
    const up = await sb.storage.from('news-images').upload(path, file, { contentType: file.type })
    if (up.error) throw new Error(up.error.message)
    return sb.storage.from('news-images').getPublicUrl(path).data.publicUrl
  },
  async getApplicationFileUrl(path) {
    if (!path) return null
    const sb = await client()
    const { data, error } = await sb.storage.from('application-files').createSignedUrl(path, 300)
    if (error) throw new Error(error.message)
    return data.signedUrl
  },
  async getCounts() {
    const sb = await client()
    const count = async (table, build) => {
      const { count: c, error } = await build(sb.from(table).select('id', { count: 'exact', head: true }))
      if (error) throw new Error(error.message)
      return c || 0
    }
    const [newApplications, newMessages, publishedNews, activeAnnouncements, totalApplications] = await Promise.all([
      count('applications', q => q.eq('status', 'new')),
      count('messages', q => q.eq('status', 'new')),
      count('news', q => q.eq('status', 'published')),
      count('announcements', q => q.eq('active', true)),
      count('applications', q => q)
    ])
    return { newApplications, newMessages, publishedNews, activeAnnouncements, totalApplications }
  }
}
