<template>
  <section class="bg-gray-50 dark:bg-gray-900 py-16 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
    <div class="mx-auto max-w-7xl">
      <div class="text-center mb-12">
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">{{ $t('news.title') }}</h2>
        <p class="mt-3 text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">{{ $t('news.subtitle') }}</p>
      </div>

      <p v-if="!loading && !items.length" class="text-center text-gray-500 dark:text-gray-400">{{ $t('news.empty') }}</p>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        <article v-for="n in items" :key="n.id" class="group bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-lg transition-shadow duration-300 overflow-hidden flex flex-col">
          <router-link :to="`/news/${n.id}`" class="flex flex-col flex-1">
            <div class="h-48 overflow-hidden bg-gray-200 dark:bg-gray-700">
              <img v-if="n.image_url" :src="n.image_url" :alt="pick(n.title, locale)" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>
            <div class="p-5 flex flex-col flex-1">
              <time :datetime="n.published_at" class="text-xs font-medium text-blue-600 dark:text-sky-400">{{ formatDate(n.published_at) }}</time>
              <h3 class="mt-2 text-lg font-semibold text-gray-900 dark:text-white">{{ pick(n.title, locale) }}</h3>
              <p class="mt-2 text-sm text-gray-600 dark:text-gray-300 flex-1">{{ pick(n.summary, locale) }}</p>
            </div>
          </router-link>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../services/api.js'
import { pick } from '../services/defaults.js'
import { formatDate } from '../services/format.js'

const { locale } = useI18n()
const items = ref([])
const loading = ref(true)
onMounted(async () => {
  try { items.value = (await api.getPublicNews()).slice(0, 6) } catch { items.value = [] } finally { loading.value = false }
})
</script>
