import { createI18n } from 'vue-i18n'
import en from './locales/en.js'
import fr from './locales/fr.js'
import rw from './locales/rw.js'

export const i18n = createI18n({
  legacy: false,
  locale: localStorage.getItem('locale') || 'en',
  fallbackLocale: 'en',
  messages: { en, fr, rw }
})
