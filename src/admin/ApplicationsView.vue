<template>
  <div>
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold">Applications</h1>
        <p class="text-gray-600 dark:text-gray-400 mt-1">Student registrations sent through the website.</p>
      </div>
      <button class="adm-btn adm-btn-ghost" :disabled="!filtered.length" @click="exportCsv">Export to spreadsheet</button>
    </div>

    <div class="flex flex-wrap gap-3 mt-6">
      <input v-model="q" type="search" placeholder="Search by student, guardian or phone" aria-label="Search applications" class="adm-input !w-full sm:!w-80" />
      <select v-model="statusFilter" aria-label="Filter by status" class="adm-input !w-auto">
        <option value="">All statuses</option>
        <option v-for="s in APPLICATION_STATUSES" :key="s" :value="s">{{ cap(s) }}</option>
      </select>
    </div>

    <div class="adm-card mt-4 overflow-hidden">
      <p v-if="loading" class="p-8 text-center text-gray-500">Loading…</p>
      <p v-else-if="!rows.length" class="p-8 text-center text-gray-500 dark:text-gray-400">No applications yet. When a parent submits the registration form, it appears here.</p>
      <p v-else-if="!filtered.length" class="p-8 text-center text-gray-500 dark:text-gray-400">No applications match your search.</p>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="text-left text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/40">
            <tr><th class="px-4 py-3 font-medium">Student</th><th class="px-4 py-3 font-medium">Class</th><th class="px-4 py-3 font-medium hidden md:table-cell">Guardian</th><th class="px-4 py-3 font-medium hidden sm:table-cell">Received</th><th class="px-4 py-3 font-medium">Status</th></tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
            <tr v-for="a in filtered" :key="a.id" class="hover:bg-gray-50 dark:hover:bg-gray-700/40 cursor-pointer" tabindex="0" @click="open(a)" @keydown.enter="open(a)">
              <td class="px-4 py-3 font-medium" :class="a.status === 'new' ? 'text-gray-900 dark:text-white' : ''">{{ a.first_name }} {{ a.last_name }}</td>
              <td class="px-4 py-3">{{ a.applying_class }}</td>
              <td class="px-4 py-3 hidden md:table-cell">{{ a.guardian_name }}<div class="text-xs text-gray-500">{{ a.guardian_phone }}</div></td>
              <td class="px-4 py-3 hidden sm:table-cell whitespace-nowrap">{{ fmtDate(a.created_at) }}</td>
              <td class="px-4 py-3"><StatusBadge :status="a.status" /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Detail panel -->
    <div v-if="current" class="fixed inset-0 z-[110] flex justify-end bg-black/50" @click.self="close" @keydown.esc="close">
      <aside role="dialog" aria-modal="true" aria-label="Application details" class="w-full max-w-lg h-full overflow-y-auto bg-white dark:bg-gray-800 shadow-2xl p-6">
        <div class="flex items-start justify-between gap-4">
          <div>
            <h2 class="text-xl font-bold">{{ current.first_name }} {{ current.last_name }}</h2>
            <p class="text-sm text-gray-500 dark:text-gray-400">Received {{ fmtDateTime(current.created_at) }}</p>
          </div>
          <button class="adm-btn adm-btn-ghost !px-3" aria-label="Close details" @click="close">✕</button>
        </div>

        <div class="mt-5">
          <label for="app-status" class="adm-label">Decision</label>
          <select id="app-status" :value="current.status" class="adm-input" @change="setStatus($event.target.value)">
            <option v-for="s in APPLICATION_STATUSES" :key="s" :value="s">{{ cap(s) }}</option>
          </select>
        </div>

        <dl class="mt-6 space-y-5 text-sm">
          <div v-for="g in groups" :key="g.title">
            <h3 class="font-semibold text-blue-800 dark:text-sky-400 border-b border-gray-200 dark:border-gray-700 pb-1 mb-2">{{ g.title }}</h3>
            <div v-for="f in g.fields" :key="f[0]" class="grid grid-cols-3 gap-2 py-1">
              <dt class="text-gray-500 dark:text-gray-400">{{ f[0] }}</dt>
              <dd class="col-span-2 break-words whitespace-pre-line">{{ f[1] || '—' }}</dd>
            </div>
          </div>
        </dl>

        <div class="mt-4 text-sm">
          <h3 class="font-semibold text-blue-800 dark:text-sky-400 border-b border-gray-200 dark:border-gray-700 pb-1 mb-2">Uploaded report</h3>
          <p v-if="!current.report_file_path" class="text-gray-500">No file uploaded.</p>
          <p v-else-if="current.report_file_path.startsWith('demo-only:')" class="text-gray-500">{{ current.report_file_path.slice(10) }} (files are not stored in demo mode)</p>
          <button v-else class="adm-btn adm-btn-ghost" :disabled="fileBusy" @click="openFile">{{ fileBusy ? 'Opening…' : 'Open report file' }}</button>
        </div>

        <div class="mt-6">
          <label for="app-notes" class="adm-label">Private notes (only admins see these)</label>
          <textarea id="app-notes" v-model="notes" rows="3" class="adm-input"></textarea>
          <button class="adm-btn adm-btn-primary mt-2" :disabled="notes === (current.admin_notes || '')" @click="saveNotes">Save notes</button>
        </div>

        <div class="mt-8 pt-4 border-t border-gray-200 dark:border-gray-700 flex flex-wrap gap-3">
          <a v-if="current.guardian_email" :href="mailto" class="adm-btn adm-btn-ghost">Email guardian</a>
          <a :href="'tel:' + current.guardian_phone" class="adm-btn adm-btn-ghost">Call guardian</a>
          <button class="adm-btn adm-btn-danger ml-auto" @click="confirmDelete = true">Delete</button>
        </div>
      </aside>
    </div>

    <ConfirmDialog :open="confirmDelete" title="Delete this application?" message="The application and its uploaded file are removed permanently. This cannot be undone."
      @cancel="confirmDelete = false" @confirm="remove" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { api } from '../services/api.js'
