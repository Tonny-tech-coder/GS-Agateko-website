<template>
  <div v-if="open" class="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60" @keydown.esc="$emit('cancel')">
    <div role="alertdialog" aria-modal="true" :aria-labelledby="'cd-title'" class="adm-card w-full max-w-sm p-6 shadow-2xl">
      <h3 id="cd-title" class="text-lg font-bold text-gray-900 dark:text-white">{{ title }}</h3>
      <p class="mt-2 text-sm text-gray-600 dark:text-gray-300">{{ message }}</p>
      <div class="mt-6 flex justify-end gap-3">
        <button ref="cancelBtn" class="adm-btn adm-btn-ghost" @click="$emit('cancel')">Cancel</button>
        <button class="adm-btn adm-btn-danger" @click="$emit('confirm')">{{ confirmLabel }}</button>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, watch, nextTick } from 'vue'
const props = defineProps({ open: Boolean, title: String, message: String, confirmLabel: { type: String, default: 'Delete' } })
defineEmits(['confirm', 'cancel'])
const cancelBtn = ref(null)
watch(() => props.open, async (v) => { if (v) { await nextTick(); cancelBtn.value?.focus() } })
</script>
