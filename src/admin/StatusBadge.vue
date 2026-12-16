<template>
  <span class="inline-block px-2 py-0.5 text-xs font-semibold rounded-full capitalize" :class="STATUS_STYLES[status] || STATUS_STYLES.read">{{ label || status }}</span>
</template>
<script setup>
import { STATUS_STYLES } from './ui.js'
defineProps({ status: String, label: String })
</script>
