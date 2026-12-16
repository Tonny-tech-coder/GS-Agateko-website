<template>
  <div>
    <h1 class="text-2xl font-bold">Dashboard</h1>
    <p class="text-gray-600 dark:text-gray-400 mt-1">What needs your attention today.</p>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
      <router-link v-for="c in cards" :key="c.label" :to="c.to" class="adm-card p-4 hover:border-blue-800 dark:hover:border-sky-400 transition">
        <div class="text-3xl font-bold" :class="c.value > 0 && c.alert ? 'text-sky-500' : 'text-gray-900 dark:text-white'">{{ c.value }}</div>
        <div class="text-sm text-gray-600 dark:text-gray-400 mt-1">{{ c.label }}</div>
      </router-link>
    </div>

    <div class="grid lg:grid-cols-2 gap-6 mt-8">
      <section class="adm-card">
        <header class="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <h2 class="font-semibold">Latest applications</h2>
          <router-link to="/admin/applications" class="text-sm text-blue-800 dark:text-sky-400 hover:underline">See all</router-link>
        </header>
        <ul v-if="applications.length" class="divide-y divide-gray-100 dark:divide-gray-700">
          <li v-for="a in applications" :key="a.id">
            <router-link to="/admin/applications" class="flex items-center justify-between gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <div class="min-w-0">
                <div class="font-medium truncate">{{ a.first_name }} {{ a.last_name }}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400">{{ a.applying_class }} · {{ fmtDate(a.created_at) }}</div>
              </div>
              <StatusBadge :status="a.status" />
            </router-link>
          </li>
        </ul>
        <p v-else class="px-4 py-8 text-sm text-gray-500 dark:text-gray-400 text-center">No applications yet. They appear here when parents use the registration form.</p>
      </section>

      <section class="adm-card">
        <header class="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <h2 class="font-semibold">Latest messages</h2>
          <router-link to="/admin/messages" class="text-sm text-blue-800 dark:text-sky-400 hover:underline">See all</router-link>
        </header>
        <ul v-if="messages.length" class="divide-y divide-gray-100 dark:divide-gray-700">
          <li v-for="m in messages" :key="m.id">
            <router-link to="/admin/messages" class="flex items-center justify-between gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <div class="min-w-0">
                <div class="font-medium truncate">{{ m.name }}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ m.message }}</div>
              </div>
              <StatusBadge :status="m.status" />
            </router-link>
          </li>
        </ul>
        <p v-else class="px-4 py-8 text-sm text-gray-500 dark:text-gray-400 text-center">No messages yet.</p>
      </section>
    </div>

    <div class="flex flex-wrap gap-3 mt-8">
      <router-link to="/admin/news?new=1" class="adm-btn adm-btn-primary">Write news</router-link>
      <router-link to="/admin/announcements?new=1" class="adm-btn adm-btn-ghost">Post an announcement</router-link>
      <router-link to="/admin/events" class="adm-btn adm-btn-ghost">Add an event</router-link>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { api } from '../services/api.js'
import { counts, refreshCounts, toast } from '../services/session.js'
import StatusBadge from './StatusBadge.vue'
import { fmtDate } from './ui.js'

const applications = ref([])
const messages = ref([])
const cards = computed(() => [
  { label: 'New applications', value: counts.newApplications, to: '/admin/applications', alert: true },
  { label: 'Unread messages', value: counts.newMessages, to: '/admin/messages', alert: true },
  { label: 'Published news', value: counts.publishedNews, to: '/admin/news' },
  { label: 'Live announcements', value: counts.activeAnnouncements, to: '/admin/announcements' }
])

onMounted(async () => {
  try {
    await refreshCounts()
    applications.value = (await api.list('applications')).slice(0, 5)
    messages.value = (await api.list('messages')).slice(0, 5)
  } catch (e) { toast(e.message, 'error') }
})
</script>
