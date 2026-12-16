<template>
  <div>
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold">Gallery</h1>
        <p class="text-gray-600 dark:text-gray-400 mt-1">Photos shown on the Gallery page. Newest photos appear first.</p>
      </div>
      <label class="adm-btn adm-btn-primary cursor-pointer" :class="{ 'opacity-60 pointer-events-none': uploading }">
        {{ uploading ? `Uploading ${done} of ${total}…` : 'Add photos' }}
        <input type="file" accept="image/png,image/jpeg,image/webp" multiple class="sr-only" :disabled="uploading" @change="onPick" />
      </label>
    </div>
    <p class="text-xs text-gray-500 dark:text-gray-400 mt-2">You can choose many photos at once. JPG, PNG or WebP, up to 5 MB each. Add captions afterwards with Edit.</p>

    <!-- Edit panel -->
    <form v-if="editing" class="adm-card mt-6 p-5 space-y-5" @submit.prevent="save">
      <h2 class="text-lg font-semibold">Edit photo</h2>
      <img :src="form.image_url" alt="" class="max-h-56 rounded-lg object-contain" />
      <LangTabs v-model="form.caption" label="Caption (optional)" />
      <div>
        <label class="adm-label" for="g-album">Album (optional)</label>
        <input id="g-album" v-model="form.album" type="text" maxlength="60" list="album-list" placeholder="e.g. Sports Day 2026" class="adm-input" />
        <datalist id="album-list"><option v-for="a in albums" :key="a" :value="a" /></datalist>
        <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Photos with the same album name can be filtered together on the website.</p>
      </div>
      <label class="flex items-center gap-2 text-sm font-medium"><input v-model="form.active" type="checkbox" class="w-4 h-4" /> Show on the website</label>
      <div class="flex gap-3">
        <button type="submit" class="adm-btn adm-btn-primary" :disabled="saving">{{ saving ? 'Saving…' : 'Save photo' }}</button>
        <button type="button" class="adm-btn adm-btn-ghost" @click="editing = false">Cancel</button>
      </div>
    </form>

    <div v-else class="mt-6">
      <p v-if="loading" class="text-gray-500">Loading…</p>
      <p v-else-if="!rows.length" class="adm-card p-8 text-center text-gray-500 dark:text-gray-400">No photos yet. Click “Add photos” to upload the first ones.</p>
      <ul v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        <li v-for="g in rows" :key="g.id" class="adm-card overflow-hidden flex flex-col">
          <img :src="g.image_url" :alt="g.caption?.en || ''" loading="lazy" class="w-full aspect-square object-cover" :class="g.active ? '' : 'opacity-40'" />
          <div class="p-3 flex-1 flex flex-col gap-2">
            <div class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ g.caption?.en || 'No caption' }}<span v-if="g.album"> · {{ g.album }}</span></div>
            <StatusBadge v-if="!g.active" status="off" label="Hidden" />
            <div class="flex gap-1 mt-auto">
              <button class="adm-btn adm-btn-ghost !px-3 !py-1 flex-1" @click="edit(g)">Edit</button>
              <button class="adm-btn adm-btn-ghost !px-3 !py-1 !text-red-700 dark:!text-red-400" :aria-label="'Delete photo ' + (g.caption?.en || '')" @click="toDelete = g">Delete</button>
            </div>
          </div>
        </li>
      </ul>
    </div>

    <ConfirmDialog :open="!!toDelete" title="Delete this photo?" message="It disappears from the website immediately. This cannot be undone." @cancel="toDelete = null" @confirm="remove" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { api } from '../services/api.js'
import { MAX_FILE_BYTES } from '../services/defaults.js'
import { toast } from '../services/session.js'
import LangTabs from './LangTabs.vue'
import StatusBadge from './StatusBadge.vue'
import ConfirmDialog from './ConfirmDialog.vue'

const rows = ref([])
const loading = ref(true)
const editing = ref(false)
const saving = ref(false)
const uploading = ref(false)
const done = ref(0)
const total = ref(0)
const toDelete = ref(null)
const form = ref({})
const albums = computed(() => [...new Set(rows.value.map(r => r.album).filter(Boolean))])
const clean = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v && v.trim()).map(([k, v]) => [k, v.trim()]))

async function onPick(e) {
  const files = [...e.target.files]
  e.target.value = ''
  if (!files.length) return
  uploading.value = true; done.value = 0; total.value = files.length
  const problems = []
  for (const file of files) {
    try {
      if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) throw new Error('not a JPG, PNG or WebP image')
      if (file.size > MAX_FILE_BYTES) throw new Error('over 5 MB')
      const url = await api.uploadNewsImage(file)
      const saved = await api.upsert('gallery', { image_url: url, caption: {}, album: null, active: true })
      rows.value.unshift(saved)
    } catch (err) { problems.push(`${file.name}: ${err.message}`) }
    done.value++
  }
  uploading.value = false
  const ok = files.length - problems.length
  if (ok) toast(ok === 1 ? 'Photo added' : `${ok} photos added`)
  if (problems.length) toast(`Could not add ${problems.length}: ${problems[0]}`, 'error')
}

function edit(g) { form.value = { ...g, caption: { ...g.caption }, album: g.album || '' }; editing.value = true }
async function save() {
  saving.value = true
  try {
    const f = form.value
    const saved = await api.upsert('gallery', { id: f.id, caption: clean(f.caption), album: f.album.trim() || null, active: f.active })
    rows.value[rows.value.findIndex(r => r.id === saved.id)] = saved
    toast('Photo saved')
    editing.value = false
  } catch (e) { toast(e.message, 'error') } finally { saving.value = false }
}
async function remove() {
  const g = toDelete.value
  toDelete.value = null
  try { await api.remove('gallery', g.id); rows.value = rows.value.filter(r => r.id !== g.id); toast('Photo deleted') } catch (e) { toast(e.message, 'error') }
}
onMounted(async () => {
  try { rows.value = await api.list('gallery') } catch (e) { toast(e.message, 'error') } finally { loading.value = false }
})
</script>
