<template>
  <div>
    <h1 class="text-2xl font-bold">Site settings</h1>
    <p class="text-gray-600 dark:text-gray-400 mt-1">Contact details and figures shown across the website.</p>

    <p v-if="loading" class="mt-6 text-gray-500">Loading…</p>
    <form v-else class="mt-6 space-y-6 max-w-2xl" @submit.prevent="save">
      <section class="adm-card p-5 space-y-4">
        <h2 class="font-semibold">Contact details</h2>
        <div><label class="adm-label" for="s-email">Email</label><input id="s-email" v-model="s.contact.email" type="email" required class="adm-input" /></div>
        <div><label class="adm-label" for="s-phone">Phone</label><input id="s-phone" v-model="s.contact.phone" type="tel" required class="adm-input" /></div>
        <div><label class="adm-label" for="s-addr">Address (one line per row)</label><textarea id="s-addr" v-model="s.contact.address" rows="2" class="adm-input"></textarea></div>
      </section>

      <section class="adm-card p-5 space-y-4">
        <div>
          <h2 class="font-semibold">School figures</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">Shown on the home page and the statistics page. Only enter numbers you can stand behind. Text like “500+” is fine.</p>
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div v-for="f in statFields" :key="f.key">
            <label class="adm-label" :for="'st-' + f.key">{{ f.label }}</label>
            <input :id="'st-' + f.key" v-model="s.stats[f.key]" type="text" maxlength="12" required class="adm-input" />
          </div>
        </div>
      </section>

      <button type="submit" class="adm-btn adm-btn-primary" :disabled="saving">{{ saving ? 'Saving…' : 'Save settings' }}</button>
    </form>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { api } from '../services/api.js'
import { DEFAULT_SETTINGS } from '../services/defaults.js'
import { toast } from '../services/session.js'

const s = ref(structuredClone(DEFAULT_SETTINGS))
const loading = ref(true)
const saving = ref(false)
const statFields = [
  { key: 'students', label: 'Students' },
  { key: 'graduation', label: 'Graduation rate' },
  { key: 'years', label: 'Years of excellence' },
  { key: 'awards', label: 'Award-winning programs' }
]

onMounted(async () => {
  try { s.value = await api.getSettings() } catch (e) { toast(e.message, 'error') } finally { loading.value = false }
})
async function save() {
  saving.value = true
  try { await api.saveSettings({ contact: s.value.contact, stats: s.value.stats }); toast('Settings saved') }
  catch (e) { toast(e.message, 'error') } finally { saving.value = false }
}
</script>
