<template>
  <div>
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold">News</h1>
        <p class="text-gray-600 dark:text-gray-400 mt-1">Stories shown on the home page. Drafts stay hidden until you publish.</p>
      </div>
      <button v-if="!editing" class="adm-btn adm-btn-primary" @click="startNew">Write news</button>
    </div>

    <!-- Editor -->
    <form v-if="editing" class="adm-card mt-6 p-5 space-y-5" @submit.prevent="save">
      <h2 class="text-lg font-semibold">{{ form.id ? 'Edit news' : 'New news' }}</h2>
      <LangTabs v-model="form.title" label="Title" required />
      <LangTabs v-model="form.summary" label="Short summary (shown on the card)" required multiline :rows="2" />
      <LangTabs v-model="form.body" label="Full story" multiline :rows="8" />

      <div class="grid sm:grid-cols-2 gap-5">
        <div>
          <label class="adm-label" for="n-date">Date shown</label>
          <input id="n-date" v-model="form.date" type="date" required class="adm-input" />
        </div>
        <div>
          <label class="adm-label" for="n-status">Visibility</label>
          <select id="n-status" v-model="form.status" class="adm-input">
            <option value="draft">Draft (hidden)</option>
            <option value="published">Published (visible on the site)</option>
          </select>
        </div>
      </div>

      <div>
        <label class="adm-label" for="n-img">Photo</label>
        <div class="flex items-start gap-4">
          <img v-if="form.image_url" :src="form.image_url" alt="" class="w-32 h-20 object-cover rounded-lg border border-gray-200 dark:border-gray-700" />
          <div class="space-y-2">
            <input id="n-img" type="file" accept="image/png,image/jpeg,image/webp" class="text-sm" @change="onImage" />
            <p class="text-xs text-gray-500 dark:text-gray-400">JPG, PNG or WebP, up to 5 MB. Wide photos work best. {{ uploading ? 'Uploading…' : '' }}</p>
            <button v-if="form.image_url" type="button" class="text-sm text-red-700 dark:text-red-400 hover:underline" @click="form.image_url = ''">Remove photo</button>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap gap-3 pt-2">
        <button type="submit" class="adm-btn adm-btn-primary" :disabled="saving || uploading">{{ saving ? 'Saving…' : (form.status === 'published' ? 'Save and publish' : 'Save draft') }}</button>
        <button type="button" class="adm-btn adm-btn-ghost" @click="cancel">Cancel</button>
      </div>
    </form>

    <!-- List -->
    <div v-else class="adm-card mt-6 overflow-hidden">
      <p v-if="loading" class="p-8 text-center text-gray-500">Loading…</p>
      <p v-else-if="!rows.length" class="p-8 text-center text-gray-500 dark:text-gray-400">No news yet. Write the first story to show it on the home page.</p>
      <ul v-else class="divide-y divide-gray-100 dark:divide-gray-700">
        <li v-for="n in rows" :key="n.id" class="flex items-center gap-4 p-4">
          <img v-if="n.image_url" :src="n.image_url" alt="" class="w-20 h-14 object-cover rounded-lg shrink-0" />
          <div v-else class="w-20 h-14 rounded-lg bg-gray-100 dark:bg-gray-700 shrink-0"></div>
          <div class="min-w-0 flex-1">
            <div class="font-medium truncate">{{ n.title?.en }}</div>
            <div class="text-xs text-gray-500 dark:text-gray-400">{{ fmtDate(n.published_at) }}</div>
          </div>
          <StatusBadge :status="n.status" />
          <div class="flex gap-2">
            <button class="adm-btn adm-btn-ghost" @click="edit(n)">Edit</button>
            <button class="adm-btn adm-btn-ghost !text-red-700 dark:!text-red-400" :aria-label="'Delete ' + n.title?.en" @click="toDelete = n">Delete</button>
          </div>
        </li>
      </ul>
    </div>

    <ConfirmDialog :open="!!toDelete" title="Delete this story?" message="It disappears from the website immediately. This cannot be undone." @cancel="toDelete = null" @confirm="remove" />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../services/api.js'
import { MAX_FILE_BYTES } from '../services/defaults.js'
import { refreshCounts, toast } from '../services/session.js'
import LangTabs from './LangTabs.vue'
import StatusBadge from './StatusBadge.vue'
import ConfirmDialog from './ConfirmDialog.vue'
import { fmtDate } from './ui.js'

const route = useRoute()
const router = useRouter()
const rows = ref([])
const loading = ref(true)
const editing = ref(false)
const saving = ref(false)
const uploading = ref(false)
const toDelete = ref(null)
const today = () => new Date().toISOString().slice(0, 10)
const blank = () => ({ id: null, title: {}, summary: {}, body: {}, image_url: '', status: 'published', date: today() })
const form = ref(blank())

function startNew() { form.value = blank(); editing.value = true }
function edit(n) { form.value = { ...n, title: { ...n.title }, summary: { ...n.summary }, body: { ...n.body }, date: (n.published_at || '').slice(0, 10) || today() }; editing.value = true }
function cancel() { editing.value = false; if (route.query.new) router.replace({ query: {} }) }

async function onImage(e) {
  const file = e.target.files[0]
  e.target.value = ''
  if (!file) return
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return toast('Choose a JPG, PNG or WebP image.', 'error')
  if (file.size > MAX_FILE_BYTES) return toast('That photo is over 5 MB. Choose a smaller one.', 'error')
  uploading.value = true
  try { form.value.image_url = await api.uploadNewsImage(file) } catch (err) { toast(err.message, 'error') } finally { uploading.value = false }
}

const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v && v.trim()).map(([k, v]) => [k, v.trim()]))

async function save() {
  saving.value = true
  try {
    const f = form.value
    // Keep the time of day when editing; new items use "now" so they appear immediately.
    const published_at = f.id && f.published_at?.startsWith(f.date) ? f.published_at
      : f.date === today() ? new Date().toISOString() : new Date(f.date + 'T08:00:00').toISOString()
    const record = {
      title: clean(f.title), summary: clean(f.summary), body: clean(f.body),
      image_url: f.image_url || null, status: f.status, published_at, updated_at: new Date().toISOString()
    }
    if (f.id) record.id = f.id
    const saved = await api.upsert('news', record)
    const i = rows.value.findIndex(r => r.id === saved.id)
    if (i >= 0) rows.value[i] = saved; else rows.value.unshift(saved)
    rows.value.sort((a, b) => b.published_at.localeCompare(a.published_at))
    toast(f.status === 'published' ? 'Published' : 'Draft saved')
    refreshCounts()
    cancel()
  } catch (e) { toast(e.message, 'error') } finally { saving.value = false }
}

async function remove() {
  const n = toDelete.value
  toDelete.value = null
  try {
    await api.remove('news', n.id)
    rows.value = rows.value.filter(r => r.id !== n.id)
    refreshCounts()
    toast('Story deleted')
  } catch (e) { toast(e.message, 'error') }
}

onMounted(async () => {
  try { rows.value = await api.list('news'); rows.value.sort((a, b) => b.published_at.localeCompare(a.published_at)) } catch (e) { toast(e.message, 'error') } finally { loading.value = false }
  if (route.query.new) startNew()
})
</script>
