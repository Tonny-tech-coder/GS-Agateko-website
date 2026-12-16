import { createRouter, createWebHistory } from 'vue-router'
import { loadSession, session } from '../services/session.js'

import HeroSection from '../components/HeroSection.vue'
import AboutSection from '../components/AboutSection.vue'
import StatsSection from '../components/StatsSection.vue'
import ProgramsSection from '../components/ProgramsSection.vue'
import EventsSection from '../components/EventsSection.vue'
import GallerySection from '../components/GallerySection.vue'
import AdmissionsSection from '../components/AdmissionsSection.vue'
import ContactSection from '../components/ContactSection.vue'

// The admin area is loaded on demand, so visitors never download it.
const routes = [
  { path: '/',             name: 'home',         component: HeroSection },
  { path: '/about',        name: 'about',        component: AboutSection },
  { path: '/stats',        name: 'stats',        component: StatsSection },
  { path: '/programs',     name: 'programs',     component: ProgramsSection },
  { path: '/admissions',   name: 'admissions',   component: AdmissionsSection },
  { path: '/events',       name: 'events',       component: EventsSection },
  { path: '/gallery',      name: 'gallery',      component: GallerySection },
  { path: '/contact',      name: 'contact',      component: ContactSection },
  { path: '/news/:id',     name: 'news-detail',  component: () => import('../components/NewsDetail.vue') },

  { path: '/testimonials', redirect: '/' }, // page was replaced by Events; keep old links working

  { path: '/admin/login', name: 'admin-login', component: () => import('../admin/AdminLogin.vue'), meta: { admin: true } },
  {
    path: '/admin',
    component: () => import('../admin/AdminLayout.vue'),
    meta: { admin: true, requiresAuth: true },
    children: [
      { path: '',              name: 'admin-dashboard',     component: () => import('../admin/DashboardView.vue') },
      { path: 'applications',  name: 'admin-applications',  component: () => import('../admin/ApplicationsView.vue') },
      { path: 'messages',      name: 'admin-messages',      component: () => import('../admin/MessagesView.vue') },
      { path: 'news',          name: 'admin-news',          component: () => import('../admin/NewsView.vue') },
      { path: 'admissions',    name: 'admin-admissions',    component: () => import('../admin/AdmissionsView.vue') },
      { path: 'gallery',       name: 'admin-gallery',       component: () => import('../admin/GalleryView.vue') },
      { path: 'events',        name: 'admin-events',        component: () => import('../admin/EventsView.vue') },
      { path: 'programs',      name: 'admin-programs',      component: () => import('../admin/ProgramsView.vue') },
      { path: 'school-story',  name: 'admin-school-story',  component: () => import('../admin/SchoolStoryView.vue') },
      { path: 'announcements', name: 'admin-announcements', component: () => import('../admin/AnnouncementsView.vue') },
      { path: 'settings',      name: 'admin-settings',      component: () => import('../admin/SettingsView.vue') }
    ]
  },

  // Any unknown address goes to the home page.
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    // Links like /about#history scroll to that section, leaving room for the fixed navbar.
    if (to.hash) return { el: to.hash, top: 96, behavior: 'smooth' }
    return { top: 0 }
  }
})

// Anyone who is not signed in as an admin is sent to the login page.
// (This only hides the screens. The database itself enforces who can read or change data.)
router.beforeEach(async (to) => {
  if (to.matched.some(r => r.meta.requiresAuth)) {
    await loadSession()
    if (!session.value) return { name: 'admin-login', query: { redirect: to.fullPath } }
  }
  if (to.name === 'admin-login') {
    await loadSession()
    if (session.value) return { name: 'admin-dashboard' }
  }
})

export default router
