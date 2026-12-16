<template>
  <section id="programs" class="pt-32 pb-20 bg-white dark:bg-gray-900 scroll-mt-16 transition-colors duration-300">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-12">
        <h2 class="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">{{ $t('programs.title') }}</h2>
        <div class="w-24 h-1 bg-gradient-to-r from-blue-800 to-sky-400 mx-auto mt-4"></div>
        <p class="mt-4 text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">{{ $t('programs.subtitle') }}</p>
      </div>

      <p v-if="!loading && !programs.length" class="text-center text-gray-500 dark:text-gray-400">{{ $t('programs.empty') }}</p>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
        <article v-for="p in programs" :key="p.id" class="group bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-lg transition-shadow duration-300 overflow-hidden flex flex-col">
          <div class="relative overflow-hidden">
            <img :src="p.image_url || '/images/hero.webp'" :alt="pick(p.title, locale)" loading="lazy" class="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
            <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-sm text-blue-600">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" :d="PROGRAM_ICONS[p.icon] || PROGRAM_ICONS.book" />
              </svg>
            </div>
          </div>

          <div class="p-5 flex flex-col flex-1">
            <h3 class="mt-2 text-lg font-semibold text-gray-900 dark:text-white">{{ pick(p.title, locale) }}</h3>
            <p class="mt-2 text-sm text-gray-600 dark:text-gray-300 flex-1">{{ pick(p.summary, locale) }}</p>

            <template v-if="pick(p.details, locale)">
              <div v-show="open[p.id]" class="mt-3 text-sm text-gray-600 dark:text-gray-300 border-t border-gray-100 dark:border-gray-700 pt-3 whitespace-pre-line">{{ pick(p.details, locale) }}</div>
              <button type="button" @click="open[p.id] = !open[p.id]" :aria-expanded="!!open[p.id]"
                class="mt-4 inline-flex items-center self-start text-sm font-medium text-blue-600 dark:text-sky-400 hover:text-blue-800 dark:hover:text-sky-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded">
                {{ open[p.id] ? $t('programs.showLess') : $t('programs.readMore') }}
                <svg class="ml-1 w-4 h-4 transition-transform duration-300" :class="{ 'rotate-90': open[p.id] }" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" /></svg>
              </button>
            </template>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../services/api.js'
import { pick, PROGRAM_ICONS } from '../services/defaults.js'

const { locale } = useI18n()
const programs = ref([])
const loading = ref(true)
const open = reactive({})
onMounted(async () => {
  try { programs.value = await api.getPrograms() } catch { programs.value = [] } finally { loading.value = false }
})
</script>
