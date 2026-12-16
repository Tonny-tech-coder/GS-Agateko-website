<template>
  <div>
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold">Events</h1>
        <p class="text-gray-600 dark:text-gray-400 mt-1">The school calendar shown on the Events page. Past events are hidden from visitors automatically.</p>
      </div>
      <button v-if="!editing" class="adm-btn adm-btn-primary" @click="startNew">Add an event</button>
    </div>

    <form v-if="editing" class="adm-card mt-6 p-5 space-y-5" @submit.prevent="save">
      <h2 class="text-lg font-semibold">{{ form.id ? 'Edit event' : 'New event' }}</h2>
      <LangTabs v-model="form.title" label="Event name" required />
      <LangTabs v-model="form.description" label="Details (optional)" multiline :rows="3" />
      <div class="grid sm:grid-cols-3 gap-5">
        <div><label class="adm-label" for="e-date">Date *</label><input id="e-date" v-model="form.starts_on" type="date" required class="adm-input" /></div>
        <div><label class="adm-label" for="e-time">Time (optional)</label><input id="e-time" v-model="form.time_text" type="text" maxlength="60" placeholder="e.g. 08:00 – 12:00" class="adm-input" /></div>
        <div><label class="adm-label" for="e-loc">Place (optional)</label><input id="e-loc" v-model="form.location" type="text" maxlength="150" placeholder="e.g. School playground" class="adm-input" /></div>
      </div>
      <label class="flex items-center gap-2 text-sm font-medium"><input v-model="form.published" type="checkbox" class="w-4 h-4" /> Show on the website</label>
      <div class="flex gap-3">
        <button type="submit" class="adm-btn adm-btn-primary" :disabled="saving">{{ saving ? 'Saving…' : 'Save event' }}</button>
        <button type="button" class="adm-btn adm-btn-ghost" @click="cancel">Cancel</button>
      </div>
    </form>

    <div v-else class="adm-card mt-6 overflow-hidden">
      <p v-if="loading" class="p-8 text-center text-gray-500">Loading…</p>
      <p v-else-if="!rows.length" class="p-8 text-center text-gray-500 dark:text-gray-400">No events yet. Add exam dates, holidays, meetings or sports days.</p>
      <ul v-else class="divide-y divide-gray-100 dark:divide-gray-700">
        <li v-for="e in rows" :key="e.id" class="flex flex-wrap items-center gap-3 p-4" :class="isPast(e) ? 'opacity-60' : ''">
          <div class="w-14 shrink-0 text-center rounded-lg bg-gray-100 dark:bg-gray-700 py-1">
            <div class="text-lg font-bold leading-none">{{ new Date(e.starts_on + 'T00:00:00').getDate() }}</div>
            <div class="text-xs uppercase text-gray-500 dark:text-gray-400">{{ new Date(e.starts_on + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short' }) }}</div>
          </div>
          <div class="min-w-0 flex-1">
            <div class="font-medium truncate">{{ e.title?.en }}</div>
            <div class="text-xs text-gray-500 dark:text-gray-400">{{ fmtDate(e.starts_on + 'T00:00:00') }}<span v-if="e.time_text"> · {{ e.time_text }}</span><span v-if="e.location"> · {{ e.location }}</span></div>
          </div>
          <StatusBadge v-if="isPast(e)" status="off" label="Past" />
          <StatusBadge v-else :status="e.published ? 'active' : 'off'" :label="e.published ? 'Visible' : 'Hidden'" />
          <div class="flex gap-2">
            <button class="adm-btn adm-btn-ghost" @click="edit(e)">Edit</button>
            <button class="adm-btn adm-btn-ghost !text-red-700 dark:!text-red-400" @click="toDelete = e">Delete</button>
          </div>
        </li>
      </ul>
    </div>

    <ConfirmDialog :open="!!toDelete" title="Delete this event?" message="It disappears from the website immediately." @cancel="toDelete = null" @confirm="remove" />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { api } from '../services/api.js'
import { toast } from '../services/session.js'
import LangTabs from './LangTabs.vue'
import StatusBadge from './StatusBadge.vue'
import ConfirmDialog from './ConfirmDialog.vue'
import { fmtDate } from './ui.js'

const rows = ref([])
const loading = ref(true)
const editing = ref(false)
const saving = ref(false)
const toDelete = ref(null)
const todayStr = () => new Date().toISOString().slice(0, 10)
const isPast = (e) => e.starts_on < todayStr()
const blank = () => ({ id: null, title: {}, description: {}, starts_on: '', time_text: '', location: '', published: true })
const form = ref(blank())
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v && v.trim()).map(([k, v]) => [k, v.trim()]))
// Upcoming first (soonest at the top), then past events.
const sortRows = () => rows.value.sort((a, b) => (isPast(a) - isPast(b)) || (isPast(a) ? b.starts_on.localeCompare(a.starts_on) : a.starts_on.localeCompare(b.starts_on)))

function startNew() { form.value = blank(); editing.value = true }
function edit(e) { form.value = { ...e, title: { ...e.title }, description: { ...e.description }, time_text: e.time_text || '', location: e.location || '' }; editing.value = true }
function cancel() { editing.value = false }

async function save() {
  saving.value = true
  try {
    const f = form.value
    const record = { title: clean(f.title), description: clean(f.description), starts_on: f.starts_on, time_text: f.time_text.trim() || null, location: f.location.trim() || null, published: f.published }
    if (f.id) record.id = f.id
    const saved = await api.upsert('events', record)
    const i = rows.value.findIndex(r => r.id === saved.id)
    if (i >= 0) rows.value[i] = saved; else rows.value.push(saved)
    sortRows()
    toast('Event saved')
    cancel()
  } catch (e) { toast(e.message, 'error') } finally { saving.value = false }
}
async function remove() {
  const e = toDelete.value
  toDelete.value = null
  try { await api.remove('events', e.id); rows.value = rows.value.filter(r => r.id !== e.id); toast('Event deleted') } catch (err) { toast(err.message, 'error') }
}
onMounted(async () => {
  try { rows.value = await api.list('events'); sortRows() } catch (e) { toast(e.message, 'error') } finally { loading.value = false }
})
</script>
