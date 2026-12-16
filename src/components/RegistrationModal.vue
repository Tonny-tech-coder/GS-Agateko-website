<template>
    <!-- ========================================== -->
  <!-- REGISTRATION MODAL -->
  <!-- ========================================== -->
  <div v-if="registrationOpen" class="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-sm" @click.self="closeRegistration">
    <div role="dialog" aria-modal="true" aria-labelledby="reg-title"
      class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)]">

      <!-- Header stays visible -->
      <div class="flex items-start justify-between gap-4 px-4 sm:px-6 py-3 border-b border-gray-200 dark:border-gray-700">
        <div>
          <h2 id="reg-title" class="text-xl font-bold text-gray-900 dark:text-white">Student Registration Form</h2>
          <p class="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Please fill out all required fields (*) to register a new student.</p>
        </div>
        <button type="button" @click="closeRegistration" aria-label="Close registration form"
          class="shrink-0 p-2 -m-1 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>

      <!-- Only this middle part scrolls -->
      <div class="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4">
        <form id="registration-form" @submit.prevent="submitRegistration" class="space-y-4">
          
          <!-- SECTION 1: Student Details -->
          <div>
            <h3 class="text-base font-semibold text-blue-800 dark:text-sky-400 mb-2 border-b pb-1 dark:border-gray-700">1. Student Details</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="reg-label" for="reg-firstName">First Name *</label>
                <input id="reg-firstName" v-model="formData.firstName" type="text" required class="reg-input">
              </div>
              <div>
                <label class="reg-label" for="reg-lastName">Last Name *</label>
                <input id="reg-lastName" v-model="formData.lastName" type="text" required class="reg-input">
              </div>
              <div>
                <label class="reg-label" for="reg-dob">Date of Birth *</label>
                <input id="reg-dob" v-model="formData.dob" type="date" required class="reg-input">
              </div>
              <div>
                <label class="reg-label" for="reg-gender">Gender *</label>
                <select id="reg-gender" v-model="formData.gender" required class="reg-input">
                  <option value="" disabled>Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
              <div class="sm:col-span-2">
                <label class="reg-label" for="reg-applyingClass">Applying for Class/Grade *</label>
                <input id="reg-applyingClass" v-model="formData.applyingClass" type="text" placeholder="e.g., S1, P4" required class="reg-input">
              </div>
            </div>
          </div>

          <!-- SECTION 2: Parent/Guardian Details -->
          <div>
            <h3 class="text-base font-semibold text-blue-800 dark:text-sky-400 mb-2 border-b pb-1 dark:border-gray-700">2. Parent / Guardian Details</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="reg-label" for="reg-guardianName">Guardian Full Name *</label>
                <input id="reg-guardianName" v-model="formData.guardianName" type="text" required class="reg-input">
              </div>
              <div>
                <label class="reg-label" for="reg-guardianRelation">Relationship to Student *</label>
                <input id="reg-guardianRelation" v-model="formData.guardianRelation" type="text" placeholder="e.g., Mother, Father, Uncle" required class="reg-input">
              </div>
              <div>
                <label class="reg-label" for="reg-guardianPhone">Phone Number *</label>
                <input id="reg-guardianPhone" v-model="formData.guardianPhone" type="tel" autocomplete="tel" required class="reg-input">
              </div>
              <div>
                <label class="reg-label" for="reg-guardianEmail">Email Address</label>
                <input id="reg-guardianEmail" v-model="formData.guardianEmail" type="email" autocomplete="email" class="reg-input">
              </div>
            </div>
          </div>

          <!-- SECTION 3: Academic & Health History -->
          <div>
            <h3 class="text-base font-semibold text-blue-800 dark:text-sky-400 mb-2 border-b pb-1 dark:border-gray-700">3. Academic & Health History</h3>
            <div class="grid grid-cols-1 gap-3">
              <div>
                <label class="reg-label" for="reg-previousSchool">Previous School Attended</label>
                <input id="reg-previousSchool" v-model="formData.previousSchool" type="text" class="reg-input">
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="reg-label" for="reg-reportType">Previous Report Type *</label>
                <select id="reg-reportType" v-model="formData.reportType" required class="reg-input">
                    <option value="" disabled>Select report type</option>
                    <option value="National Exam Report">National Exam Report</option>
                    <option value="End of Year Report">End of Year Report</option>
                    <option value="None">None / First Time Student</option>
                  </select>
                </div>
                <div>
                  <label class="reg-label" for="reg-reportFile">Upload Report (PDF/Image)</label>
                <input id="reg-reportFile" type="file" accept=".pdf,image/png,image/jpeg,image/webp" @change="onFile" class="reg-input !py-1 file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-gray-600 dark:file:text-white">
                </div>
              </div>
              <div>
                <label class="reg-label" for="reg-healthReasons">Health Reasons / Allergies / Special Needs</label>
                <textarea id="reg-healthReasons" v-model="formData.healthReasons" rows="2" class="reg-input" placeholder="Please list any medical conditions, allergies, or learning support needs."></textarea>
              </div>
            </div>
          </div>

          <input v-model="honeypot" type="text" name="website" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true">

        </form>
      </div>

      <!-- Footer stays visible: messages and buttons are always reachable -->
      <div class="px-4 sm:px-6 py-3 border-t border-gray-200 dark:border-gray-700 space-y-2">
        <p v-if="formSubmitted" role="status" class="bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded-lg text-sm">
          Registration submitted successfully! The administration will review the application and contact you soon.
        </p>
        <p v-if="formError" role="alert" class="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">{{ formError }}</p>
        <div class="flex flex-row gap-2 sm:gap-3">
          <button type="button" @click="closeRegistration"
            class="w-1/3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white font-semibold py-2.5 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition">
            Cancel
          </button>
          <button type="submit" form="registration-form" :disabled="submitting || formSubmitted"
            class="w-2/3 bg-blue-600 text-white font-semibold py-2.5 rounded-lg hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed">
            {{ submitting ? $t('forms.sending') : 'Submit Application' }}
          </button>
        </div>
      </div>
    </div>
  </div>

