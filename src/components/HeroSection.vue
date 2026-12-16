<template>
  <!-- Hero Section -->
  <section
    id="home"
    class="relative min-h-screen flex items-center pt-32 pb-20 scroll-mt-16 transition-colors duration-300 bg-cover bg-center bg-no-repeat"
    style="background-image: url('/images/hero.webp');"
  >
    <div class="absolute inset-0 bg-gradient-to-br from-blue-900/100 via-sky-400/60 to-sky-500/80 dark:from-gray-900/90 dark:via-gray-600/80 dark:to-blue-900/80"></div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div class="max-w-3xl">
        <h1 class="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight text-white min-h-[3.5rem] md:min-h-[4rem] lg:min-h-[4.5rem]">
          <!-- The typing text parts -->
          <span>{{ typedTitle }}</span>
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-white">
            {{ typedHighlight }}
          </span>
          <span>{{ typedEnd }}</span>
          
          <!-- A blinking cursor for realism -->
          <span class="inline-block w-1 h-8 md:h-10 lg:h-12 bg-sky-300 ml-2 animate-pulse align-middle"></span>
        </h1>
        
        <p class="mt-6 text-lg md:text-xl text-blue-50 leading-relaxed max-w-2xl">
          {{ $t('hero.description') }}
          <span class="text-sky-200 font-semibold">{{ $t('hero.tagline') }}</span>
        </p>

        <!-- THE BUTTONS -->
        <div class="mt-8 flex flex-wrap gap-4">
          <button 
            @click="openRegistration()" 
            class="bg-white text-blue-800 px-8 py-3 rounded-lg font-semibold hover:bg-sky-100 hover:scale-105 transition-all duration-300 shadow-lg cursor-pointer"
          >
            {{ $t('hero.registerNow') }}
          </button>
          <router-link to="/about#history" class="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition">
            {{ $t('hero.learnMore') }}
          </router-link>
        </div>

        <div class="mt-12 grid grid-cols-3 gap-6 max-w-lg text-white">
          <div>
            <div class="text-3xl font-bold">{{ settings.stats.students }}</div>
            <div class="text-sm text-blue-100">{{ $t('stats.students') }}</div>
          </div>
          <div>
            <div class="text-3xl font-bold">{{ settings.stats.graduation }}</div>
            <div class="text-sm text-blue-100">{{ $t('stats.graduation') }}</div>
          </div>
          <div>
            <div class="text-3xl font-bold">{{ settings.stats.years }}</div>
            <div class="text-sm text-blue-100">{{ $t('stats.years') }}</div>
          </div>
        </div>
      </div>
    </div>
    
    <router-link to="/about" class="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/80 hover:text-white transition animate-bounce" aria-label="Scroll to about section">
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
      </svg>
    </router-link>
  </section>

  <NewsSection />

</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import NewsSection from './NewsSection.vue'
import { openRegistration } from '../services/registration.js'
import { useSettings } from '../services/useSettings.js'

const { t, locale } = useI18n() 
const settings = useSettings()

// 1. Variables to hold the typed text
const typedTitle = ref('')
const typedHighlight = ref('')
const typedEnd = ref('')

let typingTimeout = null

// 2. The typing function
const startTyping = async () => {
  const text1 = t('hero.title')
  const text2 = t('hero.titleHighlight')
  const text3 = t('hero.titleEnd')

  typedTitle.value = ''
  typedHighlight.value = ''
  typedEnd.value = ''

  const typeString = (text, targetRef, speed = 80) => {
    return new Promise((resolve) => {
      let i = 0
      const typeChar = () => {
        if (i < text.length) {
          targetRef.value += text.charAt(i)
          i++
          typingTimeout = setTimeout(typeChar, speed)
        } else {
          typingTimeout = setTimeout(resolve, 300)
        }
      }
      typeChar()
    })
  }

  await typeString(text1, typedTitle)
  await typeString(text2, typedHighlight)
  await typeString(text3, typedEnd)

  typingTimeout = setTimeout(startTyping, 3000)
}

onMounted(() => {
  startTyping()
})

onUnmounted(() => {
  clearTimeout(typingTimeout)
})

watch(locale, () => {
  clearTimeout(typingTimeout)
  startTyping()
})

</script>
