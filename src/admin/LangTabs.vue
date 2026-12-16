<template>
  <!-- One field in three languages. English is required; the others fall back to English. -->
  <div>
    <div class="flex items-center justify-between mb-1">
      <label class="adm-label !mb-0" :for="fid">{{ label }}<span v-if="required"> *</span></label>
      <div class="flex gap-1" role="tablist">
        <button v-for="l in LANGS" :key="l.code" type="button" role="tab" :aria-selected="lang === l.code"
          @click="lang = l.code"
          class="px-2 py-0.5 text-xs font-semibold rounded-md transition"
          :class="lang === l.code ? 'bg-blue-800 text-white dark:bg-sky-500 dark:text-gray-900' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'">
          {{ l.code.toUpperCase() }}<span v-if="modelValue?.[l.code]" class="ml-1">•</span>
        </button>
      </div>
    </div>
    <textarea v-if="multiline" :id="fid" :value="modelValue?.[lang] || ''" @input="update($event.target.value)" :rows="rows" class="adm-input" :required="required && lang === 'en'"
      :placeholder="lang === 'en' ? '' : 'Optional. Visitors see English if this is empty.'"></textarea>
    <input v-else :id="fid" :value="modelValue?.[lang] || ''" @input="update($event.target.value)" type="text" class="adm-input" :required="required && lang === 'en'"
      :placeholder="lang === 'en' ? '' : 'Optional. Visitors see English if this is empty.'" />
  </div>
</template>
<script setup>
import { ref } from 'vue'
import { LANGS } from '../services/defaults.js'
const props = defineProps({ modelValue: Object, label: String, required: Boolean, multiline: Boolean, rows: { type: Number, default: 4 } })
const emit = defineEmits(['update:modelValue'])
const lang = ref('en')
const fid = 'lt-' + Math.random().toString(36).slice(2, 9)
function update(v) { emit('update:modelValue', { ...(props.modelValue || {}), [lang.value]: v }) }
</script>
