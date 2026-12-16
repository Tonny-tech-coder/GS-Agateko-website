<template>
  <section id="events" class="py-20 bg-gray-50 dark:bg-gray-900 scroll-mt-16 min-h-[70vh] transition-colors duration-300">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-12 pt-8">
        <h1 class="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">{{ $t('events.title') }}</h1>
        <div class="w-24 h-1 bg-gradient-to-r from-blue-800 to-sky-400 mx-auto mt-4"></div>
        <p class="mt-4 text-gray-600 dark:text-gray-400">{{ $t('events.subtitle') }}</p>
      </div>

      <p v-if="!loading && !events.length" class="text-center text-gray-500 dark:text-gray-400">{{ $t('events.empty') }}</p>

      <ol v-else class="space-y-4">
        <li v-for="e in events" :key="e.id" class="flex gap-4 sm:gap-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-4 sm:p-6">
          <div class="shrink-0 w-16 sm:w-20 text-center rounded-xl bg-blue-800 dark:bg-sky-500 text-white dark:text-gray-900 py-2 self-start" aria-hidden="true">
            <div class="text-2xl sm:text-3xl font-bold leading-none">{{ part(e.starts_on, { day: 'numeric' }) }}</div>
            <div class="text-xs sm:text-sm uppercase tracking-wide mt-1">{{ part(e.starts_on, { month: 'short' }) }}</div>
          </div>
          <div class="min-w-0">
            <h2 class="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">{{ pick(e.title, locale) }}</h2>
            <p class="mt-1 text-sm text-blue-700 dark:text-sky-400 font-medium">
              <time :datetime="e.starts_on">{{ full(e.starts_on) }}</time><span v-if="e.time_text"> · {{ e.time_text }}</span><span v-if="e.location"> · {{ e.location }}</span>
            </p>
            <p v-if="pick(e.description, locale)" class="mt-2 text-gray-600 dark:text-gray-300 whitespace-pre-line">{{ pick(e.description, locale) }}</p>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../services/api.js'
import { pick } from '../services/defaults.js'

const { locale } = useI18n()
const events = ref([])
const loading = ref(true)
const LOC = { en: 'en-GB', fr: 'fr-FR', rw: 'rw-RW' }
// Dates are plain calendar days, so read them as local midnight to avoid timezone shifts.
const asDate = (d) => new Date(d + 'T00:00:00')
const fmt = (d, opts) => { try { return asDate(d).toLocaleDateString(LOC[locale.value] || 'en-GB', opts) } catch { return asDate(d).toLocaleDateString('en-GB', opts) } }
const part = (d, opts) => fmt(d, opts)
const full = (d) => fmt(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

onMounted(async () => {
  try { events.value = await api.getPublicEvents() } catch { events.value = [] } finally { loading.value = false }
})
</script>