</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../services/api.js'
import { emptyApplication, ALLOWED_FILE, MAX_FILE_BYTES } from '../services/defaults.js'
import { registrationOpen, closeRegistration } from '../services/registration.js'

const { t } = useI18n()

// --- Registration Form Logic ---
const formSubmitted = ref(false)
const submitting = ref(false)
const formError = ref('')
const honeypot = ref('')
const reportFile = ref(null)

function onKey(e) { if (e.key === 'Escape' && registrationOpen.value) closeRegistration() }
// Stop the page behind the form from scrolling while it is open.
watch(registrationOpen, (open) => { document.body.style.overflow = open ? 'hidden' : '' })
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' })

const formData = ref(emptyApplication())

function onFile(e) {
  formError.value = ''
  const file = e.target.files[0]
  if (!file) { reportFile.value = null; return }
  if (!ALLOWED_FILE.test(file.type)) {
    formError.value = 'Please upload a PDF, JPG, PNG or WebP file.'
    e.target.value = ''
    reportFile.value = null
  } else if (file.size > MAX_FILE_BYTES) {
    formError.value = 'That file is larger than 5 MB. Please upload a smaller one.'
    e.target.value = ''
    reportFile.value = null
  } else {
    reportFile.value = file
  }
}

const submitRegistration = async () => {
  if (honeypot.value) return // bots fill the hidden field; people never see it
  submitting.value = true
  formError.value = ''
  try {
    await api.submitApplication(formData.value, reportFile.value)
    formSubmitted.value = true
    formData.value = emptyApplication()
    reportFile.value = null
    setTimeout(() => {
      registrationOpen.value = false
      formSubmitted.value = false
    }, 3000)
  } catch (e) {
    // Keep what the parent typed so nothing is lost.
    formError.value = e.message.startsWith('NOT_CONFIGURED')
      ? t('forms.notConfigured')
      : 'Your application could not be sent. Please check your connection and try again, or call the school.'
  } finally {
    submitting.value = false
  }
}
</script>
