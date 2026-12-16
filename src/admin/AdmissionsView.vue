<template>
  <div>
    <h1 class="text-2xl font-bold">Admissions</h1>
    <p class="text-gray-600 dark:text-gray-400 mt-1">The Admissions page: how to apply, what to prepare and fees. Parents can open the registration form from it.</p>

    <p v-if="loading" class="mt-6 text-gray-500">Loading…</p>
    <form v-else class="mt-6 space-y-6 max-w-3xl" @submit.prevent="save">

      <section class="adm-card p-5 space-y-4">
        <h2 class="font-semibold">Introduction</h2>
        <LangTabs v-model="form.intro" label="Welcome text" multiline :rows="3" />
        <LangTabs v-model="form.deadline" label="Application deadline (optional)" />
        <p class="text-xs text-gray-500 dark:text-gray-400 -mt-2">Write it as you want it shown, for example “Applications close on 30 January 2027”.</p>
      </section>

      <section class="adm-card p-5 space-y-3">
        <div class="flex items-center justify-between">
          <div><h2 class="font-semibold">How to apply (steps)</h2><p class="text-sm text-gray-500 dark:text-gray-400">Shown as a numbered list.</p></div>
          <button type="button" class="adm-btn adm-btn-ghost" @click="form.steps.push({ title: {}, text: {} })">Add a step</button>
        </div>
        <div v-for="(s, i) in form.steps" :key="'s' + i" class="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-sm font-semibold">Step {{ i + 1 }}</span>
            <div class="flex gap-1">
              <button type="button" class="adm-btn adm-btn-ghost !px-3" :disabled="i === 0" :aria-label="'Move step ' + (i + 1) + ' up'" @click="swap(form.steps, i, -1)">▲</button>
              <button type="button" class="adm-btn adm-btn-ghost !px-3" :disabled="i === form.steps.length - 1" :aria-label="'Move step ' + (i + 1) + ' down'" @click="swap(form.steps, i, 1)">▼</button>
              <button type="button" class="adm-btn adm-btn-ghost !px-3 !text-red-700 dark:!text-red-400" @click="form.steps.splice(i, 1)">Remove</button>
            </div>
          </div>
          <LangTabs v-model="s.title" label="Title" />
          <LangTabs v-model="s.text" label="Details" multiline :rows="2" />
        </div>
      </section>

      <section class="adm-card p-5 space-y-3">
        <div class="flex items-center justify-between">
          <div><h2 class="font-semibold">What to prepare</h2><p class="text-sm text-gray-500 dark:text-gray-400">Documents or items parents should have ready. Hidden while empty.</p></div>
          <button type="button" class="adm-btn adm-btn-ghost" @click="form.documents.push({})">Add an item</button>
        </div>
        <div v-for="(d, i) in form.documents" :key="'d' + i" class="flex items-end gap-2">
          <div class="flex-1"><LangTabs v-model="form.documents[i]" label="Item" /></div>
          <button type="button" class="adm-btn adm-btn-ghost !text-red-700 dark:!text-red-400" :aria-label="'Remove item ' + (i + 1)" @click="form.documents.splice(i, 1)">Remove</button>
        </div>
      </section>

      <section class="adm-card p-5 space-y-3">
        <div class="flex items-center justify-between">
          <div><h2 class="font-semibold">Fees</h2><p class="text-sm text-gray-500 dark:text-gray-400">Only enter amounts the school has confirmed. Hidden while empty.</p></div>
          <button type="button" class="adm-btn adm-btn-ghost" @click="form.fees.push({ item: {}, amount: '', note: {} })">Add a fee</button>
        </div>
        <div v-for="(f, i) in form.fees" :key="'f' + i" class="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-3">
          <div class="grid sm:grid-cols-3 gap-3 items-end">
            <div class="sm:col-span-2"><LangTabs v-model="f.item" label="What it covers" /></div>
            <div><label class="adm-label" :for="'fa-' + i">Amount</label><input :id="'fa-' + i" v-model="f.amount" type="text" maxlength="40" placeholder="e.g. 50,000 RWF" class="adm-input" /></div>
          </div>
          <LangTabs v-model="f.note" label="Note (optional)" />
          <button type="button" class="text-sm text-red-700 dark:text-red-400 hover:underline" @click="form.fees.splice(i, 1)">Remove this fee</button>
        </div>
      </section>

      <section class="adm-card p-5 space-y-3">
        <h2 class="font-semibold">Extra note (optional)</h2>
        <LangTabs v-model="form.note" label="Shown at the bottom of the page" multiline :rows="3" />
      </section>

      <button type="submit" class="adm-btn adm-btn-primary" :disabled="saving">{{ saving ? 'Saving…' : 'Save admissions page' }}</button>
    </form>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { api } from '../services/api.js'
import { DEFAULT_SETTINGS } from '../services/defaults.js'
import { toast } from '../services/session.js'
import LangTabs from './LangTabs.vue'

const form = ref(structuredClone(DEFAULT_SETTINGS.admissions))
const loading = ref(true)
const saving = ref(false)
const clean = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v && v.trim()).map(([k, v]) => [k, v.trim()]))
const has = (o) => Object.keys(clean(o)).length > 0

onMounted(async () => {
  try { form.value = structuredClone((await api.getSettings()).admissions) } catch (e) { toast(e.message, 'error') } finally { loading.value = false }
})
function swap(arr, i, d) { ;[arr[i], arr[i + d]] = [arr[i + d], arr[i]] }

async function save() {
  saving.value = true
  try {
    const f = form.value
    await api.saveSettings({ admissions: {
      intro: clean(f.intro), deadline: clean(f.deadline), note: clean(f.note),
      steps: f.steps.filter(s => has(s.title)).map(s => ({ title: clean(s.title), text: clean(s.text) })),
      documents: f.documents.filter(has).map(clean),
      fees: f.fees.filter(x => has(x.item) && x.amount.trim()).map(x => ({ item: clean(x.item), amount: x.amount.trim(), note: clean(x.note) }))
    } })
    toast('Admissions page saved')
  } catch (e) { toast(e.message, 'error') } finally { saving.value = false }
}
</script>
