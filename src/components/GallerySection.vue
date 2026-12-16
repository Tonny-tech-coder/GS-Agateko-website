<template>
  <section id="gallery" class="pt-32 pb-20 bg-white dark:bg-gray-900 min-h-[70vh] transition-colors duration-300">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-10">
        <h1 class="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">{{ $t('gallery.title') }}</h1>
        <div class="w-24 h-1 bg-gradient-to-r from-blue-800 to-sky-400 mx-auto mt-4"></div>
        <p class="mt-4 text-gray-600 dark:text-gray-400">{{ $t('gallery.subtitle') }}</p>
      </div>

      <div v-if="albums.length" class="flex flex-wrap justify-center gap-2 mb-8" role="group" aria-label="Albums">
        <button v-for="a in ['', ...albums]" :key="a" type="button" :aria-pressed="album === a" @click="album = a"
          class="px-4 py-1.5 rounded-full text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          :class="album === a ? 'bg-blue-800 text-white dark:bg-sky-500 dark:text-gray-900' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700'">
          {{ a || $t('gallery.all') }}
        </button>
      </div>

      <p v-if="!loading && !shown.length" class="text-center text-gray-500 dark:text-gray-400">{{ $t('gallery.empty') }}</p>

      <ul v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        <li v-for="(g, i) in shown" :key="g.id">
          <button type="button" @click="openAt(i, $event)" :aria-label="$t('gallery.open') + (caption(g) ? ': ' + caption(g) : '')"
            class="group block w-full aspect-square overflow-hidden rounded-xl bg-gray-200 dark:bg-gray-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-600">
            <img :src="g.image_url" :alt="caption(g)" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          </button>
        </li>
      </ul>
    </div>

    <!-- Photo viewer -->
    <div v-if="current" class="fixed inset-0 z-[110] bg-black/90 flex flex-col" role="dialog" aria-modal="true" :aria-label="$t('gallery.title')" @click.self="close">
      <div class="flex justify-end p-3">
        <button ref="closeBtn" type="button" :aria-label="$t('gallery.close')" @click="close"
          class="p-2 rounded-lg text-white hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
      <div class="flex-1 min-h-0 flex items-center justify-center gap-2 sm:gap-4 px-2 sm:px-6" @click.self="close">
        <button type="button" :aria-label="$t('gallery.prev')" :disabled="index === 0" @click="step(-1)"
          class="p-2 sm:p-3 rounded-full text-white bg-white/10 hover:bg-white/25 disabled:opacity-30 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <img :src="current.image_url" :alt="caption(current)" class="max-h-full max-w-full min-w-0 object-contain rounded-lg" />
        <button type="button" :aria-label="$t('gallery.next')" :disabled="index === shown.length - 1" @click="step(1)"
          class="p-2 sm:p-3 rounded-full text-white bg-white/10 hover:bg-white/25 disabled:opacity-30 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
      <p class="text-center text-white/90 text-sm sm:text-base px-4 py-4 min-h-[3.5rem]">{{ caption(current) }} <span class="text-white/50 ml-2">{{ index + 1 }} / {{ shown.length }}</span></p>
    </div>
  </section>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../services/api.js'
import { pick } from '../services/defaults.js'

const { locale } = useI18n()
const photos = ref([])
const loading = ref(true)
const album = ref('')
const index = ref(-1)
const closeBtn = ref(null)
let opener = null

const caption = (g) => pick(g.caption, locale.value)
const albums = computed(() => [...new Set(photos.value.map(p => p.album).filter(Boolean))])
const shown = computed(() => photos.value.filter(p => !album.value || p.album === album.value))
const current = computed(() => index.value >= 0 ? shown.value[index.value] : null)

async function openAt(i, e) {
  opener = e?.currentTarget || null
  index.value = i
  document.body.style.overflow = 'hidden'
  await nextTick()
  closeBtn.value?.focus()
}
function close() {
  index.value = -1
  document.body.style.overflow = ''
  opener?.focus() // return focus to the photo that was opened
}
const step = (d) => { const n = index.value + d; if (n >= 0 && n < shown.value.length) index.value = n }
function onKey(e) {
  if (index.value < 0) return
  if (e.key === 'Escape') close()
  else if (e.key === 'ArrowLeft') step(-1)
  else if (e.key === 'ArrowRight') step(1)
}

onMounted(async () => {
  window.addEventListener('keydown', onKey)
  try { photos.value = await api.getGallery() } catch { photos.value = [] } finally { loading.value = false }
})
onUnmounted(() => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' })
</script>
