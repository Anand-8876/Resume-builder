// Dates are stored as "YYYY-MM" (or "YYYY") and formatted as text.
// Nothing here calls new Date(string): in v1 that parsed "2023-04" as UTC
// midnight, which shows as March in time zones behind UTC.

import { str } from './util.js'

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const pad = (n) => String(n).padStart(2, '0')

function monthFromName(name) {
  const n = name.toLowerCase().slice(0, 3)
  const i = SHORT.findIndex((m) => m.toLowerCase() === n)
  return i === -1 ? 0 : i + 1
}

/**
 * Normalize a date-ish value to "YYYY-MM", "YYYY" or "present".
 * Unrecognized text is returned trimmed, so nothing the user typed is lost.
 */
export function parseMonth(value) {
  const s = str(value)
  if (!s) return ''
  if (/^(present|current|now|ongoing|today)$/i.test(s)) return 'present'

  let m = s.match(/^(\d{4})[-/.](\d{1,2})(?:[-/.]\d{1,2})?(?:T.*)?$/)
  if (m && +m[2] >= 1 && +m[2] <= 12) return `${m[1]}-${pad(m[2])}`

  m = s.match(/^(\d{1,2})[-/.](\d{4})$/)
  if (m && +m[1] >= 1 && +m[1] <= 12) return `${m[2]}-${pad(m[1])}`

  m = s.match(/^([A-Za-z]{3,9})\.?,?\s+(\d{4})$/)
  if (m && monthFromName(m[1])) return `${m[2]}-${pad(monthFromName(m[1]))}`

  m = s.match(/^(\d{4})$/)
  if (m) return m[1]

  return s
}

/** "2023-04" -> "Apr 2023", "2023" -> "2023", "present" -> "Present". */
export function formatMonth(value, { long = false } = {}) {
  const p = parseMonth(value)
  if (!p) return ''
  if (p === 'present') return 'Present'
  const m = p.match(/^(\d{4})-(\d{2})$/)
  if (m) return `${(long ? LONG : SHORT)[+m[2] - 1]} ${m[1]}`
  return p
}

/** "Apr 2023 – Present". Either side may be missing. */
export function formatRange(start, end, current = false) {
  const s = formatMonth(start)
  const e = current ? 'Present' : formatMonth(end)
  if (s && e) return s === e ? s : `${s} – ${e}`
  return s || e
}

/** Sortable key: "present" sorts last, unknown text first. */
export function sortKey(value) {
  const p = parseMonth(value)
  if (p === 'present') return '9999-99'
  if (/^\d{4}(-\d{2})?$/.test(p)) return p.length === 4 ? `${p}-00` : p
  return ''
}

/** Letter date: "21 December 2026". Accepts "YYYY-MM-DD" text or a Date (uses local fields). */
export function formatLongDate(value) {
  if (value instanceof Date) {
    return `${value.getDate()} ${LONG[value.getMonth()]} ${value.getFullYear()}`
  }
  const s = str(value)
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (m && +m[2] >= 1 && +m[2] <= 12) return `${+m[3]} ${LONG[+m[2] - 1]} ${m[1]}`
  return s
}
