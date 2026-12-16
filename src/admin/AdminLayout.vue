<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 md:flex">
    <!-- Sidebar (desktop) / top bar (mobile) -->
    <aside class="md:w-60 md:min-h-screen md:sticky md:top-0 md:self-start md:h-screen bg-white dark:bg-gray-800 border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-700 flex md:flex-col">
      <div class="hidden md:flex items-center gap-3 px-5 h-16 border-b border-gray-200 dark:border-gray-700">
        <img src="/images/logo.webp" alt="" class="w-9 h-9 rounded-full object-cover" />
        <div class="leading-tight">
          <div class="font-bold text-blue-800 dark:text-sky-400">GS Agateko</div>
          <div class="text-xs text-gray-500 dark:text-gray-400">Admin</div>
        </div>
      </div>

      <nav aria-label="Admin sections" class="flex md:flex-col gap-1 p-2 md:p-3 overflow-x-auto flex-1">
        <router-link v-for="item in items" :key="item.to" :to="item.to"
          class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap hover:bg-gray-100 dark:hover:bg-gray-700 transition"
          :class="isActive(item) ? 'bg-blue-50 text-blue-800 dark:bg-sky-900/30 dark:text-sky-300' : 'text-gray-700 dark:text-gray-300'"
          :aria-current="isActive(item) ? 'page' : undefined" active-class="" exact-active-class="">
          <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" :d="item.icon" /></svg>
          <span>{{ item.label }}</span>
          <span v-if="item.badge && counts[item.badge] > 0" class="ml-auto min-w-[1.25rem] text-center text-xs font-bold px-1.5 py-0.5 rounded-full bg-sky-500 text-white">{{ counts[item.badge] }}</span>
        </router-link>
      </nav>

      <div class="hidden md:block p-3 border-t border-gray-200 dark:border-gray-700 space-y-1">
        <div class="px-3 pb-2 text-xs text-gray-500 dark:text-gray-400 truncate">Signed in as {{ session?.email }}</div>
        <router-link to="/" class="adm-btn adm-btn-ghost w-full">View website</router-link>
        <button class="adm-btn adm-btn-ghost w-full" @click="signOut">Sign out</button>
      </div>
      <div class="md:hidden flex items-center gap-1 p-2 border-l border-gray-200 dark:border-gray-700">
        <router-link to="/" class="adm-btn adm-btn-ghost !px-3">Site</router-link>
        <button class="adm-btn adm-btn-ghost !px-3" @click="signOut">Sign out</button>
      </div>
    </aside>

    <main class="flex-1 min-w-0">
      <div v-if="backendMode === 'demo'" class="bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-100 text-sm px-4 py-2">
        <strong>Demo mode.</strong> Everything you see is saved only in this browser. Applications and messages sent from other devices will not appear here. Connect Supabase to go live (see SETUP-ADMIN.md).
      </div>
      <div class="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
        <router-view />
      </div>
    </main>

    <!-- Toasts -->
    <div class="fixed bottom-4 right-4 z-[130] space-y-2" aria-live="polite">
      <div v-for="t in toasts" :key="t.id" class="px-4 py-3 rounded-lg shadow-lg text-sm font-medium max-w-sm"
        :class="t.kind === 'error' ? 'bg-red-600 text-white' : 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'">{{ t.text }}</div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { backendMode } from '../services/api.js'
import { session, logout, toasts, counts, refreshCounts } from '../services/session.js'

const router = useRouter()
const route = useRoute()
const isActive = (item) => item.exact ? route.path === item.to : route.path.startsWith(item.to)
const items = [
  { to: '/admin', label: 'Dashboard', exact: true, icon: 'M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10' },
  { to: '/admin/applications', label: 'Applications', badge: 'newApplications', icon: 'M9 12h6m-6 4h6M7 4h10a2 2 0 012 2v14l-4-2-3 2-3-2-4 2V6a2 2 0 012-2z' },
  { to: '/admin/messages', label: 'Messages', badge: 'newMessages', icon: 'M3 8l9 6 9-6M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
  { to: '/admin/news', label: 'News', icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h11l5 5v9a2 2 0 01-2 2zM7 9h6M7 13h10M7 17h10' },
  { to: '/admin/admissions', label: 'Admissions', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
  { to: '/admin/gallery', label: 'Gallery', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { to: '/admin/events', label: 'Events', icon: 'M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z' },
  { to: '/admin/programs', label: 'Programs', icon: 'M12 14l9-5-9-5-9 5 9 5zM12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z' },
  { to: '/admin/school-story', label: 'School story', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
  { to: '/admin/announcements', label: 'Announcements', icon: 'M11 5L6 9H3v6h3l5 4V5zm5 2a7 7 0 010 10' },
  { to: '/admin/settings', label: 'Site settings', icon: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3h0a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5h0a1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8v0a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z' }
]

async function signOut() {
  await logout()
  router.push('/admin/login')
}
onMounted(refreshCounts)
</script>
