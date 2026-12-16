<template>
  <div>
    <label class="adm-label" :for="id">{{ label }}</label>
    <div class="flex items-start gap-4">
      <img v-if="modelValue" :src="modelValue" alt="" :class="round ? 'w-20 h-20 rounded-full' : 'w-32 h-20 rounded-lg'" class="object-cover border border-gray-200 dark:border-gray-700" />
      <div class="space-y-2">
        <input :id="id" type="file" accept="image/png,image/jpeg,image/webp" class="text-sm" @change="onPick" />
        <p class="text-xs text-gray-500 dark:text-gray-400">JPG, PNG or WebP, up to 5 MB. {{ busy ? 'Uploading…' : '' }}</p>
        <button v-if="modelValue" type="button" class="text-sm text-red-700 dark:text-red-400 hover:underline" @click="$emit('update:modelValue', '')">Remove photo</button>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
import { api } from '../services/api.js'
import { MAX_FILE_BYTES } from '../services/defaults.js'
import { toast } from '../services/session.js'

defineProps({ modelValue: String, label: { type: String, default: 'Photo' }, round: Boolean, id: { type: String, default: () => 'img-' + Math.random().toString(36).slice(2, 8) } })
const emit = defineEmits(['update:modelValue', 'busy'])
const busy = ref(false)

async function onPick(e) {
  const file = e.target.files[0]
  e.target.value = ''
  if (!file) return
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return toast('Choose a JPG, PNG or WebP image.', 'error')
  if (file.size > MAX_FILE_BYTES) return toast('That photo is over 5 MB. Choose a smaller one.', 'error')
  busy.value = true
  emit('busy', true)
  try { emit('update:modelValue', await api.uploadNewsImage(file)) } catch (err) { toast(err.message, 'error') } finally { busy.value = false; emit('busy', false) }
}
</script>
