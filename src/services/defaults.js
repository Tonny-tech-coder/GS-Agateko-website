// Default site settings, used until the admin saves their own.
export const DEFAULT_SETTINGS = {
  contact: {
    email: 'info@gsagateko.edu',
    phone: '0727023878',
    address: 'Jali, Gasabo\nKIGALI, Rwanda'
  },
  stats: {
    students: '500+',
    graduation: '98%',
    years: '30+',
    awards: '15+'
  }
}

// Content shown until the admin fills these in. No names or dates are invented.
DEFAULT_SETTINGS.leader = {
  name: '',
  title: { en: 'Head Teacher' },
  since: '',
  photo_url: '',
  message: {}
}
DEFAULT_SETTINGS.history = {
  intro: { en: 'GS Agateko has been a cornerstone of education in our community. What started as a small vision to provide quality education has grown into a thriving institution shaping the leaders of tomorrow.' },
  image_url: '',
  timeline: [
    { year: '', title: { en: 'The Beginning' }, text: { en: 'Opened its doors to the first group of students, laying the foundation for academic excellence.' } },
    { year: '', title: { en: 'Expansion' }, text: { en: 'Added new classrooms, science laboratories, and a library to support our growing student body.' } },
    { year: '', title: { en: 'Today' }, text: { en: 'Recognized as a leading school, consistently achieving top results in national examinations.' } }
  ]
}

// Admissions page. Steps describe how the website really works; documents and fees start empty
// (hidden) so no requirement or price is invented. The admin fills them in.
DEFAULT_SETTINGS.admissions = {
  intro: { en: 'We welcome new students throughout the year. Registering takes only a few minutes online.' },
  deadline: {},
  steps: [
    { title: { en: 'Fill in the registration form' }, text: { en: 'Use the Register Now button and give the student and parent or guardian details.' } },
    { title: { en: 'We review your application' }, text: { en: 'The school administration looks at every application and may contact you for more information.' } },
    { title: { en: 'We contact you with the decision' }, text: { en: 'You will be called or emailed using the contact details you provided.' } }
  ],
  documents: [],
  fees: [],
  note: {}
}

// Combine saved settings with the defaults, one key at a time.
export function mergeSettings(saved = {}) {
  const out = {}
  for (const key of Object.keys(DEFAULT_SETTINGS)) out[key] = { ...DEFAULT_SETTINGS[key], ...(saved[key] || {}) }
  return out
}

export const PROGRAM_ICONS = {
  cap: 'M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z',
  book: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  palette: 'M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01',
  sports: 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z',
  bolt: 'M13 10V3L4 14h7v7l9-11h-7z',
  heart: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
  globe: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  computer: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  music: 'M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z'
}
export const ICON_LABELS = { cap: 'Graduation cap', book: 'Book', palette: 'Arts', sports: 'Sports', bolt: 'Energy', heart: 'Heart', globe: 'World', computer: 'Computer', music: 'Music' }

export const DEFAULT_PROGRAMS = [
  { id: 'prog-1', sort_order: 1, active: true, icon: 'cap', image_url: '',
    title: { en: 'Academic Excellence' },
    summary: { en: 'Rigorous curriculum designed to challenge and inspire students to reach their full potential under O level and primary level.' },
    details: { en: 'Our teachers use modern teaching methods and continuous assessment to ensure every student succeeds. We offer a wide range of subjects, extracurricular activities, and dedicated mentoring to prepare students for national exams and beyond.' } },
  { id: 'prog-2', sort_order: 2, active: true, icon: 'palette', image_url: '',
    title: { en: 'Arts & Basic ICT' },
    summary: { en: 'Creative programs in music, drama, visual arts and technology that foster self-expression and cultural appreciation.' },
    details: { en: 'Our arts and ICT programs give students the tools to express themselves creatively while learning essential digital skills. From traditional dance and painting to basic coding and computer literacy, we prepare students for a modern, digital world.' } },
  { id: 'prog-3', sort_order: 3, active: true, icon: 'sports', image_url: '',
    title: { en: 'Sports & Athletics' },
    summary: { en: 'Comprehensive athletic programs that build teamwork, discipline, and physical fitness.' },
    details: { en: 'Our students participate in football, basketball, volleyball, and track events. We believe that physical education is just as important as academics, helping students develop leadership skills and healthy habits that last a lifetime.' } }
]

export const LANGS = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'rw', label: 'Kinyarwanda' }
]

export const APPLICATION_STATUSES = ['new', 'reviewing', 'accepted', 'rejected']
export const MESSAGE_STATUSES = ['new', 'read', 'replied']

// Pick the text for the visitor's language, falling back to English.
export function pick(obj, locale) {
  if (!obj) return ''
  return obj[locale] || obj.en || Object.values(obj).find(Boolean) || ''
}

export function emptyApplication() {
  return {
    firstName: '', lastName: '', dob: '', gender: '', applyingClass: '',
    guardianName: '', guardianRelation: '', guardianPhone: '', guardianEmail: '',
    previousSchool: '', reportType: '', healthReasons: ''
  }
}

export function toApplicationRow(f) {
  return {
    first_name: f.firstName.trim(),
    last_name: f.lastName.trim(),
    dob: f.dob,
    gender: f.gender,
    applying_class: f.applyingClass.trim(),
    guardian_name: f.guardianName.trim(),
    guardian_relation: f.guardianRelation.trim(),
    guardian_phone: f.guardianPhone.trim(),
    guardian_email: f.guardianEmail.trim() || null,
    previous_school: f.previousSchool.trim() || null,
    report_type: f.reportType,
    health_reasons: f.healthReasons.trim() || null
  }
}

export const MAX_FILE_BYTES = 5 * 1024 * 1024
export const ALLOWED_FILE = /^(application\/pdf|image\/(png|jpe?g|webp))$/