import { APPLICATION_STATUSES } from '../services/defaults.js'
import { refreshCounts, toast } from '../services/session.js'
import StatusBadge from './StatusBadge.vue'
import ConfirmDialog from './ConfirmDialog.vue'
import { downloadCsv, fmtDate, fmtDateTime } from './ui.js'

const rows = ref([])
const loading = ref(true)
const q = ref('')
const statusFilter = ref('')
const current = ref(null)
const notes = ref('')
const confirmDelete = ref(false)
const fileBusy = ref(false)
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

const filtered = computed(() => {
  const needle = q.value.trim().toLowerCase()
  return rows.value.filter(a =>
    (!statusFilter.value || a.status === statusFilter.value) &&
    (!needle || [a.first_name, a.last_name, a.guardian_name, a.guardian_phone, a.applying_class].join(' ').toLowerCase().includes(needle)))
})

const groups = computed(() => {
  const a = current.value
  return [
    { title: 'Student', fields: [['Date of birth', a.dob], ['Gender', a.gender], ['Applying for', a.applying_class]] },
    { title: 'Parent or guardian', fields: [['Name', a.guardian_name], ['Relationship', a.guardian_relation], ['Phone', a.guardian_phone], ['Email', a.guardian_email]] },
    { title: 'Academic and health', fields: [['Previous school', a.previous_school], ['Report type', a.report_type], ['Health / special needs', a.health_reasons]] }
  ]
})
const mailto = computed(() => `mailto:${current.value.guardian_email}?subject=${encodeURIComponent('Your application to GS Agateko')}`)

async function load() {
  try { rows.value = await api.list('applications') } catch (e) { toast(e.message, 'error') } finally { loading.value = false }
}
async function open(a) {
  current.value = a
  notes.value = a.admin_notes || ''
  if (a.status === 'new') await setStatus('reviewing', true)
}
function close() { current.value = null }

async function patch(changes, msg) {
  try {
    const updated = await api.upsert('applications', { id: current.value.id, ...changes })
    const i = rows.value.findIndex(r => r.id === updated.id)
    if (i >= 0) rows.value[i] = updated
    current.value = updated
    refreshCounts()
    if (msg) toast(msg)
  } catch (e) { toast(e.message, 'error') }
}
const setStatus = (s, quiet) => patch({ status: s }, quiet ? null : `Marked as ${s}`)
const saveNotes = () => patch({ admin_notes: notes.value }, 'Notes saved')

async function openFile() {
  fileBusy.value = true
  try {
    const url = await api.getApplicationFileUrl(current.value.report_file_path)
    if (url) window.open(url, '_blank', 'noopener')
  } catch (e) { toast(e.message, 'error') } finally { fileBusy.value = false }
}
async function remove() {
  confirmDelete.value = false
  try {
    await api.remove('applications', current.value.id)
    rows.value = rows.value.filter(r => r.id !== current.value.id)
    current.value = null
    refreshCounts()
    toast('Application deleted')
  } catch (e) { toast(e.message, 'error') }
}
function exportCsv() {
  downloadCsv(`applications-${new Date().toISOString().slice(0, 10)}.csv`, filtered.value.map(a => ({
    Received: a.created_at, Status: a.status, 'First name': a.first_name, 'Last name': a.last_name, 'Date of birth': a.dob, Gender: a.gender,
    Class: a.applying_class, Guardian: a.guardian_name, Relationship: a.guardian_relation, Phone: a.guardian_phone, Email: a.guardian_email,
    'Previous school': a.previous_school, 'Report type': a.report_type, Health: a.health_reasons, Notes: a.admin_notes
  })))
}
onMounted(load)
</script>
