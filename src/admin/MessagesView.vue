<template>
  <div>
    <h1 class="text-2xl font-bold">Messages</h1>
    <p class="text-gray-600 dark:text-gray-400 mt-1">Questions sent through the contact form.</p>

    <div class="flex flex-wrap gap-3 mt-6">
      <select v-model="statusFilter" aria-label="Filter by status" class="adm-input !w-auto">
        <option value="">All messages</option>
        <option v-for="s in MESSAGE_STATUSES" :key="s" :value="s">{{ s.charAt(0).toUpperCase() + s.slice(1) }}</option>
      </select>
    </div>

    <div class="mt-4 space-y-3">
      <p v-if="loading" class="text-gray-500">Loading…</p>
      <p v-else-if="!filtered.length" class="adm-card p-8 text-center text-gray-500 dark:text-gray-400">{{ rows.length ? 'No messages match this filter.' : 'No messages yet. They appear here when someone uses the contact form.' }}</p>

      <article v-for="m in filtered" :key="m.id" class="adm-card p-4" :class="m.status === 'new' ? 'border-l-4 !border-l-sky-500' : ''">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 class="font-semibold">{{ m.name }}</h2>
            <a :href="'mailto:' + m.email" class="text-sm text-blue-800 dark:text-sky-400 hover:underline">{{ m.email }}</a>
          </div>
          <div class="text-right">
            <StatusBadge :status="m.status" />
            <div class="text-xs text-gray-500 mt-1">{{ fmtDateTime(m.created_at) }}</div>
          </div>
        </div>
        <p class="mt-3 text-sm whitespace-pre-line break-words">{{ m.message }}</p>
        <div class="mt-4 flex flex-wrap gap-2">
          <a :href="replyHref(m)" class="adm-btn adm-btn-primary" @click="setStatus(m, 'replied')">Reply by email</a>
          <button v-if="m.status !== 'read' && m.status !== 'replied'" class="adm-btn adm-btn-ghost" @click="setStatus(m, 'read')">Mark as read</button>
          <button v-else-if="m.status === 'read'" class="adm-btn adm-btn-ghost" @click="setStatus(m, 'new')">Mark as unread</button>
          <button class="adm-btn adm-btn-ghost ml-auto text-red-700 dark:text-red-400" @click="toDelete = m">Delete</button>
        </div>
      </article>
    </div>

    <ConfirmDialog :open="!!toDelete" title="Delete this message?" message="This cannot be undone." @cancel="toDelete = null" @confirm="remove" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { api } from '../services/api.js'
import { MESSAGE_STATUSES } from '../services/defaults.js'
import { refreshCounts, toast } from '../services/session.js'
import StatusBadge from './StatusBadge.vue'
import ConfirmDialog from './ConfirmDialog.vue'
import { fmtDateTime } from './ui.js'

const rows = ref([])
const loading = ref(true)
const statusFilter = ref('')
const toDelete = ref(null)
const filtered = computed(() => rows.value.filter(m => !statusFilter.value || m.status === statusFilter.value))
const replyHref = (m) => `mailto:${m.email}?subject=${encodeURIComponent('Re: your message to GS Agateko')}`

async function setStatus(m, status) {
  try {
    const updated = await api.upsert('messages', { id: m.id, status })
    const i = rows.value.findIndex(r => r.id === m.id)
    if (i >= 0) rows.value[i] = updated
    refreshCounts()
  } catch (e) { toast(e.message, 'error') }
}
async function remove() {
  const m = toDelete.value
  toDelete.value = null
  try {
    await api.remove('messages', m.id)
    rows.value = rows.value.filter(r => r.id !== m.id)
    refreshCounts()
    toast('Message deleted')
  } catch (e) { toast(e.message, 'error') }
}
onMounted(async () => {
  try { rows.value = await api.list('messages') } catch (e) { toast(e.message, 'error') } finally { loading.value = false }
})
</script>
