<template>
  <div v-if="visible.length" class="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-40 space-y-2" aria-live="polite">
    <div v-for="a in visible" :key="a.id" role="status"
      class="flex items-start gap-3 rounded-xl shadow-lg px-4 py-3 text-sm text-white"
      :class="a.level === 'urgent' ? 'bg-red-700' : 'bg-blue-800 dark:bg-blue-900 border border-sky-400/40'">
      <p class="flex-1 whitespace-pre-line">{{ pick(a.message, locale) }}</p>
      <button class="shrink-0 -mr-1 p-1 rounded hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white" :aria-label="$t('news.dismiss')" @click="dismiss(a.id)">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../services/api.js'
import { pick } from '../services/defaults.js'

const { locale } = useI18n()
const items = ref([])
const dismissed = ref(new Set())

try { dismissed.value = new Set(JSON.parse(sessionStorage.getItem('dismissed-announcements') || '[]')) } catch { /* ignore */ }

const visible = computed(() => items.value.filter(a => !dismissed.value.has(a.id)))
function dismiss(id) {
  dismissed.value = new Set(dismissed.value).add(id)
  try { sessionStorage.setItem('dismissed-announcements', JSON.stringify([...dismissed.value])) } catch { /* ignore */ }
}
onMounted(async () => {
  try { items.value = (await api.getActiveAnnouncements()).slice(0, 3) } catch { items.value = [] }
})
</script>
