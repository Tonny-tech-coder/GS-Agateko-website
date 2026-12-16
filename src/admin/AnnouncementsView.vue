<template>
  <div>
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold">Announcements</h1>
        <p class="text-gray-600 dark:text-gray-400 mt-1">Short notices shown to every visitor at the bottom of the screen, such as closures, deadlines or events.</p>
      </div>
      <button v-if="!editing" class="adm-btn adm-btn-primary" @click="startNew">Post an announcement</button>
    </div>

    <form v-if="editing" class="adm-card mt-6 p-5 space-y-5" @submit.prevent="save">
      <h2 class="text-lg font-semibold">{{ form.id ? 'Edit announcement' : 'New announcement' }}</h2>
      <LangTabs v-model="form.message" label="Message" required multiline :rows="3" />
      <div class="grid sm:grid-cols-3 gap-5">
        <div>
          <label class="adm-label" for="a-level">Type</label>
          <select id="a-level" v-model="form.level" class="adm-input">
            <option value="info">Information</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
        <div>
          <label class="adm-label" for="a-exp">Hide after (optional)</label>
          <input id="a-exp" v-model="form.expires_at" type="date" class="adm-input" />
        </div>
        <div class="flex items-end">
          <label class="flex items-center gap-2 text-sm font-medium pb-2"><input v-model="form.active" type="checkbox" class="w-4 h-4" /> Show on the website</label>
        </div>
      </div>
      <div class="flex gap-3">
        <button type="submit" class="adm-btn adm-btn-primary" :disabled="saving">{{ saving ? 'Saving…' : 'Save announcement' }}</button>
        <button type="button" class="adm-btn adm-btn-ghost" @click="cancel">Cancel</button>
      </div>
    </form>

    <div v-else class="adm-card mt-6 overflow-hidden">
      <p v-if="loading" class="p-8 text-center text-gray-500">Loading…</p>
      <p v-else-if="!rows.length" class="p-8 text-center text-gray-500 dark:text-gray-400">No announcements yet. Post one to show a notice on every page.</p>
      <ul v-else class="divide-y divide-gray-100 dark:divide-gray-700">
        <li v-for="a in rows" :key="a.id" class="flex flex-wrap items-center gap-3 p-4">
          <div class="min-w-0 flex-1">
            <div class="font-medium line-clamp-2">{{ a.message?.en }}</div>
            <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">Posted {{ fmtDate(a.created_at) }}<span v-if="a.expires_at"> · hides after {{ fmtDate(a.expires_at) }}</span></div>
          </div>
          <StatusBadge :status="a.level" />
          <StatusBadge :status="isLive(a) ? 'active' : 'off'" :label="isLive(a) ? 'Live' : (a.active ? 'Expired' : 'Hidden')" />
          <div class="flex gap-2">
            <button class="adm-btn adm-btn-ghost" @click="toggle(a)">{{ a.active ? 'Hide' : 'Show' }}</button>
            <button class="adm-btn adm-btn-ghost" @click="edit(a)">Edit</button>
            <button class="adm-btn adm-btn-ghost !text-red-700 dark:!text-red-400" @click="toDelete = a">Delete</button>
          </div>
        </li>
      </ul>
    </div>

    <ConfirmDialog :open="!!toDelete" title="Delete this announcement?" message="It disappears from the website immediately." @cancel="toDelete = null" @confirm="remove" />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../services/api.js'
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
const toDelete = ref(null)
const blank = () => ({ id: null, message: {}, level: 'info', active: true, expires_at: '' })
const form = ref(blank())
const todayStr = () => new Date().toISOString().slice(0, 10)
const isLive = (a) => a.active && (!a.expires_at || a.expires_at >= todayStr())

function startNew() { form.value = blank(); editing.value = true }
function edit(a) { form.value = { ...a, message: { ...a.message }, expires_at: a.expires_at || '' }; editing.value = true }
function cancel() { editing.value = false; if (route.query.new) router.replace({ query: {} }) }

async function save() {
  saving.value = true
  try {
    const f = form.value
    const message = Object.fromEntries(Object.entries(f.message).filter(([, v]) => v && v.trim()).map(([k, v]) => [k, v.trim()]))
    const record = { message, level: f.level, active: f.active, expires_at: f.expires_at || null }
    if (f.id) record.id = f.id
    const saved = await api.upsert('announcements', record)
    const i = rows.value.findIndex(r => r.id === saved.id)
    if (i >= 0) rows.value[i] = saved; else rows.value.unshift(saved)
    toast('Announcement saved')
    refreshCounts()
    cancel()
  } catch (e) { toast(e.message, 'error') } finally { saving.value = false }
}
async function toggle(a) {
  try {
    const saved = await api.upsert('announcements', { id: a.id, active: !a.active })
    rows.value[rows.value.findIndex(r => r.id === a.id)] = saved
    refreshCounts()
    toast(saved.active ? 'Now showing on the website' : 'Hidden from the website')
  } catch (e) { toast(e.message, 'error') }
}
async function remove() {
  const a = toDelete.value
  toDelete.value = null
  try {
    await api.remove('announcements', a.id)
    rows.value = rows.value.filter(r => r.id !== a.id)
    refreshCounts()
    toast('Announcement deleted')
  } catch (e) { toast(e.message, 'error') }
}
onMounted(async () => {
  try { rows.value = await api.list('announcements') } catch (e) { toast(e.message, 'error') } finally { loading.value = false }
  if (route.query.new) startNew()
})
</script>
