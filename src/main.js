import './assets/main.css'

import { createApp } from 'vue'

import App from './App.vue'
import router from './router'
import { i18n } from './i18n.js'

// Apply the saved theme before the first paint so the admin area (which has no navbar) is themed too.
const savedTheme = localStorage.getItem('theme')
if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
  document.documentElement.classList.add('dark')
}

const app = createApp(App)

app.use(i18n)
app.use(router)
app.mount('#app')
