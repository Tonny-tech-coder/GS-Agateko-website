import { i18n } from '../i18n.js'
const LOCALES = { en: 'en-GB', fr: 'fr-FR', rw: 'rw-RW' }
export function formatDate(iso) {
  if (!iso) return ''
  const loc = LOCALES[i18n.global.locale.value] || 'en-GB'
  try { return new Date(iso).toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' }) }
  catch { return new Date(iso).toLocaleDateString('en-GB') }
}
