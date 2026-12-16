<template>
  <!-- Admin screens have their own layout -->
  <router-view v-if="isAdmin" />

  <div v-else class="min-h-screen flex flex-col bg-white dark:bg-gray-900 transition-colors duration-300">
    <NavBar />

    <main class="flex-1">
      <router-view />
    </main>

    <FooterSection />
    <AnnouncementBanner />
    <RegistrationModal />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import NavBar from './components/NavBar.vue'
import FooterSection from './components/FooterSection.vue'
import AnnouncementBanner from './components/AnnouncementBanner.vue'
import RegistrationModal from './components/RegistrationModal.vue'

const route = useRoute()
const isAdmin = computed(() => Boolean(route.meta.admin))
</script>
