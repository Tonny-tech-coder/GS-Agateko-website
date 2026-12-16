<template>
  <footer class="bg-gray-900 dark:bg-gray-950 text-white py-12 transition-colors duration-300">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid md:grid-cols-4 gap-8">
        <div>
          <h3 class="text-xl font-bold text-sky-400">GS Agateko</h3>
          <p class="text-gray-400 mt-2">{{ $t('footer.tagline') }}</p>
        </div>
        <div>
          <h4 class="font-semibold mb-2">{{ $t('footer.quickLinks') }}</h4>
          <ul class="space-y-1 text-gray-400">
            <li><router-link to="/about" class="hover:text-sky-400 transition">{{ $t('footer.aboutUs') }}</router-link></li>
            <li><router-link to="/programs" class="hover:text-sky-400 transition">{{ $t('footer.programsLink') }}</router-link></li>
            <li><router-link to="/contact" class="hover:text-sky-400 transition">{{ $t('footer.contactLink') }}</router-link></li>
          </ul>
        </div>
        <div>
          <h4 class="font-semibold mb-2">{{ $t('footer.programsFooter') }}</h4>
          <ul class="space-y-1 text-gray-400">
            <li><router-link to="/programs" class="hover:text-sky-400 transition">{{ $t('footer.academics') }}</router-link></li>
            <li><router-link to="/programs" class="hover:text-sky-400 transition">{{ $t('footer.artsFooter') }}</router-link></li>
            <li><router-link to="/programs" class="hover:text-sky-400 transition">{{ $t('footer.sportsFooter') }}</router-link></li>
          </ul>
        </div>
        <div>
          <h4 class="font-semibold mb-2">{{ $t('contact.info') }}</h4>
          <ul class="space-y-1 text-gray-400">
            <li>{{ settings.contact.email }}</li>
            <li>{{ settings.contact.phone }}</li>
            <li class="whitespace-pre-line">{{ settings.contact.address }}</li>
          </ul>
        </div>
      </div>
      <div class="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
        <p>&copy; {{ currentYear }} GS Agateko. {{ $t('footer.rights') }}</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { useSettings } from '../services/useSettings.js'

const settings = useSettings()
const currentYear = new Date().getFullYear()
</script>