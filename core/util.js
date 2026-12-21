// Small helpers shared by the core. No dependencies; works in Node and the browser.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

/** Escape text for HTML element content or attribute values. */
export function esc(value) {
  if (value === null || value === undefined) return ''
  return String(value).replace(/[&<>"']/g, (c) => ESC[c])
}

/** Trimmed string, or '' for anything that is not a usable scalar. */
export function str(value) {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return ''
}

/** Always an array. */
export function arr(value) {
  if (Array.isArray(value)) return value
  if (value === null || value === undefined || value === '') return []
  return [value]
}

/** First non-empty string among the given keys of obj. */
export function pick(obj, ...keys) {
  if (!obj || typeof obj !== 'object') return ''
  for (const k of keys) {
    const v = str(obj[k])
    if (v) return v
  }
  return ''
}

/**
 * Split free text into bullet lines: newlines, or leading bullet characters.
 * An array is cleaned item by item.
 */
export function toLines(value) {
  if (Array.isArray(value)) {
    return value.flatMap((v) => (typeof v === 'string' ? toLines(v) : [])).filter(Boolean)
  }
  const s = str(value)
  if (!s) return []
  return s
    .split(/\r?\n|(?:^|\s)[•▪●◦](?=\s)/)
    .map((line) => line.replace(/^\s*(?:[-*•▪●◦·]|\d+[.)])\s+/, '').trim())
    .filter(Boolean)
}

/** Split a comma / semicolon / newline / pipe separated list. */
export function toItems(value) {
  if (Array.isArray(value)) return value.flatMap((v) => (typeof v === 'string' ? toItems(v) : [])).filter(Boolean)
  const s = str(value)
  if (!s) return []
  return s.split(/\s*(?:[,;\n|]|\s·\s)\s*/).map((x) => x.trim()).filter(Boolean)
}

/** Split a letter body into paragraphs on blank lines. */
export function toParagraphs(value) {
  if (Array.isArray(value)) return value.map(str).filter(Boolean)
  const s = str(value)
  if (!s) return []
  return s.split(/\r?\n\s*\r?\n/).map((p) => p.replace(/\s*\r?\n\s*/g, ' ').trim()).filter(Boolean)
}

/** A URL safe to put in href/src, or ''. Allows http(s), mailto, tel, data images, file and relative paths. */
export function safeUrl(value) {
  const s = str(value)
  if (!s) return ''
  if (/^(https?:|mailto:|tel:|file:)/i.test(s)) return s
  if (/^data:image\/(png|jpe?g|gif|webp|svg\+xml);/i.test(s)) return s
  if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return '' // javascript:, vbscript:, etc.
  return s
}

/** Accent color as #rgb / #rrggbb, or '' when invalid. */
export function normAccent(value) {
  const s = str(value)
  return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(s) ? s.toLowerCase() : ''
}

export function wordCount(s) {
  const t = str(s)
  return t ? t.split(/\s+/).length : 0
}
