<template>
  <section id="history" class="py-16 bg-white dark:bg-gray-900 transition-colors duration-300 overflow-hidden scroll-mt-24">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

        <div>
          <h2 class="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-6">{{ $t('history.title') }}</h2>
          <p class="text-lg text-gray-600 dark:text-gray-400 mb-8 leading-relaxed whitespace-pre-line">{{ pick(settings.history.intro, locale) }}</p>

          <div class="space-y-6 border-l-2 border-blue-500 dark:border-sky-400 pl-6 ml-2">
            <div v-for="(item, i) in settings.history.timeline" :key="i" class="relative">
              <div class="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-blue-500 dark:bg-sky-400 border-4 border-white dark:border-gray-900"></div>
              <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
                <span v-if="item.year" class="text-blue-600 dark:text-sky-400 mr-2">{{ item.year }}</span>{{ pick(item.title, locale) }}
              </h3>
              <p class="text-gray-600 dark:text-gray-400 mt-1">{{ pick(item.text, locale) }}</p>
            </div>
          </div>
        </div>

        <div class="relative">
          <div class="absolute inset-0 bg-blue-100 dark:bg-sky-900/30 rounded-3xl transform translate-x-4 translate-y-4 -z-10"></div>
          <img :src="settings.history.image_url || '/images/hero.webp'" alt="GS Agateko" class="rounded-3xl shadow-xl w-full object-cover h-[400px] lg:h-[500px]" loading="lazy" />
        </div>
      </div>

      <!-- Current school leader: only shown once the admin has entered a name -->
      <div v-if="leader.name" class="mt-16 rounded-3xl bg-gradient-to-br from-blue-800 to-sky-500 dark:from-blue-900 dark:to-blue-700 text-white p-6 sm:p-10">
        <h2 class="text-sm font-semibold uppercase tracking-wider text-sky-100 mb-6">{{ $t('history.leaderTitle') }}</h2>
        <div class="flex flex-col sm:flex-row gap-6 sm:gap-10 items-center sm:items-start">
          <img v-if="leader.photo_url" :src="leader.photo_url" :alt="leader.name" class="w-36 h-36 sm:w-44 sm:h-44 rounded-full object-cover border-4 border-white/70 shadow-lg shrink-0" loading="lazy" />
          <div v-else class="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-white/20 border-4 border-white/50 flex items-center justify-center text-5xl font-bold shrink-0" aria-hidden="true">{{ initials }}</div>
          <div class="text-center sm:text-left">
            <p class="text-2xl sm:text-3xl font-bold">{{ leader.name }}</p>
            <p class="mt-1 text-sky-100 font-medium">
              {{ pick(leader.title, locale) }}<span v-if="leader.since"> · {{ $t('history.since') }} {{ leader.since }}</span>
            </p>
            <blockquote v-if="pick(leader.message, locale)" class="mt-5 text-blue-50 leading-relaxed whitespace-pre-line border-l-4 border-sky-200/60 pl-4 text-left">{{ pick(leader.message, locale) }}</blockquote>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { pick } from '../services/defaults.js'
import { useSettings } from '../services/useSettings.js'

const { locale } = useI18n()
const settings = useSettings()
const leader = computed(() => settings.value.leader)
const initials = computed(() => leader.value.name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join(''))
</script>
