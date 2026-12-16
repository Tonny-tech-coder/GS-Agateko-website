import { ref } from 'vue'

// One registration form for the whole site. Any page can open it.
export const registrationOpen = ref(false)
export const openRegistration = () => { registrationOpen.value = true }
export const closeRegistration = () => { registrationOpen.value = false }
