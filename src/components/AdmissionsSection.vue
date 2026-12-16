<template>
  <section id="admissions" class="pt-32 pb-20 bg-white dark:bg-gray-900 min-h-[70vh] transition-colors duration-300">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-12">
        <h1 class="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">{{ $t('admissions.title') }}</h1>
        <div class="w-24 h-1 bg-gradient-to-r from-blue-800 to-sky-400 mx-auto mt-4"></div>
        <p class="mt-4 text-gray-600 dark:text-gray-400">{{ $t('admissions.subtitle') }}</p>
      </div>

      <p v-if="pick(a.intro, locale)" class="text-lg text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line text-center">{{ pick(a.intro, locale) }}</p>

      <p v-if="pick(a.deadline, locale)" class="mt-6 mx-auto w-fit rounded-full bg-sky-100 dark:bg-sky-900/40 text-blue-900 dark:text-sky-200 px-5 py-2 text-sm font-semibold">
        {{ $t('admissions.deadline') }}: {{ pick(a.deadline, locale) }}
      </p>

      <div class="mt-8 text-center">
        <button type="button" @click="openRegistration()" class="bg-blue-800 hover:bg-blue-900 dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-gray-900 text-white px-8 py-3 rounded-lg font-semibold shadow-lg transition focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-400">
          {{ $t('admissions.register') }}
        </button>
      </div>

      <section v-if="a.steps.length" class="mt-14" aria-labelledby="adm-steps">
        <h2 id="adm-steps" class="text-2xl font-bold text-gray-900 dark:text-white mb-6">{{ $t('admissions.stepsTitle') }}</h2>
        <ol class="space-y-4">
          <li v-for="(s, i) in a.steps" :key="i" class="flex gap-4 bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 sm:p-5">
            <span class="shrink-0 w-9 h-9 rounded-full bg-blue-800 dark:bg-sky-500 text-white dark:text-gray-900 font-bold flex items-center justify-center" aria-hidden="true">{{ i + 1 }}</span>
            <div>
              <h3 class="font-semibold text-gray-900 dark:text-white">{{ pick(s.title, locale) }}</h3>
              <p v-if="pick(s.text, locale)" class="mt-1 text-gray-600 dark:text-gray-300 whitespace-pre-line">{{ pick(s.text, locale) }}</p>
            </div>
          </li>
        </ol>
      </section>

      <section v-if="a.documents.length" class="mt-14" aria-labelledby="adm-docs">
        <h2 id="adm-docs" class="text-2xl font-bold text-gray-900 dark:text-white mb-4">{{ $t('admissions.docsTitle') }}</h2>
        <ul class="space-y-2">
          <li v-for="(d, i) in a.documents" :key="i" class="flex items-start gap-3 text-gray-700 dark:text-gray-300">
            <svg class="w-5 h-5 mt-0.5 text-sky-500 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" /></svg>
            <span>{{ pick(d, locale) }}</span>
          </li>
        </ul>
      </section>

      <section v-if="a.fees.length" class="mt-14" aria-labelledby="adm-fees">
        <h2 id="adm-fees" class="text-2xl font-bold text-gray-900 dark:text-white mb-4">{{ $t('admissions.feesTitle') }}</h2>
        <div class="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700">
          <table class="w-full text-left">
            <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
              <tr v-for="(f, i) in a.fees" :key="i" class="bg-white dark:bg-gray-800">
                <th scope="row" class="px-4 py-3 font-medium text-gray-900 dark:text-white">
                  {{ pick(f.item, locale) }}
                  <span v-if="pick(f.note, locale)" class="block text-sm font-normal text-gray-500 dark:text-gray-400">{{ pick(f.note, locale) }}</span>
                </th>
                <td class="px-4 py-3 text-right font-semibold text-blue-800 dark:text-sky-400 whitespace-nowrap">{{ f.amount }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <p v-if="pick(a.note, locale)" class="mt-10 text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line">{{ pick(a.note, locale) }}</p>

      <p class="mt-12 text-center text-gray-600 dark:text-gray-400">
        {{ $t('admissions.questions') }}
        <router-link to="/contact" class="font-semibold text-blue-800 dark:text-sky-400 hover:underline">{{ $t('admissions.contactUs') }}</router-link>
      </p>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { pick } from '../services/defaults.js'
import { openRegistration } from '../services/registration.js'
import { useSettings } from '../services/useSettings.js'

const { locale } = useI18n()
const settings = useSettings()
const a = computed(() => settings.value.admissions)
</script>
