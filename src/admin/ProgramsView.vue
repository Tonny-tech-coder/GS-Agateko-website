<template>
  <div>
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold">Programs</h1>
        <p class="text-gray-600 dark:text-gray-400 mt-1">The programs shown on the Programs page. Use the arrows to change their order.</p>
      </div>
      <button v-if="!editing" class="adm-btn adm-btn-primary" @click="startNew">Add a program</button>
    </div>

    <form v-if="editing" class="adm-card mt-6 p-5 space-y-5" @submit.prevent="save">
      <h2 class="text-lg font-semibold">{{ form.id ? 'Edit program' : 'New program' }}</h2>
      <LangTabs v-model="form.title" label="Name" required />
      <LangTabs v-model="form.summary" label="Short description (shown on the card)" required multiline :rows="2" />
      <LangTabs v-model="form.details" label="More details (shown when “Read more” is clicked)" multiline :rows="5" />

      <div>
        <span class="adm-label">Icon</span>
        <div class="flex flex-wrap gap-2" role="radiogroup" aria-label="Icon">
          <button v-for="(path, key) in PROGRAM_ICONS" :key="key" type="button" role="radio" :aria-checked="form.icon === key" :title="ICON_LABELS[key]"
            class="p-2 rounded-lg border-2 transition" :class="form.icon === key ? 'border-blue-800 dark:border-sky-400 bg-blue-50 dark:bg-sky-900/30' : 'border-gray-200 dark:border-gray-600'"
            @click="form.icon = key">
            <svg class="w-6 h-6 text-blue-800 dark:text-sky-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" :d="path" /></svg>
            <span class="sr-only">{{ ICON_LABELS[key] }}</span>
          </button>
        </div>
      </div>

      <ImageField v-model="form.image_url" label="Photo (optional)" @busy="uploading = $event" />
      <label class="flex items-center gap-2 text-sm font-medium"><input v-model="form.active" type="checkbox" class="w-4 h-4" /> Show on the website</label>

      <div class="flex gap-3">
        <button type="submit" class="adm-btn adm-btn-primary" :disabled="saving || uploading">{{ saving ? 'Saving…' : 'Save program' }}</button>
        <button type="button" class="adm-btn adm-btn-ghost" @click="cancel">Cancel</button>
      </div>
    </form>

    <div v-else class="adm-card mt-6 overflow-hidden">
      <p v-if="loading" class="p-8 text-center text-gray-500">Loading…</p>
      <p v-else-if="!rows.length" class="p-8 text-center text-gray-500 dark:text-gray-400">No programs yet. Add the first one.</p>
      <ul v-else class="divide-y divide-gray-100 dark:divide-gray-700">
        <li v-for="(p, i) in rows" :key="p.id" class="flex flex-wrap items-center gap-3 p-4">
          <div class="flex flex-col">
            <button class="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30" :disabled="i === 0" :aria-label="'Move ' + p.title?.en + ' up'" @click="move(i, -1)">▲</button>
            <button class="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30" :disabled="i === rows.length - 1" :aria-label="'Move ' + p.title?.en + ' down'" @click="move(i, 1)">▼</button>
          </div>
          <svg class="w-6 h-6 text-blue-800 dark:text-sky-400 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" :d="PROGRAM_ICONS[p.icon] || PROGRAM_ICONS.book" /></svg>
          <div class="min-w-0 flex-1">
            <div class="font-medium truncate">{{ p.title?.en }}</div>
            <div class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ p.summary?.en }}</div>
          </div>
          <StatusBadge :status="p.active ? 'active' : 'off'" :label="p.active ? 'Visible' : 'Hidden'" />
          <div class="flex gap-2">
            <button class="adm-btn adm-btn-ghost" @click="toggle(p)">{{ p.active ? 'Hide' : 'Show' }}</button>
            <button class="adm-btn adm-btn-ghost" @click="edit(p)">Edit</button>
            <button class="adm-btn adm-btn-ghost !text-red-700 dark:!text-red-400" @click="toDelete = p">Delete</button>
          </div>
        </li>
      </ul>
    </div>

    <ConfirmDialog :open="!!toDelete" title="Delete this program?" message="It disappears from the website immediately. This cannot be undone." @cancel="toDelete = null" @confirm="remove" />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { api } from '../services/api.js'
import { ICON_LABELS, PROGRAM_ICONS } from '../services/defaults.js'
import { toast } from '../services/session.js'
import ImageField from './ImageField.vue'
import LangTabs from './LangTabs.vue'
import StatusBadge from './StatusBadge.vue'
import ConfirmDialog from './ConfirmDialog.vue'

const rows = ref([])
const loading = ref(true)
const editing = ref(false)
const saving = ref(false)
const uploading = ref(false)
const toDelete = ref(null)
const blank = () => ({ id: null, title: {}, summary: {}, details: {}, icon: 'book', image_url: '', active: true })
const form = ref(blank())
const sortRows = () => rows.value.sort((a, b) => a.sort_order - b.sort_order)
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v && v.trim()).map(([k, v]) => [k, v.trim()]))

function startNew() { form.value = blank(); editing.value = true }
function edit(p) { form.value = { ...p, title: { ...p.title }, summary: { ...p.summary }, details: { ...p.details }, image_url: p.image_url || '' }; editing.value = true }
function cancel() { editing.value = false }

async function save() {
  saving.value = true
  try {
    const f = form.value
    const record = { title: clean(f.title), summary: clean(f.summary), details: clean(f.details), icon: f.icon, image_url: f.image_url || null, active: f.active }
    if (f.id) record.id = f.id
    else record.sort_order = rows.value.reduce((m, r) => Math.max(m, r.sort_order), 0) + 1 // new programs go last
    const saved = await api.upsert('programs', record)
    const i = rows.value.findIndex(r => r.id === saved.id)
    if (i >= 0) rows.value[i] = saved; else rows.value.push(saved)
    sortRows()
    toast('Program saved')
    cancel()
  } catch (e) { toast(e.message, 'error') } finally { saving.value = false }
}

async function move(i, dir) {
  const a = rows.value[i], b = rows.value[i + dir]
  if (!a || !b) return
  // Give every row its position in the list, so ties can never leave the order unclear.
  const order = rows.value.map(r => r.id)
  ;[order[i], order[i + dir]] = [order[i + dir], order[i]]
  try {
    for (const [pos, id] of order.entries()) {
      const row = rows.value.find(r => r.id === id)
      if (row.sort_order !== pos + 1) {
        const saved = await api.upsert('programs', { id, sort_order: pos + 1 })
        rows.value[rows.value.findIndex(r => r.id === id)] = saved
      }
    }
    sortRows()
  } catch (e) { toast(e.message, 'error') }
}

async function toggle(p) {
  try {
    const saved = await api.upsert('programs', { id: p.id, active: !p.active })
    rows.value[rows.value.findIndex(r => r.id === p.id)] = saved
    toast(saved.active ? 'Now showing on the website' : 'Hidden from the website')
  } catch (e) { toast(e.message, 'error') }
}
async function remove() {
  const p = toDelete.value
  toDelete.value = null
  try {
    await api.remove('programs', p.id)
    rows.value = rows.value.filter(r => r.id !== p.id)
    toast('Program deleted')
  } catch (e) { toast(e.message, 'error') }
}
onMounted(async () => {
  try { rows.value = await api.list('programs'); sortRows() } catch (e) { toast(e.message, 'error') } finally { loading.value = false }
})
</script>
