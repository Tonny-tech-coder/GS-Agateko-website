// Small shared helpers for the admin pages.
export const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : ''
export const fmtDateTime = (iso) => iso ? new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''

export const STATUS_STYLES = {
  new: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200',
  reviewing: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200',
  accepted: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200',
  read: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200',
  replied: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200',
  published: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200',
  draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200',
  active: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200',
  off: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200',
  urgent: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200',
  info: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200'
}

export function downloadCsv(filename, rows) {
  if (!rows.length) return
  const cols = Object.keys(rows[0])
  const esc = (v) => {
    let s = v == null ? '' : String(v)
    if (/^[=+\-@]/.test(s)) s = "'" + s // stop spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`
  }
  const csv = [cols.join(','), ...rows.map(r => cols.map(c => esc(r[c])).join(','))].join('\r\n')
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: filename })
  a.click()
  URL.revokeObjectURL(url)
}
