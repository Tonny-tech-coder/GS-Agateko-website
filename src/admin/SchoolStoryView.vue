<template>
  <div>
    <h1 class="text-2xl font-bold">School story</h1>
    <p class="text-gray-600 dark:text-gray-400 mt-1">The current school leader and the school history, shown on the About page. “Learn more” on the home page leads here.</p>

    <p v-if="loading" class="mt-6 text-gray-500">Loading…</p>
    <form v-else class="mt-6 space-y-6 max-w-3xl" @submit.prevent="save">

      <section class="adm-card p-5 space-y-4">
        <div>
          <h2 class="font-semibold">Current school leader</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">The leader card only appears on the website once a name is entered. When the leader changes, update these fields.</p>
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div><label class="adm-label" for="l-name">Full name</label><input id="l-name" v-model="form.leader.name" type="text" maxlength="120" class="adm-input" /></div>
          <div><label class="adm-label" for="l-since">Leading since (year)</label><input id="l-since" v-model="form.leader.since" type="text" maxlength="12" placeholder="e.g. 2021" class="adm-input" /></div>
        </div>
        <LangTabs v-model="form.leader.title" label="Role" />
        <LangTabs v-model="form.leader.message" label="Message to parents and students (optional)" multiline :rows="5" />
        <ImageField v-model="form.leader.photo_url" label="Photo" round @busy="uploading = $event" />
      </section>

      <section class="adm-card p-5 space-y-4">
        <div>
          <h2 class="font-semibold">School history</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">Only write facts you can confirm, such as the founding year.</p>
        </div>
        <LangTabs v-model="form.history.intro" label="Introduction" multiline :rows="4" />
        <ImageField v-model="form.history.image_url" label="History photo (optional)" @busy="uploading = $event" />

        <div>
          <div class="flex items-center justify-between mb-2">
            <span class="adm-label !mb-0">Timeline</span>
            <button type="button" class="adm-btn adm-btn-ghost" @click="addStep">Add a step</button>
          </div>
          <p v-if="!form.history.timeline.length" class="text-sm text-gray-500 dark:text-gray-400">No steps. The timeline is hidden.</p>
          <div v-for="(step, i) in form.history.timeline" :key="i" class="border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-3 space-y-3">
            <div class="flex items-center gap-3">
              <div class="w-28">
                <label class="adm-label" :for="'y-' + i">Year</label>
                <input :id="'y-' + i" v-model="step.year" type="text" maxlength="12" placeholder="e.g. 1995" class="adm-input" />
              </div>
              <div class="ml-auto flex gap-1">
                <button type="button" class="adm-btn adm-btn-ghost !px-3" :disabled="i === 0" :aria-label="'Move step ' + (i + 1) + ' up'" @click="swap(i, -1)">▲</button>
                <button type="button" class="adm-btn adm-btn-ghost !px-3" :disabled="i === form.history.timeline.length - 1" :aria-label="'Move step ' + (i + 1) + ' down'" @click="swap(i, 1)">▼</button>
                <button type="button" class="adm-btn adm-btn-ghost !px-3 !text-red-700 dark:!text-red-400" :aria-label="'Remove step ' + (i + 1)" @click="form.history.timeline.splice(i, 1)">Remove</button>
              </div>
            </div>
            <LangTabs v-model="step.title" label="Title" />
            <LangTabs v-model="step.text" label="Description" multiline :rows="2" />
          </div>
        </div>
      </section>

      <button type="submit" class="adm-btn adm-btn-primary" :disabled="saving || uploading">{{ saving ? 'Saving…' : 'Save school story' }}</button>
    </form>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { api } from '../services/api.js'
import { DEFAULT_SETTINGS } from '../services/defaults.js'
import { toast } from '../services/session.js'
import ImageField from './ImageField.vue'
import LangTabs from './LangTabs.vue'

const form = ref({ leader: structuredClone(DEFAULT_SETTINGS.leader), history: structuredClone(DEFAULT_SETTINGS.history) })
const loading = ref(true)
const saving = ref(false)
const uploading = ref(false)
const clean = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v && v.trim()).map(([k, v]) => [k, v.trim()]))

onMounted(async () => {
  try {
    const s = await api.getSettings()
    form.value = { leader: structuredClone(s.leader), history: structuredClone(s.history) }
  } catch (e) { toast(e.message, 'error') } finally { loading.value = false }
})

const addStep = () => form.value.history.timeline.push({ year: '', title: {}, text: {} })
function swap(i, d) {
  const t = form.value.history.timeline
  ;[t[i], t[i + d]] = [t[i + d], t[i]]
}

async function save() {
  saving.value = true
  try {
    const { leader, history } = form.value
    await api.saveSettings({
      leader: { name: leader.name.trim(), since: leader.since.trim(), photo_url: leader.photo_url || '', title: clean(leader.title), message: clean(leader.message) },
      history: {
        intro: clean(history.intro), image_url: history.image_url || '',
        timeline: history.timeline.filter(s => s.year.trim() || Object.values(s.title || {}).some(Boolean)).map(s => ({ year: s.year.trim(), title: clean(s.title), text: clean(s.text) }))
      }
    })
    toast('School story saved')
  } catch (e) { toast(e.message, 'error') } finally { saving.value = false }
}
</script>
