<template>
  <div class="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-900 via-blue-800 to-sky-500 dark:from-gray-900 dark:to-blue-950">
    <div class="w-full max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8">
      <div class="flex items-center gap-3 mb-6">
        <img src="/images/logo.webp" alt="" class="w-11 h-11 rounded-full object-cover" />
        <div>
          <h1 class="text-xl font-bold text-gray-900 dark:text-white">Admin sign in</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400">GS Agateko website</p>
        </div>
      </div>

      <div v-if="backendMode === 'unconfigured'" class="text-sm bg-amber-50 dark:bg-amber-900/30 text-amber-900 dark:text-amber-100 rounded-lg p-3">
        The admin area is not connected to a database yet. Follow SETUP-ADMIN.md to connect Supabase.
      </div>

      <form v-else @submit.prevent="submit" class="space-y-4">
        <div v-if="backendMode === 'supabase'">
          <label for="a-email" class="adm-label">Email</label>
          <input id="a-email" v-model="email" type="email" autocomplete="username" required class="adm-input" />
        </div>
        <div>
          <label for="a-pass" class="adm-label">Password</label>
          <input id="a-pass" v-model="password" type="password" autocomplete="current-password" required class="adm-input" />
        </div>
        <p v-if="error" role="alert" class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
        <button type="submit" :disabled="busy" class="adm-btn adm-btn-primary w-full">{{ busy ? 'Signing in…' : 'Sign in' }}</button>
        <p v-if="backendMode === 'demo'" class="text-xs text-gray-500 dark:text-gray-400">
          Demo mode: the default password is <code class="font-mono">agateko-demo</code> unless you changed it in <code class="font-mono">.env</code>.
        </p>
      </form>

      <router-link to="/" class="block mt-6 text-center text-sm text-blue-800 dark:text-sky-400 hover:underline">Back to website</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { backendMode } from '../services/api.js'
import { login } from '../services/session.js'

const route = useRoute()
const router = useRouter()
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  busy.value = true
  error.value = ''
  try {
    await login(email.value, password.value)
    const next = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/admin') ? route.query.redirect : '/admin'
    router.replace(next)
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}
</script>
