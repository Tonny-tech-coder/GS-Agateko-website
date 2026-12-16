<template>
  <article class="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900 min-h-[70vh] transition-colors duration-300">
    <div class="max-w-3xl mx-auto">
      <router-link to="/" class="text-sm text-blue-800 dark:text-sky-400 hover:underline">{{ $t('news.back') }}</router-link>

      <p v-if="loading" class="mt-8 text-gray-500">…</p>
      <p v-else-if="!item" class="mt-8 text-gray-600 dark:text-gray-300">{{ $t('news.notFound') }}</p>

      <template v-else>
        <time :datetime="item.published_at" class="block mt-6 text-sm text-blue-600 dark:text-sky-400">{{ formatDate(item.published_at) }}</time>
        <h1 class="mt-2 text-3xl md:text-4xl font-bold text-gray-900 dark:text-white leading-tight">{{ pick(item.title, locale) }}</h1>
        <img v-if="item.image_url" :src="item.image_url" :alt="pick(item.title, locale)" class="mt-8 w-full max-h-[28rem] object-cover rounded-2xl" />
        <p class="mt-8 text-lg text-gray-700 dark:text-gray-300 font-medium">{{ pick(item.summary, locale) }}</p>
        <div class="mt-4 text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">{{ pick(item.body, locale) }}</div>
      </template>
    </div>
  </article>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { api } from '../services/api.js'
import { pick } from '../services/defaults.js'
import { formatDate } from '../services/format.js'

const route = useRoute()
const { locale } = useI18n()
const item = ref(null)
const loading = ref(true)
onMounted(async () => {
  try { item.value = await api.getNewsItem(route.params.id) } catch { item.value = null } finally { loading.value = false }
})
</script>
